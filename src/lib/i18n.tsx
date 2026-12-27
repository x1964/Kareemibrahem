"use client";

import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from "react";
import { ScrollTrigger } from "@/lib/gsap";

export type Locale = "en" | "ar";

type Dictionary = {
  nav: { work: string; about: string; expertise: string; journey: string; contact: string };
  hero: {
    intro: string;
    lines: string[];
    description: string;
    work: string;
    talk: string;
    cv: string;
    badge: string;
    available: string;
    stack: string;
    scroll: string;
  };
  about: {
    eyebrow: string;
    title: ReactNode;
    headline: [string, string, string];
    chapters: string[];
    since: string;
    paragraphs: string[];
    facts: { location: string; focus: string; education: string; languages: string };
    values: string[];
    quote: string;
  };
  work: { eyebrow: string; title: ReactNode; description: string; study: string; view: string };
  expertise: {
    eyebrow: string;
    title: ReactNode;
    headline: [string, string];
    description: string;
    blurbs: string[];
    note: string;
    close: string;
  };
  process: {
    aria: string;
    /** W row: the question shows first, then `rest` completes it on scroll. */
    what: { question: string; rest: string; end: string };
    how: string;
    why: [string, string];
    mark: string;
    /** First CTA line split in two around the phone icon. */
    call: [string, string];
    /** Second CTA line, rendered as outlined text so its dots can land on scroll. */
    callSub: string;
    callAria: string;
    /** Accessible label for the handset icon that silences the ringtone. */
    stopRing: string;
  };
  journey: {
    eyebrow: string;
    title: ReactNode;
    headline: [string, string];
    chapterLabel: string;
    scrollHint: string;
    marks: [string, string, string, string];
  };
  contact: {
    eyebrow: string;
    title: ReactNode;
    headline: [string, string];
    questionnaire: string;
    elsewhere: string;
    openTo: string;
    openText: string;
    send: string;
    email: string;
    copy: string;
    copied: string;
  };
  footer: {
    navigate: string;
    work: string;
    contact: string;
    rights: string;
    top: string;
    marquee: string;
  };
  form: {
    name: string;
    namePlaceholder: string;
    email: string;
    message: string;
    messagePlaceholder: string;
    send: string;
    sending: string;
    sent: string;
    mailto: string;
    required: string;
    invalidEmail: string;
    failed: string;
    delivered: string;
    fallback: string;
    preferEmail: string;
  };
  project: {
    back: string;
    visit: string;
    stack: string;
    status: string;
    builtBy: string;
    objectives: string;
    responsibilities: string;
    features: string;
    previous: string;
    next: string;
    placeholder: string;
  };
  notFound: { code: string; title: string; body: string; back: string };
  assistant: {
    launcher: string;
    openLabel: string;
    close: string;
    title: string;
    subtitle: string;
    greeting: string;
    suggestions: string[];
    placeholder: string;
    send: string;
    you: string;
    clear: string;
    error: string;
    offline: string;
    disclaimer: string;
    newChat: string;
    welcome: string;
    voiceStart: string;
    voiceStop: string;
    voiceListening: string;
    voiceUnsupported: string;
    voiceDenied: string;
    voiceError: string;
    voiceReplyOn: string;
    voiceReplyOff: string;
    voiceSpeakWelcome: string;
    contextViewing: string;
    contextCaseStudy: string;
    agentAskAbout: string;
    agentAskCta: string;
    agentDismiss: string;
    helloBubble: string;
    helloCta: string;
  };
  folders: {
    aria: string;
    open: string;
    tools: { title: string; aria: string };
    projects: { title: string; subtitle: string; alt: string; peek: string };
    results: { title: string; subtitle: string; peek: string; aria: string };
    idea: { title: string; subtitle: string; peek: string; aria: string };
  };
  showcase: {
    aria: string;
    intro: string;
    features: { title: string; body: string }[];
    servicesAria: string;
    services: { title: string; subtitle: string }[];
  };
  toggle: string;
};

