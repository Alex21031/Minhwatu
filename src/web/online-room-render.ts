import type { AuthenticatedUserView, PublicRoomSummary, RoomView } from "../server/protocol.js";
import type { OnlineControlState } from "./online-control.js";
import { renderFeedback } from "./client-feedback.js";
import { escapeHtml } from "./html.js";
import { tr } from "./preferences.js";

interface OnlineLobbyRenderArgs {
  controls: OnlineControlState;
  authUser: AuthenticatedUserView | null;
  roomIdInput: string;
  availableRooms: PublicRoomSummary[];
  syncedRoom: RoomView | null;
  onlineError: string | null;
}

interface OnlineRoomMetaRenderArgs {
  room: RoomView;
  connectedPlayer: RoomView["players"][number] | null;
  canManageRoster: boolean;
  supportsHostTransfer: boolean;
  supportsKickPlayer: boolean;
  sortedPlayers: readonly RoomView["players"][number][];
}

export function renderOnlineLobby(args: OnlineLobbyRenderArgs): string {
  const { controls, authUser, roomIdInput, availableRooms, syncedRoom, onlineError } = args;
  const { isConnected, canChangeRooms } = controls;
  const entryHint = !isConnected
    ? tr("게임 서버에 연결되면 입장할 수 있어요.", "Войти можно после подключения к серверу.")
    : !canChangeRooms
      ? tr("진행 중인 판이 끝나면 다른 방에 입장할 수 있어요.", "Сменить комнату можно после окончания партии.")
      : tr("새 방을 만든 뒤에는 같은 방 이름을 친구에게 알려 주세요.", "Создайте комнату и сообщите её название друзьям.");

  return `
    <div class="room-entry ${syncedRoom === null ? "" : "room-entry-nested"}">
      ${syncedRoom === null ? renderFeedback(onlineError) : ""}
      ${syncedRoom === null
        ? renderRoomEntry()
        : `<details id="room-switch-panel" class="client-panel room-switch"><summary>${tr("다른 방 찾기", "Найти другую комнату")}</summary>${renderRoomEntry()}</details>`}
    </div>
  `;

  function renderRoomEntry(): string {
    return `
      <div class="room-entry-grid">
        <section class="client-panel">
          <h2>${tr("방 이름으로 입장", "Вход по названию")}</h2>
          <form id="online-room-form">
            <label class="field"><span>${tr("방 이름", "Название комнаты")}</span>
              <input id="online-room-id" type="text" name="room" value="${escapeHtml(roomIdInput)}" placeholder="${tr("예시 · 주말 민화투", "Например «Пятничная игра»")}" autocomplete="off" required />
            </label>
            <div class="room-entry-actions">
              <button type="submit" id="online-join-room" class="primary-button" ${canChangeRooms ? "" : "disabled"}>${tr("방 입장", "Войти")}</button>
              <button type="button" id="online-create-room" class="secondary-button" ${canChangeRooms ? "" : "disabled"}>${tr("방 만들기", "Создать комнату")}</button>
            </div>
          </form>
          <p class="panel-copy">${entryHint}</p>
        </section>
        <section class="client-panel">
          <div class="room-list-heading">
            <h2>${tr("공개 방", "Открытые комнаты")} <span>${availableRooms.length}</span></h2>
            <button type="button" id="online-refresh-room-list" class="secondary-button">${tr("새로고침", "Обновить")}</button>
          </div>
          ${availableRooms.length === 0
            ? `<p class="room-list-empty">${tr("아직 공개 방이 없어요.", "Открытых комнат пока нет.")}</p>`
            : `<ul class="room-list">
                ${availableRooms.map((room) => `
                  <li>
                    <div>
                      <strong>${escapeHtml(room.roomId)}</strong>
                      <small>${escapeHtml(room.hostName ?? tr("방장 미정", "Без хозяина"))} ·
                        ${tr(`${room.playerCount}명`, `Игроков ${room.playerCount}`)} ·
                        ${room.inProgress ? tr("대전 중", "Игра идёт") : tr(`준비 ${room.readyCount}명`, `Готовы ${room.readyCount}`)}
                      </small>
                    </div>
                    <div class="button-row compact-button-row">
                      <button class="secondary-button online-quick-join-room" data-room-id="${escapeHtml(room.roomId)}" ${canChangeRooms && !room.inProgress ? "" : "disabled"}>${room.inProgress ? tr("대전 중", "Игра идёт") : tr("입장", "Войти")}</button>
                      ${authUser?.role === "admin"
                        ? `<button class="secondary-button admin-start-room-button" data-room-id="${escapeHtml(room.roomId)}" ${isConnected && !room.inProgress ? "" : "disabled"}>${tr("시작", "Начать")}</button>
                           <button class="secondary-button admin-delete-room-button" data-room-id="${escapeHtml(room.roomId)}" ${isConnected ? "" : "disabled"}>${tr("삭제", "Удалить")}</button>`
                        : ""}
                    </div>
                  </li>`).join("")}
              </ul>`}
        </section>
      </div>
    `;
  }
}

export function renderOnlineRoomMetaPanel(args: OnlineRoomMetaRenderArgs): string {
  const {
    room,
    connectedPlayer,
    canManageRoster,
    supportsHostTransfer,
    supportsKickPlayer,
    sortedPlayers
  } = args;

  return `
    <section class="client-panel room-roster">
      <div class="room-list-heading">
        <h2>${tr("참가자", "Игроки")} <span>${room.players.length}/7</span></h2>
        ${connectedPlayer === null ? `<span class="roster-pill">${tr("관전 중", "Просмотр")}</span>` : ""}
      </div>
      <div class="roster-grid">
        ${sortedPlayers.map((player) => `
          <article class="roster-card ${player.isSelf ? "roster-card-self" : ""}">
            <div class="roster-card-top">
              <h3>${escapeHtml(player.displayName)}${player.isSelf ? tr(" · 나", " · вы") : ""}</h3>
              ${player.isHost ? `<span class="roster-pill">${tr("방장", "Хозяин")}</span>` : ""}
            </div>
            <div class="roster-pill-row">
              <span class="roster-pill ${player.isConnected && player.isReady ? "roster-pill-good" : "roster-pill-muted"}">${getRosterStatus(player)}</span>
            </div>
            ${
              canManageRoster && player.playerId !== null && player.playerId !== connectedPlayer?.playerId
                ? `<details class="roster-management" id="roster-actions-${player.seatIndex}">
                  <summary>${tr("관리", "Управление")}</summary>
                  <div class="button-row">
                    <button class="secondary-button online-transfer-host-button" data-target-player-id="${escapeHtml(player.playerId)}" ${supportsHostTransfer ? "" : "disabled"}>${tr("방장 위임", "Назначить хозяином")}</button>
                    <button class="secondary-button online-kick-player-button" data-target-player-id="${escapeHtml(player.playerId)}" ${supportsKickPlayer ? "" : "disabled"}>${tr("내보내기", "Исключить")}</button>
                  </div>
                </details>`
                : ""
            }
          </article>
        `).join("")}
      </div>
    </section>
  `;
}

function getRosterStatus(player: RoomView["players"][number]): string {
  if (!player.isConnected) {
    return tr("연결 끊김", "Не в сети");
  }
  if (player.role === "spectating") {
    return tr("관전 중", "Наблюдает");
  }
  return player.isReady ? tr("준비 완료", "Готов") : tr("준비 중", "Не готов");
}
