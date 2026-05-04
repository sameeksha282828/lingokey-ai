export interface UserProfile {
  displayName: string;
  nativeLanguage: string;
  learningLanguage: string;
  joinedAt: bigint;
}

export interface Question {
  id: bigint;
  authorId: string;
  text: string;
  languageTag: string | undefined;
  createdAt: bigint;
  answerCount: bigint;
}

export interface Answer {
  id: bigint;
  questionId: bigint;
  authorId: string;
  text: string;
  createdAt: bigint;
}

export interface QuestionWithAnswers {
  question: Question;
  answers: Answer[];
}

export interface PaginatedQuestions {
  questions: Question[];
  total: bigint;
  nextOffset: bigint | undefined;
}

export interface Correction {
  original: string;
  corrected: string;
  explanation: string;
}

export interface VocabularyAlternative {
  word: string;
  alternatives: { text: string; translation: string }[];
}

export interface AIAssistResult {
  correctedText: string;
  corrections: Correction[];
  vocabularyAlternatives: VocabularyAlternative[];
}

export interface TranslationMatch {
  translation: string;
  quality: string;
  usage: bigint;
}

export interface TranslationResult {
  translatedText: string;
  matches: TranslationMatch[];
  responseStatus: bigint;
}

export interface TranslationHistoryItem {
  sourceText: string;
  translatedText: string;
  sourceLang: string;
  targetLang: string;
  timestamp: number;
}
