import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { Link, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Clock,
  Loader2,
  MessageSquare,
  Send,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../hooks/use-auth";
import { useGetQuestion, usePostAnswer } from "../hooks/use-backend";
import type { Answer } from "../types";

function timeAgo(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function AnswerCard({ answer, index }: { answer: Answer; index: number }) {
  const shortPrincipal = `${answer.authorId.slice(0, 12)}...`;
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07 }}
      className="community-card rounded-xl p-5 space-y-3"
      data-ocid={`answer.card.${index + 1}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary">
            {String.fromCharCode(65 + (index % 26))}
          </div>
          <span className="text-xs text-muted-foreground font-mono">
            {shortPrincipal}
          </span>
        </div>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" />
          {timeAgo(answer.createdAt)}
        </span>
      </div>
      <p className="text-foreground text-sm leading-relaxed">{answer.text}</p>
    </motion.div>
  );
}

export default function QuestionDetailPage() {
  const { id } = useParams({ from: "/community/$id" });
  const questionId = BigInt(id);
  const { data, isLoading, isError } = useGetQuestion(questionId);
  const { mutate: postAnswer, isPending } = usePostAnswer();
  const { isAuthenticated } = useAuth();
  const [answerText, setAnswerText] = useState("");

  function handleSubmitAnswer(e: React.FormEvent) {
    e.preventDefault();
    if (!answerText.trim()) return;
    postAnswer(
      { questionId, text: answerText.trim() },
      {
        onSuccess: () => {
          toast.success("Answer posted!", {
            description: "Thank you for helping the community.",
          });
          setAnswerText("");
        },
        onError: () => toast.error("Failed to post answer. Please try again."),
      },
    );
  }

  return (
    <Layout>
      <div className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 space-y-6">
        {/* Back */}
        <Link
          to="/community"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          data-ocid="question_detail.back_link"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Community
        </Link>

        {/* Loading */}
        {isLoading && (
          <div className="space-y-4" data-ocid="question_detail.loading_state">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-4 w-1/4" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        )}

        {/* Error */}
        {isError && (
          <div
            className="flex items-center gap-3 bg-destructive/10 border border-destructive/30 rounded-xl px-4 py-4 text-destructive text-sm"
            data-ocid="question_detail.error_state"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            Failed to load question. Please try again.
          </div>
        )}

        {/* Not found */}
        {!isLoading && !isError && !data && (
          <div
            className="text-center py-16 space-y-3"
            data-ocid="question_detail.empty_state"
          >
            <p className="text-foreground font-medium">Question not found</p>
            <p className="text-muted-foreground text-sm">
              This question may have been removed.
            </p>
            <Link to="/community">
              <Button variant="outline" data-ocid="question_detail.back_button">
                Back to Community
              </Button>
            </Link>
          </div>
        )}

        {/* Question */}
        {data && !isLoading && (
          <>
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-card border border-border rounded-2xl p-6 space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0 mt-0.5">
                  <MessageSquare className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1 min-w-0 space-y-2">
                  <p className="text-foreground text-lg font-semibold leading-snug">
                    {data.question.text}
                  </p>
                  <div className="flex items-center gap-3 flex-wrap">
                    {data.question.languageTag && (
                      <Badge
                        variant="outline"
                        className="text-xs border-accent/40 text-accent"
                      >
                        {data.question.languageTag}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground font-mono">
                      {data.question.authorId.slice(0, 14)}...
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="w-3 h-3" />
                      {timeAgo(data.question.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Answers */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <h2 className="font-display font-semibold text-foreground">
                  {data.answers.length}{" "}
                  {data.answers.length === 1 ? "Answer" : "Answers"}
                </h2>
                <Separator className="flex-1" />
              </div>

              {data.answers.length === 0 ? (
                <div
                  className="text-center py-10 text-muted-foreground"
                  data-ocid="answers.empty_state"
                >
                  <p className="text-sm">
                    No answers yet. Be the first to help!
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.answers.map((a, i) => (
                    <AnswerCard key={a.id.toString()} answer={a} index={i} />
                  ))}
                </div>
              )}
            </div>

            {/* Post answer */}
            <div className="space-y-3">
              <Separator />
              <h3 className="font-display font-semibold text-foreground">
                Your Answer
              </h3>
              <ProtectedRoute message="Sign in to post an answer and help the community.">
                {isAuthenticated && (
                  <form onSubmit={handleSubmitAnswer} className="space-y-3">
                    <Textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Share your knowledge... (Hindi, Hinglish, or English)"
                      className="min-h-[100px] bg-card border-border text-foreground resize-none"
                      data-ocid="answer.input"
                    />
                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        disabled={isPending || !answerText.trim()}
                        className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_2px_8px_oklch(0.52_0.18_180/0.35)]"
                        data-ocid="answer.submit_button"
                      >
                        {isPending ? (
                          <Loader2 className="w-4 h-4 animate-spin mr-2" />
                        ) : (
                          <Send className="w-4 h-4 mr-2" />
                        )}
                        Post Answer
                      </Button>
                    </div>
                  </form>
                )}
              </ProtectedRoute>
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
