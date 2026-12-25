#!/usr/bin/env node
// AI answer test: do assistants name Spaghetti when buyers ask? Who do they name instead,
// and which websites do they cite? The cited sites are where we need to be mentioned.
//
//   node tools/ai-visibility/run.mjs                 # quick check: cheap model, 1 run each
//   node tools/ai-visibility/run.mjs --only geo      # one segment (or a prompt id prefix)
//   node tools/ai-visibility/run.mjs --baseline      # monthly baseline: gpt-5.5, 3 runs each
//   node tools/ai-visibility/run.mjs --model gpt-5.5 --runs 2
//
// Uses the OpenAI Responses API with web search, localised like a real user. Answers
// vary run to run; the baseline asks each prompt 3 times so the mention rate is stable
// enough to compare month to month. Quick checks are for exploring, not for trends.
// Each answer is appended to a .jsonl file as it arrives (nothing is lost if a run is
// stopped), and the report ends with token and search counts so every run's cost is known.
import { readFileSync, writeFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
createRequire(import.meta.url)('dotenv').config({ path: join(here, '../../.env') });

const arg = (name, fallback) => { const i = process.argv.indexOf(`--${name}`); return i > -1 ? process.argv[i + 1] : fallback; };
const BASELINE = process.argv.includes('--baseline');
const RUNS = Number(arg('runs', BASELINE ? 3 : 1));
const ONLY = arg('only', '');
const MODEL = arg('model', BASELINE ? 'gpt-5.5' : 'gpt-5.4-mini');
const EXTRACT_MODEL = 'gpt-5.4-nano';
const CONCURRENCY = Number(arg('concurrency', 10));
const usage = { input: 0, cached: 0, output: 0, reasoning: 0, searches: 0, calls: 0 };
const KEY = process.env.OPENAI_API_KEY;
if (!KEY) { console.error('OPENAI_API_KEY is not set in .env'); process.exit(1); }

const US = /\b(spaghetti|spgti)\b/i;
const config = JSON.parse(readFileSync(join(here, 'prompts.json'), 'utf8'));
const prompts = config.prompts.filter((p) => !ONLY || p.segment === ONLY || p.id === ONLY || p.id.startsWith(ONLY));

async function openai(body, attempt = 1) {
    const res = await fetch('https://api.openai.com/v1/responses', {
        method: 'POST',
        headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(180000)
    });
    const json = await res.json();
    if ((res.status === 429 || res.status >= 500) && attempt < 4) {
        await new Promise((r) => setTimeout(r, 2000 * attempt ** 2));
        return openai(body, attempt + 1);
    }
    if (json.error) throw new Error(json.error.message);
    const u = json.usage || {};
    usage.calls++;
    usage.input += u.input_tokens || 0;
    usage.cached += u.input_tokens_details?.cached_tokens || 0;
    usage.output += u.output_tokens || 0;
    usage.reasoning += u.output_tokens_details?.reasoning_tokens || 0;
    usage.searches += (json.output || []).filter((o) => o.type === 'web_search_call').length;
    return json;
}

function parse(resp) {
    let text = ''; const citations = []; const sources = []; const queries = [];
    for (const item of resp.output || []) {
        // Every page the search returned, cited or not: tells "never found" from "found, not picked".
        if (item.type === 'web_search_call') {
            if (item.action?.query) queries.push(item.action.query);
            for (const q of item.action?.queries || []) queries.push(q);
            for (const s of item.action?.sources || []) if (s.url) sources.push(s.url);
        }
        for (const c of item.content || []) {
            if (c.type === 'output_text') {
                text += c.text;
                for (const a of c.annotations || []) if (a.type === 'url_citation') citations.push({ url: a.url, title: a.title });
            }
        }
    }
    return { text, citations, sources: [...new Set(sources)], queries };
}
const domain = (url) => { try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; } };

// A second, cheap call lists the businesses the answer recommends, so we can see who
// wins each question instead of us.
async function namedCompanies(answer) {
    const resp = await openai({
        model: EXTRACT_MODEL,
        input: `List every company, agency or firm that this answer names as a provider or recommendation. Return JSON {"companies":["Name", ...]} with names as written, no duplicates. Ignore the AI platforms themselves (ChatGPT, Claude, Gemini, Perplexity, Google, Microsoft, OpenAI) unless recommended as a vendor.\n\nANSWER:\n${answer}`,
        text: { format: { type: 'json_object' } }
    });
    try { return JSON.parse(parse(resp).text).companies || []; } catch { return []; }
}

async function ask(prompt, run) {
    const loc = config.locations[prompt.location];
    const tool = { type: 'web_search' };
    if (loc) tool.user_location = { type: 'approximate', country: loc.country, city: loc.city, region: loc.region, timezone: loc.timezone };
    const started = Date.now();
    try {
        const resp = await openai({ model: MODEL, tools: [tool], tool_choice: 'auto', input: prompt.text, include: ['web_search_call.action.sources'] });
        const { text, citations, sources, queries } = parse(resp);
        const companies = await namedCompanies(text);
        return {
            id: prompt.id, segment: prompt.segment, run, ms: Date.now() - started,
            mentioned: US.test(text), cited: citations.some((c) => /spgti\.com/.test(c.url)),
            found: sources.filter((u) => /spgti\.com/.test(u)),
            companies, queries, citations, sources, text
        };
    } catch (error) {
        return { id: prompt.id, segment: prompt.segment, run, error: error.message };
    }
}

