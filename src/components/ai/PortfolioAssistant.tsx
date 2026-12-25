"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowUp, Download, Loader2, Mic, RotateCcw, Sparkles, Volume2, VolumeX, X } from "lucide-react";
import { clsx } from "clsx";
import { site } from "@/lib/site";
import { useLocale } from "@/lib/i18n";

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
  /\/(?:projects\/[a-z0-9-]+|resume\.pdf|start|#(?:work|about|expertise|journey|contact))/gi;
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
  /(\*\*[^*\n]+\*\*|https?:\/\/[^\s)]+|\/(?:projects\/[a-z0-9-]+|resume\.pdf|start|#(?:work|about|expertise|journey|contact))|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/gi;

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

  // Focus the input when the panel opens (skip when it auto-opens for the welcome); Escape closes it.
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

  // Greet visitors once per browser session and auto-open the assistant (welcome is also spoken).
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
        autoOpenRef.current = true;
        setOpen(true);
        setMessages([
          { id: "welcome", role: "assistant", content: t.assistant.welcome, welcome: true },
        ]);
        if (voiceRepliesRef.current) speak(t.assistant.welcome);
      }, 1000);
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
      if (introListener) window.removeEventListener("kareem:intro-done", introListener);
    };
  }, [speak, t]);

  // Keep the latest message in view.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, busy, open]);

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

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, locale }),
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

  const suggestionChips = (
    <div className="flex flex-wrap gap-2">
      {t.assistant.suggestions.map((suggestion) => (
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
      {/* Launcher */}
      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="portfolio-assistant-panel"
        aria-label={open ? t.assistant.close : t.assistant.openLabel}
        className="group fixed bottom-5 end-5 z-[65] inline-flex size-[52px] items-center justify-center rounded-full border border-white/15 bg-[#0b1426] p-0 text-white shadow-[0_20px_50px_-15px_rgba(20,92,255,0.85)] transition-all duration-300 hover:border-white/30 hover:bg-[#0e1a33] sm:bottom-6 sm:end-6 sm:h-14 sm:w-auto sm:justify-start sm:gap-2.5 sm:px-2 sm:pe-5"
      >
        <span className="relative inline-flex size-9 items-center justify-center rounded-full bg-gradient-to-br from-accent to-[#22d3ee] text-white">
          {open ? (
            <X className="size-4" aria-hidden="true" />
          ) : (
            <Sparkles className="size-4" aria-hidden="true" />
          )}
          {!open && (
            <span className="absolute -end-0.5 -top-0.5 flex size-3" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-3 rounded-full border-2 border-[#0b1426] bg-emerald-400" />
            </span>
          )}
        </span>
        <span className="hidden text-sm font-medium sm:inline">
          {open ? (isAr ? "إغلاق المساعد" : "Close assistant") : t.assistant.launcher}
        </span>
      </button>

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
                    <Sparkles className="size-3.5 shrink-0 text-[#7dd3fc]" aria-hidden="true" />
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
                      <Sparkles className="size-4" aria-hidden="true" />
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
                        <Sparkles className="size-4" aria-hidden="true" />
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
