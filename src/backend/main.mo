import List "mo:core/List";
import Map "mo:core/Map";
import Principal "mo:core/Principal";
import AccessControl "mo:caffeineai-authorization/access-control";
import MixinAuthorization "mo:caffeineai-authorization/MixinAuthorization";
import UQAMixin "mixins/users-questions-answers-api";
import TranslationMixin "mixins/translation-api";
import Types "types/users-questions-answers";

actor {
  // ── Authorization state ──────────────────────────────────────────────────
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // ── User profiles ────────────────────────────────────────────────────────
  let userProfiles = Map.empty<Principal, Types.UserProfile>();

  // ── Community Q&A state ──────────────────────────────────────────────────
  let questions = List.empty<Types.QuestionInternal>();

  // ── AI cache ─────────────────────────────────────────────────────────────
  let aiCache = Map.empty<Types.AICacheKey, Types.AIAssistResult>();

  // ── Include domain API mixins ────────────────────────────────────────────
  include UQAMixin(
    accessControlState,
    userProfiles,
    questions,
    aiCache,
  );

  // ── Translation mixin ────────────────────────────────────────────────────
  include TranslationMixin();
};
