import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BookOpen,
  CheckCircle2,
  Clock,
  Globe,
  Loader2,
  MessageSquare,
  Save,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import Layout from "../components/Layout";
import ProtectedRoute from "../components/ProtectedRoute";
import { useAuth } from "../hooks/use-auth";
import {
  useGetCallerProfile,
  useGetMyQuestions,
  useSaveCallerProfile,
} from "../hooks/use-backend";

const LANGUAGES = [
  "Hindi",
  "Hinglish",
  "English",
  "Tamil",
  "Bengali",
  "Marathi",
  "Telugu",
  "Kannada",
  "Gujarati",
  "Punjabi",
];

function timeAgo(ts: bigint): string {
  const ms = Number(ts) / 1_000_000;
  const diff = Date.now() - ms;
  if (diff < 60_000) return "just now";
  if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
  return `${Math.floor(diff / 86_400_000)}d ago`;
}

function ProfileContent() {
  const { identity } = useAuth();
  const { data: profile, isLoading: profileLoading } = useGetCallerProfile();
  const { data: myQuestions, isLoading: questionsLoading } =
    useGetMyQuestions();
  const { mutate: saveProfile, isPending: saving } = useSaveCallerProfile();

  const [displayName, setDisplayName] = useState("");
  const [nativeLanguage, setNativeLanguage] = useState("Hindi");
  const [learningLanguage, setLearningLanguage] = useState("English");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName);
      setNativeLanguage(profile.nativeLanguage);
      setLearningLanguage(profile.learningLanguage);
    }
  }, [profile]);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    saveProfile(
      { displayName: displayName.trim(), nativeLanguage, learningLanguage },
      {
        onSuccess: () => {
          setSaved(true);
          toast.success("Profile saved!", {
            description: "Your language preferences have been updated.",
          });
          setTimeout(() => setSaved(false), 3000);
        },
        onError: () => toast.error("Failed to save profile. Please try again."),
      },
    );
  }

  const principalText = identity?.getPrincipal().toText() ?? "";

  return (
    <div className="flex-1 max-w-3xl mx-auto w-full px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center shadow-[0_4px_16px_oklch(0.52_0.18_180/0.4)]">
          <User className="w-8 h-8 text-primary-foreground" />
        </div>
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            {profile?.displayName || "Your Profile"}
          </h1>
          <p className="text-muted-foreground text-xs font-mono mt-1 truncate max-w-[240px]">
            {principalText}
          </p>
        </div>
      </motion.div>

      {/* Profile form */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="bg-card border border-border rounded-2xl p-6 space-y-6">
          <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
            <Globe className="w-4 h-4 text-primary" />
            Language Profile
          </h2>
          {profileLoading ? (
            <div className="space-y-4" data-ocid="profile.loading_state">
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ) : (
            <form onSubmit={handleSave} className="space-y-5">
              <div className="space-y-2">
                <Label
                  htmlFor="displayName"
                  className="text-muted-foreground text-sm"
                >
                  Display Name
                </Label>
                <Input
                  id="displayName"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="How should the community know you?"
                  className="bg-background border-input text-foreground"
                  required
                  data-ocid="profile.display_name_input"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-sm flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> Native Language
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.slice(0, 6).map((lang) => (
                      <button
                        type="button"
                        key={lang}
                        onClick={() => setNativeLanguage(lang)}
                        className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                          nativeLanguage === lang
                            ? "bg-accent border-accent text-accent-foreground"
                            : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
                        }`}
                        data-ocid={`profile.native_lang.${LANGUAGES.indexOf(lang) + 1}`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label className="text-muted-foreground text-sm flex items-center gap-1">
                    <Globe className="w-3 h-3" /> Learning Language
                  </Label>
                  <div className="flex flex-wrap gap-2">
                    {LANGUAGES.slice(0, 6).map((lang) => (
                      <button
                        type="button"
                        key={lang}
                        onClick={() => setLearningLanguage(lang)}
                        className={`px-3 py-1 rounded-full text-xs border transition-smooth ${
                          learningLanguage === lang
                            ? "bg-primary border-primary text-primary-foreground"
                            : "bg-secondary/40 border-border text-muted-foreground hover:text-foreground"
                        }`}
                        data-ocid={`profile.learning_lang.${LANGUAGES.indexOf(lang) + 1}`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="pt-2">
                <Button
                  type="submit"
                  disabled={saving || !displayName.trim()}
                  className="bg-primary text-primary-foreground hover:bg-primary/90 font-semibold shadow-[0_2px_8px_oklch(0.52_0.18_180/0.35)]"
                  data-ocid="profile.save_button"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />{" "}
                      Saving...
                    </>
                  ) : saved ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2" /> Saved!
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" /> Save Profile
                    </>
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </motion.div>

      {/* My Questions */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="bg-card border border-border rounded-2xl p-6 space-y-4">
          <h2 className="font-display font-semibold text-foreground flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            My Questions
            {myQuestions && (
              <Badge variant="secondary" className="text-xs ml-1">
                {myQuestions.questions.length}
              </Badge>
            )}
          </h2>
          <Separator />
          {questionsLoading ? (
            <div className="space-y-3" data-ocid="profile.questions_loading">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : !myQuestions || myQuestions.questions.length === 0 ? (
            <div
              className="text-center py-8 text-muted-foreground"
              data-ocid="profile.questions_empty"
            >
              <p className="text-sm">You haven't asked any questions yet.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {myQuestions.questions.map((q, i) => (
                <div
                  key={q.id.toString()}
                  className="community-card rounded-xl p-4"
                  data-ocid={`profile.question.${i + 1}`}
                >
                  <p className="text-foreground text-sm line-clamp-2">
                    {q.text}
                  </p>
                  <div className="flex items-center gap-3 mt-2">
                    {q.languageTag && (
                      <Badge
                        variant="outline"
                        className="text-xs border-accent/40 text-accent"
                      >
                        {q.languageTag}
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <MessageSquare className="w-3 h-3" />{" "}
                      {q.answerCount.toString()}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {timeAgo(q.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Layout>
      <ProtectedRoute message="Sign in with Internet Identity to view and edit your profile.">
        <ProfileContent />
      </ProtectedRoute>
    </Layout>
  );
}