const en: Dictionary = {
  nav: { work: "Work", about: "About", expertise: "Expertise", journey: "Journey", contact: "Contact" },
  hero: {
    intro: "Full-Stack Developer",
    lines: ["I build digital products", "that turn ideas", "into reality."],
    description: "Self-taught developer focused on modern web applications, thoughtful digital experiences, and AI-powered products.",
    work: "Explore Selected Work",
    talk: "Let's Talk",
    cv: "CV",
    badge: "Open to opportunities · Let's talk ·",
    available: "Available for new projects",
    stack: "Full-stack · Product · AI experiences",
    scroll: "Scroll to explore",
  },
  about: {
    eyebrow: "About",
    title: <>Self-taught, <span className="text-accent">product-minded</span>,<br className="hidden sm:block" /> always building.</>,
    headline: ["Self-taught,", "product-minded,", "always building."],
    chapters: ["The start", "The whole product", "AI-powered"],
    since: "Building since 2020",
    paragraphs: [
      "I'm Kareem — a self-taught developer who has been building web applications since 2020. I learned by doing: shipping real products, breaking things, fixing them, and iterating until they worked.",
      "That path led me to full-stack engineering — designing databases, building APIs, and crafting interfaces that feel considered. I care about the whole product, not just the code: how it loads, how it reads, and whether it solves the problem.",
      "Recently that has meant AI-powered products — taking models like Gemini and turning them into study tools people can actually use. I continuously improve my technical depth while keeping a bias toward shipping.",
    ],
    facts: { location: "Location", focus: "Focus", education: "Education", languages: "Languages" },
    values: ["Egypt", "Full-stack web products", "Secondary school — class of 2028", "Arabic native · English B2"],
    quote: "The best way to learn is to build something real.",
  },
  work: {
    eyebrow: "Selected Work",
    title: <>Products I&apos;ve <span className="text-accent">designed</span> &amp; <span className="text-accent">built</span>.</>,
    description: "A selection of projects spanning client work, AI-powered products, and community platforms — each taken from idea to deployed product.",
    study: "Case study",
    view: "View project",
  },
  expertise: {
    eyebrow: "Technical Expertise",
    title: <>The tools I reach for, <span className="text-accent">and why.</span></>,
    headline: ["The tools I reach for,", "and why."],
    description: "A practical stack refined through shipped products — deep enough to own a feature end-to-end, broad enough to choose the right tool.",
    blurbs: [
      "Fast, responsive interfaces built with care.",
      "Clear logic and dependable APIs.",
      "Structured data that stays fast and reliable.",
      "A tidy workflow from first line to deploy.",
      "Security, testing, and practical AI.",
    ],
    note: "* Proficiency reflects hands-on product work — this is a working stack, not a list of every technology I've touched.",
    close: "Close",
  },
  process: {
    aria: "What will we do, and how?",
    what: { question: "What", rest: "will we do", end: "?" },
    how: "How?",
    why: ["Why waste", "time"],
    mark: "?",
    call: ["Call me", "now"],
    callSub: "and let's dot the i's.",
    callAria: "Call me now — jump to the contact section",
    stopRing: "Stop the ringtone",
  },
  journey: {
    eyebrow: "Journey & Education",
    title: <>How I got <span className="text-accent">here.</span></>,
    headline: ["How I got", "here."],
    chapterLabel: "Chapter",
    scrollHint: "Scroll to follow the journey",
    marks: ["2020", "Present", "2028", "AR · EN"],
  },
  contact: {
    eyebrow: "Contact",
    title: <>Have an idea?<br /><span className="text-accent">Let&apos;s build it.</span></>,
    headline: ["Have an idea?", "Let's build it."],
    questionnaire: "Or take the quick project questionnaire",
    elsewhere: "Elsewhere",
    openTo: "Currently open to",
    openText: "Freelance projects, software engineering internships, and interesting collaborations.",
    send: "Send a message",
    email: "Email",
    copy: "Copy",
    copied: "Copied",
  },
  footer: {
    navigate: "Navigate",
    work: "Selected Work",
    contact: "Contact",
    rights: "All rights reserved.",
    top: "Back to top",
    marquee: "Available for new projects · Full-stack development · AI-powered products ·",
  },
  form: {
    name: "Name", namePlaceholder: "Your name", email: "Email", message: "Message",
    messagePlaceholder: "Tell me about the project, role, or opportunity…", send: "Send message",
    sending: "Sending…", sent: "Message sent — I'll reply soon.", mailto: "Your email client should open now.",
    required: "Please fill in all fields.", invalidEmail: "Please enter a valid email address.",
    failed: "Something went wrong. Please email me directly instead.", delivered: "Messages are delivered directly to my inbox.",
    fallback: "Email delivery isn't configured on this deployment — the form opens your email client instead.",
    preferEmail: "Prefer email?",
  },
  project: {
    back: "All work",
    visit: "Visit website",
    stack: "Stack",
    status: "Status",
    builtBy: "Built by",
    objectives: "Objectives",
    responsibilities: "My responsibilities",
    features: "Features",
    previous: "Previous",
    next: "Next",
    placeholder: "Placeholder visuals — replace with real screenshots when available.",
  },
  notFound: {
    code: "404",
    title: "This page doesn't exist.",
    body: "The link may be broken, or the page may have moved.",
    back: "Back to home",
  },
  assistant: {
    launcher: "Ask AI",
    openLabel: "Open Kareem's AI assistant",
    close: "Close assistant",
    title: "Kareem's AI Assistant",
    subtitle: "AI-powered · knows this portfolio",
    greeting: "Hello. I'm Kareem's AI assistant. Ask me about his experience, projects, technical stack, or the best way to get in touch — type a message or use the microphone to speak with me.",
    suggestions: [
      "What's your tech stack?",
      "Show me your best projects",
      "How do you use AI?",
      "How can I contact you?",
    ],
    placeholder: "Ask about experience or projects…",
    send: "Send message",
    you: "You",
    clear: "New chat",
    error: "The assistant couldn't respond right now. Please try again or email Kareem directly.",
    offline: "Local mode",
    disclaimer: "AI can make mistakes — verify important details.",
    newChat: "Start a new chat",
    welcome: "Welcome to Kareem's portfolio. I'm his AI assistant, and I'm glad to tell you about his work, skills, and how to reach him. You can type a question or tap the microphone to talk by voice.",
    voiceStart: "Ask by voice",
    voiceStop: "Stop listening",
    voiceListening: "Listening… speak now",
    voiceUnsupported: "Voice input isn't supported in this browser. Try Chrome, Edge, or Safari.",
    voiceDenied: "Microphone access is blocked. Allow it from your browser settings to talk to the assistant.",
    voiceError: "Couldn't hear you clearly — please try again.",
    voiceReplyOn: "Voice replies on",
    voiceReplyOff: "Voice replies off",
    voiceSpeakWelcome: "Play welcome message",
    contextViewing: "Viewing now: {name}",
    contextCaseStudy: "Case study: {name}",
    agentAskAbout: "Any questions about {name}?",
    agentAskCta: "Ask me about it",
    agentDismiss: "Dismiss suggestion",
    helloBubble: "Hi! I'm Kareem's AI assistant — ask me about his work, stack, or how to reach him.",
    helloCta: "Start a chat",
  },
  folders: {
    aria: "Explore by folder",
    open: "Open folder",
    tools: {
      title: "The tools I build with.",
      aria: "Explore my technical expertise",
    },
    projects: {
      title: "Projects",
      subtitle: "Open the folder — see the details.",
      alt: "Preview of a client project — history learning platform",
      peek: "Solutions that fit your business",
    },
    results: {
      title: "4 shipped projects",
      subtitle: "Building trust, project by project.",
      peek: "Solutions that fit your business",
      aria: "See the shipped projects",
    },
    idea: {
      title: "Got an idea?",
      subtitle: "Start your project with me.",
      peek: "Discover the solutions",
      aria: "Start your project",
    },
  },
  showcase: {
    aria: "What I build",
    intro: "From idea to product.",
    features: [
      {
        title: "Web that fits your idea.",
        body: "Fast sites and platforms, from first visit to final step. A clear experience with details that make it easier to use.",
      },
      {
        title: "Every part in its place.",
        body: "Connected, scalable interfaces. We handle the complexity behind the scenes so what is in front stays simple.",
      },
      {
        title: "A feel you can sense.",
        body: "Apps that bring design, motion, and responsiveness together — making every interaction clear and natural.",
      },
      {
        title: "Ready for what's next.",
        body: "Systems and automation that connect your work and cut repetition. A structure that grows with your needs.",
      },
    ],
    servicesAria: "Services",
    services: [
      { title: "Web", subtitle: "Web development" },
      { title: "Automation", subtitle: "Workflow automation" },
      { title: "High performance", subtitle: "Speed & performance" },
      { title: "Build", subtitle: "Solution architecture" },
      { title: "AI", subtitle: "Artificial intelligence" },
    ],
  },
  toggle: "العربية",
};

