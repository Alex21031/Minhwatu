import type { PlayState } from "../index.js";
import { determineNextDealer, scoreRound } from "../index.js";
import type { PlayStateView, RoundSetupStateView, VisibleCard } from "../server/protocol.js";
import type { OnlineControlState } from "./online-control.js";
import { getCardCountLabel, getOnlinePhaseLabel } from "./app-copy.js";
import { renderFeedback } from "./client-feedback.js";
import { escapeHtml } from "./html.js";
import { tr } from "./preferences.js";
import {
  renderDetailedRoundHistoryList as renderDetailedRoundHistoryListView,
  renderDetailedScoreCard as renderDetailedScoreCardView,
  renderOnlinePlaySummary as renderOnlinePlaySummaryView
} from "./online-render.js";

interface OnlineSetupSummaryContext {
  getPlayerLabel: (playerId: string | null) => string;
  renderVisibleCard: (cardId: VisibleCard) => string;
}

interface OnlineIdleTableArgs {
  connectionStatus: string;
  playerId: string;
  connectedPlayerId: string | null;
}

interface OnlineBoardStateArgs {
  syncedPlayState: PlayStateView | null;
  syncedSetupState: RoundSetupStateView | null;
  roundHistoryHtml: string;
  connectedPlayerId: string | null;
  dealerId: string;
  getPlayerLabel: (playerId: string | null) => string;
  getSeatIndex: (playerId: string) => number | null;
  getOrderedPlayerIds: (playerIds: readonly string[]) => string[];
  getFloorAction: (playState: PlayStateView, isCurrentOnlinePlayer: boolean) => string;
  renderActionHint: (playState: PlayStateView, isCurrentOnlinePlayer: boolean) => string;
  renderVisibleCard: (cardId: VisibleCard) => string;
  renderCard: (cardId: string) => string;
  renderOnlineFloorCard: (playState: PlayStateView, cardId: string, isCurrentOnlinePlayer: boolean) => string;
  renderOnlineHandCard: (
    playState: PlayStateView,
    playerId: string,
    cardId: VisibleCard,
    isCurrentOnlinePlayer: boolean
  ) => string;
}

interface OnlineTableArgs {
  isLive: boolean;
  onlineError: string | null;
  boardHtml: string;
  actionDockHtml: string;
}

interface LocalPlayBoardArgs {
  playState: PlayState;
  roundHistoryHtml: string;
  getPlayerLabel: (playerId: string | null) => string;
  getFloorAction: (playState: PlayState) => string;
  isInitialFloorTripleCapture: (playState: PlayState, cardId: string) => boolean;
  renderFloorCard: (playState: PlayState, cardId: string) => string;
  renderHandCard: (playState: PlayState, playerId: string, cardId: string) => string;
  renderCard: (cardId: string) => string;
  renderCapturedCardStack: (cards: readonly string[], extraClassName?: string) => string;
}

