export const PROFILE_SUGGESTIONS_UPDATED_EVENT = "rm:profile-suggestions-updated";

// AG2 removed buildProfileSuggestionLookup / hasProfileSuggestion / addSkillToProfile /
// addVerbToProfile from here. They unioned inactive+selected+applied into one "has this term been
// seen" answer and then wrote one-way into domain_profiles, which together meant a term the
// scrape-time aggregator had recorded on its own rendered as an already-added chip nobody could
// click or undo. (Their AG2 replacements, the claim helpers, went in 47p.)

export function emitProfileSuggestionsUpdated(profileId, suggestions = null) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PROFILE_SUGGESTIONS_UPDATED_EVENT, {
    detail: { profileId, suggestions },
  }));
}

// ⛔ 47p (owner 11-29: "thats true of me also has to go"): AG2's claim helpers — buildProfileClaimLookup, hasProfileClaim
// and setProfileClaim (POST /api/domain-profiles/:id/claims, removed on the server) — are gone with claiming a skill.
