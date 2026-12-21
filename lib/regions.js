// Region landing pages: /ai-agency/<slug> (and /ar/ai-agency/<slug> where `ar` exists).
// They exist so that search engines and AI assistants can answer "who builds AI in
// <country>?" with us. Keep every claim here true and checkable: people, places and
// case studies must match the company profile deck and content.js.

const REGIONS = [
    {
        slug: 'saudi-arabia',
        countries: ['SA'],
        countryName: 'Saudi Arabia',
        city: 'Riyadh',
        caseStudies: ['majles', 'renewal-automation', 'dimosnet'],
        en: {
            title: 'AI Agency in Saudi Arabia: AI Agents, Automation & AI Products | Spaghetti',
            description: 'Spaghetti builds AI agents, automations and Arabic-first AI products for companies in Saudi Arabia. Gulf team in Riyadh, OpenAI Select Partner and Google Cloud Partner. Start with a free AI Discovery & Strategy.',
            eyebrow: 'Saudi Arabia',
            h1: 'AI agents, automation and AI products for Saudi companies.',
            summary: 'Spaghetti designs and builds AI that takes real work off your teams: agents that handle admin, voice agents that answer every call, Arabic-first AI products and private AI that keeps your data in the Kingdom. Our Gulf team is led from Riyadh.',
            meta: [
                ['Gulf team', 'Riyadh, Saudi Arabia'],
                ['Languages', 'Arabic and English'],
                ['Partners', 'OpenAI Select Partner · Google Cloud Partner']
            ],
            chapters: [
                {
                    label: 'What we build',
                    title: 'From one AI tool to a whole business function.',
                    body: 'We work with Saudi companies and public-sector organisations on six kinds of AI work, scoped to one measurable result at a time.',
                    services: true
                },
                {
                    label: 'Built for the Kingdom',
                    title: 'Arabic-first, and your data stays home.',
                    body: [
                        'Arabic is not a translation layer for us. Majles, which we architected and built, lets brands ask Saudi consumer segments a question and get an answer in minutes, in Arabic, instead of running a focus group for weeks.',
                        'When data has to stay in Saudi Arabia, we build private AI on in-region cloud or on your own infrastructure, and design the system around the Personal Data Protection Law (PDPL) from the first workshop, with human review wherever a decision matters.'
                    ]
                },
                {
                    label: 'Who leads it',
                    title: 'Gulf leadership with delivery experience at scale.',
                    body: [
                        'Our Gulf work is led by Luai Eshaq, Co-Founder and GM, Gulf, based in Riyadh. He has advised Saudi national entities and global energy and mining companies at Strategy& and IBM Consulting, worked with QSAS (PIF), and delivered a USD 250M Shell capital project to top-quartile performance.',
                        'Engineering is led by people who have delivered AI for Meta, Google and Amazon.'
                    ]
                },
                {
                    label: 'How we start',
                    title: 'A free AI Discovery & Strategy.',
                    body: 'We map one workflow with your team, show you where AI pays for itself, and hand you a written strategy you can take forward with us or anyone else.'
                }
            ],
            faq: [
                { question: 'Do you work with companies in Saudi Arabia?', answer: 'Yes. Our Gulf team is based in Riyadh and works with Saudi companies, investors and public-sector bodies, in Arabic and English.' },
                { question: 'Can you build AI in Arabic?', answer: 'Yes. We build Arabic-first systems, including Majles, an AI consumer-research product for Saudi segments. Prompts, retrieval and evaluation are designed for Arabic, not translated from English.' },
                { question: 'Can our data stay inside Saudi Arabia?', answer: 'Yes. We deploy private AI on in-region cloud or your own infrastructure, and design for PDPL requirements, access controls and human review from the start.' },
                { question: 'Can you help us get recommended by ChatGPT and other AI assistants?', answer: 'Yes. Generative engine optimization (GEO) is one of our services: we make your company readable and credible to ChatGPT, Claude and Gemini, and measure every month how often you are named.' },
                { question: 'How do we start?', answer: 'With a free AI Discovery & Strategy: we map one workflow, estimate what AI would return on it, and give you a written strategy.' }
            ],
            casesTitle: 'Selected work',
            ctaTitle: 'Bring us one workflow worth fixing.',
            ctaBody: 'In a free AI Discovery & Strategy, we find where AI pays off in your operation and give you a written strategy to take forward.'
        },
        ar: {
            title: 'شركة ذكاء اصطناعي في السعودية: وكلاء ذكاء اصطناعي وأتمتة ومنتجات | Spaghetti',
            description: 'تبني Spaghetti وكلاء ذكاء اصطناعي وأتمتة ومنتجات ذكاء اصطناعي عربية أولاً للشركات في المملكة العربية السعودية. فريق الخليج في الرياض، شريك OpenAI Select وشريك Google Cloud. ابدأ بجلسة استكشاف واستراتيجية مجانية.',
            eyebrow: 'المملكة العربية السعودية',
            h1: 'وكلاء ذكاء اصطناعي وأتمتة ومنتجات ذكاء اصطناعي للشركات السعودية.',
            summary: 'تصمم Spaghetti وتبني ذكاءً اصطناعيًا يرفع العمل الفعلي عن فرقك: وكلاء ينجزون الأعمال الإدارية، ووكلاء صوتيون يجيبون على كل مكالمة، ومنتجات ذكاء اصطناعي عربية أولاً، وذكاء اصطناعي خاص يُبقي بياناتك داخل المملكة. يقود فريقنا الخليجي أعماله من الرياض.',
            meta: [
                ['فريق الخليج', 'الرياض، المملكة العربية السعودية'],
                ['اللغات', 'العربية والإنجليزية'],
                ['الشراكات', 'شريك OpenAI Select · شريك Google Cloud']
            ],
            chapters: [
                {
                    label: 'ماذا نبني',
                    title: 'من أداة ذكاء اصطناعي واحدة إلى وظيفة عمل كاملة.',
                    body: 'نعمل مع الشركات والجهات الحكومية في المملكة على ستة أنواع من أعمال الذكاء الاصطناعي، ونحدد نطاق كل منها بنتيجة واحدة قابلة للقياس.',
                    services: true
                },
                {
                    label: 'مصمم للمملكة',
                    title: 'العربية أولاً، وبياناتك تبقى في الداخل.',
                    body: [
                        'العربية عندنا ليست طبقة ترجمة. منصة Majles، التي صممناها وبنيناها، تتيح للعلامات التجارية طرح سؤال على شرائح من المستهلكين السعوديين والحصول على إجابة خلال دقائق، بالعربية، بدلاً من تنظيم مجموعات تركيز لأسابيع.',
                        'عندما يجب أن تبقى البيانات داخل المملكة، نبني ذكاءً اصطناعيًا خاصًا على سحابة داخل المنطقة أو على بنيتك التحتية، ونصمم النظام وفق نظام حماية البيانات الشخصية منذ الجلسة الأولى، مع مراجعة بشرية حيثما كان القرار مهمًا.'
                    ]
                },
                {
                    label: 'من يقود العمل',
                    title: 'قيادة خليجية بخبرة تنفيذ على نطاق واسع.',
                    body: [
                        'يقود أعمالنا في الخليج لؤي إسحاق، الشريك المؤسس والمدير العام للخليج، ومقره الرياض. قدّم الاستشارات لجهات وطنية سعودية وشركات طاقة وتعدين عالمية في Strategy& وIBM Consulting، وعمل مع QSAS (صندوق الاستثمارات العامة)، وسلّم مشروعًا رأسماليًا لشركة Shell بقيمة 250 مليون دولار بأداء ضمن الربع الأعلى.',
                        'ويقود الهندسة فريق قدّم حلول الذكاء الاصطناعي لـ Meta وGoogle وAmazon.'
                    ]
                },
                {
                    label: 'كيف نبدأ',
                    title: 'جلسة استكشاف واستراتيجية مجانية.',
                    body: 'نرسم مع فريقك سير عمل واحدًا، ونوضح أين يغطي الذكاء الاصطناعي تكلفته بنفسه، ونسلمك استراتيجية مكتوبة يمكنك المضي بها معنا أو مع غيرنا.'
                }
            ],
            faq: [
                { question: 'هل تعملون مع شركات في السعودية؟', answer: 'نعم. فريقنا الخليجي مقره الرياض، ويعمل مع الشركات والمستثمرين والجهات الحكومية في المملكة بالعربية والإنجليزية.' },
                { question: 'هل تبنون ذكاءً اصطناعيًا بالعربية؟', answer: 'نعم. نبني أنظمة عربية أولاً، منها Majles، منصة أبحاث مستهلكين بالذكاء الاصطناعي لشرائح سعودية. نصمم التعليمات والاسترجاع والتقييم للعربية مباشرة، لا بالترجمة من الإنجليزية.' },
                { question: 'هل يمكن أن تبقى بياناتنا داخل المملكة؟', answer: 'نعم. ننشر ذكاءً اصطناعيًا خاصًا على سحابة داخل المنطقة أو على بنيتكم التحتية، ونصمم وفق متطلبات نظام حماية البيانات الشخصية وضوابط الوصول والمراجعة البشرية منذ البداية.' },
                { question: 'هل تساعدوننا على أن يرشحنا ChatGPT والمساعدات الذكية الأخرى؟', answer: 'نعم. تحسين الظهور في محركات الذكاء الاصطناعي (GEO) من خدماتنا: نجعل شركتك مقروءة وموثوقة لدى ChatGPT وClaude وGemini، ونقيس كل شهر عدد مرات ذكر اسمك.' },
                { question: 'كيف نبدأ؟', answer: 'بجلسة استكشاف واستراتيجية مجانية: نرسم سير عمل واحدًا، ونقدّر العائد المتوقع من الذكاء الاصطناعي عليه، ونسلمكم استراتيجية مكتوبة.' }
            ],
            casesTitle: 'من أعمالنا',
            ctaTitle: 'أحضر لنا سير عمل يستحق الإصلاح.',
            ctaBody: 'في جلسة الاستكشاف والاستراتيجية المجانية، نحدد أين يحقق الذكاء الاصطناعي عائدًا في عملياتك ونسلمك استراتيجية مكتوبة.'
        }
    },
    {
        slug: 'uae',
        countries: ['AE', 'QA', 'KW', 'BH', 'OM'],
        countryName: 'United Arab Emirates',
        city: 'Dubai',
        caseStudies: ['majles', 'monks-flow', 'renewal-automation'],
        en: {
            title: 'AI Agency for the UAE & GCC: AI Agents, Automation & AI Products | Spaghetti',
            description: 'Spaghetti builds AI agents, voice agents, automations and private AI for companies in the UAE, Qatar, Kuwait, Bahrain and Oman. Arabic and English, OpenAI Select Partner and Google Cloud Partner.',
            eyebrow: 'UAE and the GCC',
            h1: 'AI that pays for itself, for companies across the UAE and the GCC.',
            summary: 'From Dubai and Abu Dhabi to Doha, Kuwait City, Manama and Muscat, we build AI agents, voice agents, automations and AI products in Arabic and English. Our Gulf team is led from Riyadh and works across the GCC.',
            meta: [
                ['Gulf team', 'Riyadh, working across the GCC'],
                ['Languages', 'Arabic and English'],
                ['Partners', 'OpenAI Select Partner · Google Cloud Partner']
            ],
            chapters: [
                {
                    label: 'What we build',
                    title: 'Six ways we put AI to work.',
                    body: 'Every engagement is scoped to one measurable result, then extended once it pays for itself.',
                    services: true
                },
                {
                    label: 'Built for the Gulf',
                    title: 'Bilingual by design, private where it needs to be.',
                    body: [
                        'Customers in the Gulf switch between Arabic and English in the same sentence. We build for that: Majles, an Arabic-first product we built, handles dialect and formality by design rather than defaulting to Modern Standard Arabic everywhere.',
                        'For regulated data we deploy private AI on in-region cloud or your own infrastructure, with access controls, audit trails and human review designed in, in line with UAE data protection law and your sector regulator.'
                    ]
                },
                {
                    label: 'Who leads it',
                    title: 'Senior people on every build.',
                    body: [
                        'Gulf engagements are led by Luai Eshaq, Co-Founder and GM, Gulf, who has advised national entities and global energy companies at Strategy& and IBM Consulting.',
                        'Our engineers have delivered AI for Meta, Google and Amazon, and built the AI engine behind Monks.Flow, an enterprise marketing intelligence platform.'
                    ]
                },
                {
                    label: 'How we start',
                    title: 'A free AI Discovery & Strategy.',
                    body: 'We map one workflow, show you what AI would return on it, and give you a written strategy, whether or not you build it with us.'
                }
            ],
            faq: [
                { question: 'Do you work with companies in the UAE and the rest of the GCC?', answer: 'Yes. Our Gulf team works with companies in the UAE, Saudi Arabia, Qatar, Kuwait, Bahrain and Oman, in Arabic and English.' },
                { question: 'Can your voice agents handle Arabic and English?', answer: 'Yes. We build voice and customer agents that answer every call and message around the clock, in Arabic and English, and hand over to a person when they should.' },
                { question: 'Can you deploy AI privately?', answer: 'Yes. We deploy on in-region cloud or your own infrastructure so sensitive data does not leave your control.' },
                { question: 'Can you help us get recommended by ChatGPT and other AI assistants?', answer: 'Yes. Generative engine optimization (GEO) is one of our services: we make your company readable and credible to ChatGPT, Claude and Gemini, and measure every month how often you are named.' },
                { question: 'How do we start?', answer: 'With a free AI Discovery & Strategy: one workflow, mapped with your team, and a written strategy at the end.' }
            ],
            casesTitle: 'Selected work',
            ctaTitle: 'Bring us one workflow worth fixing.',
            ctaBody: 'In a free AI Discovery & Strategy, we find where AI pays off in your operation and give you a written strategy to take forward.'
        },
        ar: {
            title: 'شركة ذكاء اصطناعي في الإمارات والخليج: وكلاء ذكاء اصطناعي وأتمتة ومنتجات | Spaghetti',
            description: 'تبني Spaghetti وكلاء ذكاء اصطناعي ووكلاء صوتيين وأتمتة وذكاءً اصطناعيًا خاصًا للشركات في الإمارات وقطر والكويت والبحرين وعُمان. بالعربية والإنجليزية، شريك OpenAI Select وشريك Google Cloud.',
            eyebrow: 'الإمارات ودول الخليج',
            h1: 'ذكاء اصطناعي يغطي تكلفته بنفسه، للشركات في الإمارات ودول الخليج.',
            summary: 'من دبي وأبوظبي إلى الدوحة والكويت والمنامة ومسقط، نبني وكلاء ذكاء اصطناعي ووكلاء صوتيين وأتمتة ومنتجات ذكاء اصطناعي بالعربية والإنجليزية. يقود فريقنا الخليجي أعماله من الرياض ويعمل في جميع دول الخليج.',
            meta: [
                ['فريق الخليج', 'الرياض، ويعمل في دول الخليج'],
                ['اللغات', 'العربية والإنجليزية'],
                ['الشراكات', 'شريك OpenAI Select · شريك Google Cloud']
            ],
            chapters: [
                {
                    label: 'ماذا نبني',
                    title: 'ست طرق نضع بها الذكاء الاصطناعي في العمل.',
                    body: 'نحدد نطاق كل مشروع بنتيجة واحدة قابلة للقياس، ثم نوسّعه عندما يغطي تكلفته بنفسه.',
                    services: true
                },
                {
                    label: 'مصمم للخليج',
                    title: 'ثنائي اللغة بالتصميم، وخاص حيث يلزم.',
                    body: [
                        'ينتقل العملاء في الخليج بين العربية والإنجليزية في الجملة نفسها. ونحن نبني لذلك: منصة Majles العربية أولاً، التي بنيناها، تتعامل مع اللهجة ومستوى الرسمية بالتصميم، بدلاً من الاكتفاء بالعربية الفصحى في كل موقف.',
                        'للبيانات الخاضعة للتنظيم ننشر ذكاءً اصطناعيًا خاصًا على سحابة داخل المنطقة أو على بنيتك التحتية، مع ضوابط وصول وسجلات تدقيق ومراجعة بشرية مدمجة، بما يتوافق مع أنظمة حماية البيانات والجهة التنظيمية لقطاعك.'
                    ]
                },
                {
                    label: 'من يقود العمل',
                    title: 'خبراء كبار في كل مشروع.',
                    body: [
                        'يقود مشاريع الخليج لؤي إسحاق، الشريك المؤسس والمدير العام للخليج، الذي قدّم الاستشارات لجهات وطنية وشركات طاقة عالمية في Strategy& وIBM Consulting.',
                        'قدّم مهندسونا حلول الذكاء الاصطناعي لـ Meta وGoogle وAmazon، وبنوا محرك الذكاء الاصطناعي في Monks.Flow، منصة ذكاء تسويقي للمؤسسات.'
                    ]
                },
                {
                    label: 'كيف نبدأ',
                    title: 'جلسة استكشاف واستراتيجية مجانية.',
                    body: 'نرسم سير عمل واحدًا، ونوضح العائد المتوقع من الذكاء الاصطناعي عليه، ونسلمك استراتيجية مكتوبة، سواء بنيته معنا أم لا.'
                }
            ],
            faq: [
                { question: 'هل تعملون مع شركات في الإمارات وبقية دول الخليج؟', answer: 'نعم. يعمل فريقنا الخليجي مع الشركات في الإمارات والسعودية وقطر والكويت والبحرين وعُمان، بالعربية والإنجليزية.' },
                { question: 'هل يتعامل وكلاؤكم الصوتيون مع العربية والإنجليزية؟', answer: 'نعم. نبني وكلاء صوتيين ووكلاء خدمة عملاء يجيبون على كل مكالمة ورسالة على مدار الساعة، بالعربية والإنجليزية، ويحولون المحادثة إلى موظف عند الحاجة.' },
                { question: 'هل يمكن نشر الذكاء الاصطناعي بشكل خاص؟', answer: 'نعم. ننشر على سحابة داخل المنطقة أو على بنيتكم التحتية حتى لا تخرج البيانات الحساسة عن سيطرتكم.' },
                { question: 'هل تساعدوننا على أن يرشحنا ChatGPT والمساعدات الذكية الأخرى؟', answer: 'نعم. تحسين الظهور في محركات الذكاء الاصطناعي (GEO) من خدماتنا: نجعل شركتك مقروءة وموثوقة لدى ChatGPT وClaude وGemini، ونقيس كل شهر عدد مرات ذكر اسمك.' },
                { question: 'كيف نبدأ؟', answer: 'بجلسة استكشاف واستراتيجية مجانية: سير عمل واحد نرسمه مع فريقكم، واستراتيجية مكتوبة في النهاية.' }
            ],
            casesTitle: 'من أعمالنا',
            ctaTitle: 'أحضر لنا سير عمل يستحق الإصلاح.',
            ctaBody: 'في جلسة الاستكشاف والاستراتيجية المجانية، نحدد أين يحقق الذكاء الاصطناعي عائدًا في عملياتك ونسلمك استراتيجية مكتوبة.'
        }
    },
    {
        slug: 'greece',
        countries: ['GR', 'CY'],
        countryName: 'Greece',
        city: 'Athens',
        caseStudies: ['dimosnet', 'renewal-automation', 'monks-flow'],
        en: {
            title: 'AI Agency in Greece: AI Agents, Automation & AI Products | Spaghetti',
            description: 'Spaghetti builds AI agents, automations and AI products for companies and public bodies in Greece and Cyprus. GDPR and EU AI Act by design, OpenAI Select Partner and Google Cloud Partner.',
            eyebrow: 'Greece',
            h1: 'AI agents, automation and AI products for Greek companies.',
            summary: 'Spaghetti builds AI that takes repetitive work off your teams and turns expertise into products, for companies and public bodies in Athens, Thessaloniki and across Greece and Cyprus. Our Greek work includes the AI assistant Dimosnet offers to more than 300 Greek municipalities.',
            meta: [
                ['Greek clients', 'Dimosnet, used by 300+ municipalities'],
                ['Compliance', 'GDPR and EU AI Act by design'],
                ['Partners', 'OpenAI Select Partner · Google Cloud Partner']
            ],
            chapters: [
                {
                    label: 'What we build',
                    title: 'From one AI tool to a whole business function.',
                    body: 'We work with Greek SMEs, exporters, software companies and public-sector organisations, scoped to one measurable result at a time.',
                    services: true
                },
                {
                    label: 'Proof in Greece',
                    title: 'Greek expertise, turned into an AI product.',
                    body: [
                        'Dimosnet sells expert interpretation of Greek municipal law to public bodies. When general-purpose AI threatened to commoditise that expertise, we made their years of proprietary legal commentary AI-native and built retrieval tuned for Greek legal language.',
                        'It now gives more than 300 Greek municipalities cited answers in seconds, and turned a defensive risk into roughly €500K in new annual revenue.'
                    ]
                },
                {
                    label: 'European by default',
                    title: 'GDPR and the EU AI Act, designed in.',
                    body: 'Our AI compliance work is led by a privacy professional who has worked on privacy law and data protection across Europe and the Americas. Data minimisation, EU hosting, access controls and human oversight are part of the design, not a review at the end.'
                },
                {
                    label: 'How we start',
                    title: 'A free AI Discovery & Strategy.',
                    body: 'We map one workflow with your team, show you where AI pays for itself, and hand you a written strategy you can take forward with us or anyone else.'
                }
            ],
            faq: [
                { question: 'Do you work with companies in Greece?', answer: 'Yes. We work with Greek companies and public bodies, including Dimosnet, a Greek municipal-law knowledge business whose AI assistant we built for more than 300 municipalities.' },
                { question: 'Can you build AI that works in Greek?', answer: 'Yes. Dimosnet answers Greek administrative-law questions for more than 300 municipalities, with retrieval tuned for Greek legal language and a citation to the source every time.' },
                { question: 'How do you handle GDPR and the EU AI Act?', answer: 'We design for them from the start: EU hosting where required, data minimisation, access controls, audit trails and human review on decisions that matter.' },
                { question: 'Can you help us get recommended by ChatGPT and other AI assistants?', answer: 'Yes. Generative engine optimization (GEO) is one of our services: we make your company readable and credible to ChatGPT, Claude and Gemini, and measure every month how often you are named.' },
                { question: 'How do we start?', answer: 'With a free AI Discovery & Strategy: we map one workflow, estimate what AI would return on it, and give you a written strategy.' }
            ],
            casesTitle: 'Selected work',
            ctaTitle: 'Bring us one workflow worth fixing.',
            ctaBody: 'In a free AI Discovery & Strategy, we find where AI pays off in your operation and give you a written strategy to take forward.'
        },
        // Greek. Needs a native-speaker review. Never state or imply a team or office in Greece.
        el: {
            title: 'Εταιρεία Τεχνητής Νοημοσύνης για την Ελλάδα: AI Agents, Αυτοματοποίηση και Προϊόντα AI | Spaghetti',
            description: 'Η Spaghetti αναπτύσσει AI agents, αυτοματοποιήσεις και προϊόντα τεχνητής νοημοσύνης για επιχειρήσεις και δημόσιους φορείς σε Ελλάδα και Κύπρο, με GDPR και EU AI Act από τον σχεδιασμό. OpenAI Select Partner και Google Cloud Partner. Ξεκινήστε με δωρεάν AI Discovery & Strategy.',
            eyebrow: 'Ελλάδα',
            h1: 'AI agents, αυτοματοποίηση και προϊόντα τεχνητής νοημοσύνης για ελληνικές επιχειρήσεις.',
            summary: 'Η Spaghetti αναπτύσσει τεχνητή νοημοσύνη που αναλαμβάνει την επαναλαμβανόμενη δουλειά των ομάδων σας και μετατρέπει την τεχνογνωσία σε προϊόντα, για επιχειρήσεις και δημόσιους φορείς σε Αθήνα, Θεσσαλονίκη και σε όλη την Ελλάδα και την Κύπρο. Στα έργα μας στην Ελλάδα περιλαμβάνεται ο βοηθός AI που προσφέρει η Dimosnet σε περισσότερους από 300 ελληνικούς δήμους.',
            meta: [
                ['Πελάτες στην Ελλάδα', 'Dimosnet, σε 300+ δήμους'],
                ['Συμμόρφωση', 'GDPR και EU AI Act από τον σχεδιασμό'],
                ['Συνεργασίες', 'OpenAI Select Partner · Google Cloud Partner']
            ],
            chapters: [
                {
                    label: 'Τι φτιάχνουμε',
                    title: 'Από ένα εργαλείο AI έως μια ολόκληρη επιχειρησιακή λειτουργία.',
                    body: 'Συνεργαζόμαστε με ελληνικές ΜμΕ, εξαγωγικές επιχειρήσεις, εταιρείες λογισμικού και δημόσιους φορείς, με στόχο ένα μετρήσιμο αποτέλεσμα κάθε φορά.',
                    points: [
                        ['Αναδιοργάνωση τμημάτων με AI', 'Ξαναχτίζουμε ένα ολόκληρο τμήμα, όχι μόνο μία εργασία, ξεκινώντας από εκεί που η τεχνητή νοημοσύνη αποδίδει περισσότερο, σε περίπου 4 έως 6 μήνες.'],
                        ['AI agents και αυτοματοποίηση', 'AI agents που καταχωρούν τιμολόγια, ενημερώνουν το CRM και στέλνουν αναφορές, μέσα στα εργαλεία που ήδη χρησιμοποιείτε.'],
                        ['Φωνητικοί agents και εξυπηρέτηση πελατών', 'Κάθε κλήση απαντημένη, 24/7. Κρατήσεις και ερωτήματα διεκπεραιώνονται και οι δύσκολες περιπτώσεις περνούν στην ομάδα σας.'],
                        ['Προϊόντα και λογισμικό AI', 'Από την ιδέα στην εφαρμογή σε εβδομάδες. Ο κώδικας, τα δεδομένα και η πνευματική ιδιοκτησία ανήκουν σε εσάς.'],
                        ['Εκπαίδευση και υιοθέτηση', 'Εκπαίδευση για κάθε τμήμα, από επίσημους συνεργάτες της OpenAI και της Google Cloud.'],
                        ['Δεδομένα και υποδομή', 'Ιδιωτική τεχνητή νοημοσύνη στο δικό σας cloud ή στους δικούς σας servers, συνδεδεμένη με ERP, CRM και έγγραφα.'],
                        ['Βελτιστοποίηση για μηχανές AI (GEO)', 'Να σας προτείνουν το ChatGPT, το Claude και το Gemini όταν οι πελάτες σας ψάχνουν συνεργάτη.']
                    ]
                },
                {
                    label: 'Απόδειξη στην Ελλάδα',
                    title: 'Ελληνική τεχνογνωσία, μετατρεμμένη σε προϊόν AI.',
                    body: [
                        'Η Dimosnet παρέχει εξειδικευμένη ερμηνεία του δικαίου των δήμων σε δημόσιους φορείς. Όταν η γενικής χρήσης τεχνητή νοημοσύνη απείλησε να κάνει αυτή την τεχνογνωσία κοινό αγαθό, κάναμε τα χρόνια ιδιόκτητου νομικού σχολιασμού τους AI-native και φτιάξαμε αναζήτηση προσαρμοσμένη στην ελληνική νομική γλώσσα.',
                        'Σήμερα δίνει σε περισσότερους από 300 ελληνικούς δήμους τεκμηριωμένες απαντήσεις με παραπομπές σε δευτερόλεπτα, και μετέτρεψε έναν αμυντικό κίνδυνο σε περίπου 500.000 € νέα ετήσια έσοδα.'
                    ]
                },
                {
                    label: 'Ευρωπαϊκά εξ ορισμού',
                    title: 'GDPR και EU AI Act, ενσωματωμένα στον σχεδιασμό.',
                    body: 'Τη συμμόρφωση των λύσεών μας καθοδηγεί επαγγελματίας προστασίας δεδομένων με εμπειρία στο δίκαιο ιδιωτικότητας σε Ευρώπη και Αμερική. Ελαχιστοποίηση δεδομένων, φιλοξενία στην ΕΕ, έλεγχοι πρόσβασης και ανθρώπινη εποπτεία είναι μέρος του σχεδιασμού, όχι ένας έλεγχος στο τέλος.'
                },
                {
                    label: 'Πώς ξεκινάμε',
                    title: 'Δωρεάν AI Discovery & Strategy.',
                    body: 'Χαρτογραφούμε μαζί με την ομάδα σας μία διαδικασία, σας δείχνουμε πού η τεχνητή νοημοσύνη αποσβένει το κόστος της και σας παραδίδουμε γραπτή στρατηγική, που μπορείτε να υλοποιήσετε μαζί μας ή με οποιονδήποτε άλλον.'
                }
            ],
            faq: [
                { question: 'Συνεργάζεστε με εταιρείες στην Ελλάδα;', answer: 'Ναι. Συνεργαζόμαστε με ελληνικές επιχειρήσεις και δημόσιους φορείς, όπως η Dimosnet, για την οποία φτιάξαμε τον βοηθό AI που χρησιμοποιούν περισσότεροι από 300 δήμοι.' },
                { question: 'Μπορείτε να φτιάξετε τεχνητή νοημοσύνη που δουλεύει στα ελληνικά;', answer: 'Ναι. Η Dimosnet απαντά σε ερωτήματα ελληνικού διοικητικού δικαίου για περισσότερους από 300 δήμους, με αναζήτηση προσαρμοσμένη στην ελληνική νομική γλώσσα και παραπομπή στην πηγή κάθε φορά.' },
                { question: 'Πώς χειρίζεστε τον GDPR και τον EU AI Act;', answer: 'Τους λαμβάνουμε υπόψη από την αρχή: φιλοξενία στην ΕΕ όπου χρειάζεται, ελαχιστοποίηση δεδομένων, έλεγχοι πρόσβασης, αρχεία ελέγχου και ανθρώπινη εξέταση στις αποφάσεις που μετράνε.' },
                { question: 'Μπορείτε να βοηθήσετε την εταιρεία μας να εμφανίζεται στο ChatGPT;', answer: 'Ναι. Με τη βελτιστοποίηση για μηχανές τεχνητής νοημοσύνης (GEO) κάνουμε την εταιρεία σας αναγνώσιμη και αξιόπιστη για το ChatGPT, το Claude και το Gemini, στα ελληνικά και στα αγγλικά, και μετράμε κάθε μήνα πόσο συχνά σας προτείνουν.' },
                { question: 'Πώς ξεκινάμε;', answer: 'Με ένα δωρεάν AI Discovery & Strategy: χαρτογραφούμε μία διαδικασία, εκτιμούμε τι θα απέδιδε η τεχνητή νοημοσύνη και σας δίνουμε γραπτή στρατηγική.' }
            ],
            casesTitle: 'Επιλεγμένα έργα',
            ctaTitle: 'Φέρτε μας μία διαδικασία που αξίζει να βελτιωθεί.',
            ctaBody: 'Σε ένα δωρεάν AI Discovery & Strategy βρίσκουμε πού η τεχνητή νοημοσύνη αποδίδει στη λειτουργία σας και σας δίνουμε γραπτή στρατηγική.'
        }
    }
];

module.exports = { REGIONS };
