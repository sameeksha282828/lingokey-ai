import OutCall "mo:caffeineai-http-outcalls/outcall";
import Lib "../lib/translation";
import Types "../types/translation";

/// Public API mixin for text translation via the MyMemory free API.
/// translateText is callable by any user, including anonymous principals.
mixin () {

  // ── Transform callback for translation HTTP outcalls ────────────────────
  /// Required by http-outcalls to strip non-deterministic headers from the response.
  public query func transformTranslation(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };

  // ── Translation endpoint ─────────────────────────────────────────────────

  /// Translate text from sourceLang to targetLang using the MyMemory free API.
  /// Callable by any principal (no auth required).
  /// Returns a TranslationResult; on error returns a fallback with error message in translatedText.
  public shared func translateText(
    text : Text,
    sourceLang : Text,
    targetLang : Text,
  ) : async Types.TranslationResult {
    if (text.size() == 0) {
      return {
        translatedText = "";
        matches = [];
        responseStatus = 400;
      };
    };

    let url = Lib.buildTranslationRequestBody(text, sourceLang, targetLang);
    let headers : [OutCall.Header] = [
      { name = "Accept"; value = "application/json" },
    ];

    try {
      let rawResponse = await OutCall.httpGetRequest(
        url,
        headers,
        transformTranslation,
      );
      Lib.parseTranslationResponse(rawResponse, text);
    } catch (_) {
      Lib.buildFallbackResult(text, "Translation service temporarily unavailable");
    };
  };
};
