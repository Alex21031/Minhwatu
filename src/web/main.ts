// Browser app runtime entry and orchestrator.
import "./styles.css";
import "./client-theme.css";
import "./preferences.css";
import type {
  PlayStateView,
  RoundHistoryEntry,
  RoomView,
  RoundSetupStateView,
  VisibleCard
} from "../server/protocol.js";

import {
  scoreRound,
  type PlayState,
  type RoundSetupState
} from "../index.js";
import {
  renderCapturedCardStack as renderCapturedCardStackView,
  renderDetailedScoreCard as renderDetailedScoreCardView,
  renderDetailedRoundHistoryList as renderDetailedRoundHistoryListView
} from "./online-render.js";
import {
  renderOnlineLobby as renderOnlineLobbyView,
  renderOnlineRoomMetaPanel as renderOnlineRoomMetaPanelView
} from "./online-room-render.js";
import {
  renderOnlineActionDockView,
  renderOnlineBoardStateView,
  renderOnlineIdleTableView,
  renderOnlineSetupSummaryView,
  renderOnlineTableView,
  renderPlayBoardView
} from "./table-render.js";
import {
  renderBoardStateView,
  renderPhaseControlsView
} from "./local-table-render.js";
import {
  getOnlineCompatibilityError,
  onlineServerSupportsDisplayName,
  onlineServerSupportsHostTransfer,
  onlineServerSupportsKickPlayer,
} from "./online-capabilities.js";
import {
  getDefaultServerUrl as getDefaultServerUrlView,
  loadPersistedAuthSession as loadPersistedAuthSessionView,
  loadPersistedOnlineSession as loadPersistedOnlineSessionView,
  persistOnlineSession as persistOnlineSessionView
} from "./online-session.js";
import {
  AUTH_SESSION_STORAGE_KEY,
  CARD_SCORES,
  ONLINE_RECONNECT_DELAY_MS,
  ONLINE_SESSION_STORAGE_KEY,
  createDealerInputs,
  createInitialAuthState,
  createInitialOnlineState,
  createInitialState,
  type AppState,
  type HomeMenuSection
} from "./app-state.js";
import { getOnlineControlState as getOnlineControlStateView } from "./online-control.js";
import {
  getActiveCount as getActiveCountView,
  getCandidatesFromState as getCandidatesFromStateView,
  getConnectedOnlineRoomPlayer as getConnectedOnlineRoomPlayerView,
  getDealerCandidates as getDealerCandidatesView,
  getDealerLabel as getDealerLabelView,
  getFloorAction as getFloorActionView,
  getOnlineDealerLabel as getOnlineDealerLabelView,
  getOnlineFloorAction as getOnlineFloorActionView,
  getOnlinePlayer as getOnlinePlayerView,
  getOrderedOnlinePlayerIds as getOrderedOnlinePlayerIdsView,
  getPlayPhaseLabel as getPlayPhaseLabelView,
  isInitialFloorTripleCapture as isInitialFloorTripleCaptureView,
  randomBetween as randomBetweenView,
  sortOnlineRoomPlayersBySeat as sortOnlineRoomPlayersBySeatView
} from "./app-helpers.js";
import {
  renderAuthLandingView,
  renderBrand,
  renderHomeMenuRootView,
  renderHomeMenuSectionPageView
} from "./home-render.js";
import { renderActiveRoomWorkspaceView } from "./app-layout-render.js";
import {
  renderSettingsMenuPanelView,
  renderSpectateMenuPanelView
} from "./account-menu-render.js";
import { fetchPublicRoomsFromServer } from "./auth-api.js";
import {
  getHomeSectionMeta as getHomeSectionMetaView,
  getConnectionLabel
} from "./app-copy.js";
import { bindBoardClickRouting } from "./board-click-bindings.js";
import { createOnlineClient } from "./online-client.js";
import { createLocalRoundActions } from "./local-round-actions.js";
import { createAuthSessionRuntime } from "./auth-session-runtime.js";
import { bindAppEvents, updateAuthFieldValue, updateOnlineFieldValue } from "./event-runtime.js";
import { bindPreferences, formatWon, renderPreferences, tr } from "./preferences.js";
const appElement = document.querySelector<HTMLDivElement>("#app");
if (appElement === null) {
  throw new Error("App root element was not found.");
}
const appRoot = appElement;
let pendingOnlineReconnectTimer: number | null = null;

let state = createAppState(7);
async function refreshPublicRooms(): Promise<void> {
  const token = state.auth.sessionToken;
  const rooms = token === null ? [] : await fetchPublicRoomsFromServer(token).catch(() => []);
  if (state.auth.sessionToken !== token || JSON.stringify(state.online.availableRooms) === JSON.stringify(rooms)) {
    return;
  }

  state = { ...state, online: { ...state.online, availableRooms: rooms } };
  if (appRoot.querySelector(".room-entry:not(.room-entry-nested), #room-switch-panel[open]") !== null) {
    render();
  }
}
const onlineClient = createOnlineClient({
  getState: () => state,
  setState: (nextState) => {
    state = nextState;
  },
  render,
  clearPendingReconnect: clearPendingOnlineReconnect,
  scheduleReconnect: scheduleOnlineReconnect,
  reconnectDelayMs: ONLINE_RECONNECT_DELAY_MS,
  getCompatibilityError: getOnlineCompatibilityError,
  refreshPublicRooms
});
const localRoundActions = createLocalRoundActions({
  getState: () => state,
  setState: (nextState) => {
    state = nextState;
  },
  render
});
const authSessionRuntime = createAuthSessionRuntime({
  getState: () => state,
  setState: (nextState) => {
    state = nextState;
  },
  render,
  localStorage: window.localStorage,
  activityTarget: document,
  authSessionStorageKey: AUTH_SESSION_STORAGE_KEY,
  connectOnlineServer: onlineClient.connectOnlineServer,
  disconnectOnlineServer: onlineClient.disconnectOnlineServer,
  maybeAutoReconnectOnlineServer,
  refreshPublicRooms
});
bindBoardClickRouting({
  document,
  getOnlinePlayState: () => state.online.syncedPlayState,
  resolveLocalFloorChoice: (floorCardId) => {
    localRoundActions.resolveFloorChoice(floorCardId, isInitialFloorTripleCapture);
  },
  resolveLocalDiscardChoice: localRoundActions.resolveDiscardChoice,
  resolveLocalDrawFlip: localRoundActions.resolveDrawFlip,
  resolveLocalSelectedHandCard: localRoundActions.resolveSelectedHandCard,
  sendOnlineMessage: onlineClient.sendOnlineMessage
});
bindPreferences(render);
render();
void authSessionRuntime.restoreAuthSession();

