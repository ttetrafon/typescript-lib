export type AccessToken = {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export type CreateSessionResult =
  | { ok: true; sid: string; refreshToken: string }
  | { ok: false; reason: "replay" };

/** Generic JWT claims; enough for password-only (cookie JWT) setups. */
export interface JWTPayload {
  sub: number;
  username: string;
  iat: number;
  exp: number;
}

/** JWT claims for the DPoP + refresh-token flow: adds the session id and the DPoP key binding. */
export interface DpopJWTPayload extends JWTPayload {
  sid: string;
  /** Confirmation claim (RFC 7800): binds the token to the DPoP key via its thumbprint (RFC 9449) */
  cnf: { jkt: string };
}

export type RefreshResult =
  | { ok: true; sid: string; refreshToken: string }
  | { ok: false; reason: "unknown_session" | "key_mismatch" | "expired" | "invalid_token" | "reuse_detected" | "replay" };

/** What a verified cookie-session token (`createSession` / `verifySession`) tells the caller. */
export type SessionTokenInfo = { sessionId: string; expiresAt: number };

/** A DPoP session as listed for a user. */
export interface SessionInfo {
  sid: string;
  jkt: string;
  deviceLabel: string | null;
  createdAt: number;
  lastSeen: number;
}

export type VerifyResult =
  | { ok: true }
  | { ok: false; reason: "unknown_session" | "key_mismatch" | "expired" | "replay" };
