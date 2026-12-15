import type { PlayStateView, RoundHistoryEntry } from "../server/protocol.js";

import { scoreRound } from "../index.js";
import { getCardCountLabel } from "./app-copy.js";
import { escapeHtml } from "./html.js";
import { formatWon, getLocaleTag, tr } from "./preferences.js";

type DetailedScorePlayer =
  | RoundHistoryEntry["players"][number]
  | ReturnType<typeof scoreRound>["players"][number];

interface OnlineRenderContext {
  roundHistoryHtml: string;
  connectedPlayerId: string | null;
  dealerId: string;
  getPlayerLabel: (playerId: string) => string;
  getSeatIndex: (playerId: string) => number | null;
  getOrderedPlayerIds: (activePlayerIds: readonly string[]) => string[];
  getFloorAction: (playState: PlayStateView, isCurrentOnlinePlayer: boolean) => string;
  renderActionHint: (playState: PlayStateView, isCurrentOnlinePlayer: boolean) => string;
  renderVisibleCard: (cardId: string) => string;
  renderCard: (cardId: string) => string;
  renderOnlineFloorCard: (playState: PlayStateView, cardId: string, isCurrentOnlinePlayer: boolean) => string;
  renderOnlineHandCard: (
    playState: PlayStateView,
    playerId: string,
    cardId: string,
    isCurrentOnlinePlayer: boolean
  ) => string;
}

