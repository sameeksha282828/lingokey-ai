import { useActor } from "@caffeineai/core-infrastructure";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createActor } from "../backend";
import type {
  AIAssistResult,
  PaginatedQuestions,
  QuestionWithAnswers,
  TranslationResult,
  UserProfile,
} from "../types";

function toUserProfile(raw: {
  displayName: string;
  nativeLanguage: string;
  learningLanguage: string;
  joinedAt: bigint;
}): UserProfile {
  return {
    displayName: raw.displayName,
    nativeLanguage: raw.nativeLanguage,
    learningLanguage: raw.learningLanguage,
    joinedAt: raw.joinedAt,
  };
}

type BackendActor = {
  getCallerUserProfile(): Promise<{ __kind__: string; value?: UserProfile }>;
  saveCallerUserProfile(p: {
    displayName: string;
    nativeLanguage: string;
    learningLanguage: string;
  }): Promise<void>;
  listQuestions(o: bigint, l: bigint): Promise<PaginatedQuestions>;
  getQuestion(
    id: bigint,
  ): Promise<{ __kind__: string; value?: QuestionWithAnswers }>;
  createQuestion(text: string, tag: string[]): Promise<bigint>;
  postAnswer(qId: bigint, text: string): Promise<bigint>;
  getAIAssist(text: string): Promise<AIAssistResult>;
  searchQuestions(q: string, o: bigint, l: bigint): Promise<PaginatedQuestions>;
  getMyQuestions(o: bigint, l: bigint): Promise<PaginatedQuestions>;
  translateText(
    text: string,
    sourceLang: string,
    targetLang: string,
  ): Promise<TranslationResult>;
};

export function useGetCallerProfile() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<UserProfile | null>({
    queryKey: ["callerProfile"],
    queryFn: async () => {
      if (!actor) return null;
      const result = await (
        actor as unknown as BackendActor
      ).getCallerUserProfile();
      if (result.__kind__ === "None") return null;
      return toUserProfile(result.value as UserProfile);
    },
    enabled: !!actor && !isFetching,
  });
}

export function useSaveCallerProfile() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (profile: {
      displayName: string;
      nativeLanguage: string;
      learningLanguage: string;
    }) => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as BackendActor).saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["callerProfile"] });
    },
  });
}

export function useListQuestions(offset = 0, limit = 20) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PaginatedQuestions>({
    queryKey: ["questions", offset, limit],
    queryFn: async () => {
      if (!actor)
        return { questions: [], total: BigInt(0), nextOffset: undefined };
      return (actor as unknown as BackendActor).listQuestions(
        BigInt(offset),
        BigInt(limit),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetQuestion(id: bigint) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<QuestionWithAnswers | null>({
    queryKey: ["question", id.toString()],
    queryFn: async () => {
      if (!actor) return null;
      const result = await (actor as unknown as BackendActor).getQuestion(id);
      if (result.__kind__ === "None") return null;
      return result.value ?? null;
    },
    enabled: !!actor && !isFetching,
  });
}

export function useCreateQuestion() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { text: string; languageTag?: string }) => {
      if (!actor) throw new Error("No actor");
      const tag = params.languageTag ? [params.languageTag] : [];
      return (actor as unknown as BackendActor).createQuestion(
        params.text,
        tag,
      );
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["questions"] });
    },
  });
}

export function usePostAnswer() {
  const { actor } = useActor(createActor);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (params: { questionId: bigint; text: string }) => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as BackendActor).postAnswer(
        params.questionId,
        params.text,
      );
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({
        queryKey: ["question", vars.questionId.toString()],
      });
      qc.invalidateQueries({ queryKey: ["questions"] });
    },
  });
}

export function useGetAIAssist() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (text: string): Promise<AIAssistResult> => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as BackendActor).getAIAssist(text);
    },
  });
}

export function useSearchQuestions(query: string, enabled = false) {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PaginatedQuestions>({
    queryKey: ["searchQuestions", query],
    queryFn: async () => {
      if (!actor)
        return { questions: [], total: BigInt(0), nextOffset: undefined };
      return (actor as unknown as BackendActor).searchQuestions(
        query,
        BigInt(0),
        BigInt(20),
      );
    },
    enabled: !!actor && !isFetching && enabled && query.length > 0,
  });
}

export function useGetMyQuestions() {
  const { actor, isFetching } = useActor(createActor);
  return useQuery<PaginatedQuestions>({
    queryKey: ["myQuestions"],
    queryFn: async () => {
      if (!actor)
        return { questions: [], total: BigInt(0), nextOffset: undefined };
      return (actor as unknown as BackendActor).getMyQuestions(
        BigInt(0),
        BigInt(50),
      );
    },
    enabled: !!actor && !isFetching,
  });
}

export function useTranslateText() {
  const { actor } = useActor(createActor);
  return useMutation({
    mutationFn: async (params: {
      text: string;
      sourceLang: string;
      targetLang: string;
    }): Promise<TranslationResult> => {
      if (!actor) throw new Error("No actor");
      return (actor as unknown as BackendActor).translateText(
        params.text,
        params.sourceLang,
        params.targetLang,
      );
    },
  });
}
