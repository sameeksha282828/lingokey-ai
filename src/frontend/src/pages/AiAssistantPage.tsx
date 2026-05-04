import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  AlertCircle,
  ArrowUp,
  BotMessageSquare,
  Copy,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import { useGetAIAssist } from "../hooks/use-backend";
import type { AIAssistResult } from "../types";

interface ChatMessage {
  id: string;
  role: "user" | "assistant" | "error";
  content: string;
  extra?: AIAssistResult;
  timestamp: number;
}

const SUGGESTED_PROMPTS = [
  { icon: "🌐", text: "Translate this to Hindi", label: "Translate" },
  { icon: "✍️", text: "Help me write a formal message", label: "Write" },
  { icon: "📚", text: "What does 'ephemeral' mean?", label: "Vocabulary" },
  {
    icon: "🔍",
    text: "Check my grammar: I go to market yesterday",
    label: "Grammar",
  },
  {
    icon: "🗣️",
    text: "How do I say 'thank you' in Japanese?",
    label: "Language",
  },
  {
    icon: "💡",
    text: "Explain the difference between affect and effect",
    label: "Explain",
  },
];

function formatAIContent(result: AIAssistResult): string {
  let out = result.correctedText;
  if (result.corrections.length > 0) {
    out += "\n\n📝 **Corrections:**\n";
    for (const c of result.corrections) {
      out += `• ~~${c.original}~~ → **${c.corrected}** — ${c.explanation}\n`;
    }
  }
  if (result.vocabularyAlternatives.length > 0) {
    out += "\n💬 **Vocabulary Alternatives:**\n";
    for (const v of result.vocabularyAlternatives) {
      const alts = v.alternatives
        .map((a) => `${a.text} (${a.translation})`)
        .join(", ");
      out += `• **${v.word}** → ${alts}\n`;
    }
  }
  return out;
}

function renderMdLine(line: string, key: number) {
  // Minimal inline markdown: **bold**, ~~strikethrough~~
  const parts = line.split(/(\*\*[^*]+\*\*|~~[^~]+~~)/g);
  return (
    <span key={key}>
      {parts.map((part) => {
        if (part.startsWith("**") && part.endsWith("**"))
          return <strong key={part}>{part.slice(2, -2)}</strong>;
        if (part.startsWith("~~") && part.endsWith("~~"))
          return (
            <del key={part} className="text-muted-foreground">
              {part.slice(2, -2)}
            </del>
          );
        return part;
      })}
    </span>
  );
}

function MessageContent({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="space-y-1 text-sm leading-relaxed">
      {lines.map((line, i) =>
        line === "" ? (
          // biome-ignore lint/suspicious/noArrayIndexKey: static content lines
          <div key={i} className="h-2" />
        ) : (
          // biome-ignore lint/suspicious/noArrayIndexKey: static content lines
          <p key={i}>{renderMdLine(line, i)}</p>
        ),
      )}
    </div>
  );
}

function MessageBubble({
  msg,
}: {
  msg: ChatMessage;
  isLatest?: boolean;
}) {
  const isUser = msg.role === "user";
  const isErr = msg.role === "error";

  function handleCopy() {
    navigator.clipboard.writeText(msg.content).then(() => {
      toast.success("Copied to clipboard");
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
      className={`flex gap-3 ${isUser ? "flex-row-reverse" : "flex-row"} group`}
      data-ocid={`chat.message.${msg.id}`}
    >
      {/* Avatar */}
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 mt-0.5">
          <Sparkles className="w-4 h-4 text-primary" />
        </div>
      )}

      {/* Bubble */}
      <div
        className={`relative max-w-[85%] sm:max-w-[75%] ${isUser ? "items-end" : "items-start"} flex flex-col gap-1`}
      >
        <div
          className={
            isErr
              ? "bg-destructive/15 border border-destructive/30 text-destructive rounded-xl px-4 py-3"
              : isUser
                ? "user-message"
                : "ai-message"
          }
        >
          {isErr && (
            <AlertCircle className="w-3.5 h-3.5 inline mr-1.5 shrink-0" />
          )}
          <MessageContent content={msg.content} />
        </div>

        {/* Copy on hover */}
        {!isErr && (
          <button
            type="button"
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground px-1"
            data-ocid={`chat.copy_button.${msg.id}`}
            aria-label="Copy message"
          >
            <Copy className="w-3 h-3" />
            Copy
          </button>
        )}
      </div>
    </motion.div>
  );
}

