import { Button } from "@/components/ui/button";
import {
  ArrowLeftRight,
  Check,
  Copy,
  Loader2,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslateText } from "../hooks/use-backend";
import type {
  TranslationHistoryItem,
  TranslationMatch,
  TranslationResult,
} from "../types";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Chinese (Simplified)" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
  { code: "bn", label: "Bengali" },
  { code: "ta", label: "Tamil" },
  { code: "te", label: "Telugu" },
  { code: "mr", label: "Marathi" },
  { code: "gu", label: "Gujarati" },
  { code: "pa", label: "Punjabi" },
  { code: "kn", label: "Kannada" },
  { code: "nl", label: "Dutch" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" },
  { code: "he", label: "Hebrew" },
  { code: "sv", label: "Swedish" },
  { code: "uk", label: "Ukrainian" },
];

const MAX_CHARS = 5000;
const DEBOUNCE_MS = 1000;

function getLangLabel(code: string): string {
  return LANGUAGES.find((l) => l.code === code)?.label ?? code;
}

export default function TranslatePage() {
  const [sourceText, setSourceText] = useState("");
  const [sourceLang, setSourceLang] = useState("en");
  const [targetLang, setTargetLang] = useState("hi");
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [history, setHistory] = useState<TranslationHistoryItem[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const translateMutation = useTranslateText();

  const runTranslation = useCallback(
    async (text: string, src: string, tgt: string) => {
      if (!text.trim()) return;
      try {
        const res = await translateMutation.mutateAsync({
          text,
          sourceLang: src,
          targetLang: tgt,
        });
        setResult(res);
        setHistory((prev) => {
          const item: TranslationHistoryItem = {
            sourceText: text,
            translatedText: res.translatedText,
            sourceLang: src,
            targetLang: tgt,
            timestamp: Date.now(),
          };
          return [
            item,
            ...prev.filter(
              (h) =>
                h.sourceText !== text ||
                h.sourceLang !== src ||
                h.targetLang !== tgt,
            ),
          ].slice(0, 5);
        });
      } catch {
        setResult(null);
      }
    },
    [translateMutation],
  );

  // Debounced auto-translate
  useEffect(() => {
    if (sourceText.length > 5) {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        runTranslation(sourceText, sourceLang, targetLang);
      }, DEBOUNCE_MS);
    }
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [sourceText, sourceLang, targetLang, runTranslation]);

  function handleSwap() {
    const prevSource = sourceLang;
    const prevTarget = targetLang;
    const prevTranslated = result?.translatedText ?? "";
    setSourceLang(prevTarget);
    setTargetLang(prevSource);
    if (prevTranslated) {
      setSourceText(prevTranslated);
      setResult(null);
    }
  }

  function handleClear() {
    setSourceText("");
    setResult(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);
  }

  async function handleCopy() {
    if (!result?.translatedText) return;
    await navigator.clipboard.writeText(result.translatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleSpeak() {
    if (!result?.translatedText) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(result.translatedText);
    utterance.lang = targetLang;
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utterance);
  }

  function handleHistoryRestore(item: TranslationHistoryItem) {
    setSourceText(item.sourceText);
    setSourceLang(item.sourceLang);
    setTargetLang(item.targetLang);
    setResult({
      translatedText: item.translatedText,
      matches: [],
      responseStatus: BigInt(200),
    });
  }

  const goodMatches = (result?.matches ?? []).filter(
    (m) => Number.parseInt(m.quality, 10) > 50,
  );
  const contextExamples = goodMatches.slice(0, 3);
  const alternatives = goodMatches.slice(1, 4);

  return (
    <div
      className="min-h-screen bg-background py-10 px-4"
      data-ocid="translate.page"
    >
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Page header */}
        <div className="mb-6">
          <h1 className="text-3xl font-display font-bold text-foreground">
            <span className="text-primary">Translate</span>
          </h1>
          <p className="text-muted-foreground mt-1">
            Instant translation powered by AI — 25+ languages including Indian
            regional languages
          </p>
        </div>

        {/* Main two-panel layout */}
        <div className="flex flex-col md:flex-row gap-0 items-stretch relative">
          {/* Source panel */}
          <div
            className="translate-panel translate-panel-accent flex-1 p-6 flex flex-col gap-4"
            data-ocid="translate.source.panel"
          >
            {/* Source language selector */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-display font-semibold text-muted-foreground uppercase tracking-wide">
                Source Language
              </span>
              <select
                className="language-selector text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/60"
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
                data-ocid="translate.source_lang.select"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Source textarea */}
            <textarea
              className="translate-textarea flex-1 min-h-[180px] w-full text-base"
              placeholder="Type or paste text to translate…"
              value={sourceText}
              maxLength={MAX_CHARS}
              onChange={(e) => setSourceText(e.target.value)}
              data-ocid="translate.source.textarea"
            />

            {/* Char counter */}
            <div className="flex justify-end">
              <span
                className={`char-counter ${sourceText.length > MAX_CHARS * 0.9 ? "text-destructive" : ""}`}
                data-ocid="translate.char_counter"
              >
                {sourceText.length} / {MAX_CHARS}
              </span>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3">
              <Button
                className="flex-1 font-display font-semibold text-base bg-primary hover:bg-primary/90 text-primary-foreground transition-smooth shadow-[0_2px_8px_oklch(0.52_0.18_180/0.35)]"
                onClick={() =>
                  runTranslation(sourceText, sourceLang, targetLang)
                }
                disabled={!sourceText.trim() || translateMutation.isPending}
                data-ocid="translate.translate.primary_button"
              >
                {translateMutation.isPending ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                    Translating…
                  </>
                ) : (
                  "Translate"
                )}
              </Button>
              <Button
                variant="secondary"
                onClick={handleClear}
                disabled={!sourceText && !result}
                data-ocid="translate.clear.secondary_button"
              >
                <X className="w-4 h-4 mr-1" /> Clear
              </Button>
            </div>
          </div>

          {/* Swap button — centered between panels */}
          <div className="flex items-center justify-center z-10 md:-mx-5 py-4 md:py-0">
            <button
              type="button"
              className="swap-button shadow-lg"
              onClick={handleSwap}
              aria-label="Swap languages"
              data-ocid="translate.swap.button"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          {/* Output panel */}
          <div
            className="translate-panel flex-1 p-6 flex flex-col gap-4"
            data-ocid="translate.output.panel"
          >
            {/* Target language selector */}
            <div className="flex items-center justify-between">
              <span className="text-sm font-display font-semibold text-muted-foreground uppercase tracking-wide">
                Translated
              </span>
              <select
                className="language-selector text-sm cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary/60"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
                data-ocid="translate.target_lang.select"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Output area */}
            <div
              className="translate-output flex-1 min-h-[180px] text-base leading-relaxed relative"
              data-ocid="translate.output.textarea"
            >
              {translateMutation.isPending ? (
                <div
                  className="flex items-center gap-2 text-muted-foreground"
                  data-ocid="translate.output.loading_state"
                >
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Translating…</span>
                </div>
              ) : translateMutation.isError ? (
                <div
                  className="text-destructive text-sm"
                  data-ocid="translate.output.error_state"
                >
                  Translation failed. Please try again or check your connection.
                </div>
              ) : result?.translatedText ? (
                <p className="text-foreground">{result.translatedText}</p>
              ) : (
                <p
                  className="text-muted-foreground italic text-sm"
                  data-ocid="translate.output.empty_state"
                >
                  Translation will appear here…
                </p>
              )}
            </div>

            {/* Output action buttons */}
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleSpeak}
                disabled={!result?.translatedText}
                aria-label={isSpeaking ? "Stop speaking" : "Speak translation"}
                className="transition-smooth"
                data-ocid="translate.tts.button"
              >
                {isSpeaking ? (
                  <VolumeX className="w-4 h-4" />
                ) : (
                  <Volume2 className="w-4 h-4" />
                )}
              </Button>
              <Button
                size="sm"
                onClick={handleCopy}
                disabled={!result?.translatedText}
                className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold transition-smooth min-w-[90px] shadow-[0_2px_6px_oklch(0.55_0.15_160/0.3)]"
                data-ocid="translate.copy.button"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1.5" /> Copied!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1.5" /> Copy
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Context + Synonyms sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Context examples */}
          <div className="space-y-3" data-ocid="translate.context.section">
            <h2 className="text-lg font-display font-semibold text-foreground">
              Context Examples
            </h2>
            <div className="translate-output min-h-[100px] p-4 font-body">
              {contextExamples.length > 0 ? (
                <ul className="space-y-3">
                  {contextExamples.map((m: TranslationMatch, i: number) => (
                    <li
                      key={`ctx-${m.translation}-${i}`}
                      className="border-b border-border/40 pb-2 last:border-0 last:pb-0"
                      data-ocid={`translate.context.item.${i + 1}`}
                    >
                      <p className="text-sm text-foreground">{m.translation}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Quality: {m.quality} · Used {Number(m.usage)} times
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  className="text-muted-foreground text-sm italic"
                  data-ocid="translate.context.empty_state"
                >
                  No examples available
                </p>
              )}
            </div>
          </div>

          {/* Alternative Translations */}
          <div className="space-y-3" data-ocid="translate.synonyms.section">
            <h2 className="text-lg font-display font-semibold text-foreground">
              Alternative Translations
            </h2>
            <div className="translate-output min-h-[100px] p-4 font-mono text-sm">
              {alternatives.length > 0 ? (
                <ul className="space-y-1.5">
                  {alternatives.map((m: TranslationMatch, i: number) => (
                    <li
                      key={`alt-${m.translation}-${i}`}
                      className="flex gap-2 items-baseline"
                      data-ocid={`translate.synonym.item.${i + 1}`}
                    >
                      <span className="text-accent font-semibold">
                        {i + 2}.
                      </span>
                      <span className="text-foreground">{m.translation}</span>
                      <span className="text-muted-foreground text-xs ml-auto">
                        q: {m.quality}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p
                  className="text-muted-foreground text-sm italic not-italic"
                  data-ocid="translate.synonyms.empty_state"
                >
                  No alternatives available
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Session History */}
        {history.length > 0 && (
          <div className="space-y-3" data-ocid="translate.history.section">
            <h2 className="text-lg font-display font-semibold text-foreground">
              Recent Translations
            </h2>
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              {history.map((item, i) => (
                <button
                  type="button"
                  key={item.timestamp}
                  className="w-full text-left px-4 py-3 flex gap-4 items-center hover:bg-primary/10 transition-smooth border-b border-border/40 last:border-0 group"
                  onClick={() => handleHistoryRestore(item)}
                  data-ocid={`translate.history.item.${i + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground truncate">
                      {item.sourceText}
                    </p>
                    <p className="text-sm text-muted-foreground truncate mt-0.5">
                      → {item.translatedText}
                    </p>
                  </div>
                  <div className="text-xs text-muted-foreground shrink-0 flex flex-col items-end gap-0.5">
                    <span className="text-accent font-mono">
                      {getLangLabel(item.sourceLang)}
                    </span>
                    <span className="text-muted-foreground">
                      → {getLangLabel(item.targetLang)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
