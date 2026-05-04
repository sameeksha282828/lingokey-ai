import Array "mo:core/Array";
import Int "mo:core/Int";
import Iter "mo:core/Iter";
import List "mo:core/List";
import Map "mo:core/Map";
import Text "mo:core/Text";
import Time "mo:core/Time";
import Types "../types/users-questions-answers";

module {

  // ── Profile helpers ──────────────────────────────────────────────────────

  /// Create a new user profile with the current timestamp.
  public func newProfile(displayName : Text, nativeLanguage : Text, learningLanguage : Text) : Types.UserProfile {
    {
      displayName;
      nativeLanguage;
      learningLanguage;
      joinedAt = Time.now();
    };
  };

  // ── Question helpers ─────────────────────────────────────────────────────

  /// Build a new QuestionInternal with an auto-assigned id.
  public func newQuestion(id : Types.QuestionId, authorId : Types.UserId, text : Text, languageTag : ?Text) : Types.QuestionInternal {
    {
      id;
      authorId;
      text;
      languageTag;
      createdAt = Time.now();
      answers = [];
    };
  };

  /// Project a QuestionInternal to its shareable Question view.
  public func toPublicQuestion(q : Types.QuestionInternal) : Types.Question {
    {
      id = q.id;
      authorId = q.authorId;
      text = q.text;
      languageTag = q.languageTag;
      createdAt = q.createdAt;
      answerCount = q.answers.size();
    };
  };

  /// List all questions sorted by descending createdAt with offset/limit pagination.
  public func listQuestions(
    questions : List.List<Types.QuestionInternal>,
    offset : Nat,
    limit : Nat,
  ) : Types.PaginatedQuestions {
    let sorted = questions
      .sort(func(a, b) { Int.compare(b.createdAt, a.createdAt) });
    let total = sorted.size();
    let page = sorted
      .values()
      .drop(offset)
      .take(limit)
      .map(toPublicQuestion)
      |> _.toArray();
    let nextOffset : ?Nat = if (offset + limit < total) ?(offset + limit) else null;
    { questions = page; total; nextOffset };
  };

  /// Get a single question with all its answers.
  public func getQuestionWithAnswers(
    questions : List.List<Types.QuestionInternal>,
    id : Types.QuestionId,
  ) : ?Types.QuestionWithAnswers {
    switch (questions.find(func(q : Types.QuestionInternal) : Bool { q.id == id })) {
      case null null;
      case (?q) ?{
        question = toPublicQuestion(q);
        answers = q.answers;
      };
    };
  };

  /// Search questions by keyword (case-insensitive substring match on text).
  public func searchQuestions(
    questions : List.List<Types.QuestionInternal>,
    keyword : Text,
  ) : [Types.Question] {
    let lower = keyword.toLower();
    questions
      .filter(func(q : Types.QuestionInternal) : Bool {
        q.text.toLower().contains(#text lower)
      })
      .sort(func(a, b) { Int.compare(b.createdAt, a.createdAt) })
      .values()
      .map(toPublicQuestion)
      |> _.toArray();
  };

  /// Return all questions authored by a specific user, sorted by descending createdAt.
  public func getQuestionsByUser(
    questions : List.List<Types.QuestionInternal>,
    userId : Types.UserId,
  ) : [Types.Question] {
    questions
      .filter(func(q : Types.QuestionInternal) : Bool { q.authorId == userId })
      .sort(func(a, b) { Int.compare(b.createdAt, a.createdAt) })
      .values()
      .map(toPublicQuestion)
      |> _.toArray();
  };

  // ── Answer helpers ───────────────────────────────────────────────────────

  /// Add an answer to a question in place; returns the new Answer or null if question not found.
  public func addAnswer(
    questions : List.List<Types.QuestionInternal>,
    nextAnswerId : Nat,
    questionId : Types.QuestionId,
    authorId : Types.UserId,
    text : Text,
  ) : ?Types.Answer {
    let newAns : Types.Answer = {
      id = nextAnswerId;
      questionId;
      authorId;
      text;
      createdAt = Time.now();
    };
    var found = false;
    questions.mapInPlace(func(q : Types.QuestionInternal) : Types.QuestionInternal {
      if (q.id == questionId) {
        found := true;
        { q with answers = q.answers.concat([newAns]) };
      } else {
        q;
      };
    });
    if (found) ?newAns else null;
  };

  // ── AI cache helpers ─────────────────────────────────────────────────────

  /// Look up a cached AI result by input text key.
  public func getCachedResult(
    cache : Map.Map<Types.AICacheKey, Types.AIAssistResult>,
    inputText : Text,
  ) : ?Types.AIAssistResult {
    cache.get(inputText);
  };

  /// Store an AI result in the cache.
  public func cacheResult(
    cache : Map.Map<Types.AICacheKey, Types.AIAssistResult>,
    inputText : Text,
    result : Types.AIAssistResult,
  ) {
    cache.add(inputText, result);
  };

  /// Parse raw JSON text from the AI API into an AIAssistResult.
  /// Returns null if parsing fails or format is unexpected.
  /// Note: JSON parsing in Motoko is limited — we do best-effort text extraction.
  /// Parse raw JSON text from the Gemini AI API into an AIAssistResult.
  /// Extracts the text from candidates[0].content.parts[0].text.
  /// Falls back to the raw response on parse failure.
  public func parseAIResponse(rawJson : Text) : ?Types.AIAssistResult {
    if (rawJson.size() == 0) return null;

    // Extract the "text" field from Gemini response:
    // Shape: {"candidates":[{"content":{"parts":[{"text":"..."}]}}]}
    // Strategy: find first occurrence of "\"text\":\"" and extract value until closing unescaped quote.
    let responseText = extractGeminiText(rawJson);
    let resultText = switch responseText {
      case (?t) t;
      case null rawJson; // fallback: treat entire response as the text
    };

    ?{
      correctedText = resultText;
      corrections = [];
      vocabularyAlternatives = [];
    };
  };

  /// Extract the Gemini response text from candidates[0].content.parts[0].text.
  /// Finds the first occurrence of "\"text\":\"" and reads chars until an unescaped closing quote.
  private func extractGeminiText(json : Text) : ?Text {
    // We look for the pattern: "text":" (with the opening quote of the value)
    let needle = "\"text\":\"";
    if (not json.contains(#text needle)) return null;

    // Split on the needle — everything after the first split is the value start
    let parts = json.split(#text needle);
    let iter = parts;
    ignore iter.next(); // discard everything before the needle
    switch (iter.next()) {
      case null null;
      case (?afterNeedle) {
        // afterNeedle starts immediately after the opening quote of the value.
        // Read chars until we hit an unescaped closing double-quote.
        var value = "";
        var escaped = false;
        var done = false;
        for (c in afterNeedle.chars()) {
          if (done) {
            // skip remaining chars
          } else if (escaped) {
            // previous char was backslash — emit the escape sequence
            if (c == 'n') {
              value #= "\n";
            } else if (c == 't') {
              value #= "\t";
            } else if (c == 'r') {
              value #= "\r";
            } else {
              value #= Text.fromChar(c);
            };
            escaped := false;
          } else if (c == '\\') {
            escaped := true;
          } else if (c == '\"') {
            // unescaped closing quote — value ends here
            done := true;
          } else {
            value #= Text.fromChar(c);
          };
        };
        if (value.size() > 0) ?value else null;
      };
    };
  };

  /// Build the JSON request body to send to the Gemini AI API.
  public func buildAIRequestBody(inputText : Text) : Text {
    "{\"system_instruction\":{\"parts\":[{\"text\":\"You are a helpful AI assistant. Answer any question helpfully and clearly.\"}]},\"contents\":[{\"parts\":[{\"text\":\"" # escapeJson(inputText) # "\"}]}]}";
  };

  /// Escape special characters for embedding in a JSON string.
  private func escapeJson(text : Text) : Text {
    var result = "";
    for (c in text.chars()) {
      if (c == '\\') {
        result #= "\\\\";
      } else if (c == '\"') {
        result #= "\\\"";
      } else if (c == '\n') {
        result #= "\\n";
      } else if (c == '\t') {
        result #= "\\t";
      } else {
        result #= Text.fromChar(c);
      };
    };
    result;
  };

  /// Build a mock/fallback AIAssistResult when the AI API is unavailable.
  public func buildFallbackResult(inputText : Text) : Types.AIAssistResult {
    {
      correctedText = inputText;
      corrections = [];
      vocabularyAlternatives = [];
    };
  };
};