export function renderOnlineSetupSummaryView(
  setupState: RoundSetupStateView | null,
  context: OnlineSetupSummaryContext
): string {
  if (setupState === null) {
    return "";
  }

  if (setupState.phase === "selecting_initial_dealer") {
    return "";
  }

  if (setupState.phase === "waiting_for_giveups") {
    const chooser = `<strong>${escapeHtml(context.getPlayerLabel(setupState.currentPlayerId))}</strong>`;
    return `
      <p class="panel-copy">${tr(`${chooser}님의 선택을 기다리고 있어요. 남은 기권 인원은 ${setupState.giveUpsNeeded}명이에요.`, `Ждём решения игрока ${chooser}. Ещё должны пропустить партию: ${setupState.giveUpsNeeded}.`)}</p>
      ${
        setupState.pendingDeal === null
          ? ""
          : `
            <div class="hands-grid">
              ${setupState.turnOrder.map((playerId) => `
                <article class="hand-panel ${playerId === setupState.currentPlayerId ? "active-turn" : ""}">
                  <h4>${escapeHtml(context.getPlayerLabel(playerId))}</h4>
                  <div class="card-row small">
                    ${(setupState.pendingDeal?.hands[playerId] ?? []).map(context.renderVisibleCard).join("")}
                  </div>
                </article>
              `).join("")}
            </div>
            <p class="panel-copy">${tr("뒤집힌 바닥패", "Закрытые карты на столе")}: ${getCardCountLabel(setupState.pendingDeal.hiddenFloorCards.length)}</p>
            ${
              setupState.viewerMode === "spectator"
                ? `
                  <div class="card-row small">${setupState.pendingDeal.hiddenFloorCards.map(context.renderVisibleCard).join("")}</div>
                  <p class="panel-copy">${tr("더미 미리 보기", "Карты в колоде")}</p>
                  <div class="card-row small">${setupState.pendingDeal.drawPileCards.map(context.renderVisibleCard).join("")}</div>
                `
                : ""
            }
          `
      }
    `;
  }

  return `
    <p class="panel-copy">${tr("선", "Первый ход")}: <strong>${escapeHtml(context.getPlayerLabel(setupState.dealerId))}</strong></p>
    <p class="panel-copy">${tr("참가자", "Игроки")}: <strong>${setupState.activePlayerIds.map((playerId) => escapeHtml(context.getPlayerLabel(playerId))).join(", ")}</strong></p>
    ${
      setupState.predealtHand === null
        ? ""
        : `
          <p class="panel-copy">${tr("이번 판 내 손패", "Ваши карты на эту партию")}</p>
          <div class="card-row small">${setupState.predealtHand.map(context.renderVisibleCard).join("")}</div>
        `
    }
  `;
}

export function renderOnlineIdleTableView(args: OnlineIdleTableArgs): string {
  return `
    <section class="panel board">
      <div class="board-header board-intro-header">
        <div>
          <h2>Online Workspace</h2>
          <p class="panel-copy">Connect to the multiplayer server, enter or create a room, and move the synchronized table into this workspace.</p>
        </div>
        <div class="chips board-header-chips">
          <span class="chip">Status: ${args.connectionStatus}</span>
          <span class="chip">Player: ${args.playerId}</span>
        </div>
      </div>
      <div class="idle-board-shell">
        <section class="zone online-stage-zone idle-stage-zone">
          <div class="zone-header">
            <h3>Start Online Play</h3>
            <span>${args.connectedPlayerId ?? "offline"}</span>
          </div>
          <p class="panel-copy">1. Connect to the WebSocket server.</p>
          <p class="panel-copy">2. Create or join a room from the command deck.</p>
          <p class="panel-copy">3. Mark every seated player ready, then let the host start setup.</p>
        </section>
        <section class="zone idle-stage-zone">
          <div class="zone-header">
            <h3>Workspace Map</h3>
            <span>new layout</span>
          </div>
          <p class="panel-copy">Center top: command deck for connect, room, and match actions.</p>
          <p class="panel-copy">Center bottom: live table and board-side action dock.</p>
          <p class="panel-copy">Left rail: roster and room status.</p>
        </section>
      </div>
    </section>
  `;
}