function createAppState(playerCount: number): AppState {
  return createInitialState(
    playerCount,
    createInitialAuthState(loadPersistedAuthSessionView(window.localStorage, AUTH_SESSION_STORAGE_KEY)),
    createInitialOnlineState(
      loadPersistedOnlineSessionView(window.localStorage, ONLINE_SESSION_STORAGE_KEY),
      getDefaultServerUrlView(window.location)
    )
  );
}

function persistOnlineSession(): void {
  persistOnlineSessionView(window.localStorage, ONLINE_SESSION_STORAGE_KEY, {
    serverUrl: state.online.serverUrl,
    playerId: state.online.playerId,
    displayNameInput: state.online.displayNameInput,
    roomIdInput: state.online.roomIdInput,
    shouldReconnect: state.online.shouldReconnect
  });
}

function render(): void {
  document.title = tr("민화투 온라인", "Минхвату онлайн");
  persistOnlineSession();
  authSessionRuntime.persistAuthSession();

  const activeElement = document.activeElement;
  const activeField = activeElement instanceof HTMLInputElement ? activeElement : null;
  const wasOnTable = activeElement?.closest(".online-play-layout") != null;
  const caretStart = activeField?.selectionStart;
  const caretEnd = activeField?.selectionEnd;
  const openDetailsIds = Array.from(appRoot.querySelectorAll<HTMLDetailsElement>("details[id][open]"), (details) => details.id);

  if (state.auth.status !== "authenticated" || state.auth.user === null) {
    appRoot.innerHTML = renderAuthLanding();
  } else {
    appRoot.innerHTML = `
      <div class="site-frame">
        <header class="site-header">
          ${renderBrand()}
          <div class="site-account">
            <span class="connection-mark" data-connection="${state.online.connectionStatus}">${getConnectionLabel(state.online.connectionStatus)}</span>
            <span class="site-balance"><span>${tr("보유금", "Баланс")}</span> <strong>${formatWon(state.auth.user.balance)}</strong></span>
          </div>
          ${renderPreferences()}
        </header>
        <main class="site-main">${renderMainColumn()}</main>
      </div>
    `;
  }

  bindEvents();

  for (const detailsId of openDetailsIds) {
    const details = document.getElementById(detailsId);
    if (details instanceof HTMLDetailsElement) {
      details.open = true;
    }
  }

  const nextField = activeElement?.id ? document.getElementById(activeElement.id) : null;
  if (nextField instanceof HTMLInputElement) {
    nextField.focus({ preventScroll: true });
    if (caretStart != null && caretEnd != null) {
      nextField.setSelectionRange(caretStart, caretEnd);
    }
  } else if ((nextField instanceof HTMLButtonElement || nextField instanceof HTMLSelectElement) && !nextField.disabled) {
    nextField.focus({ preventScroll: true });
  } else if (wasOnTable) {
    const nextAction = document.querySelector<HTMLButtonElement>(
      "#online-discard-hand-choice, #online-discard-draw-choice, #online-flip-draw-card, [data-online-floor-card-id], [data-online-card-id]"
    );
    nextAction?.focus({ preventScroll: true });
  }
}

function renderAuthLanding(): string {
  return renderAuthLandingView({
    loginSelected: state.auth.activeForm === "login",
    error: state.auth.error,
    loginUserId: state.auth.loginUserId,
    loginPassword: state.auth.loginPassword,
    signupUserId: state.auth.signupUserId,
    signupName: state.auth.signupName,
    signupPassword: state.auth.signupPassword,
    busy: state.auth.busy,
    checking: state.auth.status === "checking"
  });
}

function renderMainColumn(): string {
  return hasActiveOnlineRoom() ? renderActiveRoomWorkspace() : renderHomeMenu();
}

function renderActiveRoomWorkspace(): string {
  const room = state.online.syncedRoom;
  const isFocusedPlay = state.online.syncedPlayState !== null;

  return renderActiveRoomWorkspaceView({
    titleOwner: room?.players.find((player) => player.isHost)?.displayName ?? null,
    roomId: room?.roomId ?? null,
    playerCount: room?.players.length ?? 0,
    phase: getOnlinePhase(),
    isFocusedPlay,
    tableHtml: renderTable(),
    onlineLobbyHtml: isFocusedPlay ? "" : renderOnlineLobby(),
    roomMetaHtml: isFocusedPlay ? "" : renderOnlineRoomMetaPanel()
  });
}

function getOnlinePhase() {
  return state.online.syncedPlayState?.phase ?? state.online.syncedSetupState?.phase ?? "idle";
}

function hasActiveOnlineRoom(): boolean {
  return state.online.syncedRoom !== null;
}

function renderHomeMenu(): string {
  if (state.homeMenuSection === "home") {
    return renderHomeMenuRoot();
  }

  return renderHomeMenuSectionPage();
}

function renderHomeMenuRoot(): string {
  return renderHomeMenuRootView({
    identityLabel: state.auth.user?.name ?? tr("플레이어", "Игрок"),
    matchButtonHtml: `<button class="home-menu-button launcher-play" data-home-menu-section="match">${tr("대전하기", "Играть")} <span aria-hidden="true">→</span></button>`,
    calculatorButtonHtml: `<a class="launcher-tool" href="/calculator.html">
      <span class="launcher-tool-mark" aria-hidden="true">±</span>
      <span><strong>${tr("정산 계산기", "Калькулятор")}</strong><small>${tr("점수와 정산금 계산", "Очки и выплаты")}</small></span>
      <span class="launcher-tool-arrow" aria-hidden="true">↗</span>
    </a>`,
    spectateButtonHtml: renderHomeMenuButton("spectate", "◉", tr("관전", "Наблюдение"), tr("관전 방법과 권한 확인", "Как смотреть партию")),
    settingsButtonHtml: renderHomeMenuButton("settings", "⚙", tr("설정", "Настройки"), tr("계정 및 보유금 내역", "Аккаунт и история баланса"))
  });
}

