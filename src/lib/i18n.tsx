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
  work: { eyebrow: string; title: ReactNode; description: string; study: string; view: string; preview: string };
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
    headline: [string, string];
    whatsappAria: string;
    ctaEyebrow: string;
    ctaTitle: string;
    ctaBody: string;
    ctaButton: string;
    ctaMeta: string;
    ctaWhatsapp: string;
  };
  footer: {
    rights: string;
    copyNotice: string;
    trademarks: string;
  };
  form: {
    sending: string;
    errorTitle: string;
    errorBody: string;
    rateLimited: string;
    errorCall: string;
    errorWhatsapp: string;
    errorRetry: string;
    errorEmail: string;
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
    screenshot: string;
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
    projects: { title: string; subtitle: string; peek: string };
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
    talk: "Start a project",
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
    preview: "Live screenshot",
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
    callAria: "Call me now — open the contact page",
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
    eyebrow: "Every good thing starts with a conversation",
    headline: ["Your next idea.", "Let's make it real."],
    whatsappAria: "Message me on WhatsApp",
    ctaEyebrow: "Start a project",
    ctaTitle: "Tell me what you're building.",
    ctaBody: "Six quick questions — project type, budget, timeline, and a short brief. It takes about a minute and goes straight to my inbox.",
    ctaButton: "Start your project",
    ctaMeta: "No account, no back-and-forth — just the details I need to reply properly.",
    ctaWhatsapp: "Or message me on WhatsApp",
  },
  footer: {
    rights: "All rights reserved.",
    copyNotice: "No part of this site's design or original content may be copied or reused without written permission.",
    trademarks: "Third-party trademarks are the property of their respective owners.",
  },
  form: {
    sending: "Sending…",
    errorTitle: "We're sorry about the trouble.",
    errorBody: "Your message didn't go through. Reach me directly on this number and I'll help you right away:",
    rateLimited: "You've sent several messages in a short time — wait a minute and try again, or reach me directly below.",
    errorCall: "Call now",
    errorWhatsapp: "Send on WhatsApp",
    errorRetry: "Try again",
    errorEmail: "Email me instead",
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
    screenshot: "A real screenshot from the live site.",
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
      subtitle: "Hover and the screenshots spread out side by side — click for details.",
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
    talk: "ابدأ مشروعك",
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
    preview: "لقطة من الموقع",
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
    callAria: "كلمني دلوقتي — افتح صفحة التواصل",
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
    eyebrow: "كل حاجة حلوة بتبدأ بكلام",
    headline: ["فكرتك الجاية.", "نخليها حقيقية."],
    whatsappAria: "كلمني على واتساب",
    ctaEyebrow: "ابدأ مشروعك",
    ctaTitle: "احكيلي بتعمل إيه؟",
    ctaBody: "ست أسئلة سريعة — نوع المشروع، الميزانية، الوقت، وفكرة مختصرة. بتاخد دقيقة وبتوصلني على طول.",
    ctaButton: "ابدأ مشروعك",
    ctaMeta: "من غير حساب ومن غير لف ودوران — البيانات اللي محتاجها عشان أرد عليك صح.",
    ctaWhatsapp: "أو كلمني على واتساب",
  },
  footer: {
    rights: "جميع الحقوق محفوظة.",
    copyNotice: "لا يُسمح بنسخ تصميم الموقع أو محتواه الأصلي أو إعادة استخدامهما دون إذن كتابي.",
    trademarks: "العلامات التجارية للجهات الأخرى مملوكة لأصحابها.",
  },
  form: {
    sending: "جارٍ الإرسال…",
    errorTitle: "إحنا آسفين على المشاكل 🙏",
    errorBody: "الرسالة مابعتتش. اتواصل معايا مباشرة على الرقم ده وهساعدك على طول:",
    rateLimited: "بعثت رسائل كتير في وقت قصير — استنى دقيقة وجرّب تاني، أو اتواصل معايا مباشرة من تحت.",
    errorCall: "اتصل بي",
    errorWhatsapp: "ابعت على واتساب",
    errorRetry: "جرّب تاني",
    errorEmail: "راسلني على الإيميل",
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
    screenshot: "لقطة حقيقية من الموقع المباشر.",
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
      subtitle: "مرّر على الفولدر والصور تطلع جنب بعض — اضغط للتفاصيل.",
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