const ar: Dictionary = {
  nav: { work: "الأعمال", about: "نبذة", expertise: "مهاراتي", journey: "الرحلة", contact: "تواصل" },
  hero: {
    intro: "مطور واجهات خلفية وأمامية",
    lines: ["أبني منتجات رقمية", "تحوّل الأفكار", "إلى واقع."],
    description: "مطور تعلّمت العمل ذاتيًا، أركّز على بناء تطبيقات ويب حديثة وتجارب رقمية مدروسة ومنتجات مدعومة بالذكاء الاصطناعي.",
    work: "استكشف أعمالي",
    talk: "لنتحدث",
    cv: "السيرة",
    badge: "مستعد لفرص جديدة · لنتحدث ·",
    available: "متاح لمشاريع جديدة",
    stack: "تطوير متكامل · منتجات · ذكاء اصطناعي",
    scroll: "مرر للاستكشاف",
  },
  about: {
    eyebrow: "نبذة عني",
    title: <>مطور ذاتي، <span className="text-accent">تفكير منتجي</span>,<br className="hidden sm:block" /> وشغف دائم بالبناء.</>,
    headline: ["مطور ذاتي،", "تفكير منتجي،", "وشغف دائم بالبناء."],
    chapters: ["البداية", "المنتج كاملًا", "الذكاء الاصطناعي"],
    since: "أبني منذ 2020",
    paragraphs: [
      "أنا كريم، مطور تعلّمت العمل ذاتيًا وأبني تطبيقات الويب منذ عام 2020. تعلّمت بالممارسة: إطلاق منتجات حقيقية، تجربة الأخطاء، إصلاحها، والتحسين حتى تصبح جاهزة للاستخدام.",
      "قادني هذا الطريق إلى هندسة التطوير المتكامل، من تصميم قواعد البيانات وبناء واجهات APIs إلى صياغة تجربة مستخدم مدروسة. أهتم بالمنتج كاملًا، ليس بالكود فقط: سرعته، وضوحه، وقدرته على حل المشكلة.",
      "تطورت رحلتي مؤخرًا نحو المنتجات المدعومة بالذكاء الاصطناعي، وتحويل نماذج مثل Gemini إلى أدوات تعلم حقيقية. أواصل تطوير مهاراتي التقنية مع الحفاظ على عقلية التقدّم والإنجاز.",
    ],
    facts: { location: "الموقع", focus: "التخصص", education: "التعليم", languages: "اللغات" },
    values: ["مصر", "منتجات ويب متكاملة", "التعليم الثانوي — دفعة 2028", "العربية لغة أم · الإنجليزية B2"],
    quote: "أفضل طريقة للتعلّم هي بناء شيء حقيقي.",
  },
  work: {
    eyebrow: "أعمال مختارة",
    title: <>منتجات <span className="text-accent">صممتها</span> و<span className="text-accent">طورتها</span>.</>,
    description: "مجموعة من المشاريع في عملاء حقيقيين ومنتجات ذكاء اصطناعي ومنصات مجتمعية، بدأت من الفكرة ووصلت إلى إطلاق كامل.",
    study: "دراسة حالة",
    view: "عرض المشروع",
  },
  expertise: {
    eyebrow: "الخبرات التقنية",
    title: <>الأدوات التي أستخدمها، <span className="text-accent">ولماذا؟</span></>,
    headline: ["الأدوات التي أستخدمها،", "ولماذا؟"],
    description: "مكدس تقني عملي صقلته مشروعات حقيقية؛ واسع بما يكفي لاختيار الأدوات المناسبة، وعميق بما يكفي لإدارة الميزة كاملًا.",
    blurbs: [
      "واجهات سريعة ومتجاوبة مصممة بعناية.",
      "منطق واضح وواجهات API موثوقة.",
      "بيانات منظمة تبقى سريعة وموثوقة.",
      "سير عمل مرتب من أول سطر حتى النشر.",
      "أمان واختبارات وذكاء اصطناعي عملي.",
    ],
    note: "* تعكس الخبرات العمل العملي على المنتجات، وليست قائمة بكل التقنيات التي جرّبتها.",
    close: "إغلاق",
  },
  process: {
    aria: "هنعمل إيه وإزاي؟",
    what: { question: "إيــــــــــه؟", rest: "هنعمل", end: "" },
    how: "إزاي؟",
    why: ["ليه نضيــــــــع", "وقت"],
    mark: "؟",
    call: ["كلمني", "دلوقتي"],
    callSub: "ونحط النقط عالحروف.",
    callAria: "كلمني دلوقتي — انتقل إلى قسم التواصل",
    stopRing: "إيقاف رنة التليفون",
  },
  journey: {
    eyebrow: "الرحلة والتعليم",
    title: <>كيف وصلت إلى <span className="text-accent">هنا.</span></>,
    headline: ["كيف وصلت", "إلى هنا."],
    chapterLabel: "المحطة",
    scrollHint: "مرّر لتتابع الرحلة",
    marks: ["2020", "الحالي", "2028", "AR · EN"],
  },
  contact: {
    eyebrow: "تواصل معي",
    title: <>هل لديك فكرة؟<br /><span className="text-accent">لنحوّلها إلى واقع.</span></>,
    headline: ["هل لديك فكرة؟", "لنحوّلها إلى واقع."],
    questionnaire: "أو املأ استبيان سريع عن مشروعك",
    elsewhere: "روابط أخرى",
    openTo: "متاح حاليًا لـ",
    openText: "مشروعات الفريلانس، وتدريبات هندسة البرمجيات، والتعاونات المثيرة للاهتمام.",
    send: "أرسل رسالة",
    email: "البريد الإلكتروني",
    copy: "نسخ",
    copied: "تم النسخ",
  },
  footer: {
    navigate: "التنقل",
    work: "أعمال مختارة",
    contact: "تواصل",
    rights: "جميع الحقوق محفوظة.",
    top: "العودة للأعلى",
    marquee: "متاح لمشاريع جديدة · تطوير متكامل · منتجات مدعومة بالذكاء الاصطناعي ·",
  },
  form: {
    name: "الاسم", namePlaceholder: "اسمك", email: "البريد الإلكتروني", message: "الرسالة",
    messagePlaceholder: "اخبرني عن المشروع أو الفرصة…", send: "إرسال الرسالة",
    sending: "جارٍ الإرسال…", sent: "تم إرسال الرسالة — سأرد قريبًا.", mailto: "سيتم فتح تطبيق البريد الآن.",
    required: "يرجى تعبئة جميع الحقول.", invalidEmail: "يرجى إدخال بريد إلكتروني صحيح.",
    failed: "حدث خطأ ما. يرجى مراسلتي عبر البريد مباشرة.", delivered: "يتم تسليم الرسائل مباشرة إلى بريدي.",
    fallback: "خدمة البريد غير مفعّلة في هذا النشر — سيقوم النموذج بفتح تطبيق البريد لديك.",
    preferEmail: "تفضل البريد؟",
  },
  project: {
    back: "كل الأعمال",
    visit: "زيارة الموقع",
    stack: "التقنيات",
    status: "الحالة",
    builtBy: "بواسطة",
    objectives: "الأهداف",
    responsibilities: "مسؤولياتي",
    features: "المميزات",
    previous: "السابق",
    next: "التالي",
    placeholder: "صور توضيحية مؤقتة — تُستبدل بلقطات حقيقية عند توفرها.",
  },
  notFound: {
    code: "٤٠٤",
    title: "الصفحة غير موجودة.",
    body: "قد يكون الرابط غير صحيح أو أن الصفحة انتقلت.",
    back: "العودة للرئيسية",
  },
  assistant: {
    launcher: "اسأل الذكاء الاصطناعي",
    openLabel: "افتح مساعد كريم الذكي",
    close: "إغلاق المساعد",
    title: "مساعد كريم الذكي",
    subtitle: "مدعوم بالذكاء الاصطناعي · مُلمٌّ بتفاصيل هذا الملف",
    greeting: "أهلاً بك. أنا مساعد كريم الذكي. يمكنني إجابتك عن خبرات كريم ومهاراته ومشاريعه، أو إرشادك إلى أفضل طريقة للتواصل معه — اكتب رسالتك أو استخدم الميكروفون للتحدث معي صوتيًا.",
    suggestions: [
      "ما هي المهارات التقنية لكريم؟",
      "اعرض لي أبرز المشاريع",
      "كيف يستخدم كريم الذكاء الاصطناعي؟",
      "كيف يمكنني التواصل مع كريم؟",
    ],
    placeholder: "اكتب سؤالك عن الخبرات أو المشاريع…",
    send: "إرسال الرسالة",
    you: "أنت",
    clear: "محادثة جديدة",
    error: "تعذّر الاتصال بالمساعد الآن. يُرجى المحاولة مرة أخرى أو مراسلة كريم عبر البريد مباشرة.",
    offline: "وضع محلي",
    disclaimer: "قد يخطئ الذكاء الاصطناعي — يُرجى التحقق من التفاصيل المهمة.",
    newChat: "بدء محادثة جديدة",
    welcome: "أهلاً بك في بورتفوليو كريم. أنا مساعده الذكي، ويسعدني إجابتك عن أعماله ومهاراته أو إرشادك إلى طريقة التواصل معه. يمكنك كتابة سؤالك، أو الضغط على زر الميكروفون للتحدث معي صوتيًا.",
    voiceStart: "اسأل بالصوت",
    voiceStop: "إيقاف الاستماع",
    voiceListening: "جارٍ الاستماع… تحدث الآن",
    voiceUnsupported: "الإدخال الصوتي غير مدعوم في هذا المتصفح. يُرجى استخدام Chrome أو Edge أو Safari.",
    voiceDenied: "تم حظر الوصول إلى الميكروفون. يُرجى السماح به من إعدادات المتصفح للتحدث مع المساعد.",
    voiceError: "تعذّر سماعك بوضوح — يُرجى المحاولة مرة أخرى.",
    voiceReplyOn: "الردود الصوتية مُفعّلة",
    voiceReplyOff: "الردود الصوتية مُغلقة",
    voiceSpeakWelcome: "تشغيل رسالة الترحيب",
    contextViewing: "تستعرض الآن: {name}",
    contextCaseStudy: "دراسة حالة: {name}",
    agentAskAbout: "هل لديك سؤال عن {name}؟",
    agentAskCta: "اسألني عنه",
    agentDismiss: "إخفاء الاقتراح",
    helloBubble: "أهلاً! أنا مساعد كريم الذكي — اسألني عن أعماله أو مهاراته أو طريقة التواصل معه.",
    helloCta: "ابدأ المحادثة",
  },
  folders: {
    aria: "استكشف حسب المجلد",
    open: "افتح المجلد",
    tools: {
      title: "الأدوات اللي بنبني بيها.",
      aria: "استكشف مهاراتي التقنية",
    },
    projects: {
      title: "المشاريع",
      subtitle: "افتح الفولدر، شوف التفاصيل.",
      alt: "لمحة من مشروع عميل — منصة تعليمية",
      peek: "حلول تناسب أعمالك",
    },
    results: {
      title: "٤ مشاريع منشورة",
      subtitle: "نبني الثقة، مشروعاً بمشروع.",
      peek: "حلول تناسب أعمالك",
      aria: "استعرض المشاريع المنشورة",
    },
    idea: {
      title: "عندك فكرة؟",
      subtitle: "ابدأ مشروعك معنا.",
      peek: "اكتشف الحلول",
      aria: "ابدأ مشروعك",
    },
  },
  showcase: {
    aria: "إيه اللي ببنيه",
    intro: "من الفكرة إلى المنتج.",
    features: [
      {
        title: "ويب بيلق فكرتك.",
        body: "مواقع ومنصات سريعة، من أول زيارة لآخر خطوة. تجربة واضحة، وتفاصيل تخلي الاستخدام أسهل.",
      },
      {
        title: "كل جزء في مكانه.",
        body: "واجهات مترابطة وقابلة للتطوير. نرتّب التعقيد خلف الكواليس، عشان اللي قدّامك يبقى بسيط.",
      },
      {
        title: "تجربة تتحسّ.",
        body: "تطبيقات تجمع التصميم والحركة والاستجابة، وتخلّي كل تفاعل مفهوم وطبيعي.",
      },
      {
        title: "جاهز للي جاي.",
        body: "أنظمة وأتمتة تربط شغلك وتخفّف التكرار. بنية تقدر تتطوّر مع احتياجك.",
      },
    ],
    servicesAria: "الخدمات",
    services: [
      { title: "ويب", subtitle: "تطوير الويب" },
      { title: "أوتوميشن", subtitle: "الأتمتة" },
      { title: "هاي بيرفورمانس", subtitle: "الأداء العالي" },
      { title: "بيلد", subtitle: "بناء الحلول" },
      { title: "إيه آي", subtitle: "الذكاء الاصطناعي" },
    ],
  },
  toggle: "English",
};