function renderHomeMenuSectionPage(): string {
  const meta = getHomeSectionMetaView(state.homeMenuSection);
  return renderHomeMenuSectionPageView({ ...meta, panelHtml: renderHomeMenuPanel() });
}

function renderHomeMenuButton(section: HomeMenuSection, mark: string, label: string, description: string): string {
  return `<button class="home-menu-button launcher-tool" data-home-menu-section="${section}">
    <span class="launcher-tool-mark" aria-hidden="true">${mark}</span>
    <span><strong>${label}</strong><small>${description}</small></span>
    <span class="launcher-tool-arrow" aria-hidden="true">→</span>
  </button>`;
}

function renderHomeMenuPanel(): string {
  switch (state.homeMenuSection) {
    case "spectate":
      return renderSpectateMenuPanel();
    case "settings":
      return renderSettingsMenuPanel();
    case "home":
      return "";
    case "match":
    default:
      return renderMatchMenuPanel();
  }
}

function getOnlineControlState() {
  return getOnlineControlStateView({
    connectionStatus: state.online.connectionStatus,
    syncedSetupState: state.online.syncedSetupState,
    syncedPlayState: state.online.syncedPlayState,
    syncedRoom: state.online.syncedRoom,
    connectedPlayerId: state.online.connectedPlayerId,
    connectedPlayer: getConnectedOnlineRoomPlayer(),
    serverCapabilities: state.online.serverCapabilities,
    getPlayerLabel: getOnlinePlayerLabel
  });
}


function renderMatchMenuPanel(): string {
  return `
    <section class="home-mode-stack">
      ${renderOnlineLobby()}
    </section>
  `;
}

function renderSpectateMenuPanel(): string {
  const canWatch = state.auth.user?.role === "admin";
  const activeRooms = state.auth.adminOverview?.activeRooms ?? [];

  return renderSpectateMenuPanelView({
    canWatch,
    currentRoomId: state.online.syncedRoom?.roomId ?? null,
    activeRooms,
    watchRoomIdInput: state.auth.watchRoomIdInput
  });

  return `
    <section class="panel home-mode-panel">
      <div class="section-kicker">
        <span class="eyebrow">Spectate</span>
        <h2>관전</h2>
      </div>
      <p class="panel-copy">관전자와 기권자는 모든 카드를 볼 수 있습니다. 관리자는 특정 방을 실시간으로 감시하되 게임에는 개입하지 않습니다.</p>
      <div class="home-mode-card-row">
        <article class="score-card">
          <h4>Current Room</h4>
          <p class="score-line"><strong>${state.online.syncedRoom?.roomId ?? "no room"}</strong></p>
        </article>
        <article class="score-card">
          <h4>Visibility</h4>
          <p class="score-line"><strong>spectators see all cards</strong></p>
        </article>
        <article class="score-card">
          <h4>Live Rooms</h4>
          <p class="score-line"><strong>${activeRooms.length}</strong></p>
          <p class="score-line muted">${activeRooms.filter((room) => room.inProgress).length} in progress</p>
        </article>
      </div>
      ${
        !canWatch
          ? ""
          : `
            <div class="admin-grid">
              <article class="score-card admin-panel-card">
                <h4>Admin Watch</h4>
                <label class="field compact">
                  <span>Room ID</span>
                  <input id="admin-watch-room-id" type="text" value="${state.auth.watchRoomIdInput}" />
                </label>
                <div class="button-row compact-button-row">
                  <button id="admin-watch-room" class="primary-button">Watch Room</button>
                  <button id="admin-stop-watch-room" class="secondary-button">Stop Watching</button>
                </div>
              </article>
              <article class="score-card admin-panel-card">
                <h4>Quick Watch</h4>
                ${
                  activeRooms.length === 0
                    ? `<p class="panel-copy">No active rooms right now.</p>`
                    : `
                      <div class="admin-room-list">
                        ${activeRooms.map((room) => `
                          <div class="admin-room-item">
                            <div>
                              <strong>${room.roomId}</strong>
                              <p class="panel-copy">${room.hostName ?? "no host"} · ${room.playerCount} players · ${room.inProgress ? "in progress" : "idle"}</p>
                            </div>
                            <button class="secondary-button admin-watch-room-quick" data-room-id="${room.roomId}">Watch</button>
                          </div>
                        `).join("")}
                      </div>
                    `
                }
              </article>
            </div>
          `
      }
    </section>
  `;

  return `
    <section class="panel home-mode-panel">
      <div class="section-kicker">
        <span class="eyebrow">Spectate</span>
        <h2>관전 안내</h2>
      </div>
      <p class="panel-copy">현재 프로토타입에서는 방 안에서 관전자/기권자 상태가 되면 전체 카드를 볼 수 있습니다. 관전 전용 입장은 다음 단계에서 다듬을 수 있습니다.</p>
      <div class="home-mode-card-row">
        <article class="score-card">
          <h4>Current Room</h4>
          <p class="score-line"><strong>${state.online.syncedRoom?.roomId ?? "no room"}</strong></p>
        </article>
        <article class="score-card">
          <h4>Visibility</h4>
          <p class="score-line"><strong>spectators see all cards</strong></p>
        </article>
      </div>
    </section>
  `;
}

