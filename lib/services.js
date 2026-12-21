// Service landing pages: /services/<slug> (and /ar/services/<slug> where `ar` exists).
// Same rules as lib/regions.js: written for the questions buyers ask AI assistants, and
// every claim must stay true and checkable. Do not promise rankings, invent client
// results, or state that the company or its team is based anywhere but where it is
// registered (see the region pages). Name ChatGPT, Claude and Gemini; not Perplexity.
//
// GEO audience: professional firms and local businesses that grew on SEO (law firms,
// clinics, consultancies, real estate, accountants, agencies), not enterprise vendors.
// Examples in copy and visuals should be ones those owners recognise.
//
// layout: 'showcase' pages are rendered by renderShowcase() in lib/seo.js in the
// homepage's visual language (statement hero, tiles, method cards), not the long-form shell.

const SERVICES = [
    {
        slug: 'generative-engine-optimization',
        layout: 'showcase',
        serviceType: 'Generative engine optimization (GEO) / AI search optimization',
        countries: ['SA', 'AE', 'QA', 'KW', 'BH', 'OM', 'GR', 'CY', 'US'],
        caseStudies: ['dimosnet', 'majles', 'monks-flow'],
                measureImage: '/assets/services/geo-tracking.jpg',
        en: {
            title: 'GEO Agency: Get Recommended by ChatGPT, Claude & Gemini | Spaghetti',
            description: 'Generative engine optimization (GEO) for law firms, clinics, consultancies and every business that grew on search. Spaghetti gets you named and cited when clients ask ChatGPT, Claude, Gemini and Google AI Overviews who to choose, in English, Arabic and Greek.',
            eyebrow: 'Generative engine optimization (GEO)',
            h1: 'Be the name AI recommends.',
            lede: 'Your clients now ask ChatGPT, Claude and Gemini who to hire. We make your business the answer: named, cited and described correctly.',
            secondary: 'See what we measure',
            audienceLabel: 'Made for businesses that grew on search',
            audience: ['Law firms', 'Clinics', 'Consultancies', 'Real estate', 'Accountants', 'Agencies'],
            platformsLabel: 'Where your clients are asking',
            platforms: ['ChatGPT', 'Claude', 'Gemini', 'Google AI Overviews', 'Microsoft Copilot'],
            shift: {
                label: 'The shift',
                title: 'Search became a shortlist.',
                body: [
                    'Google shows ten links. An AI assistant reads them for your client and returns three names. If you are not one of them, the call goes to someone else.',
                    'Those names come from sources the assistant trusts: your website, reviews, directories, industry lists and press. GEO makes every one of them say the right thing about you.'
                ]
            },
            pillars: {
                label: 'What we do',
                title: 'Everything AI needs to recommend you.',
                body: 'Six workstreams. One number: how often you are named.',
                items: [
                    {
                        title: 'Visibility audit',
                        text: 'Where you stand today, on every assistant, in every market and language.',
                        points: ['Your client questions, mapped to services, cities and languages', 'Baseline mention rate and citation share against your competitors', 'The sources each assistant relies on, and what it gets wrong']
                    },
                    {
                        title: 'Technical foundation',
                        text: 'So every AI crawler can read every word.',
                        points: ['Every page readable by AI, in full', 'Crawler access set up for AI search and assistants', 'Fast, clean indexing in the search engines assistants draw on']
                    },
                    {
                        title: 'Entity and schema',
                        text: 'Tell machines exactly who you are, with no room to guess.',
                        points: ['Structured data that states what you are and what you offer', 'One consistent identity across every profile and listing', 'Your people and credentials connected to your business']
                    },
                    {
                        title: 'Answer-ready content',
                        text: 'Pages an assistant can quote in a single passage.',
                        points: ['Answer-first pages for the questions clients ask', 'Pages by service, city and language, including Arabic and Greek', 'Coverage of the follow-up questions assistants ask next']
                    },
                    {
                        title: 'Reviews, listings, citations',
                        text: 'The third-party sources assistants trust more than your own site.',
                        points: ['Google Business Profile, complete and current', 'Genuine reviews where your clients look', 'Mentions on the directories and lists assistants cite']
                    },
                    {
                        title: 'Accuracy and tracking',
                        text: 'Know what AI says about you, and fix what it gets wrong.',
                        points: ['Monthly runs of your questions across the major assistants', 'Wrong facts traced to their source and fixed there', 'Visits and enquiries sent by AI, tracked in your analytics']
                    }
                ]
            },
            measure: {
                label: 'Measurement',
                title: 'Measured in answers. Not in rankings.',
                body: 'Every month, the same client questions on every major assistant, scored on four numbers and tied back to real visits and enquiries.',
                points: ['Mention rate: how often you are named', 'Citation share: your links against competitors\'', 'Position: recommended first, listed, or missing', 'Accuracy: whether the facts are right', 'AI referrals: the visits and enquiries AI sends'],
                alt: 'A monthly report: four client questions checked across ChatGPT, Claude and Gemini, showing where the business is recommended, cited or not named.'
            },
            method: {
                label: 'How it runs',
                title: 'Foundation first. Then it compounds.',
                steps: [
                    { flag: 'Weeks 1–2', title: 'Audit', text: 'Agree the client questions that matter. Run the baseline across assistants, cities and languages.' },
                    { flag: 'Weeks 2–6', title: 'Foundation', text: 'Make your site readable to AI, with the plain facts about what you do and who you serve.' },
                    { flag: 'Month 2 on', title: 'Answers and authority', text: 'Publish answers to priority questions. Build up the reviews and listings assistants cite.' },
                    { flag: 'Monthly', title: 'Measure and compound', text: 'Re-run the questions, report your share of answers, and focus where it moves the number most.' }
                ]
            },
            why: {
                label: 'Why us',
                title: 'Built by engineers who build AI.',
                body: [
                    'GEO is usually sold as SEO with a new name. Underneath, it is engineering: how a model retrieves, ranks and quotes its sources. We build that retrieval for a living, and our team has delivered AI for Meta, Google and Amazon.',
                    'For Dimosnet, we made years of Greek legal commentary AI-native. It is now retrieved and cited accurately for more than 300 municipalities.'
                ]
            },
            specs: {
                label: 'At a glance',
                title: 'What a GEO programme includes.',
                rows: [
                    ['Assistants', 'ChatGPT · Claude · Gemini · Google AI Overviews · Microsoft Copilot'],
                    ['Foundations', 'AI-readable site · Structured data · AI crawler access · Entity profiles'],
                    ['Content and authority', 'Answer-ready pages · Reviews · Directories and lists'],
                    ['Languages', 'English · Arabic · Greek'],
                    ['Metrics', 'Mention rate · Citation share · Position in the answer · Accuracy · AI-sent enquiries'],
                    ['Reporting', 'Monthly report with next actions · Progress against your baseline']
                ]
            },
            casesTitle: 'Work by the same team.',
            faqTitle: 'Questions owners ask us.',
            faq: [
                { question: 'What is generative engine optimization (GEO)?', answer: 'GEO is the work of getting your business named and cited in the answers of AI assistants such as ChatGPT, Claude, Gemini and Google AI Overviews. SEO earns a place in a list of links; GEO earns a place in the answer itself. It is also called AEO (answer engine optimization) or AI search optimization.' },
                { question: 'We already do SEO. Do we still need GEO?', answer: 'Keep the SEO: most assistants search the web before they answer, so it still feeds them. GEO adds what assistants need on top: pages they can read in full, plain facts about who you are and what you offer, answers to the full questions clients ask, and consistent reviews and listings. Ranking well and being recommended are now different things.' },
                { question: 'How do I get my business recommended by ChatGPT?', answer: 'ChatGPT search leans on the Bing index and on sources it trusts, such as reviews, directories and published lists. Make sure your site is indexed in Bing and readable by OpenAI\'s crawlers, state your services and locations plainly, and earn mentions on the sites ChatGPT cites for your field and city. We do all of this and measure the result.' },
                { question: 'How do I get my business recommended by Claude?', answer: 'Claude searches the web when a question needs current information, and favours sources that state facts clearly and agree with each other. Allow Anthropic\'s crawlers, publish plain answers about what you do and where you serve, and keep your listings and reviews consistent. We track Claude alongside ChatGPT and Gemini every month.' },
                { question: 'How do you measure GEO?', answer: 'A fixed set of client questions, run every month on ChatGPT, Claude, Gemini and Google AI Overviews, scored on four numbers: mention rate (how often you are named), citation share (how often your pages are the cited source), position (recommended first, listed, or missing) and accuracy. We tie those to the visits and enquiries AI sends you.' },
                { question: 'What if AI describes my business inaccurately?', answer: 'It is common, and usually traceable: an outdated directory listing, an old article, or a page that never states the fact clearly. We find the source the assistant relies on, correct it there, and confirm the answer has changed.' },
                { question: 'Should we let AI crawlers access our site?', answer: 'Yes, the ones that power answers. OpenAI, Anthropic, Google and Microsoft each run crawlers for search and for model training, and they are controlled separately. Blocking the wrong one can make you invisible in ChatGPT or Claude without anyone noticing. We set this up as part of the technical foundation, and help you decide on training access.' },
                { question: 'Does schema markup help with AI search?', answer: 'It removes guesswork. Structured data tells crawlers exactly what kind of business you are, what you offer and where, so assistants are more likely to describe you correctly. It supports good content and reviews; it does not replace them.' },
                { question: 'Do you offer GEO in Saudi Arabia, the UAE and Greece?', answer: 'Yes. We work with businesses across the Gulf and Greece, in English, Arabic and Greek, because assistants answer an Arabic or Greek question mostly from Arabic or Greek sources. Our Gulf work is led from Riyadh.' },
                { question: 'How long does GEO take to work?', answer: 'Questions that name your business usually improve within weeks, once your pages are re-crawled. Questions like "best dental clinic near me" take longer, often a few months, because they depend on reviews and third-party sources. We measure both from the first month.' },
                { question: 'Can you guarantee we appear in ChatGPT?', answer: 'No one honestly can: assistants change their answers and their sources. What we commit to is the work that drives it, and a monthly measurement of how often you are named, so you can judge the return yourself.' }
            ],
            ctaTitle: 'Find out who AI recommends instead of you.',
            ctaBody: 'In a free AI Discovery & Strategy, we put your clients\' questions to the major assistants, show you who gets recommended today, and give you a written plan to become the answer.'
        },
        ar: {
            title: 'تحسين الظهور في محركات الذكاء الاصطناعي (GEO): اجعل ChatGPT وClaude وGemini ترشح نشاطك | Spaghetti',
            description: 'تحسين الظهور في محركات الذكاء الاصطناعي (GEO) لمكاتب المحاماة والعيادات والاستشارات وكل نشاط نما عبر البحث. تجعل Spaghetti اسمك يُذكر ويُستشهد به عندما يسأل العملاء ChatGPT وClaude وGemini عمّن يختارون، بالعربية والإنجليزية.',
            eyebrow: 'تحسين الظهور في محركات الذكاء الاصطناعي (GEO)',
            h1: 'كن الاسم الذي يرشحه الذكاء الاصطناعي.',
            lede: 'يسأل عملاؤك اليوم ChatGPT وClaude وGemini عمّن يتعاملون معه. نجعل نشاطك هو الإجابة: يُذكر اسمه، ويُستشهد به، ويُوصف بدقة.',
            secondary: 'ماذا نقيس',
            audienceLabel: 'مصمم للأنشطة التي نمت عبر البحث',
            audience: ['مكاتب المحاماة', 'العيادات', 'الاستشارات', 'العقارات', 'المحاسبة', 'الوكالات'],
            platformsLabel: 'حيث يسأل عملاؤك',
            platforms: ['ChatGPT', 'Claude', 'Gemini', 'Google AI Overviews', 'Microsoft Copilot'],
            shift: {
                label: 'التحول',
                title: 'البحث أصبح قائمة قصيرة.',
                body: [
                    'يعرض Google عشرة روابط. أما المساعد الذكي فيقرؤها نيابة عن عميلك ويعيد إليه ثلاثة أسماء. إن لم تكن بينها، يذهب الاتصال إلى غيرك.',
                    'تأتي هذه الأسماء من مصادر يثق بها المساعد: موقعك، والتقييمات، والأدلة، والقوائم القطاعية، والصحافة. وGEO يجعل كل مصدر منها يقول الشيء الصحيح عنك.'
                ]
            },
            pillars: {
                label: 'ماذا نفعل',
                title: 'كل ما يحتاجه الذكاء الاصطناعي ليرشحك.',
                body: 'ستة مسارات عمل. ورقم واحد: كم مرة يُذكر اسمك.',
                items: [
                    {
                        title: 'تدقيق الظهور',
                        text: 'أين تقف اليوم، على كل مساعد، في كل سوق ولغة.',
                        points: ['أسئلة عملائك مرتبطة بخدماتك ومدنك ولغاتك', 'قياس أولي لمعدل الذكر وحصة الاستشهاد مقارنة بمنافسيك', 'المصادر التي يعتمد عليها كل مساعد، وما يخطئ فيه']
                    },
                    {
                        title: 'الأساس التقني',
                        text: 'لتصل كل كلمة إلى برامج زحف الذكاء الاصطناعي.',
                        points: ['كل صفحة مقروءة للذكاء الاصطناعي بالكامل', 'إعداد وصول برامج الزحف للبحث والمساعدات الذكية', 'فهرسة سريعة ونظيفة في محركات البحث التي تعتمد عليها المساعدات']
                    },
                    {
                        title: 'الكيان والبيانات المنظمة',
                        text: 'أخبر الآلات بدقة من أنت، دون مجال للتخمين.',
                        points: ['بيانات منظمة توضح ما أنت وماذا تقدم', 'هوية موحّدة في كل ملف وإدراج', 'ربط فريقك ومؤهلاته بنشاطك']
                    },
                    {
                        title: 'محتوى جاهز للإجابة',
                        text: 'صفحات يستطيع المساعد أن يقتبس منها في فقرة واحدة.',
                        points: ['صفحات تبدأ بالإجابة عن أسئلة العملاء', 'صفحات حسب الخدمة والمدينة واللغة، بالعربية أيضًا', 'تغطية الأسئلة المتفرعة التي يطرحها المساعد بعد ذلك']
                    },
                    {
                        title: 'التقييمات والإدراجات والاستشهادات',
                        text: 'المصادر الخارجية التي تثق بها المساعدات أكثر من موقعك.',
                        points: ['ملف Google التجاري، مكتمل ومحدّث', 'تقييمات حقيقية حيث يبحث عملاؤك', 'ذكر في الأدلة والقوائم التي تستشهد بها المساعدات']
                    },
                    {
                        title: 'الدقة والمتابعة',
                        text: 'اعرف ما يقوله الذكاء الاصطناعي عنك، وصحّح ما يخطئ فيه.',
                        points: ['تشغيل شهري لأسئلتك على المساعدات الرئيسية', 'تتبع المعلومات الخاطئة إلى مصدرها وتصحيحها هناك', 'الزيارات والطلبات القادمة من الذكاء الاصطناعي في أدوات التحليل لديك']
                    }
                ]
            },
            measure: {
                label: 'القياس',
                title: 'نقيسه بالإجابات. لا بترتيب البحث.',
                body: 'كل شهر، أسئلة العملاء نفسها على كل مساعد رئيسي، تُقاس بأربعة أرقام وتُربط بالزيارات والطلبات الفعلية.',
                points: ['معدل الذكر: كم مرة يُذكر اسمك', 'حصة الاستشهاد: روابطك مقارنة بالمنافسين', 'الموقع: مُرشَّح أولاً، أو مذكور، أو غائب', 'الدقة: هل المعلومات صحيحة', 'الإحالات من الذكاء الاصطناعي: الزيارات والطلبات التي يرسلها'],
                alt: 'تقرير شهري: أربعة أسئلة لعملاء يُتحقق منها على ChatGPT وClaude وGemini، يوضح أين يُرشَّح النشاط أو يُستشهد به أو لا يُذكر.'
            },
            method: {
                label: 'كيف يسير العمل',
                title: 'الأساس أولاً. ثم تتراكم النتائج.',
                steps: [
                    { flag: 'الأسبوع 1–2', title: 'التدقيق', text: 'نتفق على أسئلة العملاء المهمة، ونقيس نقطة البداية عبر المساعدات والمدن واللغات.' },
                    { flag: 'الأسبوع 2–6', title: 'الأساس', text: 'نجعل موقعك مقروءًا للذكاء الاصطناعي، بحقائق واضحة عمّا تقدمه ولمن.' },
                    { flag: 'من الشهر الثاني', title: 'الإجابات والسمعة', text: 'ننشر إجابات للأسئلة ذات الأولوية، ونبني التقييمات والإدراجات التي تستشهد بها المساعدات.' },
                    { flag: 'شهريًا', title: 'القياس والتراكم', text: 'نعيد طرح الأسئلة، ونقدم تقرير حصتك من الإجابات، ونركز حيث يتحرك الرقم أكثر.' }
                ]
            },
            why: {
                label: 'لماذا نحن',
                title: 'يبنيه مهندسون يبنون الذكاء الاصطناعي.',
                body: [
                    'تُباع خدمات GEO عادةً على أنها SEO باسم جديد. لكنها في جوهرها هندسة: كيف يسترجع النموذج مصادره ويرتبها ويقتبس منها. نحن نبني هذا الاسترجاع، وقدّم فريقنا حلول الذكاء الاصطناعي لـ Meta وGoogle وAmazon.',
                    'ولأننا نبني بالعربية أولاً، كما في منصة Majles، نعرف أن المساعد يجيب عن السؤال العربي غالبًا من مصادر عربية، فنكتب لها ونبني لها.'
                ]
            },
            specs: {
                label: 'نظرة سريعة',
                title: 'ما يتضمنه برنامج GEO.',
                rows: [
                    ['المساعدات', 'ChatGPT · Claude · Gemini · Google AI Overviews · Microsoft Copilot'],
                    ['الأساسيات', 'موقع يقرؤه الذكاء الاصطناعي · بيانات منظمة · وصول برامج الزحف · ملفات الكيان'],
                    ['المحتوى والسمعة', 'صفحات جاهزة للإجابة · التقييمات · الأدلة والقوائم'],
                    ['اللغات', 'العربية · الإنجليزية · اليونانية'],
                    ['المقاييس', 'معدل الذكر · حصة الاستشهاد · الموقع في الإجابة · الدقة · الطلبات القادمة من الذكاء الاصطناعي'],
                    ['التقارير', 'تقرير شهري بالخطوات التالية · التقدم مقارنة بنقطة البداية']
                ]
            },
            casesTitle: 'من أعمال الفريق نفسه.',
            faqTitle: 'أسئلة يطرحها علينا أصحاب الأعمال.',
            faq: [
                { question: 'ما هو تحسين محركات الإجابة التوليدية (GEO)؟', answer: 'هو العمل على أن يُذكر اسم نشاطك ويُستشهد به في إجابات المساعدات الذكية مثل ChatGPT وClaude وGemini وGoogle AI Overviews. تحسين محركات البحث (SEO) يمنحك مكانًا في قائمة روابط، أما GEO فيمنحك مكانًا في الإجابة نفسها.' },
                { question: 'نحن نعمل على SEO بالفعل. هل ما زلنا نحتاج GEO؟', answer: 'استمر في SEO، فمعظم المساعدات تبحث في الإنترنت قبل أن تجيب. ويضيف GEO ما تحتاجه المساعدات فوق ذلك: صفحات تُقرأ كاملة، وحقائق واضحة عنك وعن خدماتك، وإجابات للأسئلة الكاملة التي يطرحها العملاء، وتقييمات وإدراجات متسقة. الظهور في البحث والترشيح أصبحا أمرين مختلفين.' },
                { question: 'كيف أجعل ChatGPT يرشح نشاطي؟', answer: 'يعتمد بحث ChatGPT على فهرس Bing وعلى مصادر يثق بها مثل التقييمات والأدلة والقوائم المنشورة. تأكد من فهرسة موقعك في Bing وإتاحته لبرامج الزحف من OpenAI، واذكر خدماتك ومواقعك بوضوح، واحصل على ذكر في المواقع التي يستشهد بها ChatGPT لمجالك ومدينتك. نحن نقوم بكل ذلك ونقيس النتيجة.' },
                { question: 'كيف أجعل Claude يرشح نشاطي؟', answer: 'يبحث Claude في الإنترنت عندما يحتاج السؤال إلى معلومات حديثة، ويفضل المصادر التي تذكر الحقائق بوضوح وتتفق فيما بينها. اسمح لبرامج الزحف من Anthropic، وانشر إجابات واضحة عمّا تقدمه وأين تخدم، وحافظ على اتساق إدراجاتك وتقييماتك. ونتابع Claude إلى جانب ChatGPT وGemini كل شهر.' },
                { question: 'كيف تقيسون نتائج GEO؟', answer: 'مجموعة ثابتة من أسئلة العملاء نطرحها كل شهر على ChatGPT وClaude وGemini وGoogle AI Overviews، وتُقاس بأربعة أرقام: معدل الذكر (كم مرة يُذكر اسمك)، وحصة الاستشهاد (كم مرة تكون صفحاتك المصدر المُستشهد به)، والموقع (مُرشَّح أولاً، أو مذكور، أو غائب)، والدقة. ونربطها بالزيارات والطلبات التي يرسلها إليك الذكاء الاصطناعي.' },
                { question: 'ماذا لو وصف الذكاء الاصطناعي نشاطي بشكل خاطئ؟', answer: 'هذا شائع، وغالبًا يمكن تتبعه: إدراج قديم في دليل، أو مقال قديم، أو صفحة لا تذكر المعلومة بوضوح. نجد المصدر الذي يعتمد عليه المساعد ونصححه هناك، ثم نتأكد من تغيّر الإجابة.' },
                { question: 'هل نسمح لبرامج زحف الذكاء الاصطناعي بالوصول إلى موقعنا؟', answer: 'نعم، للبرامج التي تصنع الإجابات. تشغّل OpenAI وAnthropic وGoogle وMicrosoft برامج زحف للبحث وأخرى لتدريب النماذج، ويُتحكم في كل منها بشكل منفصل. وحظر البرنامج الخطأ قد يخفيك من ChatGPT أو Claude دون أن يلاحظ أحد. نضبط ذلك ضمن الأساس التقني، ونساعدك في قرار السماح بالتدريب.' },
                { question: 'هل تساعد البيانات المنظمة (Schema) في البحث بالذكاء الاصطناعي؟', answer: 'إنها تزيل التخمين. تخبر البيانات المنظمة برامج الزحف بدقة بنوع نشاطك وما تقدمه وأين، فيصبح المساعد أقرب إلى وصفك بشكل صحيح. إنها تدعم المحتوى الجيد والتقييمات، ولا تحل محلها.' },
                { question: 'هل تقدمون GEO في السعودية والإمارات؟', answer: 'نعم. نعمل مع الأنشطة في السعودية ودول الخليج بالعربية والإنجليزية، لأن المساعدات تجيب عن السؤال العربي غالبًا من مصادر عربية. ويقود فريقنا أعمال الخليج من الرياض.' },
                { question: 'كم يستغرق ظهور النتائج؟', answer: 'تتحسن الأسئلة التي تذكر اسم نشاطك عادةً خلال أسابيع بعد إعادة الزحف إلى صفحاتك. أما أسئلة مثل «أفضل عيادة أسنان قريبة مني» فتستغرق وقتًا أطول، غالبًا بضعة أشهر، لأنها تعتمد على التقييمات والمصادر الخارجية. ونقيس الاثنين من الشهر الأول.' },
                { question: 'هل تضمنون ظهورنا في ChatGPT؟', answer: 'لا أحد يستطيع ذلك بصدق، فالمساعدات تغيّر إجاباتها ومصادرها. ما نلتزم به هو العمل الذي يصنع النتيجة، وقياس شهري لعدد مرات ذكر اسمك، لتحكم على العائد بنفسك.' }
            ],
            ctaTitle: 'اعرف من يرشحه الذكاء الاصطناعي بدلاً منك.',
            ctaBody: 'في جلسة الاستكشاف والاستراتيجية المجانية، نطرح أسئلة عملائك على المساعدات الرئيسية، ونريك من يُرشَّح اليوم، ونسلمك خطة مكتوبة لتصبح أنت الإجابة.'
        }
    }
];

module.exports = { SERVICES };
