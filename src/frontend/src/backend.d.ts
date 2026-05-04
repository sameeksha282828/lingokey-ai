import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface VocabularyAlternative {
    word: string;
    alternatives: Array<AlternativeTranslation>;
}
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type Timestamp = bigint;
export interface QuestionWithAnswers {
    question: Question;
    answers: Array<Answer>;
}
export type QuestionId = bigint;
export interface PaginatedQuestions {
    total: bigint;
    nextOffset?: bigint;
    questions: Array<Question>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export type AnswerId = bigint;
export type UserId = Principal;
export interface Correction {
    explanation: string;
    original: string;
    corrected: string;
}
export interface AlternativeTranslation {
    text: string;
    translation: string;
}
export interface AIAssistResult {
    vocabularyAlternatives: Array<VocabularyAlternative>;
    corrections: Array<Correction>;
    correctedText: string;
}
export interface TranslationResult {
    responseStatus: bigint;
    matches: Array<TranslationMatch>;
    translatedText: string;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface TranslationMatch {
    quality: string;
    translation: string;
    usage: bigint;
}
export interface Answer {
    id: AnswerId;
    authorId: UserId;
    createdAt: Timestamp;
    text: string;
    questionId: QuestionId;
}
export interface Question {
    id: QuestionId;
    authorId: UserId;
    languageTag?: string;
    createdAt: Timestamp;
    text: string;
    answerCount: bigint;
}
export interface UserProfile {
    displayName: string;
    joinedAt: Timestamp;
    learningLanguage: string;
    nativeLanguage: string;
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createQuestion(text: string, languageTag: string | null): Promise<Question>;
    getAIAssist(inputText: string): Promise<AIAssistResult>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyQuestions(): Promise<Array<Question>>;
    getQuestion(id: QuestionId): Promise<QuestionWithAnswers | null>;
    getUserProfile(userId: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    listQuestions(offset: bigint, limit: bigint): Promise<PaginatedQuestions>;
    postAnswer(questionId: QuestionId, text: string): Promise<Answer>;
    saveCallerUserProfile(displayName: string, nativeLanguage: string, learningLanguage: string): Promise<void>;
    searchQuestions(keyword: string): Promise<Array<Question>>;
    transform(input: TransformationInput): Promise<TransformationOutput>;
    transformTranslation(input: TransformationInput): Promise<TransformationOutput>;
    translateText(text: string, sourceLang: string, targetLang: string): Promise<TranslationResult>;
}