function renderSettingsMenuPanel(): string {
  const viewer = state.auth.user;
  const adminOverview = state.auth.adminOverview;
  const users = adminOverview?.users ?? [];
  const activeRooms = adminOverview?.activeRooms ?? [];
  const auditLog = adminOverview?.auditLog ?? [];
  const balanceLedger = viewer?.ledger ?? [];
  const canUpdateDisplayName =
    state.online.connectionStatus === "connected" &&
    getConnectedOnlineRoomPlayer() !== null &&
    onlineServerSupportsDisplayName(state.online.serverCapabilities);

  return renderSettingsMenuPanelView({
    viewer,
    adminOverview,
    balanceLedger,
    shouldReconnect: state.online.shouldReconnect,
    displayNameInput: state.online.displayNameInput,
    canUpdateDisplayName,
    adminBalanceUserId: state.auth.adminBalanceUserId,
    adminBalanceAmount: state.auth.adminBalanceAmount
  });

  return `
    <section class="panel home-mode-panel">
      <div class="section-kicker">
        <span class="eyebrow">Settings</span>
        <h2>계정 및 설정</h2>
      </div>
      <p class="panel-copy">공개 정보는 이름만 노출됩니다. 잔고와 계정 정보는 본인 또는 관리자만 볼 수 있습니다.</p>
      <div class="home-mode-card-row">
        <article class="score-card">
          <h4>Account</h4>
          <p class="score-line"><strong>${viewer?.name ?? "-"}</strong></p>
          <p class="score-line muted">ID: ${viewer?.userId ?? "-"}</p>
        </article>
        <article class="score-card">
          <h4>Balance</h4>
          <p class="score-line"><strong>${viewer?.balance.toLocaleString() ?? "0"} KRW</strong></p>
        </article>
        <article class="score-card">
          <h4>Reconnect</h4>
          <p class="score-line"><strong>${state.online.shouldReconnect ? "enabled" : "disabled"}</strong></p>
        </article>
        <article class="score-card">
          <h4>Role</h4>
          <p class="score-line"><strong>${viewer?.role ?? "player"}</strong></p>
        </article>
      </div>
      <div class="admin-grid">
        <article class="score-card admin-panel-card">
          <h4>Server</h4>
          <label class="field compact">
            <span>Server URL</span>
            <input id="settings-server-url" type="text" value="${state.online.serverUrl}" />
          </label>
          <div class="button-row compact-button-row">
            <button id="settings-reconnect-server" class="secondary-button">Reconnect</button>
          </div>
        </article>
        <article class="score-card admin-panel-card">
          <h4>Public Profile</h4>
          <label class="field compact">
            <span>Public Name</span>
            <input id="settings-display-name" type="text" value="${state.online.displayNameInput}" />
          </label>
          <div class="button-row compact-button-row">
            <button id="settings-set-display-name" class="secondary-button" ${canUpdateDisplayName ? "" : "disabled"}>Save Name</button>
          </div>
        </article>
      </div>
      <div class="button-row compact-button-row">
        <button id="auth-logout-settings" class="secondary-button">Logout</button>
      </div>
      <div class="admin-grid">
        <article class="score-card admin-panel-card">
          <h4>Wallet History</h4>
          <div class="admin-ledger-list">
            ${
              balanceLedger.length === 0
                ? `<p class="panel-copy">No balance changes yet.</p>`
                : balanceLedger.map((entry) => `
                    <div class="admin-room-item">
                      <div>
                        <strong>${entry.amount >= 0 ? "+" : ""}${entry.amount.toLocaleString()} KRW</strong>
                        <p class="panel-copy">${entry.reason}</p>
                        <p class="panel-copy muted">${new Date(entry.timestamp).toLocaleString()}</p>
                      </div>
                      <strong>${entry.balanceAfter.toLocaleString()} KRW</strong>
                    </div>
                  `).join("")
            }
          </div>
        </article>
      </div>
      ${
        viewer?.role !== "admin"
          ? ""
          : `
            <section class="panel home-mode-panel">
              <div class="section-kicker">
                <span class="eyebrow">Admin</span>
                <h2>관리자 도구</h2>
              </div>
              <div class="home-mode-card-row">
                <article class="score-card">
                  <h4>자산 조정</h4>
                  <label class="field compact">
                    <span>Target ID</span>
                    <input id="admin-balance-user-id" type="text" value="${state.auth.adminBalanceUserId}" />
                  </label>
                  <label class="field compact">
                    <span>Amount</span>
                    <input id="admin-balance-amount" type="number" value="${state.auth.adminBalanceAmount}" />
                  </label>
                  <div class="button-row compact-button-row">
                    <button id="admin-adjust-balance" class="primary-button">Apply</button>
                    <button id="admin-refresh-overview" class="secondary-button">Refresh</button>
                  </div>
                </article>
                <article class="score-card">
                  <h4>Active Rooms</h4>
                  <p class="score-line"><strong>${adminOverview?.activeRooms.length ?? 0}</strong></p>
                  <p class="score-line muted">${adminOverview?.activeRooms.map((room) => `${room.roomId} (${room.playerCount})`).join(", ") ?? "no rooms"}</p>
                </article>
              </div>
              <div class="admin-grid">
                <article class="score-card admin-panel-card">
                  <h4>Quick Watch</h4>
                  <div class="admin-room-list">
                    ${
                      activeRooms.length === 0
                        ? `<p class="panel-copy">No active rooms.</p>`
                        : activeRooms.map((room) => `
                            <div class="admin-room-item">
                              <div>
                                <strong>${room.roomId}</strong>
                                <p class="panel-copy">${room.hostName ?? "no host"} · ${room.playerCount} players · ${room.inProgress ? "in progress" : "idle"}</p>
                              </div>
                              <button class="secondary-button admin-watch-room-quick" data-room-id="${room.roomId}">Watch</button>
                            </div>
                          `).join("")
                    }
                  </div>
                </article>
                <article class="score-card admin-panel-card">
                  <h4>User Ledger</h4>
                  <div class="admin-ledger-list">
                    ${
                      users.length === 0
                        ? `<p class="panel-copy">No users loaded.</p>`
                        : users.map((user) => `
                            <div class="admin-room-item">
                              <div>
                                <strong>${user.name}</strong>
                                <p class="panel-copy">${user.userId} · ${user.role}</p>
                              </div>
                              <strong>${user.balance.toLocaleString()} KRW</strong>
                            </div>
                          `).join("")
                    }
                  </div>
                </article>
              </div>
              <div class="admin-grid">
                <article class="score-card admin-panel-card">
                  <h4>Audit Trail</h4>
                  <div class="admin-audit-list">
                    ${
                      auditLog.length === 0
                        ? `<p class="panel-copy">No audit entries yet.</p>`
                        : auditLog.map((entry) => `<div class="admin-audit-entry">${entry}</div>`).join("")
                    }
                  </div>
                </article>
              </div>
            </section>
          `
      }
    </section>
  `;

  return `
    <section class="panel home-mode-panel">
      <div class="section-kicker">
        <span class="eyebrow">Settings</span>
        <h2>기본 설정</h2>
      </div>
      <p class="panel-copy">연결 기본값과 저장된 로컬 세션 정보를 여기서 확인할 수 있습니다. 실제 방 연결은 대전 메뉴에서 진행합니다.</p>
      <div class="home-mode-card-row">
        <article class="score-card">
          <h4>Server</h4>
          <p class="score-line"><strong>${state.online.serverUrl}</strong></p>
        </article>
        <article class="score-card">
          <h4>Player</h4>
          <p class="score-line"><strong>${state.online.playerId}</strong></p>
        </article>
        <article class="score-card">
          <h4>Reconnect</h4>
          <p class="score-line"><strong>${state.online.shouldReconnect ? "enabled" : "disabled"}</strong></p>
        </article>
      </div>
    </section>
  `;
}