const outDir = join(here, 'results');
mkdirSync(outDir, { recursive: true });
const stem = join(outDir, `${new Date().toISOString().slice(0, 10)}-openai-${MODEL}${ONLY ? `-${ONLY}` : ''}${BASELINE ? '-baseline' : ''}`);
writeFileSync(`${stem}.jsonl`, '');

const jobs = prompts.flatMap((p) => Array.from({ length: RUNS }, (_, i) => [p, i + 1]));
const results = [];
let done = 0;
async function worker() {
    while (jobs.length) {
        const [p, run] = jobs.shift();
        const r = await ask(p, run);
        results.push(r);
        appendFileSync(`${stem}.jsonl`, JSON.stringify(r) + '\n');
        done++;
        process.stderr.write(`\r${done}/${prompts.length * RUNS} answered`);
    }
}
console.error(`Asking ${MODEL} ${prompts.length} questions × ${RUNS} runs with web search…`);
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
process.stderr.write('\n');

// ---- Report ------------------------------------------------------------------------
const ok = results.filter((r) => !r.error);
const errors = results.filter((r) => r.error);
const pct = (n, d) => (d ? `${Math.round((100 * n) / d)}%` : '-');
const tally = (list) => Object.entries(list.reduce((m, k) => ((m[k] = (m[k] || 0) + 1), m), {})).sort((a, b) => b[1] - a[1]);

console.log(`\n=== ${MODEL} · ${new Date().toISOString().slice(0, 10)} · ${ok.length} answers${errors.length ? ` (${errors.length} errors)` : ''} ===`);
const withSources = ok.filter((r) => r.sources?.length);
console.log(`Spaghetti named in ${pct(ok.filter((r) => r.mentioned).length, ok.length)} of answers; spgti.com cited in ${pct(ok.filter((r) => r.cited).length, ok.length)}; spgti.com among search results in ${pct(withSources.filter((r) => r.found.length).length, withSources.length)} (avg ${withSources.length ? Math.round(withSources.reduce((s, r) => s + r.sources.length, 0) / withSources.length) : 0} results per answer)\n`);

console.log('Per question (named/found/runs · searches run · who was named most):');
for (const p of prompts) {
    const rs = ok.filter((r) => r.id === p.id);
    if (!rs.length) continue;
    const top = tally(rs.flatMap((r) => r.companies)).slice(0, 3).map(([n]) => n).join(', ');
    const mark = rs.some((r) => r.mentioned) ? '★' : rs.some((r) => r.found?.length) ? '◐' : ' ';
    const q = [...new Set(rs.flatMap((r) => r.queries || []))].slice(0, 2).map((x) => `"${x}"`).join(' ');
    console.log(` ${mark} ${p.id.padEnd(10)} ${rs.filter((r) => r.mentioned).length}/${rs.filter((r) => r.found?.length).length}/${rs.length}  ${q}  →  ${top}`);
}
const foundPages = tally(ok.flatMap((r) => r.found || []));
if (foundPages.length) {
    console.log('\nOur pages that searches returned:');
    for (const [u, c] of foundPages) console.log(`  ${String(c).padStart(3)}  ${u}`);
}

const segments = [...new Set(prompts.map((p) => p.segment))];
for (const seg of segments) {
    const rs = ok.filter((r) => r.segment === seg);
    console.log(`\n[${seg}] named ${pct(rs.filter((r) => r.mentioned).length, rs.length)}`);
    console.log('  Most-named companies:  ' + tally(rs.flatMap((r) => [...new Set(r.companies)])).slice(0, 8).map(([n, c]) => `${n} (${c})`).join(', '));
    console.log('  Most-cited websites:   ' + tally(rs.flatMap((r) => [...new Set(r.citations.map((c) => domain(c.url)))])).slice(0, 8).map(([n, c]) => `${n} (${c})`).join(', '));
}

console.log('\nMost-cited websites overall (where to get mentioned):');
for (const [d, c] of tally(ok.flatMap((r) => [...new Set(r.citations.map((x) => domain(x.url)))])).slice(0, 25)) console.log(`  ${String(c).padStart(3)}  ${d}`);

if (errors.length) console.log(`\nErrors: ${[...new Set(errors.map((e) => e.error))].join(' | ')}`);

// Prices change, so the report gives raw counts; multiply by the current price list
// (platform.openai.com/docs/pricing) or check platform.openai.com/usage for the bill.
console.log(`\nUsage: ${usage.calls} API calls · ${usage.searches} web searches · ${usage.input.toLocaleString()} input tokens (${usage.cached.toLocaleString()} cached) · ${usage.output.toLocaleString()} output tokens (${usage.reasoning.toLocaleString()} reasoning)`);

const file = `${stem}.json`;
writeFileSync(file, JSON.stringify({ model: MODEL, runs: RUNS, date: new Date().toISOString(), usage, results }, null, 2));
console.log(`Saved ${file}`);
