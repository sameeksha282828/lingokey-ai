import Char "mo:core/Char";
import Nat "mo:core/Nat";
import Nat32 "mo:core/Nat32";
import Text "mo:core/Text";
import Types "../types/translation";

module {

  // ── URL encoding ─────────────────────────────────────────────────────────

  /// Percent-encode a text string for use in a URL query parameter.
  public func urlEncode(text : Text) : Text {
    var result = "";
    for (c in text.chars()) {
      let n = c.toNat32();
      if (
        (n >= 65 and n <= 90) or   // A-Z
        (n >= 97 and n <= 122) or  // a-z
        (n >= 48 and n <= 57) or   // 0-9
        n == 45 or n == 95 or n == 46 or n == 126 // - _ . ~
      ) {
        result #= Text.fromChar(c);
      } else if (n == 32) {
        result #= "+";
      } else if (n < 128) {
        result #= "%" # toHex(n.toNat());
      } else {
        for (b in utf8Bytes(n).vals()) {
          result #= "%" # toHex(b.toNat());
        };
      };
    };
    result;
  };

  private func toHex(n : Nat) : Text {
    hexDigit(n / 16) # hexDigit(n % 16);
  };

  private func hexDigit(n : Nat) : Text {
    switch n {
      case 0 "0"; case 1 "1"; case 2 "2"; case 3 "3"; case 4 "4";
      case 5 "5"; case 6 "6"; case 7 "7"; case 8 "8"; case 9 "9";
      case 10 "A"; case 11 "B"; case 12 "C"; case 13 "D"; case 14 "E";
      case _ "F";
    };
  };

  private func utf8Bytes(cp : Nat32) : [Nat32] {
    if (cp < 0x800) {
      [0xC0 | (cp >> 6), 0x80 | (cp & 0x3F)]
    } else if (cp < 0x10000) {
      [0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)]
    } else {
      [0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F)]
    };
  };

  // ── Request building ─────────────────────────────────────────────────────

  /// Build the MyMemory API URL for a translation request.
  public func buildTranslationRequestBody(text : Text, sourceLang : Text, targetLang : Text) : Text {
    "https://api.mymemory.translated.net/get?q=" # urlEncode(text) # "&langpair=" # sourceLang # "|" # targetLang;
  };

  // ── JSON parsing ─────────────────────────────────────────────────────────

  /// Parse the MyMemory API JSON response into a TranslationResult.
  public func parseTranslationResponse(rawJson : Text, originalText : Text) : Types.TranslationResult {
    if (rawJson.size() == 0) {
      return buildFallbackResult(originalText, "Empty response from translation API");
    };

    let status = switch (extractJsonNumberField(rawJson, "responseStatus")) {
      case (?s) s;
      case null 0;
    };

    let translatedText = switch (extractJsonStringField(rawJson, "translatedText")) {
      case (?t) if (t.size() > 0) t else originalText;
      case null originalText;
    };

    { translatedText; matches = extractTranslationMatches(rawJson); responseStatus = status };
  };

  /// Build a fallback TranslationResult with an error message.
  public func buildFallbackResult(_originalText : Text, errorMsg : Text) : Types.TranslationResult {
    { translatedText = errorMsg; matches = []; responseStatus = 500 };
  };

  // ── Private JSON helpers ─────────────────────────────────────────────────

  /// Extract the first occurrence of a JSON string field value (best-effort, no full parser).
  /// Finds "field": "value" and returns value.
  private func extractJsonStringField(json : Text, field : Text) : ?Text {
    let searchKey = "\"" # field # "\":";
    if (not json.contains(#text searchKey)) return null;
    // Split at the key — take the part after the first occurrence
    let afterKeyIter = json.split(#text searchKey);
    ignore afterKeyIter.next(); // part before the key
    switch (afterKeyIter.next()) {
      case null null;
      case (?afterKey) {
        // afterKey looks like " \"value\"..." — split on '"' to extract the value
        let quoteIter = afterKey.split(#text "\"");
        ignore quoteIter.next(); // whitespace/colon before opening quote
        quoteIter.next();        // the actual value
      };
    };
  };

  /// Extract a Nat value for a given JSON field (best-effort, no full parser).
  private func extractJsonNumberField(json : Text, field : Text) : ?Nat {
    let searchKey = "\"" # field # "\":";
    if (not json.contains(#text searchKey)) return null;
    let afterKeyIter = json.split(#text searchKey);
    ignore afterKeyIter.next();
    switch (afterKeyIter.next()) {
      case null null;
      case (?afterKey) {
        // Collect digit characters until a non-digit appears after we started
        var numStr = "";
        var started = false;
        var done = false;
        for (c in afterKey.chars()) {
          if (done) {
            // already finished collecting — skip
          } else if (c >= '0' and c <= '9') {
            numStr #= Text.fromChar(c);
            started := true;
          } else if (c == ' ' and not started) {
            // skip leading whitespace before digits
          } else if (started) {
            // first non-digit after collecting digits — stop collecting
            done := true;
          };
        };
        if (numStr.size() > 0) Nat.fromText(numStr) else null;
      };
    };
  };

  /// Extract translation match objects from the JSON matches array (best-effort).
  /// Collects each "translation":"..." value found after the "matches" key.
  private func extractTranslationMatches(json : Text) : [Types.TranslationMatch] {
    let matchesKey = "\"matches\":";
    if (not json.contains(#text matchesKey)) return [];

    // Get the JSON content after the "matches" key
    let partsIter = json.split(#text matchesKey);
    ignore partsIter.next();
    let matchesSection = switch (partsIter.next()) {
      case null return [];
      case (?s) s;
    };

    // Find all "translation":"..." occurrences within the matches section
    var results : [Types.TranslationMatch] = [];
    let translationKey = "\"translation\":";
    var isFirst = true;
    for (chunk in matchesSection.split(#text translationKey)) {
      if (isFirst) {
        isFirst := false;
      } else {
        // chunk starts with "\"value\"..." — extract value between first pair of quotes
        let quoteIter = chunk.split(#text "\"");
        ignore quoteIter.next(); // before opening quote
        switch (quoteIter.next()) {
          case null {};
          case (?translation) {
            if (translation.size() > 0) {
              results := results.concat([{
                translation;
                quality = "unknown";
                usage = 0;
              }]);
            };
          };
        };
      };
    };
    results;
  };
};