function renderOnlineLobby(): string {
  const controls = getOnlineControlState();
  return renderOnlineLobbyView({
    controls,
    authUser: state.auth.user,
    roomIdInput: state.online.roomIdInput,
    availableRooms: state.online.availableRooms,
    syncedRoom: state.online.syncedRoom,
    onlineError: state.online.error
  });


}

function getConnectedOnlineRoomPlayer(): RoomView["players"][number] | null {
  return getConnectedOnlineRoomPlayerView(state.online.syncedRoom);
}

function getOnlinePlayer(playerId: string | null): RoomView["players"][number] | null {
  return getOnlinePlayerView(state.online.syncedRoom, playerId);
}

function getOnlinePlayerLabel(playerId: string | null): string {
  const player = getOnlinePlayer(playerId);
  if (player === null) {
    return playerId === null ? tr("미정", "Не определён") : tr("이전 참가자", "Бывший участник");
  }

  return player.displayName;
}

function getOnlinePlayerSeatIndex(playerId: string): number | null {
  return getOnlinePlayer(playerId)?.seatIndex ?? null;
}

function renderOnlineRoomMetaPanel(): string {
  const room = state.online.syncedRoom;
  const connectedPlayer = getConnectedOnlineRoomPlayer();
  const isHost = connectedPlayer !== null && room?.hostPlayerId === connectedPlayer.playerId;
  const supportsHostTransfer = onlineServerSupportsHostTransfer(state.online.serverCapabilities);
  const supportsKickPlayer = onlineServerSupportsKickPlayer(state.online.serverCapabilities);
  const canManageRoster = state.online.connectionStatus === "connected" && isHost && (supportsHostTransfer || supportsKickPlayer);

  if (room === null) {
    return "";
  }

  return renderOnlineRoomMetaPanelView({
    room,
    connectedPlayer,
    canManageRoster,
    supportsHostTransfer,
    supportsKickPlayer,
    sortedPlayers: sortOnlineRoomPlayersBySeat(room.players)
  });

}

function renderOnlineSetupSummary(setupState: RoundSetupStateView | null): string {
  return renderOnlineSetupSummaryView(setupState, {
    getPlayerLabel: getOnlinePlayerLabel,
    renderVisibleCard
  });
}

function renderOnlinePlaySummary(playState: PlayStateView | null): string {
  if (playState === null) {
    return `<p class="panel-copy">No synchronized play state is active for this room.</p>`;
  }

  const isCurrentOnlinePlayer =
    playState.phase !== "completed" && playState.currentPlayerId === state.online.connectedPlayerId;
  const onlineFloorAction = getOnlineFloorAction(playState, isCurrentOnlinePlayer);
  const onlineDrawPileAction =
    isCurrentOnlinePlayer && playState.phase === "awaiting_draw_flip" ? "flip-draw-pile" : "";
  const scoring =
    playState.phase === "completed"
      ? scoreRound(playState.capturedByPlayer, playState.activePlayerIds)
      : null;
  const orderedPlayerIds = getOrderedOnlinePlayerIds(playState.activePlayerIds);
  const bottomPlayerId = orderedPlayerIds.includes(state.online.connectedPlayerId ?? "")
    ? state.online.connectedPlayerId ?? orderedPlayerIds[orderedPlayerIds.length - 1]
    : orderedPlayerIds[orderedPlayerIds.length - 1];
  const topPlayerIds = orderedPlayerIds.filter((playerId) => playerId !== bottomPlayerId);

  return `
    <div class="online-play-layout">
      <div class="table-opponent-grid">
        ${topPlayerIds.map((playerId) => renderOnlinePlayerPod(playState, playerId, "top", isCurrentOnlinePlayer)).join("")}
      </div>
      <section class="online-table-arena">
        <div class="zone-header online-table-arena-header">
          <h3>Synced Play</h3>
          <span>${playState.phase === "completed" ? "round complete" : `Current: ${getOnlinePlayerLabel(playState.currentPlayerId)}`}</span>
        </div>
        <p class="panel-copy">${
          playState.phase === "completed"
            ? "The server-authoritative round is complete."
            : isCurrentOnlinePlayer
              ? "It is your synchronized turn."
              : "Waiting for the active synchronized player."
        }</p>
        ${renderOnlineActionHint(playState, isCurrentOnlinePlayer)}
        <div class="online-center-grid">
          <section class="zone online-floor-cluster ${onlineFloorAction === "" ? "" : "clickable-zone"}" ${onlineFloorAction === "" ? "" : `data-online-action="${onlineFloorAction}"`}>
            <div class="zone-header">
              <h3>Floor</h3>
              <span>${playState.floorCards.length} cards</span>
            </div>
            <div class="card-row online-floor-row">
              ${playState.floorCards.map((cardId) => renderOnlineFloorCard(playState, cardId, isCurrentOnlinePlayer)).join("")}
            </div>
          </section>
          <section class="zone online-draw-cluster ${onlineDrawPileAction === "" ? "" : "clickable-zone"}" ${onlineDrawPileAction === "" ? "" : `data-online-action="${onlineDrawPileAction}"`}>
            <div class="zone-header">
              <h3>Draw Pile</h3>
              <span>${playState.drawPileCards.length} remain</span>
            </div>
            <div class="pile-stack online-pile-stack">
              <div class="pile-card">${playState.drawPileCards.length}</div>
              ${
                playState.phase === "awaiting_draw_choice"
                  ? `
                    <div class="revealed-card">
                      <span class="mini-label">Revealed</span>
                      ${renderVisibleCard(playState.revealedDrawCard)}
                    </div>
                  `
                  : ""
              }
            </div>
            ${
              playState.viewerMode === "spectator"
                ? `<div class="card-row small online-draw-preview">${playState.drawPileCards.map(renderVisibleCard).join("")}</div>`
                : ""
            }
          </section>
        </div>
      </section>
      ${
        bottomPlayerId === undefined
          ? ""
          : `<div class="online-self-band">${renderOnlinePlayerPod(playState, bottomPlayerId, "bottom", isCurrentOnlinePlayer)}</div>`
      }
      ${
        scoring === null
          ? ""
          : `
            <section class="zone stage-result-zone">
              <div class="zone-header">
                <h3>Synced Result</h3>
                <span>${scoring.status === "reset" ? "Reset" : "Scored"}</span>
              </div>
              ${
                scoring.status === "reset"
                  ? `<p class="panel-copy">Three or more players completed Yak. The synchronized round resets with no settlement.</p>`
                  : `<div class="score-grid">
                    ${scoring.players.map((player) =>
                      renderDetailedScoreCard(
                        getOnlinePlayerLabel(player.playerId),
                        player,
                        playState.capturedByPlayer[player.playerId] ?? []
                      )
                    ).join("")}
                    </div>`
              }
            </section>
          `
      }
    </div>
  `;
}

