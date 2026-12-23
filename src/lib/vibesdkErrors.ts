/**
 * Turn a raw VibeSDK/edge-function error string into a message safe to show
 * a user. Without this, callers were putting `error.message` straight into a
 * toast, so things like `HTTP 405: {"error":"Follow-up failed: 405",...}` or
 * a raw RateLimitExceededError payload ended up on screen verbatim.
 */
export function formatVibeSDKError(error: string | null | undefined): string {
  if (!error) return 'An error occurred while processing your request.';

  // Two unrelated conditions both answer 429, so order matters here. The
  // user's own message allowance is checked first: it used to fall through to
  // the generator-quota branch below, which told someone who had simply run
  // out of messages to "try again in a few hours" — waiting never helps, they
  // need a bigger plan or the next billing cycle.
  if (/Message limit reached/i.test(error)) {
    return 'You have used all the messages included in your plan. Upgrade your plan or wait for your next billing cycle to continue.';
  }

  if (/rate limit exceeded/i.test(error) || /RATE_LIMITED/i.test(error) || /HTTP 429/.test(error)) {
    // The generator allows 3 new sites per 24 hours. Say that plainly —
    // otherwise an exhausted quota is indistinguishable from a broken product,
    // and the user retries into the same wall.
    return 'Site creation limit reached: 3 new sites per 24 hours. Your existing projects can still be opened and edited — a new site can be created once the oldest of the three falls outside the 24-hour window.';
  }

  if (/Follow-up failed/i.test(error) || /HTTP 40[459]/.test(error)) {
    return "This project's live preview has expired after a period of inactivity. Try your request again — if it keeps failing, ask to regenerate the site.";
  }

  if (/timeout/i.test(error)) {
    return 'The request took too long. Try a simpler request.';
  }

  if (/No modifications generated/i.test(error)) {
    return 'No changes were generated. Try rephrasing your request more precisely.';
  }

  if (/validation/i.test(error)) {
    return 'A validation error occurred. Please try again.';
  }

  // Never leak raw HTTP/JSON error bodies to the user.
  if (/^HTTP \d+/.test(error) || error.trim().startsWith('{')) {
    return 'An error occurred while processing your request. Please try again.';
  }

  return error;
}
