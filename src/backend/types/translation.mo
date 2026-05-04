module {
  /// A single alternative match from the MyMemory translation API.
  public type TranslationMatch = {
    translation : Text;
    quality : Text;
    usage : Nat;
  };

  /// The result returned by the translateText endpoint.
  public type TranslationResult = {
    translatedText : Text;
    matches : [TranslationMatch];
    responseStatus : Nat;
  };
};
