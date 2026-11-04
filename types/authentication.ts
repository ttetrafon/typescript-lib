export interface JWTPayload {
  sub: number;
  username: string;
  iat: number;
  exp: number;
  sid: string;
  /** Confirmation claim (RFC 7800): binds the token to the DPoP key via its thumbprint (RFC 9449) */
  cnf: { jkt: string };
}

export interface SessionInfo {
  sid: string;
  jkt: string;
  deviceLabel: string | null;
  createdAt: number;
  lastSeen: number;
}