export function renderOnlineBoardStateView(args: OnlineBoardStateArgs): string {
  if (args.syncedPlayState !== null) {
    return renderOnlinePlaySummaryView(args.syncedPlayState, {
      roundHistoryHtml: args.roundHistoryHtml,
      connectedPlayerId: args.connectedPlayerId,
      dealerId: args.dealerId,
      getPlayerLabel: (playerId) => args.getPlayerLabel(playerId),
      getSeatIndex: args.getSeatIndex,
      getOrderedPlayerIds: args.getOrderedPlayerIds,
      getFloorAction: args.getFloorAction,
      renderActionHint: args.renderActionHint,
      renderVisibleCard: args.renderVisibleCard,
      renderCard: args.renderCard,
      renderOnlineFloorCard: args.renderOnlineFloorCard,
      renderOnlineHandCard: args.renderOnlineHandCard
    });
  }

  if (args.syncedSetupState !== null && args.syncedSetupState.phase !== "selecting_initial_dealer") {
    return `
      <div class="online-board-stack">
        <section class="client-panel">
          <div class="zone-header">
            <h3>${tr("참가 및 배패 현황", "Участники и раздача")}</h3>
          </div>
          ${renderOnlineSetupSummaryView(args.syncedSetupState, {
            getPlayerLabel: args.getPlayerLabel,
            renderVisibleCard: args.renderVisibleCard
          })}
        </section>
        ${renderRecentRoundsSection(args.roundHistoryHtml)}
      </div>
    `;
  }

  return renderRecentRoundsSection(args.roundHistoryHtml);
}

export function renderRecentRoundsSection(roundHistoryHtml: string): string {
  if (roundHistoryHtml === "") {
    return "";
  }

  return `
    <details id="round-history" class="client-panel round-history">
      <summary>${tr("최근 정산 내역", "Последние результаты")}</summary>
      ${roundHistoryHtml}
    </details>
  `;
}

export function renderOnlineActionDockView(controls: OnlineControlState): string {
  const {
    canStartRoundSetup, canAutoResolveDealer, canDeclareGiveUp, canDealCards,
    canPrepareNextRound, canLeaveRoom, canToggleReady, canAddTestBot, isHost,
    syncedPlayState, syncedSetupState, connectedPlayer, isConnected, totalPlayers,
    disconnectedPlayers, notReadyPlayers
  } = controls;

  if (syncedPlayState !== null && syncedPlayState.phase !== "completed") {
    return "";
  }

  const isIdle = syncedSetupState === null && syncedPlayState === null;
  const isReady = connectedPlayer?.isReady ?? false;
  const readyCount = totalPlayers - notReadyPlayers.length;
  const title = canPrepareNextRound ? tr("판이 끝났어요", "Партия завершена")
    : isIdle ? tr("대전 준비", "Подготовка к игре") : getOnlinePhaseLabel(syncedSetupState?.phase ?? "idle");
  const idleHint = !isConnected ? tr("게임 서버에 다시 연결하는 중이에요.", "Восстанавливаем связь с игровым сервером.")
    : totalPlayers < 5 ? tr(`대전을 시작하려면 ${5 - totalPlayers}명이 더 필요해요.`, `До начала не хватает игроков: ${5 - totalPlayers}.`)
    : disconnectedPlayers.length > 0 ? tr("모든 참가자가 연결되면 대전을 시작할 수 있어요.", "Начать можно, когда все игроки будут в сети.")
    : canStartRoundSetup ? tr("지금 대전을 시작할 수 있어요.", "Можно начинать партию.")
    : notReadyPlayers.length > 0 ? tr("참가자 모두가 준비하면 시작할 수 있어요.", "Партия начнётся, когда все подтвердят готовность.")
    : tr("방장이 시작하면 대전이 열려요.", "Ждём, когда владелец комнаты начнёт партию.");

  return `
    <section class="client-panel room-next-step">
      <div class="next-step-copy">
        <h2>${title}</h2>
        <p class="panel-copy">${isIdle ? idleHint : controls.phaseHint}</p>
      </div>
      ${isIdle ? `
        <div class="room-progress">
          <label for="room-ready-progress">${tr("준비 완료", "Готовы")} <strong>${readyCount}/${totalPlayers}${tr("명", "")}</strong></label>
          <progress id="room-ready-progress" value="${readyCount}" max="${Math.max(1, totalPlayers)}"></progress>
        </div>` : ""}
      <div class="room-next-actions">
        ${canToggleReady ? `<button id="online-toggle-ready" class="${isReady || canStartRoundSetup ? "secondary-button" : "primary-button"}" aria-pressed="${isReady}">${isReady ? tr("준비 취소", "Отменить готовность") : tr("준비하기", "Подтвердить готовность")}</button>` : ""}
        ${isIdle && (isHost || canStartRoundSetup) ? `<button id="online-start-round-setup" class="primary-button" ${canStartRoundSetup ? "" : "disabled"}>${tr("대전 시작", "Начать партию")}</button>` : ""}
        ${canAutoResolveDealer ? `<button id="online-auto-resolve-dealer" class="primary-button" data-draw-count="${syncedSetupState?.phase === "selecting_initial_dealer" ? syncedSetupState.dealerDrawRounds.length : 0}">${tr("선 뽑기", "Провести жеребьёвку")}</button>` : ""}
        ${canDeclareGiveUp ? `<button id="online-play-decision" class="primary-button">${tr("참가하기", "Участвовать")}</button><button id="online-giveup-decision" class="secondary-button">${tr("기권하기", "Пропустить партию")}</button>` : ""}
        ${canDealCards ? `<button id="online-deal-cards" class="primary-button">${tr("패 나누기", "Раздать карты")}</button>` : ""}
        ${canPrepareNextRound ? `<button id="online-prepare-next-round" class="primary-button">${tr("다음 판 준비", "Следующая партия")}</button>` : ""}
      </div>
      ${canAddTestBot || canLeaveRoom ? `
        <div class="room-side-actions">
          ${canAddTestBot ? `<button id="online-add-test-bot" class="secondary-button">${tr("테스트 봇 추가", "Добавить бота")}</button>` : ""}
          ${canLeaveRoom ? `<button id="online-leave-room-dock" class="secondary-button">${tr("방 나가기", "Выйти из комнаты")}</button>` : ""}
        </div>` : ""}
    </section>
  `;
}