const DictionaryContext = createContext<{ locale: Locale; t: Dictionary; setLocale: (locale: Locale) => void } | null>(null);

const listeners = new Set<() => void>();
let cachedLocale: Locale | null = null;

function readStoredLocale(): Locale {
  try {
    const saved = window.localStorage.getItem("portfolio-locale");
    return saved === "en" || saved === "ar" ? saved : "ar";
  } catch {
    return "ar";
  }
}

function subscribeLocale(callback: () => void) {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getLocaleSnapshot(): Locale {
  if (cachedLocale === null) cachedLocale = readStoredLocale();
  return cachedLocale;
}

function getServerLocaleSnapshot(): Locale {
  return "ar";
}

export function LocaleProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore(subscribeLocale, getLocaleSnapshot, getServerLocaleSnapshot);

  useEffect(() => {
    const root = document.documentElement;
    // A stored English locale is applied right after hydration — keep the
    // page hidden until then instead of flashing the Arabic default.
    if (root.classList.contains("locale-pending") && locale !== "en") return;

    root.lang = locale;
    root.dir = locale === "ar" ? "rtl" : "ltr";
    try {
      window.localStorage.setItem("portfolio-locale", locale);
    } catch {
      // Storage unavailable (private mode) — keep the in-memory locale.
    }

    // Locale swap changes fonts, direction, and layout — reveal the page and
    // recalculate scroll limits and scroll-trigger positions once rendering settles.
    const raf = requestAnimationFrame(() => {
      root.classList.remove("locale-pending");
      window.__lenis?.resize();
      ScrollTrigger.refresh();
      document.fonts?.ready.then(() => {
        window.__lenis?.resize();
        ScrollTrigger.refresh();
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [locale]);

  function setLocale(value: Locale) {
    if (cachedLocale === value) return;
    cachedLocale = value;
    listeners.forEach((listener) => listener());
  }

  return (
    <DictionaryContext.Provider value={{ locale, t: locale === "ar" ? ar : en, setLocale }}>
      {children}
    </DictionaryContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(DictionaryContext);
  if (!context) throw new Error("useLocale must be used within LocaleProvider");
  return context;
}