function TypingIndicator() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 8 }}
      className="flex gap-3 flex-row"
      data-ocid="chat.loading_state"
    >
      <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center shrink-0 mt-0.5">
        <Sparkles className="w-4 h-4 text-primary" />
      </div>
      <div className="ai-message">
        <div className="flex items-center gap-1.5 py-0.5">
          {[0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="w-2 h-2 rounded-full bg-primary/60 block"
              animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1, 0.8] }}
              transition={{
                duration: 1,
                repeat: Number.POSITIVE_INFINITY,
                delay: i * 0.2,
              }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function WelcomeScreen({
  onSuggest,
}: {
  onSuggest: (text: string) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center justify-center flex-1 px-4 py-12 text-center"
      data-ocid="chat.empty_state"
    >
      <div className="w-16 h-16 rounded-2xl bg-primary/20 border border-primary/40 flex items-center justify-center mb-6 shadow-lg">
        <BotMessageSquare className="w-8 h-8 text-primary" />
      </div>
      <h2 className="font-display font-bold text-2xl text-foreground mb-2">
        Ask me anything
      </h2>
      <p className="text-muted-foreground text-sm max-w-sm mb-8">
        Translate languages, fix grammar, explore vocabulary, or just have a
        conversation. I'm here to help.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 w-full max-w-2xl">
        {SUGGESTED_PROMPTS.map((s, i) => (
          <motion.button
            key={s.text}
            type="button"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 + 0.2 }}
            onClick={() => onSuggest(s.text)}
            className="flex items-center gap-3 text-left p-3 rounded-xl bg-card border border-border hover:border-primary/60 hover:bg-card/80 transition-smooth text-sm group"
            data-ocid={`chat.suggestion.${i + 1}`}
          >
            <span className="text-xl shrink-0">{s.icon}</span>
            <span className="text-muted-foreground group-hover:text-foreground transition-colors">
              {s.text}
            </span>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

export default function AiAssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { mutate: getAIAssist, isPending } = useGetAIAssist();

  // Auto-scroll to bottom
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll trigger
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, isPending]);

  // Auto-resize textarea
  function resizeTextarea() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    const maxH = 4 * 24 + 24; // ~4 rows
    el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
  }

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isPending) return;

      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: "user",
        content: trimmed,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, userMsg]);
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";

      getAIAssist(trimmed, {
        onSuccess: (result) => {
          const content = formatAIContent(result);
          const aiMsg: ChatMessage = {
            id: `a-${Date.now()}`,
            role: "assistant",
            content,
            extra: result,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, aiMsg]);
        },
        onError: (err) => {
          const errMsg: ChatMessage = {
            id: `e-${Date.now()}`,
            role: "error",
            content:
              err instanceof Error
                ? err.message
                : "Something went wrong. Please try again.",
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, errMsg]);
        },
      });
    },
    [isPending, getAIAssist],
  );

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  function handleClearChat() {
    if (!showClearConfirm) {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
      return;
    }
    setMessages([]);
    setShowClearConfirm(false);
    toast.success("Chat cleared");
  }

  return (
    <Layout>
      <div className="flex flex-col flex-1 w-full max-w-4xl mx-auto min-h-0">
        {/* Page header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 border-b border-border shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/20 border border-primary/40 flex items-center justify-center">
              <BotMessageSquare className="w-4.5 h-4.5 text-primary" />
            </div>
            <div>
              <h1 className="font-display font-bold text-lg text-foreground leading-none">
                AI Chat
                <span className="ml-2 text-primary text-xs font-mono font-normal tracking-widest align-middle">
                  ✦
                </span>
              </h1>
              <p className="text-muted-foreground text-xs mt-0.5">
                Ask me anything
              </p>
            </div>
          </div>
          {messages.length > 0 && (
            <AnimatePresence mode="wait">
              <motion.div
                key={showClearConfirm ? "confirm" : "clear"}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.15 }}
              >
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearChat}
                  className={`gap-1.5 text-xs ${
                    showClearConfirm
                      ? "text-destructive hover:text-destructive hover:bg-destructive/10"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid="chat.clear_button"
                >
                  {showClearConfirm ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" /> Confirm clear?
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-3.5 h-3.5" /> Clear
                    </>
                  )}
                </Button>
              </motion.div>
            </AnimatePresence>
          )}
        </div>

        {/* Messages area */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="px-4 sm:px-6 py-6">
            {messages.length === 0 ? (
              <WelcomeScreen
                onSuggest={(t) => {
                  setInput(t);
                  textareaRef.current?.focus();
                }}
              />
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {messages.map((msg, idx) => (
                    <MessageBubble
                      key={msg.id}
                      msg={msg}
                      isLatest={idx === messages.length - 1}
                    />
                  ))}
                </AnimatePresence>
                <AnimatePresence>
                  {isPending && <TypingIndicator />}
                </AnimatePresence>
                <div ref={bottomRef} />
              </div>
            )}
          </div>
        </ScrollArea>

        {/* Input bar */}
        <div className="shrink-0 px-4 sm:px-6 py-4 border-t border-border bg-card/50 backdrop-blur-sm">
          <div className="flex items-end gap-3 bg-card border border-border rounded-2xl px-4 py-3 focus-within:border-primary/60 transition-smooth">
            <textarea
              ref={textareaRef}
              value={input}
              rows={1}
              onChange={(e) => {
                setInput(e.target.value);
                resizeTextarea();
              }}
              onKeyDown={handleKeyDown}
              placeholder="Message AI Chat… (Enter to send, Shift+Enter for new line)"
              className="flex-1 bg-transparent text-foreground placeholder:text-muted-foreground resize-none focus:outline-none text-sm leading-6 min-h-[24px] max-h-[120px]"
              disabled={isPending}
              data-ocid="chat.input"
              aria-label="Chat message input"
            />
            <Button
              type="button"
              size="icon"
              disabled={isPending || !input.trim()}
              onClick={() => sendMessage(input)}
              className="w-8 h-8 rounded-xl bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 transition-smooth disabled:opacity-40"
              data-ocid="chat.send_button"
              aria-label="Send message"
            >
              <ArrowUp className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-center text-xs text-muted-foreground mt-2">
            Enter ↵ to send · Shift+Enter for new line · Session only — messages
            clear on refresh
          </p>
        </div>
      </div>
    </Layout>
  );
}
