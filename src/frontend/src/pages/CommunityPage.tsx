import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  AlertCircle,
  ChevronRight,
  Clock,
  Loader2,
  MessageSquare,
  Plus,
  Search,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../hooks/use-auth";
import {
  useCreateQuestion,
  useListQuestions,
  useSearchQuestions,
} from "../hooks/use-backend";
import type { Question } from "../types";

const LANG_TAGS = [
  "Hindi",
  "Hinglish",
  "Tamil",
  "Bengali",
  "Marathi",
  "General",
];

function timeAgo(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function QuestionCard({
  question,
  index,
}: { question: Question; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
    >
      <Link
        to="/community/$id"
        params={{ id: question.id.toString() }}
        className="community-card block rounded-xl p-5 hover:bg-secondary/40 transition-smooth group"
        data-ocid={`community.question_card.${index + 1}`}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0 space-y-2">
            <p className="text-foreground font-medium leading-snug group-hover:text-primary transition-colors line-clamp-2">
              {question.text}
            </p>
            <div className="flex items-center gap-3 flex-wrap">
              {question.languageTag && (
                <Badge
                  variant="outline"
                  className="text-xs border-accent/40 text-accent"
                >
                  {question.languageTag}
                </Badge>
              )}
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <MessageSquare className="w-3 h-3" />
                {question.answerCount.toString()} answers
              </span>
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                {timeAgo(question.createdAt)}
              </span>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-accent transition-colors shrink-0 mt-1" />
        </div>
      </Link>
    </motion.div>
  );
}

function AskQuestionDialog({
  open,
  onClose,
}: { open: boolean; onClose: () => void }) {
  const [text, setText] = useState("");
  const [tag, setTag] = useState("");
  const { mutate: createQuestion, isPending } = useCreateQuestion();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    createQuestion(
      { text: text.trim(), languageTag: tag || undefined },
      {
        onSuccess: () => {
          toast.success("Question posted!", {
            description: "The community will help you.",
          });
          setText("");
          setTag("");
          onClose();
        },
        onError: () =>
          toast.error("Failed to post question. Please try again."),
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent
        className="bg-card border-border max-w-lg"
        data-ocid="ask.dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-foreground">
            Ask the Community
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label htmlFor="q-text" className="text-muted-foreground text-sm">
              Your question
            </Label>
            <Textarea
              id="q-text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="E.g. Hinglish mein 'formal email' kaise likhein?"
              className="min-h-[100px] bg-background border-input text-foreground resize-none focus:ring-accent"
              required
              data-ocid="ask.question_input"
            />
          </div>
          <div className="space-y-2">
            <Label className="text-muted-foreground text-sm">
              Language tag (optional)
            </Label>
            <div className="flex flex-wrap gap-2">
              {LANG_TAGS.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() => setTag(tag === t ? "" : t)}
                  className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                    tag === t
                      ? "bg-accent border-accent text-accent-foreground"
                      : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
                  }`}
                  data-ocid={`ask.lang_tag.${LANG_TAGS.indexOf(t) + 1}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              data-ocid="ask.cancel_button"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isPending || !text.trim()}
              className="bg-accent text-accent-foreground hover:bg-accent/90"
              data-ocid="ask.submit_button"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
              ) : null}
              Post Question
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function CommunityPage() {
  const [askOpen, setAskOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchEnabled, setSearchEnabled] = useState(false);
  const { isAuthenticated } = useAuth();
  const { data: questionsData, isLoading, isError } = useListQuestions();
  const { data: searchData, isFetching: isSearching } = useSearchQuestions(
    searchQuery,
    searchEnabled && searchQuery.length > 1,
  );

  const displayQuestions =
    searchEnabled && searchQuery.length > 1
      ? (searchData?.questions ?? [])
      : (questionsData?.questions ?? []);

  return (
    <Layout>
      <div className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-4 flex-wrap"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="font-display font-bold text-2xl text-foreground">
                Community Q&A
              </h1>
              <p className="text-muted-foreground text-sm">
                Learn from native speakers and fellow learners
              </p>
            </div>
          </div>
          {isAuthenticated && (
            <Button
              onClick={() => setAskOpen(true)}
              className="bg-accent text-accent-foreground hover:bg-accent/90 font-semibold shrink-0"
              data-ocid="community.ask_button"
            >
              <Plus className="w-4 h-4 mr-2" />
              Ask Question
            </Button>
          )}
        </motion.div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setSearchEnabled(true);
            }}
            placeholder="Search questions..."
            className="pl-10 bg-card border-border text-foreground placeholder:text-muted-foreground"
            data-ocid="community.search_input"
          />
          {isSearching && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground animate-spin" />
          )}
        </div>

        {/* List */}
        {isLoading ? (
          <div className="space-y-3" data-ocid="community.loading_state">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="bg-card border border-border rounded-xl p-5"
              >
                <Skeleton className="h-5 w-3/4 mb-3" />
                <div className="flex gap-2">
                  <Skeleton className="h-4 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
              </div>
            ))}
          </div>
        ) : isError ? (
          <div
            className="flex items-center gap-3 bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-4 text-destructive text-sm"
            data-ocid="community.error_state"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            Failed to load questions. Please refresh the page.
          </div>
        ) : displayQuestions.length === 0 ? (
          <div
            className="text-center py-16 space-y-4"
            data-ocid="community.empty_state"
          >
            <div className="w-16 h-16 rounded-full bg-secondary mx-auto flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-muted-foreground" />
            </div>
            <div>
              <p className="text-foreground font-medium">No questions yet</p>
              <p className="text-muted-foreground text-sm mt-1">
                Be the first to ask the community!
              </p>
            </div>
            {isAuthenticated && (
              <Button
                onClick={() => setAskOpen(true)}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
                data-ocid="community.empty_ask_button"
              >
                <Plus className="w-4 h-4 mr-2" /> Ask First Question
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-3">
            {displayQuestions.map((q, i) => (
              <QuestionCard key={q.id.toString()} question={q} index={i} />
            ))}
          </div>
        )}

        {/* Login prompt for non-authenticated */}
        {!isAuthenticated && !isLoading && displayQuestions.length > 0 && (
          <ProtectedRoute message="Sign in to ask questions and participate in the community.">
            <div />
          </ProtectedRoute>
        )}
      </div>

      <AskQuestionDialog open={askOpen} onClose={() => setAskOpen(false)} />
    </Layout>
  );
}
