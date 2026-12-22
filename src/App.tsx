import { useCallback, useEffect, useRef, useState } from "react";
import { Header } from "./components/Header.tsx";
import { Hero } from "./components/Hero.tsx";
import { AnalyzerWorkspace } from "./components/AnalyzerWorkspace.tsx";
import { ProductInfo } from "./components/ProductInfo.tsx";
import { Footer } from "./components/Footer.tsx";
import {
  MAX_MESSAGE_LENGTH,
  MIN_MESSAGE_LENGTH,
  SAMPLE_MESSAGES,
  validateAnalysisResult,
  type AnalysisResult,
  type MessageCategory,
  type SampleMessage,
} from "./shared/types.ts";

interface ResultMeta {
  category: MessageCategory;
  model: string;
  analyzedAt: string;
}

export default function App() {
  const [message, setMessage] = useState("");
  const [category, setCategory] = useState<MessageCategory>("recruitment");
  const [activeSampleId, setActiveSampleId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [resultMeta, setResultMeta] = useState<ResultMeta | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const jumpToAnalyzer = useCallback(() => {
    const section = document.getElementById("analyzer");
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    window.setTimeout(() => {
      textareaRef.current?.focus({ preventScroll: true });
    }, 320);
  }, []);

  const handleLoadSample = useCallback((sample: SampleMessage) => {
    setMessage(sample.content);
    setCategory(sample.category);
    setActiveSampleId(sample.id);
    setError(null);
    jumpToAnalyzer();
  }, [jumpToAnalyzer]);

  const handleSelectFirstExample = useCallback(() => {
    const sample = SAMPLE_MESSAGES[1] ?? SAMPLE_MESSAGES[0];
    if (sample) {
      handleLoadSample(sample);
    }
  }, [handleLoadSample]);

  const handleMessageChange = useCallback((value: string) => {
    setMessage(value);
    setActiveSampleId(null);
    setError(null);
  }, []);

  const handleCategoryChange = useCallback((value: MessageCategory) => {
    setCategory(value);
    setError(null);
  }, []);

  const handleClear = useCallback(() => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsLoading(false);
    setMessage("");
    setActiveSampleId(null);
    setError(null);
    setResult(null);
    setResultMeta(null);
    textareaRef.current?.focus();
  }, []);

  const handleAnalyze = useCallback(async () => {
    const trimmed = message.trim();

    if (trimmed.length === 0) {
      setError("Please paste a message before running an analysis.");
      textareaRef.current?.focus();
      return;
    }

    if (trimmed.length < MIN_MESSAGE_LENGTH) {
      setError(
        `Please paste at least ${MIN_MESSAGE_LENGTH} characters so the analysis has enough context.`,
      );
      textareaRef.current?.focus();
      return;
    }

    if (trimmed.length > MAX_MESSAGE_LENGTH) {
      setError(
        `Message exceeds the ${MAX_MESSAGE_LENGTH.toLocaleString()} character limit. Please trim the text and try again.`,
      );
      textareaRef.current?.focus();
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: trimmed,
          category,
        }),
        signal: controller.signal,
      });

      const textBody = await response.text();
      let payload: Record<string, unknown> | null = null;
      try {
        const parsed = JSON.parse(textBody) as unknown;
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
          payload = parsed as Record<string, unknown>;
        }
      } catch {
        payload = null;
      }

      if (!response.ok) {
        const serverError =
          payload && typeof payload.error === "string"
            ? payload.error
            : `Analysis failed (HTTP ${response.status}). Please try again.`;
        setError(serverError);
        return;
      }

      if (!payload) {
        setError(
          "Received an unreadable response from the server. Please try again.",
        );
        return;
      }

      const validated = validateAnalysisResult(payload.analysis);
      if (!validated) {
        setError(
          "The analysis response was missing required fields. Please try again.",
        );
        return;
      }

      const model =
        typeof payload.model === "string" && payload.model.trim().length > 0
          ? payload.model.trim()
          : "gemini-helium";
      const analyzedAt =
        typeof payload.analyzedAt === "string"
          ? payload.analyzedAt
          : new Date().toISOString();

      setResult(validated);
      setResultMeta({ category, model, analyzedAt });

      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 100);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }
      setError(
        "Unable to reach the analysis server. Check your connection and try again.",
      );
    } finally {
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
        abortControllerRef.current = null;
      }
    }
  }, [category, message]);

  // Allow Ctrl/Cmd+Enter inside the analyzer textarea to trigger analysis
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        (event.metaKey || event.ctrlKey) &&
        event.key === "Enter" &&
        document.activeElement === textareaRef.current &&
        !isLoading
      ) {
        event.preventDefault();
        void handleAnalyze();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleAnalyze, isLoading]);

  return (
    <div className="flex min-h-screen flex-col bg-[#0B1120] text-slate-100">
      <Header onJumpToAnalyzer={jumpToAnalyzer} />
      <main className="flex-1">
        <Hero
          onJumpToAnalyzer={jumpToAnalyzer}
          onSelectFirstExample={handleSelectFirstExample}
        />
        <AnalyzerWorkspace
          message={message}
          category={category}
          isLoading={isLoading}
          error={error}
          activeSampleId={activeSampleId}
          result={result}
          resultMeta={resultMeta}
          onMessageChange={handleMessageChange}
          onCategoryChange={handleCategoryChange}
          onLoadSample={handleLoadSample}
          onAnalyze={() => void handleAnalyze()}
          onClear={handleClear}
          textareaRef={textareaRef}
          resultsRef={resultsRef}
        />
        <ProductInfo />
      </main>
      <Footer />
    </div>
  );
}