function renderOnlinePlayerPod(
  playState: PlayStateView,
  playerId: string,
  position: "top" | "bottom",
  isCurrentOnlinePlayer: boolean
): string {
  const handCards = playState.hands[playerId] ?? [];
  const capturedCards = playState.capturedByPlayer[playerId] ?? [];
  const isSelf = playerId === state.online.connectedPlayerId;
  const isActiveTurn = playState.phase !== "completed" && playState.currentPlayerId === playerId;
  const isDealer = getOnlineDealerLabel() === playerId;

  return `
    <article class="online-player-pod ${position === "bottom" ? "online-player-pod-self" : "online-player-pod-top"} ${isActiveTurn ? "active-turn" : ""}">
      <div class="online-player-head">
        <div>
          <h4>${getOnlinePlayerLabel(playerId)}${isSelf ? " (You)" : ""}</h4>
          <div class="online-player-badges">
            ${isDealer ? `<span class="roster-pill roster-pill-strong">Dealer</span>` : ""}
            ${isActiveTurn ? `<span class="roster-pill roster-pill-good">Turn</span>` : ""}
            <span class="roster-pill roster-pill-muted">${capturedCards.length} captured</span>
          </div>
        </div>
      </div>
      <div class="card-row ${position === "bottom" ? "online-hand-row-self" : "small online-hand-row-top"}">
        ${handCards.map((cardId) => renderOnlineHandCard(playState, playerId, cardId, isCurrentOnlinePlayer)).join("")}
      </div>
      ${renderCapturedCardStack(capturedCards, position === "bottom" ? "online-captured-preview online-captured-preview-self" : "online-captured-preview")}
    </article>
  `;
}

function renderCapturedCardStack(cards: readonly string[], extraClassName = ""): string {
  if (cards.length === 0) {
    return "";
  }

  const className = extraClassName === "" ? "captured-stack-row" : `captured-stack-row ${extraClassName}`;
  return `
    <div class="${className}">
      ${cards.map((cardId) => `<div class="captured-stack-card">${renderCard(cardId)}</div>`).join("")}
    </div>
  `;
}

function renderScoreDetailCard(
  playerLabel: string,
  player: RoundHistoryEntry["players"][number] | ReturnType<typeof scoreRound>["players"][number],
  capturedCards: readonly string[]
): string {
  return `
    <article class="score-card score-card-detailed">
      <h4>${playerLabel}</h4>
      <p class="score-line">Base: <strong>${player.baseCardScore}</strong></p>
      <p class="score-line">Entry: <strong>${player.entryFee}</strong></p>
      <p class="score-line">Yak Net: <strong>${player.yakNetScore}</strong></p>
      <p class="score-line">Final: <strong>${player.finalScore}</strong></p>
      <p class="score-line">Money: <strong>${player.amountWon >= 0 ? "+" : ""}${player.amountWon.toLocaleString()} KRW</strong></p>
      <p class="score-line muted">Counts: gwang ${player.counts.gwang}, yeolkkeut ${player.counts.yeolkkeut}, tti ${player.counts.tti}, pi ${player.counts.pi}</p>
      <p class="score-line muted">Yak Months: ${player.yakMonths.length === 0 ? "none" : player.yakMonths.join(", ")}</p>
      ${
        player.yakAdjustments.length === 0
          ? `<p class="score-line muted">Yak Detail: none</p>`
          : `<p class="score-line muted">Yak Detail: ${player.yakAdjustments
              .map((adjustment) => `${adjustment.month}월 ${adjustment.kind === "bonus" ? "+" : ""}${adjustment.points} (${getOnlinePlayerLabel(adjustment.sourcePlayerId)})`)
              .join(", ")}</p>`
      }
      ${renderCapturedCardStack(capturedCards, "history-captured-row")}
    </article>
  `;
}