export function renderOnlineTableView(args: OnlineTableArgs): string {
  return `
    <div class="match-table ${args.isLive ? "match-table-live" : ""}">
      ${renderFeedback(args.onlineError)}
      ${args.actionDockHtml}
      ${args.boardHtml}
    </div>
  `;
}

export function renderPlayBoardView(args: LocalPlayBoardArgs): string {
  const { playState } = args;
  const activePlayerId = playState.phase === "completed" ? null : playState.currentPlayerId;
  const scoring =
    playState.phase === "completed"
      ? scoreRound(playState.capturedByPlayer, playState.activePlayerIds)
      : null;
  const nextDealer =
    scoring !== null && scoring.status === "scored"
      ? determineNextDealer(
          scoring.players.map((player) => ({
            playerId: player.playerId,
            finalScore: player.finalScore,
            orderIndex: playState.activePlayerIds.indexOf(player.playerId)
          }))
        )
      : null;
  const revealedDrawCard = playState.phase === "awaiting_draw_choice" ? playState.revealedDrawCard : null;
  const pendingInitialTriple =
    playState.phase === "awaiting_hand_choice"
      ? args.isInitialFloorTripleCapture(playState, playState.pendingHandCard)
      : playState.phase === "awaiting_draw_choice"
        ? args.isInitialFloorTripleCapture(playState, playState.revealedDrawCard)
        : false;
  const floorAction = args.getFloorAction(playState);
  const drawPileAction = playState.phase === "awaiting_draw_flip" ? "flip-draw-pile" : "";

  return `
    <div class="deal-layout table-stage-grid">
      <section class="zone stage-floor-zone ${floorAction === "" ? "" : "clickable-zone"}" ${floorAction === "" ? "" : `data-action="${floorAction}"`}>
        <div class="zone-header">
          <h3>Floor</h3>
          <span>${playState.floorCards.length} cards</span>
        </div>
        <p class="panel-copy">
          ${
            playState.phase === "awaiting_hand_choice"
              ? playState.matchingFloorCards.length > 0
                ? pendingInitialTriple
                  ? `Choose any month-matching floor card for ${playState.pendingHandCard}. All three initial floor cards of that month will be captured.`
                  : `Choose a floor card for ${playState.pendingHandCard}.`
                : `No match exists for ${playState.pendingHandCard}. Discard it from the control panel.`
              : playState.phase === "awaiting_draw_choice"
                ? playState.matchingFloorCards.length > 0
                  ? pendingInitialTriple
                    ? `Choose any month-matching floor card for ${playState.revealedDrawCard}. All three initial floor cards of that month will be captured.`
                    : `Choose a floor card for ${playState.revealedDrawCard}.`
                  : `No match exists for ${playState.revealedDrawCard}. Discard it from the control panel.`
                : "Matching floor cards become selectable during choice steps."
          }
        </p>
        <div class="card-row">
          ${playState.floorCards.map((cardId) => args.renderFloorCard(playState, cardId)).join("")}
        </div>
      </section>
      <section class="zone stage-pile-zone ${drawPileAction === "" ? "" : "clickable-zone"}" ${drawPileAction === "" ? "" : `data-action="${drawPileAction}"`}>
        <div class="zone-header">
          <h3>Draw Pile</h3>
          <span>${playState.drawPile.length} cards remain</span>
        </div>
        <div class="pile-stack">
          <div class="pile-card">${playState.drawPile.length}</div>
          ${
            revealedDrawCard === null
              ? ""
              : `
                <div class="revealed-card">
                  <span class="mini-label">Revealed</span>
                  ${args.renderCard(revealedDrawCard)}
                </div>
              `
          }
        </div>
      </section>
      <section class="zone stage-hands-zone">
        <div class="zone-header">
          <h3>Hands</h3>
          <span>Turn order: ${playState.turnOrder.join(" -> ")}</span>
        </div>
        <div class="hands-grid">
          ${playState.activePlayerIds.map((playerId) => `
            <article class="hand-panel ${playerId === activePlayerId ? "active-turn" : ""}">
              <h4>${playerId}</h4>
              <div class="card-row small">
                ${(playState.hands[playerId] ?? []).map((cardId) => args.renderHandCard(playState, playerId, cardId)).join("")}
              </div>
            </article>
          `).join("")}
        </div>
      </section>
      <section class="zone stage-captured-zone">
        <div class="zone-header">
          <h3>Captured Cards</h3>
          <span>${playState.lastTurn === null ? "No turns yet" : `Last turn: ${playState.lastTurn.playerId}`}</span>
        </div>
        <div class="hands-grid">
          ${playState.activePlayerIds.map((playerId) => `
            <article class="hand-panel">
              <h4>${playerId}</h4>
              ${args.renderCapturedCardStack(playState.capturedByPlayer[playerId] ?? [], "history-captured-row")}
            </article>
          `).join("")}
        </div>
      </section>
      ${
        scoring === null
          ? ""
          : `
            <section class="zone stage-result-zone">
              <div class="zone-header">
                <h3>Round Result</h3>
                <span>${scoring.status === "reset" ? "Reset" : `Next dealer: ${nextDealer?.playerId ?? "pending"}`}</span>
              </div>
              ${
                scoring.status === "reset"
                  ? `<p class="panel-copy">Three or more players completed Yak. This round resets with no gains or losses.</p>`
                  : `<div class="score-grid">
                      ${scoring.players.map((player) =>
                        renderDetailedScoreCardView(player.playerId, player, playState.capturedByPlayer[player.playerId] ?? [], {
                          getPlayerLabel: args.getPlayerLabel,
                          renderCard: args.renderCard
                        })
                      ).join("")}
                    </div>`
              }
              <div class="zone-header">
                <h3>Recent Rounds</h3>
                <span>${args.roundHistoryHtml === "" ? 0 : "saved"}</span>
              </div>
              ${args.roundHistoryHtml}
            </section>
          `
      }
    </div>
  `;
}
