const INITIAL_SETUP_SESSION_KEY = "noroon:initial-setup-session";
const FIRST_HOME_TOOLTIP_SESSION_KEY = "noroon:first-home-tooltip-session";

/** 온보딩에서 최초 셋업으로 진입한 세션을 기억합니다. */
export function markInitialSetupStarted(sessionId: string): void {
  window.sessionStorage.setItem(INITIAL_SETUP_SESSION_KEY, sessionId);
}

/** 최초 셋업 저장이 성공했을 때만 홈 툴팁을 예약합니다. */
export function markFirstHomeTooltipReady(sessionId: string): void {
  const initialSessionId = window.sessionStorage.getItem(
    INITIAL_SETUP_SESSION_KEY,
  );
  window.sessionStorage.removeItem(INITIAL_SETUP_SESSION_KEY);

  if (initialSessionId === sessionId) {
    window.sessionStorage.setItem(FIRST_HOME_TOOLTIP_SESSION_KEY, sessionId);
  }
}

/** 첫 홈 방문에서 예약을 한 번만 소비하고 다른 세션의 예약은 폐기합니다. */
export function consumeFirstHomeTooltip(sessionId?: string): boolean {
  window.sessionStorage.removeItem(INITIAL_SETUP_SESSION_KEY);
  const pendingSessionId = window.sessionStorage.getItem(
    FIRST_HOME_TOOLTIP_SESSION_KEY,
  );
  window.sessionStorage.removeItem(FIRST_HOME_TOOLTIP_SESSION_KEY);

  return Boolean(sessionId && pendingSessionId === sessionId);
}
