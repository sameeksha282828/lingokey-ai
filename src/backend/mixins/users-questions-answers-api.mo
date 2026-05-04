import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import AccessControl "mo:caffeineai-authorization/access-control";
import OutCall "mo:caffeineai-http-outcalls/outcall";
import Lib "../lib/users-questions-answers";
import Types "../types/users-questions-answers";

/// Public API mixin for Users, Community Q&A, and AI Typing Assistance.
mixin (
  accessControlState : AccessControl.AccessControlState,
  userProfiles : Map.Map<Principal, Types.UserProfile>,
  questions : List.List<Types.QuestionInternal>,
  aiCache : Map.Map<Types.AICacheKey, Types.AIAssistResult>,
) {

  var nextQuestionId : Nat = 0;
  var nextAnswerId : Nat = 0;


  // ── Transform callback required by http-outcalls ─────────────────────────
  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // ── User Profile endpoints ───────────────────────────────────────────────

  /// Get the calling user's profile; null if none exists yet.
  public query ({ caller }) func getCallerUserProfile() : async ?Types.UserProfile {
    userProfiles.get(caller);
  };

  /// Create or update the calling user's profile.
  public shared ({ caller }) func saveCallerUserProfile(
    displayName : Text,
    nativeLanguage : Text,
    learningLanguage : Text,
  ) : async () {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: must be logged in to save profile");
    };
    let profile = Lib.newProfile(displayName, nativeLanguage, learningLanguage);
    userProfiles.add(caller, profile);
  };

  /// Fetch any user's public profile.
  public query func getUserProfile(userId : Principal) : async ?Types.UserProfile {
    userProfiles.get(userId);
  };

  // ── Community Q&A endpoints ──────────────────────────────────────────────

  /// Create a new question; caller must be an authenticated user.
  public shared ({ caller }) func createQuestion(
    text : Text,
    languageTag : ?Text,
  ) : async Types.Question {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: must be logged in to post a question");
    };
    let id = nextQuestionId;
    nextQuestionId += 1;
    let q = Lib.newQuestion(id, caller, text, languageTag);
    questions.add(q);
    Lib.toPublicQuestion(q);
  };

  /// List all questions sorted by recency with pagination.
  public query func listQuestions(offset : Nat, limit : Nat) : async Types.PaginatedQuestions {
    Lib.listQuestions(questions, offset, limit);
  };

  /// Get a question by ID together with all its answers.
  public query func getQuestion(id : Types.QuestionId) : async ?Types.QuestionWithAnswers {
    Lib.getQuestionWithAnswers(questions, id);
  };

  /// Post a reply/answer to a question; caller must be an authenticated user.
  public shared ({ caller }) func postAnswer(
    questionId : Types.QuestionId,
    text : Text,
  ) : async Types.Answer {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: must be logged in to post an answer");
    };
    let answerId = nextAnswerId;
    nextAnswerId += 1;
    switch (Lib.addAnswer(questions, answerId, questionId, caller, text)) {
      case null Runtime.trap("Question not found");
      case (?answer) answer;
    };
  };

  /// Search questions by keyword.
  public query func searchQuestions(keyword : Text) : async [Types.Question] {
    Lib.searchQuestions(questions, keyword);
  };

  /// Get all questions authored by the calling user.
  public query ({ caller }) func getMyQuestions() : async [Types.Question] {
    Lib.getQuestionsByUser(questions, caller);
  };

  // ── AI Typing Assistance endpoints ───────────────────────────────────────

  /// Call the Gemini AI API with any user input. Results are cached by input text.
  public shared ({ caller }) func getAIAssist(inputText : Text) : async Types.AIAssistResult {
    if (caller.isAnonymous()) {
      Runtime.trap("Unauthorized: must be logged in to use AI assist");
    };

    // Check cache first
    switch (Lib.getCachedResult(aiCache, inputText)) {
      case (?cached) return cached;
      case null {};
    };

    // Call external AI API
    let requestBody = Lib.buildAIRequestBody(inputText);
    let headers : [OutCall.Header] = [
      { name = "Content-Type"; value = "application/json" },
      { name = "x-goog-api-key"; value = "AIzaSyAn07iYv-X6Acw0J96FlIaYDXhWbK38v38" },
    ];

    let result = try {
      let rawResponse = await OutCall.httpPostRequest(
        "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=AIzaSyAn07iYv-X6Acw0J96FlIaYDXhWbK38v38",
        headers,
        requestBody,
        transform,
      );
      switch (Lib.parseAIResponse(rawResponse)) {
        case (?parsed) parsed;
        case null Lib.buildFallbackResult(inputText);
      };
    } catch (_) {
      // Graceful fallback if API call fails
      Lib.buildFallbackResult(inputText);
    };

    // Cache and return
    Lib.cacheResult(aiCache, inputText, result);
    result;
  };
};