function renderOnlineActionHint(playState: PlayStateView, isCurrentOnlinePlayer: boolean): string {
  if (!isCurrentOnlinePlayer && playState.phase !== "completed") {
    return `<p class="panel-copy">${tr("상대의 플레이를 기다리고 있어요.", "Ждём хода другого игрока.")}</p>`;
  }

  switch (playState.phase) {
    case "awaiting_hand_play":
      return `<p class="panel-copy">${tr("아래 손패에서 낼 패를 선택하세요.", "Выберите карту с руки.")}</p>`;
    case "awaiting_draw_flip":
      return `<p class="panel-copy">${tr("더미에서 맨 위 패를 한 장 뒤집으세요.", "Откройте верхнюю карту колоды.")}</p>`;
    case "awaiting_hand_choice":
    case "awaiting_draw_choice": {
      const isHandChoice = playState.phase === "awaiting_hand_choice";
      const discardId = isHandChoice ? "online-discard-hand-choice" : "online-discard-draw-choice";
      const hasMatch = playState.matchingFloorCards.length > 0;
      return `
        <div class="turn-choice">
          ${isHandChoice ? renderVisibleCard(playState.pendingHandCard) : ""}
          <p class="panel-copy">${hasMatch ? tr("테두리가 표시된 같은 달의 바닥패를 선택하세요.", "Выберите подсвеченную карту того же месяца.") : tr("같은 달의 바닥패가 없어요.", "На столе нет карты того же месяца.")}</p>
          ${hasMatch ? "" : `<button id="${discardId}" class="primary-button">${tr("바닥에 놓기", "Положить на стол")}</button>`}
        </div>`;
    }
    case "completed":
      return "";
    default:
      return "";
  }
}

function renderPhaseControls(): string {
  return renderPhaseControlsView({
    playState: state.playState,
    setupState: state.setupState,
    cutIndex: state.cutIndex,
    dealerInputs: state.dealerInputs,
    cardScores: CARD_SCORES,
    getDealerCandidates,
    getPlayPhaseLabel,
    isInitialFloorTripleCapture,
    renderCard
  });
}

function renderTable(): string {
  if (hasActiveOnlineRoom()) {
    return renderOnlineTable();
  }

  return renderOnlineIdleTable();
}

function renderOnlineIdleTable(): string {
  return renderOnlineIdleTableView({
    connectionStatus: state.online.connectionStatus,
    playerId: state.online.playerId,
    connectedPlayerId: state.online.connectedPlayerId
  });
}

function renderOnlineTable(): string {
  const room = state.online.syncedRoom;
  if (room === null) {
    return "";
  }

  return renderOnlineTableView({
    isLive: state.online.syncedPlayState !== null,
    onlineError: state.online.error,
    boardHtml: renderOnlineBoardState(),
    actionDockHtml: renderOnlineActionDock()
  });
}

function sortOnlineRoomPlayersBySeat(players: RoomView["players"]): RoomView["players"] {
  return sortOnlineRoomPlayersBySeatView(players);
}

function getOrderedOnlinePlayerIds(playerIds: readonly string[]): string[] {
  return getOrderedOnlinePlayerIdsView(playerIds, (playerId) => getOnlinePlayer(playerId)?.seatIndex ?? Number.MAX_SAFE_INTEGER);
}

function renderBoardState(): string {
  return renderBoardStateView({
    playState: state.playState,
    setupState: state.setupState,
    renderPlayBoard,
    renderCard,
    getDealerCandidates
  });
}

function renderOnlineBoardState(): string {
  return renderOnlineBoardStateView({
    syncedPlayState: state.online.syncedPlayState,
    syncedSetupState: state.online.syncedSetupState,
    roundHistoryHtml: state.online.roundHistory.length === 0 ? "" : renderDetailedRoundHistoryListView(state.online.roundHistory, 3, {
      getPlayerLabel: getOnlinePlayerLabel,
      renderCard
    }),
    connectedPlayerId: state.online.connectedPlayerId,
    dealerId: getOnlineDealerLabel(),
    getPlayerLabel: getOnlinePlayerLabel,
    getSeatIndex: getOnlinePlayerSeatIndex,
    getOrderedPlayerIds: getOrderedOnlinePlayerIds,
    getFloorAction: getOnlineFloorAction,
    renderActionHint: renderOnlineActionHint,
    renderVisibleCard,
    renderCard,
    renderOnlineFloorCard,
    renderOnlineHandCard
  });
}

function renderOnlineActionDock(): string {
  return renderOnlineActionDockView(getOnlineControlState());
}

