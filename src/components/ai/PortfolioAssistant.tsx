"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, ArrowUpRight, Download, Loader2, Mic, RotateCcw, Volume2, VolumeX, X } from "lucide-react";
import { clsx } from "clsx";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";
import { projects, type Project } from "@/data/projects";
import {
  getAssistantContext,
  getServerAssistantContext,
  setActiveSection,
  setReadingProject,
  subscribeAssistantContext,
} from "@/lib/assistant-context";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  error?: boolean;
  welcome?: boolean;
};

type AssistantMode = "ai" | "local" | "fallback" | "rate-limited" | "error";

type ChatFailure = Error & { userMessage?: string };

type SpeechRecognitionResultLike = {
  isFinal: boolean;
  length: number;
  [index: number]: { transcript: string };
};

type SpeechRecognitionEventLike = {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
};

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const SPEECH_PATH_RE =
  /\/(?:projects(?:\/[a-z0-9-]+)?|resume\.pdf|start|#(?:work|about|folders|journey|process|contact))/gi;
const SPEECH_EMOJI_RE = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}]/gu;

/** Turns a reply into clean spoken text: no markdown, links, paths, or emoji. */
function toSpeakable(text: string): string {
  return text
    .replace(/\*\*/g, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(SPEECH_PATH_RE, "")
    .replace(SPEECH_EMOJI_RE, "")
    .replace(/[•·]/g, "")
    .replace(/\(\s*[،,.]?\s*\)/g, "")
    .replace(/\s+([.،,!?])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

function pickVoice(synth: SpeechSynthesis, isAr: boolean): SpeechSynthesisVoice | undefined {
  const voices = synth.getVoices();
  const region = isAr ? "ar-eg" : "en-us";
  const prefix = isAr ? "ar" : "en";
  return (
    voices.find((voice) => voice.lang.toLowerCase() === region) ??
    voices.find((voice) => voice.lang.toLowerCase().startsWith(prefix)) ??
    voices.find((voice) => voice.default)
  );
}

const LINK_CLASS =
  "font-medium text-[#9db9ff] underline decoration-[#9db9ff]/35 underline-offset-2 transition-colors hover:text-white break-words";

const TOKEN_RE =
  /(\*\*[^*\n]+\*\*|https?:\/\/[^\s)]+|\/(?:projects(?:\/[a-z0-9-]+)?|resume\.pdf|start|#(?:work|about|folders|journey|process|contact))|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/gi;

/** Lightweight renderer for assistant replies: **bold**, links, paths, and emails. */
function FormattedText({ text, onNavigate }: { text: string; onNavigate: () => void }) {
  const parts = text.split(TOKEN_RE);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;

        if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
          return (
            <strong key={i} className="font-semibold text-white">
              {part.slice(2, -2)}
            </strong>
          );
        }

        if (/^https?:\/\//i.test(part)) {
          const url = part.replace(/[.,;:!?]+$/, "");
          const suffix = part.slice(url.length);
          return (
            <span key={i}>
              <a href={url} target="_blank" rel="noopener noreferrer" className={LINK_CLASS} dir="ltr">
                {url}
              </a>
              {suffix}
            </span>
          );
        }

        if (/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/.test(part)) {
          return (
            <a key={i} href={`mailto:${part}`} className={LINK_CLASS} dir="ltr">
              {part}
            </a>
          );
        }

        if (part.startsWith("/")) {
          if (part === "/resume.pdf") {
            return (
              <a
                key={i}
                href={part}
                download="Kareem-Ibrahem-CV.pdf"
                onClick={onNavigate}
                className={`${LINK_CLASS} whitespace-nowrap`}
                dir="ltr"
              >
                {part}
              </a>
            );
          }
          return (
            <Link
              key={i}
              href={part}
              onClick={onNavigate}
              className={`${LINK_CLASS} whitespace-nowrap`}
              dir="ltr"
            >
              {part}
            </Link>
          );
        }

        return <span key={i}>{part}</span>;
      })}
    </>
  );
}

function TypingDots({ dir }: { dir?: "ltr" | "rtl" }) {
  return (
    <span className="flex items-center gap-1 py-1" dir={dir} aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-bounce rounded-full bg-[#9db9ff]/80 motion-reduce:animate-none"
          style={{ animationDelay: `${-0.3 + i * 0.15}s` }}
        />
      ))}
    </span>
  );
}

/** AI agent glyph (Remix Icon, Apache-2.0) — stored at /icons/ai-agent.svg and masked so it inherits color. */
function AgentGlyph({ className }: { className?: string }) {
  return <span aria-hidden="true" className={clsx("ai-agent-glyph", className)} />;
}

