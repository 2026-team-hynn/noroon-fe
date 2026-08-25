export interface SessionCreateResponse {
  session_id: string;
  created_at: string;
}

export interface StoredSession {
  sessionId: string;
  createdAt: string;
}

export type SessionUserStatus = "initial" | "existing";
