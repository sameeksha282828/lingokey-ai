import type { backendInterface, UserRole, Question, Answer, PaginatedQuestions, QuestionWithAnswers, UserProfile, AIAssistResult, TransformationOutput, TransformationInput } from "../backend";
import { Principal } from "@icp-sdk/core/principal";

const samplePrincipal = Principal.fromText("2vxsx-fae");

const sampleQuestion1: Question = {
  id: BigInt(1),
  authorId: samplePrincipal,
  languageTag: "hi",
  createdAt: BigInt(Date.now() * 1_000_000),
  text: "Aap kaise ho? - How do I say this more formally in Hindi?",
  answerCount: BigInt(2),
};

const sampleQuestion2: Question = {
  id: BigInt(2),
  authorId: samplePrincipal,
  languageTag: "hi",
  createdAt: BigInt(Date.now() * 1_000_000 - 3600000),
  text: "Mujhe pani chahiye - Is there a polite way to request water in Hindi?",
  answerCount: BigInt(1),
};

const sampleAnswer1: Answer = {
  id: BigInt(1),
  authorId: samplePrincipal,
  createdAt: BigInt(Date.now() * 1_000_000),
  text: "Aap theek hain? is a more formal way to ask how someone is doing in Hindi.",
  questionId: BigInt(1),
};

const sampleAnswer2: Answer = {
  id: BigInt(2),
  authorId: samplePrincipal,
  createdAt: BigInt(Date.now() * 1_000_000 - 1800000),
  text: "You can also say 'Aap kaisa anubhav kar rahe hain?' for a more formal tone.",
  questionId: BigInt(1),
};

const sampleUserProfile: UserProfile = {
  displayName: "Rahul M",
  joinedAt: BigInt(Date.now() * 1_000_000 - 86400000),
  learningLanguage: "Hindi",
  nativeLanguage: "English",
};

const sampleAIResult: AIAssistResult = {
  correctedText: "आप कैसे हैं?",
  corrections: [
    {
      original: "Aap kaise ho",
      corrected: "आप कैसे हैं",
      explanation: "Converted Hinglish to formal Hindi script",
    },
  ],
  vocabularyAlternatives: [
    {
      word: "कैसे",
      alternatives: [
        { text: "किस प्रकार", translation: "in what manner (formal)" },
        { text: "कैसी तरह", translation: "how (informal)" },
      ],
    },
  ],
};

export const mockBackend: backendInterface = {
  _initializeAccessControl: async (): Promise<void> => undefined,

  assignCallerUserRole: async (_user: Principal, _role: UserRole): Promise<void> => undefined,

  createQuestion: async (text: string, _languageTag: string | null): Promise<Question> => ({
    id: BigInt(3),
    authorId: samplePrincipal,
    languageTag: "hi",
    createdAt: BigInt(Date.now() * 1_000_000),
    text,
    answerCount: BigInt(0),
  }),

  getAIAssist: async (_inputText: string): Promise<AIAssistResult> => sampleAIResult,

  getCallerUserProfile: async (): Promise<UserProfile | null> => sampleUserProfile,

  getCallerUserRole: async (): Promise<UserRole> => "user" as UserRole,

  getMyQuestions: async (): Promise<Array<Question>> => [sampleQuestion1, sampleQuestion2],

  getQuestion: async (_id: bigint): Promise<QuestionWithAnswers | null> => ({
    question: sampleQuestion1,
    answers: [sampleAnswer1, sampleAnswer2],
  }),

  getUserProfile: async (_userId: Principal): Promise<UserProfile | null> => sampleUserProfile,

  isCallerAdmin: async (): Promise<boolean> => false,

  listQuestions: async (_offset: bigint, _limit: bigint): Promise<PaginatedQuestions> => ({
    total: BigInt(2),
    nextOffset: undefined,
    questions: [sampleQuestion1, sampleQuestion2],
  }),

  postAnswer: async (questionId: bigint, text: string): Promise<Answer> => ({
    id: BigInt(3),
    authorId: samplePrincipal,
    createdAt: BigInt(Date.now() * 1_000_000),
    text,
    questionId,
  }),

  saveCallerUserProfile: async (_displayName: string, _nativeLanguage: string, _learningLanguage: string): Promise<void> => undefined,

  searchQuestions: async (_keyword: string): Promise<Array<Question>> => [sampleQuestion1],

  transform: async (_input: TransformationInput): Promise<TransformationOutput> => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),

  transformTranslation: async (_input: TransformationInput): Promise<TransformationOutput> => ({
    status: BigInt(200),
    body: new Uint8Array(),
    headers: [],
  }),

  translateText: async (text: string, _sourceLang: string, _targetLang: string) => ({
    translatedText: `[Translated] ${text}`,
    matches: [
      { translation: text, quality: "75", usage: BigInt(42) },
      { translation: `${text} (alt)`, quality: "60", usage: BigInt(15) },
    ],
    responseStatus: BigInt(200),
  }),
};