/** Fills a `{name}` template, keeping Latin brand names isolated and unbroken inside Arabic text. */
function TemplateName({ template, name }: { template: string; name: string }) {
  const index = template.indexOf("{name}");
  if (index === -1) return <>{template}</>;
  const before = template.slice(0, index);
  const after = template.slice(index + "{name}".length);
  return (
    <>
      {before}
      <span dir="ltr" className="inline-block whitespace-nowrap align-baseline">
        {name}
      </span>
      {after}
    </>
  );
}

export function PortfolioAssistant() {
  const { locale, t } = useLocale();
  const isAr = locale === "ar";
  const reduceMotion = useReducedMotion();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [mode, setMode] = useState<AssistantMode | null>(null);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceReplies, setVoiceReplies] = useState(true);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [hoverBubbleSlug, setHoverBubbleSlug] = useState<string | null>(null);
  const [dismissedBubbleSlug, setDismissedBubbleSlug] = useState<string | null>(null);
  const [helloOpen, setHelloOpen] = useState(false);

  const pathname = usePathname();
  const liveContext = useSyncExternalStore(
    subscribeAssistantContext,
    getAssistantContext,
    getServerAssistantContext
  );

  const idRef = useRef(0);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const voiceRepliesRef = useRef(true);
  const autoOpenRef = useRef(false);
  const openRef = useRef(false);
  const messagesRef = useRef<ChatMessage[]>([]);

  // ---- Live page awareness: which project / section is the visitor looking at? ----
  const currentProject = projects.find((p) => pathname === `/projects/${p.slug}`) ?? null;
  const hoveredProject = liveContext.hoveredProject
    ? projects.find((p) => p.slug === liveContext.hoveredProject) ?? null
    : null;
  const readingProject = liveContext.readingProject
    ? projects.find((p) => p.slug === liveContext.readingProject) ?? null
    : null;
  const focusedProject = currentProject ?? hoveredProject ?? readingProject;

  const hoverBubbleActive =
    hoveredProject && hoverBubbleSlug === hoveredProject.slug ? hoveredProject.slug : null;
  const bubbleCandidateSlug =
    !open && !currentProject ? hoverBubbleActive ?? readingProject?.slug ?? null : null;
  const activeBubbleProject =
    bubbleCandidateSlug && bubbleCandidateSlug !== dismissedBubbleSlug
      ? projects.find((p) => p.slug === bubbleCandidateSlug) ?? null
      : null;

  // The quiet first-visit hello only shows while nothing else is competing for attention.
  const showHello = helloOpen && !open && !activeBubbleProject;

  const agentState = open
    ? "open"
    : busy
      ? "thinking"
      : listening
        ? "listening"
        : activeBubbleProject
          ? "focused"
          : "idle";

  const contextChip = currentProject
    ? { template: t.assistant.contextCaseStudy, name: currentProject.name }
    : focusedProject
      ? { template: t.assistant.contextViewing, name: focusedProject.name }
      : null;

  const nextId = () => {
    idRef.current += 1;
    return `msg-${idRef.current}`;
  };

  const cancelSpeech = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }, []);

  const cancelRecognition = useCallback(() => {
    const recognition = recognitionRef.current;
    recognitionRef.current = null;
    if (recognition) {
      recognition.onstart = null;
      recognition.onresult = null;
      recognition.onerror = null;
      recognition.onend = null;
      try {
        recognition.abort();
      } catch {
        // Ignore browsers that throw when recognition has already stopped.
      }
    }
    setListening(false);
  }, []);

  const speak = useCallback(
    (raw: string) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const text = toSpeakable(raw);
      if (!text) return;
      const synth = window.speechSynthesis;
      synth.cancel();
      if (synth.paused) synth.resume();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = isAr ? "ar-EG" : "en-US";
      utterance.rate = 1;
      utterance.pitch = 1;
      const voice = pickVoice(synth, isAr);
      if (voice) utterance.voice = voice;
      utterance.onstart = () => setSpeaking(true);
      utterance.onend = () => setSpeaking(false);
      utterance.onerror = () => setSpeaking(false);
      synth.speak(utterance);
    },
    [isAr]
  );

  const close = useCallback(() => {
    cancelRecognition();
    cancelSpeech();
    setOpen(false);
  }, [cancelRecognition, cancelSpeech]);

  useEffect(() => {
    openRef.current = open;
  }, [open]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Focus the input when the visitor opens the panel themselves; Escape closes it.
  useEffect(() => {
    if (!open) return;
    const shouldFocus = !autoOpenRef.current;
    autoOpenRef.current = false;
    const focusTimer = shouldFocus
      ? window.setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 180)
      : null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        cancelRecognition();
        cancelSpeech();
        setOpen(false);
        launcherRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      if (focusTimer !== null) window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, cancelRecognition, cancelSpeech]);

  // Cancel any in-flight request, recognition, or speech on unmount.
  useEffect(
    () => () => {
      abortRef.current?.abort();
      const recognition = recognitionRef.current;
      recognitionRef.current = null;
      if (recognition) {
        try {
          recognition.abort();
        } catch {
          // Ignore browsers that throw when recognition has already stopped.
        }
      }
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    },
    []
  );

  // Greet first-time visitors once per session with a quiet, dismissible
  // invitation beside the launcher. Nothing opens or speaks on its own, so a
  // phone visit is never interrupted by an unexpected panel or voice.
  useEffect(() => {
    let greeted = false;
    try {
      greeted = window.sessionStorage.getItem("portfolio-assistant-greeted") === "1";
    } catch {
      greeted = false;
    }
    if (greeted) return;

    let timer: number | null = null;
    let fallback: number | null = null;
    let hideTimer: number | null = null;
    let introListener: (() => void) | null = null;

    const schedule = () => {
      if (timer !== null) return;
      timer = window.setTimeout(() => {
        try {
          window.sessionStorage.setItem("portfolio-assistant-greeted", "1");
        } catch {
          // Ignore storage failures (private mode).
        }
        if (openRef.current || messagesRef.current.length > 0) return;
        setHelloOpen(true);
        // If it goes unnoticed it quietly steps aside instead of lingering.
        hideTimer = window.setTimeout(() => setHelloOpen(false), 16000);
      }, 1200);
    };

    if (document.documentElement.classList.contains("intro-pending")) {
      // Let the cinematic intro lift before greeting the visitor.
      introListener = () => {
        if (fallback !== null) window.clearTimeout(fallback);
        schedule();
      };
      window.addEventListener("kareem:intro-done", introListener);
      fallback = window.setTimeout(schedule, 3800);
    } else {
      schedule();
    }

    return () => {
      if (timer !== null) window.clearTimeout(timer);
      if (fallback !== null) window.clearTimeout(fallback);
      if (hideTimer !== null) window.clearTimeout(hideTimer);
      if (introListener) window.removeEventListener("kareem:intro-done", introListener);
    };
  }, []);

  // Keep the latest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

  // Pause detection: once scrolling settles, remember which project card is on screen
  // so the assistant (and its agent bubble) reacts to the project the visitor stopped on.
  useEffect(() => {
    if (pathname !== "/") {
      setReadingProject(null);
      return;
    }
    let cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project-card]"));
    if (!cards.length) {
      setReadingProject(null);
      return;
    }
    const ratios = new Map<string, number>();
    let settleTimer: number | null = null;
    let retryTimer: number | null = null;

    const commit = () => {
      let bestSlug: string | null = null;
      let bestRatio = 0;
      ratios.forEach((ratio, slug) => {
        if (ratio > bestRatio) {
          bestRatio = ratio;
          bestSlug = slug;
        }
      });
      setReadingProject(bestRatio >= 0.35 ? bestSlug : null);
    };

    const scheduleCommit = () => {
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(commit, 420);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const slug = (entry.target as HTMLElement).dataset.projectCard;
          if (slug) ratios.set(slug, entry.isIntersecting ? entry.intersectionRatio : 0);
        }
        scheduleCommit();
      },
      { threshold: [0, 0.25, 0.35, 0.5, 0.75, 1] }
    );

    const observeAll = () => {
      cards = Array.from(document.querySelectorAll<HTMLElement>("[data-project-card]"));
      cards.forEach((card) => observer.observe(card));
    };
    observeAll();
    retryTimer = window.setTimeout(() => {
      if (!cards.length) observeAll();
    }, 400);

    return () => {
      observer.disconnect();
      if (settleTimer !== null) window.clearTimeout(settleTimer);
      if (retryTimer !== null) window.clearTimeout(retryTimer);
      setReadingProject(null);
    };
  }, [pathname]);

  // Track which home-page section is currently in view for live context.
  useEffect(() => {
    if (pathname !== "/") {
      setActiveSection(null);
      return;
    }
    const sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id]"));
    if (!sections.length) {
      setActiveSection(null);
      return;
    }
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible.set(entry.target.id, entry.isIntersecting);
        }
        const active = sections.find((section) => visible.get(section.id));
        setActiveSection(active?.id ?? null);
      },
      { rootMargin: "-40% 0px -50% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  // Only surface the agent's contextual bubble after the visitor dwells on a project
  // (hover for ~0.65s, or pauses scrolling on a project card).
  useEffect(() => {
    if (open || currentProject || !hoveredProject) {
      if (!hoveredProject) {
        const clear = window.setTimeout(() => setHoverBubbleSlug(null), 0);
        return () => window.clearTimeout(clear);
      }
      return;
    }
    const slug = hoveredProject.slug;
    const timer = window.setTimeout(() => setHoverBubbleSlug(slug), 650);
    return () => window.clearTimeout(timer);
  }, [open, currentProject, hoveredProject]);

  // Agent motion: magnetic pull + gaze toward the pointer and tilt with scroll velocity.
  useEffect(() => {
    const btn = launcherRef.current;
    if (!btn) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let raf = 0;
    let pointerX = 0;
    let pointerY = 0;
    let hasPointer = false;
    let lastY = window.scrollY;
    let scrollTimer: number | null = null;

    const applyPointer = () => {
      raf = 0;
      if (!finePointer || !hasPointer) return;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = pointerX - cx;
      const dy = pointerY - cy;
      const distance = Math.hypot(dx, dy);
      const proximity = Math.max(0, 1 - distance / 170);
      const pull = distance > 1 ? proximity * 7 : 0;
      btn.style.setProperty("--pull-x", `${((dx / (distance || 1)) * pull).toFixed(2)}px`);
      btn.style.setProperty("--pull-y", `${((dy / (distance || 1)) * pull).toFixed(2)}px`);
      const lookX = (pointerX / window.innerWidth - 0.5) * 2;
      const lookY = (pointerY / window.innerHeight - 0.5) * 2;
      btn.style.setProperty("--look-x", lookX.toFixed(3));
      btn.style.setProperty("--look-y", lookY.toFixed(3));
      btn.style.setProperty("--tilt", `${(lookX * 4.5).toFixed(2)}deg`);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      pointerX = event.clientX;
      pointerY = event.clientY;
      hasPointer = true;
      if (!raf) raf = window.requestAnimationFrame(applyPointer);
    };

    const onPointerGone = () => {
      hasPointer = false;
      btn.style.setProperty("--pull-x", "0px");
      btn.style.setProperty("--pull-y", "0px");
      btn.style.setProperty("--tilt", "0deg");
      btn.style.setProperty("--look-x", "0");
      btn.style.setProperty("--look-y", "0");
    };

    const onScroll = () => {
      const y = window.scrollY;
      const delta = y - lastY;
      lastY = y;
      const velocity = Math.max(-1, Math.min(1, delta / 70));
      btn.style.setProperty("--scroll-vel", velocity.toFixed(3));
      btn.style.setProperty("--scroll-rot", `${(velocity * 8).toFixed(2)}deg`);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        btn.style.setProperty("--scroll-vel", "0");
        btn.style.setProperty("--scroll-rot", "0deg");
      }, 170);
    };

    if (finePointer) {
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.documentElement.addEventListener("mouseleave", onPointerGone);
    }
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (scrollTimer !== null) window.clearTimeout(scrollTimer);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onPointerGone);
      window.removeEventListener("scroll", onScroll);
      ["--pull-x", "--pull-y", "--tilt", "--look-x", "--look-y", "--scroll-vel", "--scroll-rot"].forEach(
        (prop) => btn.style.removeProperty(prop)
      );
    };
  }, []);

  const newChat = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    cancelRecognition();
    cancelSpeech();
    setVoiceNotice(null);
    setMessages([]);
    setInput("");
    setBusy(false);
    setMode(null);
    inputRef.current?.focus({ preventScroll: true });
  }, [cancelRecognition, cancelSpeech]);

  async function send(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || busy) return;

    cancelRecognition();
    cancelSpeech();
    setVoiceNotice(null);

    const userMessage: ChatMessage = { id: nextId(), role: "user", content: question };
    const assistantId = nextId();
    const history = [...messages, userMessage]
      .filter((m) => m.content && !m.error && !m.welcome)
      .map((m) => ({ role: m.role, content: m.content }))
      .slice(-12);

    setMessages((prev) => [...prev, userMessage, { id: assistantId, role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const updateAssistant = (updater: (current: ChatMessage) => ChatMessage) => {
      setMessages((prev) => prev.map((m) => (m.id === assistantId ? updater(m) : m)));
    };

    const liveFocusProject = currentProject ? null : hoveredProject?.slug ?? readingProject?.slug ?? null;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history,
          locale,
          context: {
            path: pathname,
            section: liveContext.section,
            focusProject: liveFocusProject,
          },
        }),
        signal: controller.signal,
      });

      const responseMode = res.headers.get("x-assistant-mode") as AssistantMode | null;
      if (responseMode) setMode(responseMode);

      if (!res.ok) {
        const detail = (await res.text().catch(() => "")).trim();
        const failure = new Error(`http-${res.status}`) as ChatFailure;
        if (res.status === 429 && detail) failure.userMessage = detail;
        throw failure;
      }

      if (!res.body) throw new Error("empty-body");

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        if (!chunk) continue;
        full += chunk;
        updateAssistant((m) => ({ ...m, content: full }));
      }

      const tail = decoder.decode();
      if (tail) {
        full += tail;
        updateAssistant((m) => ({ ...m, content: full }));
      }

      if (!full.trim()) {
        updateAssistant((m) => ({ ...m, content: t.assistant.error, error: true }));
        if (voiceRepliesRef.current) speak(t.assistant.error);
      } else if (voiceRepliesRef.current) {
        speak(full);
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      const userMessage = (error as ChatFailure | null)?.userMessage;
      const failureText = userMessage || t.assistant.error;
      updateAssistant((m) => ({
        ...m,
        content: failureText,
        error: true,
      }));
      if (voiceRepliesRef.current) speak(failureText);
    } finally {
      if (abortRef.current === controller) {
        abortRef.current = null;
        setBusy(false);
      }
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(input);
  }

  function toggleVoiceReplies() {
    const next = !voiceRepliesRef.current;
    voiceRepliesRef.current = next;
    setVoiceReplies(next);
    if (!next) cancelSpeech();
  }

  function stopListening() {
    const recognition = recognitionRef.current;
    if (recognition) {
      try {
        recognition.stop();
      } catch {
        // Ignore stop errors from browsers that already ended the session.
      }
    }
    setListening(false);
  }

  function startListening() {
    if (busy || listening) return;
    const RecognitionCtor = getSpeechRecognitionCtor();
    if (!RecognitionCtor) {
      setVoiceNotice(t.assistant.voiceUnsupported);
      return;
    }

    cancelSpeech();
    setVoiceNotice(null);
    const recognition = new RecognitionCtor();
    recognition.lang = isAr ? "ar-EG" : "en-US";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    let finalText = "";

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const transcript = result?.[0]?.transcript ?? "";
        if (result.isFinal) final += transcript;
        else interim += transcript;
      }

      if (final.trim()) {
        finalText += final;
        const question = finalText.trim();
        recognitionRef.current = null;
        recognition.onresult = null;
        recognition.onerror = null;
        recognition.onend = null;
        try {
          recognition.abort();
        } catch {
          // Ignore abort errors.
        }
        setListening(false);
        setInput(question);
        void send(question);
      } else if (interim) {
        setInput(interim);
      }
    };

    recognition.onerror = (event) => {
      if (recognitionRef.current === recognition) recognitionRef.current = null;
      setListening(false);
      if (event.error === "aborted") return;
      if (event.error === "not-allowed" || event.error === "service-not-allowed") {
        setVoiceNotice(t.assistant.voiceDenied);
      } else {
        setVoiceNotice(t.assistant.voiceError);
      }
    };

    recognition.onend = () => {
      if (recognitionRef.current === recognition) recognitionRef.current = null;
      setListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      recognitionRef.current = null;
      setListening(false);
      setVoiceNotice(t.assistant.voiceError);
    }
  }

  function askAboutProject(project: Project) {
    const question = isAr
      ? `ما أبرز مميزات مشروع ${project.name}؟`
      : `What are the key features of ${project.name}?`;
    setDismissedBubbleSlug(null);
    setOpen(true);
    setInput(question);
  }

  const contextSuggestions = focusedProject
    ? isAr
      ? [
          `ما أبرز مميزات مشروع ${focusedProject.name}؟`,
          `ما التقنيات المستخدمة في ${focusedProject.name}؟`,
          "كيف يمكنني التواصل مع كريم؟",
        ]
      : [
          `What are the key features of ${focusedProject.name}?`,
          `Which technologies does ${focusedProject.name} use?`,
          "How can I contact Kareem?",
        ]
    : [];
  const suggestions = Array.from(new Set([...contextSuggestions, ...t.assistant.suggestions])).slice(
    0,
    focusedProject ? 5 : 4
  );

  const suggestionChips = (
    <div className="flex flex-wrap gap-2">
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => void send(suggestion)}
          className="rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-start text-xs text-white/75 transition-colors hover:border-[#7da2ff]/50 hover:bg-[#145cff]/15 hover:text-white"
        >
          {suggestion}
        </button>
      ))}
      <a
        href={site.cvPath}
        download="Kareem-Ibrahem-CV.pdf"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3 py-2 text-xs text-white/75 transition-colors hover:border-[#7da2ff]/50 hover:bg-[#145cff]/15 hover:text-white"
      >
        <Download className="size-3.5" aria-hidden="true" />
        {isAr ? "تحميل السيرة" : "Download CV"}
      </a>
    </div>
  );

  const panelMotion = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.15 } }
    : {
        initial: { opacity: 0, y: 16, scale: 0.97 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 12, scale: 0.97 },
        transition: { duration: 0.24, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <>
      {/* AI agent launcher + contextual project bubble */}
      <div className="fixed bottom-5 end-5 z-[65] flex flex-col items-end gap-3 sm:bottom-6 sm:end-6">
        {/* First-visit hello: quiet, dismissible, never auto-opens or speaks */}
        <AnimatePresence>
          {showHello && (
            <motion.div
              key="assistant-hello"
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[min(80vw,280px)]"
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0b1426]/95 p-3.5 pe-8 text-white shadow-[0_26px_70px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(20,92,255,0.14)] backdrop-blur-xl">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_95%_80%_at_100%_0%,rgba(20,92,255,0.34),transparent_65%)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    setHelloOpen(false);
                    autoOpenRef.current = true;
                    if (messages.length === 0) {
                      setMessages([
                        {
                          id: nextId(),
                          role: "assistant",
                          content: t.assistant.welcome,
                          welcome: true,
                        },
                      ]);
                    }
                    setOpen(true);
                  }}
                  className="relative flex w-full flex-col items-start text-start"
                >
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#9db9ff]">
                    <AgentGlyph className="size-3.5" />
                    {t.assistant.title}
                  </span>
                  <span dir="auto" className="mt-1 block text-sm leading-snug text-white/90">
                    {t.assistant.helloBubble}
                  </span>
                  <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-[#9db9ff]">
                    {t.assistant.helloCta}
                    <ArrowUpRight className="size-3 rtl:-scale-x-100" aria-hidden="true" />
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setHelloOpen(false)}
                  aria-label={t.assistant.agentDismiss}
                  className="absolute end-2 top-2 inline-flex size-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {activeBubbleProject && (
            <motion.div
              key={activeBubbleProject.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 12, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: reduceMotion ? 0.1 : 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-[min(78vw,264px)]"
            >
              <div className="relative overflow-hidden rounded-2xl border border-white/12 bg-[#0b1426]/95 p-3.5 text-white shadow-[0_26px_70px_-24px_rgba(0,0,0,0.85),0_0_0_1px_rgba(20,92,255,0.14)] backdrop-blur-xl">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_95%_80%_at_100%_0%,rgba(20,92,255,0.38),transparent_65%)]"
                />
                <button
                  type="button"
                  onClick={() => askAboutProject(activeBubbleProject)}
                  className="relative flex w-full items-start gap-2.5 pe-5 text-start"
                >
                  <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/25 text-[#9db9ff]">
                    <AgentGlyph className="size-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium leading-snug text-white">
                      <TemplateName
                        template={t.assistant.agentAskAbout}
                        name={activeBubbleProject.name}
                      />
                    </span>
                    <span className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-[#9db9ff]">
                      {t.assistant.agentAskCta}
                      <ArrowUpRight className="size-3 rtl:-scale-x-100" aria-hidden="true" />
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDismissedBubbleSlug(activeBubbleProject.slug);
                  }}
                  aria-label={t.assistant.agentDismiss}
                  className="absolute end-2 top-2 inline-flex size-6 items-center justify-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <button
          ref={launcherRef}
          type="button"
          onClick={() => {
            setHelloOpen(false);
            setOpen((v) => !v);
          }}
          aria-expanded={open}
          aria-controls="portfolio-assistant-panel"
          aria-label={open ? t.assistant.close : t.assistant.openLabel}
          data-agent-state={agentState}
          className="ai-agent-btn group relative inline-flex h-[58px] w-[58px] items-center justify-center gap-2.5 rounded-full border border-white/15 bg-[#0b1426]/95 p-1 text-white shadow-[0_20px_50px_-15px_rgba(20,92,255,0.85)] backdrop-blur-xl transition-colors hover:border-white/30 sm:h-14 sm:w-auto sm:justify-start sm:pe-5"
        >
          <span className="ai-agent-orb relative inline-flex size-[48px] shrink-0 items-center justify-center rounded-full">
            <span aria-hidden="true" className="ai-agent-halo pointer-events-none absolute -inset-2 rounded-full" />
            <span aria-hidden="true" className="ai-agent-ring pointer-events-none absolute -inset-px rounded-full" />
            <span className="relative z-10 inline-flex size-full items-center justify-center rounded-full bg-[#0b1426] text-white">
              {open ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <AgentGlyph className="size-6 text-[#dbe8ff]" />
              )}
            </span>
            {!open && (
              <span className="absolute -end-0.5 -top-0.5 z-20 flex size-3" aria-hidden="true">
                <span
                  className={clsx(
                    "absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60",
                    !reduceMotion && "animate-ping"
                  )}
                />
                <span className="relative inline-flex size-3 rounded-full border-2 border-[#0b1426] bg-emerald-400" />
              </span>
            )}
          </span>
          <span className="hidden text-sm font-medium sm:inline">
            {open ? (isAr ? "إغلاق المساعد" : "Close assistant") : t.assistant.launcher}
          </span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            id="portfolio-assistant-panel"
            role="dialog"
            aria-modal="false"
            aria-label={t.assistant.title}
            {...panelMotion}
            className="fixed inset-x-3 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-[70] flex h-[min(600px,calc(100svh-10rem))] origin-bottom flex-col overflow-hidden rounded-[1.75rem] border border-white/12 bg-[#070c18] text-white shadow-[0_40px_120px_-30px_rgba(0,0,0,0.88),0_0_0_1px_rgba(20,92,255,0.1)] sm:inset-x-auto sm:bottom-[calc(5.5rem+env(safe-area-inset-bottom))] sm:end-6 sm:h-[min(600px,calc(100svh-9.75rem))] sm:w-[404px]"
          >
            {/* Ambient backdrop */}
            <div aria-hidden className="pointer-events-none absolute inset-0">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_55%_at_85%_0%,rgba(20,92,255,0.32),transparent_65%)]" />
              <div className="absolute -bottom-24 -start-16 size-56 rounded-full bg-[#22d3ee]/10 blur-3xl" />
              <div className="bg-grid-dark absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_95%_60%_at_50%_0%,black,transparent)]" />
            </div>

            {/* Header */}
            <div className="relative flex items-center justify-between gap-3 border-b border-white/10 bg-white/[0.03] px-4 py-3.5 backdrop-blur-xl">
              <div className="flex min-w-0 items-center gap-3">
                <span className="relative inline-flex size-10 shrink-0 rounded-full bg-gradient-to-br from-[#7da2ff] to-accent p-[1.5px]">
                  <span className="relative block size-full overflow-hidden rounded-full bg-[#0b1426]">
                    <Image
                      src="/images/portrait.webp"
                      alt=""
                      fill
                      sizes="40px"
                      className="object-cover object-[center_18%]"
                    />
                  </span>
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-0.5 -end-0.5 size-3 rounded-full border-2 border-[#070c18] bg-emerald-400"
                  />
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 font-display text-sm font-semibold tracking-tight text-white">
                    <span className="truncate">{t.assistant.title}</span>
                    <AgentGlyph className="size-3.5 shrink-0 text-[#7dd3fc]" />
                  </p>
                  <p className="truncate text-[11px] text-white/45">{t.assistant.subtitle}</p>
                </div>
              </div>
              <div className="flex shrink-0 items-center gap-0.5">
                <button
                  type="button"
                  onClick={toggleVoiceReplies}
                  aria-label={voiceReplies ? t.assistant.voiceReplyOn : t.assistant.voiceReplyOff}
                  aria-pressed={voiceReplies}
                  title={voiceReplies ? t.assistant.voiceReplyOn : t.assistant.voiceReplyOff}
                  className={clsx(
                    "inline-flex size-9 items-center justify-center rounded-full transition-colors hover:bg-white/[0.07] hover:text-white",
                    voiceReplies ? "text-[#9db9ff]" : "text-white/35"
                  )}
                >
                  {voiceReplies ? (
                    <Volume2
                      className={clsx("size-4", speaking && "animate-pulse motion-reduce:animate-none")}
                      aria-hidden="true"
                    />
                  ) : (
                    <VolumeX className="size-4" aria-hidden="true" />
                  )}
                </button>
                {messages.length > 0 && (
                  <button
                    type="button"
                    onClick={newChat}
                    aria-label={t.assistant.newChat}
                    title={t.assistant.clear}
                    className="inline-flex size-9 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white"
                  >
                    <RotateCcw className="size-4" aria-hidden="true" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={close}
                  aria-label={t.assistant.close}
                  className="inline-flex size-9 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/[0.07] hover:text-white"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Live page context — shows the visitor what the assistant currently knows */}
            {contextChip && (
              <div
                role="status"
                className="relative flex items-center gap-2 border-b border-white/10 bg-[#0b1426]/55 px-4 py-2 text-[11px] text-white/60"
              >
                <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#7da2ff] opacity-60 motion-reduce:animate-none" />
                  <span className="relative inline-flex size-1.5 rounded-full bg-[#7da2ff]" />
                </span>
                <AgentGlyph className="size-3.5 shrink-0 text-[#9db9ff]" />
                <span className="truncate">
                  <TemplateName template={contextChip.template} name={contextChip.name} />
                </span>
              </div>
            )}

            {/* Conversation */}
            <div
              ref={scrollRef}
              data-lenis-prevent
              role="log"
              aria-live="polite"
              aria-label={t.assistant.title}
              className="assistant-scroll relative flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-5"
            >
              {messages.length === 0 ? (
                <div className="flex h-full flex-col">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-[#9db9ff]">
                      <AgentGlyph className="size-4" />
                    </span>
                    <p
                      dir="auto"
                      className="max-w-[88%] rounded-2xl rounded-es-md border border-white/10 bg-white/[0.05] px-4 py-3 text-sm leading-relaxed text-white/85"
                    >
                      {t.assistant.greeting}
                    </p>
                  </div>

                  <div className="mt-auto pt-6">
                    <p className="mb-2.5 text-[11px] font-medium text-white/35">
                      {isAr ? "جرّب أن تسأل:" : "Try asking:"}
                    </p>
                    {suggestionChips}
                  </div>
                </div>
              ) : (
                <>
                  {messages.map((message) =>
                  message.role === "user" ? (
                    <div key={message.id} className="flex justify-end">
                      <p
                        dir="auto"
                        className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-ee-md bg-accent px-4 py-2.5 text-sm leading-relaxed text-white shadow-[0_12px_30px_-14px_rgba(20,92,255,0.9)]"
                      >
                        {message.content}
                      </p>
                    </div>
                  ) : (
                    <div key={message.id} className="flex items-start gap-2.5">
                      <span className="mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-accent/20 text-[#9db9ff]">
                        <AgentGlyph className="size-4" />
                      </span>
                      <div
                        dir="auto"
                        className={clsx(
                          "max-w-[88%] whitespace-pre-wrap rounded-2xl rounded-es-md border px-4 py-3 text-sm leading-relaxed",
                          message.error
                            ? "border-red-400/25 bg-red-400/[0.07] text-red-100/85"
                            : "border-white/10 bg-white/[0.05] text-white/85"
                        )}
                      >
                        {message.welcome ? (
                          <>
                            <FormattedText text={t.assistant.welcome} onNavigate={close} />
                            <button
                              type="button"
                              onClick={() => {
                                if (!voiceRepliesRef.current) {
                                  voiceRepliesRef.current = true;
                                  setVoiceReplies(true);
                                }
                                speak(t.assistant.welcome);
                              }}
                              className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.05] px-2.5 py-1 text-[11px] font-medium text-[#9db9ff] transition-colors hover:border-[#7da2ff]/50 hover:bg-[#145cff]/15 hover:text-white"
                            >
                              <Volume2 className="size-3.5" aria-hidden="true" />
                              {t.assistant.voiceSpeakWelcome}
                            </button>
                          </>
                        ) : message.content ? (
                          <FormattedText text={message.content} onNavigate={close} />
                        ) : (
                          <TypingDots dir="ltr" />
                        )}
                      </div>
                    </div>
                  )
                )}
                  {messages.length === 1 && messages[0].welcome && (
                    <div className="pt-1">
                      <p className="mb-2.5 text-[11px] font-medium text-white/35">
                        {isAr ? "يمكنك أن تسأل:" : "Try asking:"}
                      </p>
                      {suggestionChips}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Composer */}
            <div className="relative border-t border-white/10 bg-[#070c18]/85 px-3.5 pb-3.5 pt-3 backdrop-blur-xl">
              {listening ? (
                <p
                  role="status"
                  className="mb-2 flex items-center gap-2 px-1 text-[11px] font-medium text-[#9db9ff]"
                >
                  <span className="relative flex size-1.5" aria-hidden="true">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-70 motion-reduce:animate-none" />
                    <span className="relative inline-flex size-1.5 rounded-full bg-red-400" />
                  </span>
                  {t.assistant.voiceListening}
                </p>
              ) : voiceNotice ? (
                <p role="status" className="mb-2 px-1 text-[11px] leading-relaxed text-amber-200/85">
                  {voiceNotice}
                </p>
              ) : null}
              <form
                onSubmit={handleSubmit}
                className="flex items-center gap-2 rounded-2xl border border-white/12 bg-white/[0.05] p-1.5 ps-4 transition-colors focus-within:border-[#7da2ff]/60 focus-within:bg-white/[0.07] focus-within:ring-2 focus-within:ring-[#7da2ff]/20"
              >
                <input
                  ref={inputRef}
                  dir="auto"
                  type="text"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={t.assistant.placeholder}
                  aria-label={t.assistant.placeholder}
                  maxLength={1500}
                  autoComplete="off"
                  enterKeyHint="send"
                  className="min-w-0 flex-1 bg-transparent py-2 text-sm text-white placeholder:text-white/35 focus:outline-none focus-visible:outline-none!"
                />
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  disabled={busy}
                  aria-label={listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                  aria-pressed={listening}
                  title={listening ? t.assistant.voiceStop : t.assistant.voiceStart}
                  className={clsx(
                    "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl border transition-all disabled:cursor-not-allowed disabled:opacity-40",
                    listening
                      ? "border-red-400/45 bg-red-500/15 text-red-200"
                      : "border-white/10 bg-white/[0.04] text-white/60 hover:border-white/25 hover:bg-white/[0.09] hover:text-white"
                  )}
                >
                  {listening && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-0 animate-ping rounded-xl bg-red-400/15 motion-reduce:animate-none"
                    />
                  )}
                  <Mic className="relative size-4" aria-hidden="true" />
                </button>
                <button
                  type="submit"
                  disabled={!input.trim() || busy}
                  aria-label={t.assistant.send}
                  className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-accent text-white transition-all hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-accent"
                >
                  {busy ? (
                    <Loader2 className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  ) : (
                    <ArrowUp className="size-4" aria-hidden="true" />
                  )}
                </button>
              </form>
              <p className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1 text-[10px] leading-relaxed text-white/35">
                <span>{t.assistant.disclaimer}</span>
                {(mode === "local" || mode === "fallback") ? (
                  <span className="inline-flex items-center gap-1 text-[#9db9ff]/70">
                    <span className="size-1 rounded-full bg-[#9db9ff]/70" aria-hidden="true" />
                    {t.assistant.offline}
                  </span>
                ) : null}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
