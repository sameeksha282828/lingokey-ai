import Time "mo:core/Time";

module {
  // --- Shared primitive aliases ---
  public type UserId = Principal;
  public type QuestionId = Nat;
  public type AnswerId = Nat;
  public type Timestamp = Time.Time;

  // --- User Profile ---
  public type UserProfile = {
    displayName : Text;
    nativeLanguage : Text;
    learningLanguage : Text;
    joinedAt : Timestamp;
  };

  // --- Community Q&A ---
  public type Question = {
    id : QuestionId;
    authorId : UserId;
    text : Text;
    languageTag : ?Text;
    createdAt : Timestamp;
    answerCount : Nat;
  };

  public type Answer = {
    id : AnswerId;
    questionId : QuestionId;
    authorId : UserId;
    text : Text;
    createdAt : Timestamp;
  };

  public type QuestionWithAnswers = {
    question : Question;
    answers : [Answer];
  };

  public type PaginatedQuestions = {
    questions : [Question];
    total : Nat;
    nextOffset : ?Nat;
  };

  // --- AI Typing Assistance ---
  public type Correction = {
    original : Text;
    corrected : Text;
    explanation : Text;
  };

  public type VocabularyAlternative = {
    word : Text;
    alternatives : [AlternativeTranslation];
  };

  public type AlternativeTranslation = {
    text : Text;
    translation : Text;
  };

  public type AIAssistResult = {
    correctedText : Text;
    corrections : [Correction];
    vocabularyAlternatives : [VocabularyAlternative];
  };

  public type AIAssistRequest = {
    inputText : Text;
  };

  // --- Internal state types (not shared over the wire) ---
  public type QuestionInternal = {
    id : QuestionId;
    authorId : UserId;
    text : Text;
    languageTag : ?Text;
    createdAt : Timestamp;
    answers : [Answer];
  };

  public type AICacheKey = Text;
};