function renderRoundHistoryList(limit = 5): string {
  const history = state.online.roundHistory.slice(0, limit);
  if (history.length === 0) {
    return `<p class="panel-copy">No completed rounds yet.</p>`;
  }

  return `
    <div class="admin-ledger-list">
      ${history.map((entry) => `
        <div class="admin-room-item">
          <div>
            <strong>${entry.status === "reset" ? "Reset Round" : "Scored Round"}</strong>
            <p class="panel-copy">${entry.summaryText}</p>
            <p class="panel-copy muted">${new Date(entry.completedAt).toLocaleString()} · next dealer ${entry.nextDealerId ?? "same"}</p>
          </div>
          <div>
            ${entry.players.length === 0 ? `<strong>-</strong>` : entry.players.map((player) => `<div class="panel-copy"><strong>${player.playerId}</strong> ${player.amountWon >= 0 ? "+" : ""}${player.amountWon.toLocaleString()} KRW</div>`).join("")}
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

function renderDetailedScoreCard(
  playerLabel: string,
  player: RoundHistoryEntry["players"][number] | ReturnType<typeof scoreRound>["players"][number],
  capturedCards: readonly string[]
): string {
  return renderDetailedScoreCardView(playerLabel, player, capturedCards, {
    renderCard,
    getPlayerLabel: getOnlinePlayerLabel
  });
}

function renderDetailedRoundHistoryList(limit = 5): string {
  return renderDetailedRoundHistoryListView(state.online.roundHistory, limit, {
    getPlayerLabel: getOnlinePlayerLabel,
    renderCard
  });
}

function renderPlayBoard(playState: PlayState): string {
  return renderPlayBoardView({
    playState,
    roundHistoryHtml: renderDetailedRoundHistoryListView(state.online.roundHistory, 3, {
      getPlayerLabel: getOnlinePlayerLabel,
      renderCard
    }),
    getPlayerLabel: getOnlinePlayerLabel,
    getFloorAction,
    isInitialFloorTripleCapture,
    renderFloorCard,
    renderHandCard,
    renderCard,
    renderCapturedCardStack: (cards, extraClassName) =>
      renderCapturedCardStackView(cards, renderCard, extraClassName)
  });
}

function renderFloorCard(playState: PlayState, cardId: string): string {
  if (isSelectableFloorCard(playState, cardId)) {
    return `<button class="choice-card-button floor-choice-button" data-floor-card-id="${cardId}" title="Choose ${cardId}">${renderCard(cardId)}</button>`;
  }

  return renderCard(cardId);
}

function renderHandCard(playState: PlayState, playerId: string, cardId: string): string {
  if (
    (playState.phase === "awaiting_hand_play" || playState.phase === "awaiting_hand_choice") &&
    playState.currentPlayerId === playerId
  ) {
    return `<button class="play-card-button" data-card-id="${cardId}" title="Play ${cardId}">${renderCard(cardId)}</button>`;
  }

  return renderCard(cardId);
}

function renderOnlineFloorCard(playState: PlayStateView, cardId: string, isCurrentOnlinePlayer: boolean): string {
  if (
    isCurrentOnlinePlayer &&
    (playState.phase === "awaiting_hand_choice" || playState.phase === "awaiting_draw_choice") &&
    playState.matchingFloorCards.includes(cardId)
  ) {
    const label = getCardLabel(cardId);
    return `<button class="online-floor-choice-button" data-online-floor-card-id="${cardId}" aria-label="${tr(`${label} 바닥패 선택`, `Взять со стола: ${label}`)}">${renderVisibleCard(cardId)}</button>`;
  }

  return renderVisibleCard(cardId);
}

function renderOnlineHandCard(
  playState: PlayStateView,
  playerId: string,
  cardId: VisibleCard,
  isCurrentOnlinePlayer: boolean
): string {
  if (
    isCurrentOnlinePlayer &&
    (playState.phase === "awaiting_hand_play" || playState.phase === "awaiting_hand_choice") &&
    playState.currentPlayerId === playerId &&
    cardId !== "hidden"
  ) {
    const isSelected = playState.phase === "awaiting_hand_choice" && cardId === playState.pendingHandCard;
    const label = getCardLabel(cardId);
    return `<button class="online-play-card-button" data-online-card-id="${cardId}" aria-label="${tr(`${label} 내기`, `Сыграть: ${label}`)}" aria-pressed="${isSelected}">${renderVisibleCard(cardId)}</button>`;
  }

  return renderVisibleCard(cardId);
}

function isSelectableFloorCard(playState: PlayState, cardId: string): boolean {
  if (playState.phase === "awaiting_hand_choice" || playState.phase === "awaiting_draw_choice") {
    return playState.matchingFloorCards.includes(cardId);
  }

  return false;
}

function renderCard(cardId: string): string {
  return `<img class="card-art" src="${getCardImage(cardId)}" alt="${getCardLabel(cardId)}" draggable="false" />`;
}

function getCardLabel(cardId: string): string {
  const [month, index] = cardId.split("_");
  return tr(`${Number(month)}월 패 ${index}`, `Месяц ${Number(month)}, карта ${index}`);
}

function renderVisibleCard(cardId: VisibleCard): string {
  if (cardId === "hidden") {
    return `<div class="card-back" role="img" aria-label="${tr("뒤집힌 패", "Закрытая карта")}"></div>`;
  }

  return renderCard(cardId);
}

function bindEvents(): void {
  bindAppEvents({
    getState: () => state,
    setState: (nextState) => {
      state = nextState;
    },
    render,
    createAppState,
    authSessionRuntime,
    onlineClient,
    localRoundActions,
    getConnectedOnlineRoomPlayer,
    getDealerCandidates,
    getCandidatesFromState,
    randomBetween
  });
}

function updateAuthField(
  field:
    | "loginUserId"
    | "loginPassword"
    | "signupUserId"
    | "signupName"
    | "signupPassword"
    | "watchRoomIdInput"
    | "adminBalanceUserId"
    | "adminBalanceAmount",
  value: string
): void {
  state = updateAuthFieldValue(state, field, value);
}

function maybeAutoReconnectOnlineServer(): void {
  if (!state.online.shouldReconnect) {
    return;
  }

  onlineClient.connectOnlineServer();
}

function scheduleOnlineReconnect(): void {
  if (!state.online.shouldReconnect || state.online.connectionStatus !== "disconnected") {
    return;
  }

  if (pendingOnlineReconnectTimer !== null) {
    return;
  }

  pendingOnlineReconnectTimer = window.setTimeout(() => {
    pendingOnlineReconnectTimer = null;
    if (state.online.shouldReconnect && state.online.connectionStatus === "disconnected") {
      onlineClient.connectOnlineServer();
    }
  }, ONLINE_RECONNECT_DELAY_MS);
}

function clearPendingOnlineReconnect(): void {
  if (pendingOnlineReconnectTimer === null) {
    return;
  }

  window.clearTimeout(pendingOnlineReconnectTimer);
  pendingOnlineReconnectTimer = null;
}

function getDealerCandidates(): string[] {
  return getDealerCandidatesView(state.setupState);
}

function getCandidatesFromState(setupState: RoundSetupState): string[] {
  return getCandidatesFromStateView(setupState);
}

function getPlayPhaseLabel(playState: PlayState): string {
  return getPlayPhaseLabelView(playState);
}

function getDealerLabel(): string {
  return getDealerLabelView(state.playState, state.dealtState, state.setupState);
}

function getOnlineDealerLabel(): string {
  return getOnlineDealerLabelView(state.online.syncedPlayState, state.online.syncedSetupState);
}

function getActiveCount(): number {
  return getActiveCountView(state.playState, state.dealtState, state.setupState, state.room.players.length);
}

function getCardImage(cardId: string): string {
  return `/cards/minhwatu/exported/${cardId}.png`;
}

function randomBetween(min: number, max: number): number {
  return randomBetweenView(min, max);
}

function getFloorAction(playState: PlayState): "discard-to-floor" | "" {
  return getFloorActionView(playState);
}

function getOnlineFloorAction(
  playState: PlayStateView,
  isCurrentOnlinePlayer: boolean
): "discard-to-floor" | "" {
  return getOnlineFloorActionView(playState, isCurrentOnlinePlayer);
}

function isInitialFloorTripleCapture(
  playState: PlayState,
  cardId: string
): boolean {
  return (playState.phase === "awaiting_hand_choice" || playState.phase === "awaiting_draw_choice") &&
    isInitialFloorTripleCaptureView(playState, cardId);
}