export function renderCapturedCardStack(
  cards: readonly string[],
  renderCard: (cardId: string) => string,
  extraClassName = ""
): string {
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

export function renderDetailedScoreCard(
  playerLabel: string,
  player: DetailedScorePlayer,
  capturedCards: readonly string[],
  context: Pick<OnlineRenderContext, "getPlayerLabel" | "renderCard">
): string {
  const yakDetail =
    player.yakAdjustments.length === 0
      ? tr("없음", "нет")
      : player.yakAdjustments
          .map((adjustment) => `${getMonthLabel(adjustment.month)}: ${adjustment.kind === "bonus" ? "+" : ""}${adjustment.points} (${escapeHtml(context.getPlayerLabel(adjustment.sourcePlayerId))})`)
          .join(", ");
  const yakMonths = player.yakMonths.length === 0 ? tr("없음", "нет") : player.yakMonths.map(getMonthLabel).join(", ");

  return `
    <article class="score-card score-card-detailed">
        <h4>${escapeHtml(playerLabel)}</h4>
      <p class="score-line">${tr("정산금", "Выплата")}: <strong>${formatWon(player.amountWon, "always")}</strong></p>
      <p class="score-line">${tr("최종 점수", "Итоговые очки")}: <strong>${player.finalScore}${tr("점", "")}</strong></p>
      <p class="score-line muted">${tr("패 점수", "Очки за карты")} ${player.baseCardScore} · ${tr("기본 점수", "Взнос")} ${player.entryFee} · ${tr("약", "Як")} ${player.yakNetScore}</p>
      <p class="score-line muted">${tr("광", "Светлые")} ${player.counts.gwang} · ${tr("열끗", "Животные")} ${player.counts.yeolkkeut} · ${tr("띠", "Ленты")} ${player.counts.tti} · ${tr("피", "Простые")} ${player.counts.pi}</p>
      <p class="score-line muted">${tr("완성한 약", "Собранные як")}: ${yakMonths}</p>
      <p class="score-line muted">${tr("약 점수 내역", "Очки за як")}: ${yakDetail}</p>
      ${renderCapturedCardStack(capturedCards, context.renderCard, "history-captured-row")}
    </article>
  `;
}

const russianMonth = new Intl.DateTimeFormat("ru-RU", { month: "long", timeZone: "UTC" });

function getMonthLabel(month: number): string {
  return tr(`${month}월`, russianMonth.format(Date.UTC(2020, month - 1, 1)));
}

function getResetNotice(): string {
  return tr("3명 이상이 약을 완성해 이번 판 정산은 무효예요.", "Трое или больше игроков собрали як. Выплаты за эту партию отменены.");
}

export function renderDetailedRoundHistoryList(
  history: readonly RoundHistoryEntry[],
  limit: number,
  context: Pick<OnlineRenderContext, "getPlayerLabel" | "renderCard">
): string {
  const limitedHistory = history.slice(0, limit);
  if (limitedHistory.length === 0) {
    return `<p class="panel-copy">${tr("완료된 판이 없어요.", "Завершённых партий пока нет.")}</p>`;
  }

  return `
    <div class="admin-ledger-list round-history-list">
      ${limitedHistory.map((entry) => `
        <div class="admin-room-item">
          <div>
            <strong>${entry.status === "reset" ? tr("무효 처리", "Выплаты отменены") : tr("정산 완료", "Выплаты рассчитаны")}</strong>
            ${entry.status === "reset" ? `<p class="panel-copy">${getResetNotice()}</p>` : ""}
            <p class="panel-copy muted">${new Date(entry.completedAt).toLocaleString(getLocaleTag())} · ${tr("다음 선", "Следующий первый ход")}: ${entry.nextDealerId === null ? tr("유지", "без изменений") : escapeHtml(context.getPlayerLabel(entry.nextDealerId))}</p>
          </div>
          <div class="score-grid">
            ${
              entry.players.length === 0
                ? `<strong>-</strong>`
                : entry.players.map((player) =>
                    renderDetailedScoreCard(
                      context.getPlayerLabel(player.playerId),
                      player,
                      player.capturedCards,
                      context
                    )
                  ).join("")
            }
          </div>
        </div>
      `).join("")}
    </div>
  `;
}

export function renderOnlinePlaySummary(
  playState: PlayStateView | null,
  context: OnlineRenderContext
): string {
  if (playState === null) {
    return `<p class="panel-copy">${tr("아직 시작한 판이 없어요.", "Партия ещё не началась.")}</p>`;
  }

  const isCurrentOnlinePlayer =
    playState.phase !== "completed" && playState.currentPlayerId === context.connectedPlayerId;
  const turnLabel = playState.phase === "completed"
    ? tr("판 종료", "Партия завершена")
    : isCurrentOnlinePlayer
      ? tr("내 차례", "Ваш ход")
      : tr(`${escapeHtml(context.getPlayerLabel(playState.currentPlayerId))}님 차례`, `Ход игрока ${escapeHtml(context.getPlayerLabel(playState.currentPlayerId))}`);
  const onlineFloorAction = context.getFloorAction(playState, isCurrentOnlinePlayer);
  const canFlipDraw = isCurrentOnlinePlayer && playState.phase === "awaiting_draw_flip";
  const isChoosingFloor = isCurrentOnlinePlayer &&
    (playState.phase === "awaiting_hand_choice" || playState.phase === "awaiting_draw_choice") &&
    playState.matchingFloorCards.length > 0;
  const scoring =
    playState.phase === "completed"
      ? scoreRound(playState.capturedByPlayer, playState.activePlayerIds)
      : null;
  const orderedPlayerIds = context.getOrderedPlayerIds(playState.activePlayerIds);
  const bottomPlayerId = orderedPlayerIds.includes(context.connectedPlayerId ?? "")
    ? context.connectedPlayerId ?? orderedPlayerIds[orderedPlayerIds.length - 1]
    : orderedPlayerIds[orderedPlayerIds.length - 1];
  const topPlayerIds = orderedPlayerIds.filter((playerId) => playerId !== bottomPlayerId);

  return `
    <div class="online-play-layout">
      <div class="turn-banner ${isCurrentOnlinePlayer ? "turn-banner-self" : ""}">
        <div>
          <h2 aria-live="polite">${turnLabel}</h2>
          ${context.renderActionHint(playState, isCurrentOnlinePlayer)}
        </div>
        ${playState.viewerMode === "spectator" ? `<span class="turn-viewer">${tr("관전 중", "Вы зритель")}</span>` : ""}
      </div>
      <div class="table-opponent-grid">
        ${topPlayerIds.map((playerId) => renderOnlinePlayerPod(playState, playerId, "top", isCurrentOnlinePlayer, context)).join("")}
      </div>
      <section class="online-table-arena">
        <div class="online-center-grid">
          <section class="zone online-floor-cluster ${isChoosingFloor ? "floor-choosing" : ""} ${onlineFloorAction === "" ? "" : "clickable-zone"}" ${onlineFloorAction === "" ? "" : `data-online-action="${onlineFloorAction}"`}>
            <div class="zone-header">
              <h3>${tr("바닥패", "Стол")}</h3>
              <span>${getCardCountLabel(playState.floorCards.length)}</span>
            </div>
            <div class="card-row online-floor-row">
              ${playState.floorCards.map((cardId) => context.renderOnlineFloorCard(playState, cardId, isCurrentOnlinePlayer)).join("")}
            </div>
          </section>
          <section class="zone online-draw-cluster">
            <div class="zone-header">
              <h3>${tr("더미", "Колода")}</h3>
              <span>${getCardCountLabel(playState.drawPileCards.length)}</span>
            </div>
            <div class="pile-stack online-pile-stack">
              ${canFlipDraw
                ? `<button type="button" id="online-flip-draw-card" class="pile-card draw-button">${tr("한 장<br />뒤집기", "Открыть")}</button>`
                : `<div class="pile-card" aria-hidden="true">花</div>`}
              ${
                playState.phase === "awaiting_draw_choice"
                  ? `
                    <div class="revealed-card">
                      <span class="mini-label">${tr("뒤집은 패", "Открытая карта")}</span>
                      ${context.renderVisibleCard(playState.revealedDrawCard)}
                    </div>
                  `
                  : ""
              }
            </div>
            ${
              playState.viewerMode === "spectator"
                ? `<div class="card-row small online-draw-preview">${playState.drawPileCards.map(context.renderVisibleCard).join("")}</div>`
                : ""
            }
          </section>
        </div>
      </section>
      ${
        bottomPlayerId === undefined
          ? ""
          : `<div class="online-self-band">${renderOnlinePlayerPod(playState, bottomPlayerId, "bottom", isCurrentOnlinePlayer, context)}</div>`
      }
      ${
        scoring === null
          ? ""
          : `
            <section class="zone stage-result-zone">
              <div class="zone-header">
                <h3>${tr("이번 판 정산", "Результаты партии")}</h3>
                <span>${scoring.status === "reset" ? tr("무효", "Отменено") : tr("완료", "Готово")}</span>
              </div>
              ${
                scoring.status === "reset"
                  ? `<p class="panel-copy">${getResetNotice()}</p>`
                  : `<div class="score-grid">
                    ${scoring.players.map((player) =>
                      renderDetailedScoreCard(
                        context.getPlayerLabel(player.playerId),
                        player,
                        playState.capturedByPlayer[player.playerId] ?? [],
                        context
                      )
                    ).join("")}
                    </div>`
              }
            </section>
          `
      }
      ${
        context.roundHistoryHtml === ""
          ? ""
          : `
            <details class="zone stage-result-zone round-history" id="round-history">
              <summary>${tr("최근 정산 내역", "Последние результаты")}</summary>
              ${context.roundHistoryHtml}
            </details>
          `
      }
    </div>
  `;
}

function renderOnlinePlayerPod(
  playState: PlayStateView,
  playerId: string,
  position: "top" | "bottom",
  isCurrentOnlinePlayer: boolean,
  context: OnlineRenderContext
): string {
  const handCards = playState.hands[playerId] ?? [];
  const capturedCards = playState.capturedByPlayer[playerId] ?? [];
  const isSelf = playerId === context.connectedPlayerId;
  const isActiveTurn = playState.phase !== "completed" && playState.currentPlayerId === playerId;
  const isDealer = context.dealerId === playerId;
  const seatIndex = context.getSeatIndex(playerId);
  const playerLabel = escapeHtml(context.getPlayerLabel(playerId));
  const allCardsHidden = handCards.length > 0 && handCards.every((card) => card === "hidden");

  return `
    <article class="online-player-pod ${position === "bottom" ? "online-player-pod-self" : "online-player-pod-top"} ${isActiveTurn ? "active-turn" : ""}">
      <div class="online-player-head">
        <div class="table-player-name">
          ${seatIndex === null ? "" : `<span class="table-seat" aria-label="${tr(`${seatIndex + 1}번 자리`, `Место ${seatIndex + 1}`)}">${seatIndex + 1}</span>`}
          <h4>${playerLabel}${isSelf ? tr(" · 나", " · Вы") : ""}</h4>
        </div>
        <div class="online-player-badges">
          ${isDealer ? `<span class="roster-pill roster-pill-strong">${tr("선", "Первый")}</span>` : ""}
          ${isActiveTurn ? `<span class="roster-pill roster-pill-good">${tr("차례", "Ход")}</span>` : ""}
          <span class="table-hand-count">${tr("손패", "На руках")} ${handCards.length} · ${tr("획득패", "Взято")} ${capturedCards.length}</span>
        </div>
      </div>
      ${allCardsHidden || handCards.length === 0 ? "" : `<div class="card-row ${position === "bottom" ? "online-hand-row-self" : "small online-hand-row-top"}">
        ${handCards.map((cardId) => context.renderOnlineHandCard(playState, playerId, cardId, isCurrentOnlinePlayer)).join("")}
      </div>`}
      ${capturedCards.length === 0 ? "" : `<div class="table-captures" role="group" aria-label="${tr(`${playerLabel}의 획득패`, `Взятые карты: ${playerLabel}`)}">
        ${renderCapturedCardStack(capturedCards, context.renderCard)}
      </div>`}
    </article>
  `;
}
