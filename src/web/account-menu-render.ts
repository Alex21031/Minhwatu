import type { AdminOverview, AuthenticatedUserView } from "../server/protocol.js";
import { escapeHtml } from "./html.js";
import { formatWon, getLocaleTag, tr } from "./preferences.js";

interface RenderSpectateMenuPanelArgs {
  canWatch: boolean;
  currentRoomId: string | null;
  activeRooms: AdminOverview["activeRooms"];
  watchRoomIdInput: string;
}

interface RenderSettingsMenuPanelArgs {
  viewer: AuthenticatedUserView | null;
  adminOverview: AdminOverview | null;
  balanceLedger: AuthenticatedUserView["ledger"];
  shouldReconnect: boolean;
  displayNameInput: string;
  canUpdateDisplayName: boolean;
  adminBalanceUserId: string;
  adminBalanceAmount: string;
}

export function renderSpectateMenuPanelView(args: RenderSpectateMenuPanelArgs): string {
  const {
    canWatch,
    currentRoomId,
    activeRooms,
    watchRoomIdInput
  } = args;

  return `
    <section class="panel home-mode-panel">
      <h2>${tr("대전방에서 관전하기", "Как наблюдать за игрой")}</h2>
      <p class="panel-copy">${tr(
        "6~7명이 모인 방에서 기권하면 이번 판을 관전할 수 있어요. 관전 중에는 참가자의 손패와 더미를 볼 수 있어요.",
        "В комнате на 6–7 человек можно пропустить раунд и наблюдать за игрой. Зрителям видны карты игроков и колода."
      )}</p>
      ${
        !canWatch
          ? ""
          : `
            <div class="admin-grid">
              <article class="score-card admin-panel-card">
                <h4>${tr("관리자 관전", "Просмотр для администратора")}</h4>
                ${currentRoomId === null ? "" : `<p class="panel-copy">${tr("관전 중인 방", "Вы наблюдаете за комнатой")} <strong>${escapeHtml(currentRoomId)}</strong></p>`}
                <label class="field compact">
                  <span>${tr("방 이름", "Название комнаты")}</span>
                  <input id="admin-watch-room-id" type="text" value="${escapeHtml(watchRoomIdInput)}" />
                </label>
                <div class="button-row compact-button-row">
                  <button id="admin-watch-room" class="primary-button">${tr("관전 시작", "Начать просмотр")}</button>
                  <button id="admin-stop-watch-room" class="secondary-button">${tr("관전 종료", "Закончить просмотр")}</button>
                </div>
              </article>
              <article class="score-card admin-panel-card">
                <h4>${tr("관전할 수 있는 방", "Комнаты для просмотра")}</h4>
                ${renderWatchRooms(activeRooms)}
              </article>
            </div>
          `
      }
    </section>
  `;
}

export function renderSettingsMenuPanelView(args: RenderSettingsMenuPanelArgs): string {
  const {
    viewer,
    adminOverview,
    balanceLedger,
    shouldReconnect,
    displayNameInput,
    canUpdateDisplayName,
    adminBalanceUserId,
    adminBalanceAmount
  } = args;
  const users = adminOverview?.users ?? [];
  const activeRooms = adminOverview?.activeRooms ?? [];
  const auditLog = adminOverview?.auditLog ?? [];

  return `
    <section class="panel home-mode-panel">
      <h2>${tr("내 계정", "Мой аккаунт")}</h2>
      <div class="home-mode-card-row">
        <article class="score-card">
          <h4>${tr("계정", "Аккаунт")}</h4>
          <p class="score-line"><strong>${escapeHtml(viewer?.name ?? "-")}</strong></p>
          <p class="score-line muted">${tr("아이디", "Логин")} ${escapeHtml(viewer?.userId ?? "-")}</p>
        </article>
        <article class="score-card">
          <h4>${tr("보유금", "Баланс")}</h4>
          <p class="score-line"><strong>${formatWon(viewer?.balance ?? 0)}</strong></p>
        </article>
        <article class="score-card">
          <h4>${tr("자동 재연결", "Автоподключение")}</h4>
          <p class="score-line"><strong>${shouldReconnect ? tr("켜짐", "Включено") : tr("꺼짐", "Выключено")}</strong></p>
        </article>
        <article class="score-card">
          <h4>${tr("권한", "Роль")}</h4>
          <p class="score-line"><strong>${getRoleLabel(viewer?.role ?? "player")}</strong></p>
        </article>
      </div>
      <div class="admin-grid">
        <article class="score-card admin-panel-card">
          <h4>${tr("공개 프로필", "Публичный профиль")}</h4>
          <label class="field compact">
            <span>${tr("게임에서 표시할 이름", "Имя в игре")}</span>
            <input id="settings-display-name" type="text" value="${escapeHtml(displayNameInput)}" />
          </label>
          <div class="button-row compact-button-row">
            <button id="settings-set-display-name" class="secondary-button" ${canUpdateDisplayName ? "" : "disabled"}>${tr("이름 저장", "Сохранить имя")}</button>
          </div>
        </article>
      </div>
      <div class="button-row compact-button-row">
        <button id="auth-logout-settings" class="secondary-button">${tr("로그아웃", "Выйти из аккаунта")}</button>
      </div>
      <div class="admin-grid">
        <article class="score-card admin-panel-card">
          <h4>${tr("보유금 내역", "История баланса")}</h4>
          <div class="admin-ledger-list">
            ${
              balanceLedger.length === 0
                ? `<p class="panel-copy">${tr("아직 보유금 변동 내역이 없어요.", "Баланс ещё не менялся.")}</p>`
                : balanceLedger.map((entry) => `
                    <div class="admin-room-item">
                      <div>
                        <strong>${formatWon(entry.amount, "always")}</strong>
                        <p class="panel-copy">${escapeHtml(getLedgerReason(entry.reason))}</p>
                        <p class="panel-copy muted">${new Date(entry.timestamp).toLocaleString(getLocaleTag())}</p>
                      </div>
                      <strong>${formatWon(entry.balanceAfter)}</strong>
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
                <h2>${tr("관리자 도구", "Управление игрой")}</h2>
              </div>
              <div class="home-mode-card-row">
                <article class="score-card">
                  <h4>${tr("보유금 조정", "Изменить баланс")}</h4>
                  <label class="field compact">
                    <span>${tr("대상 아이디", "Логин игрока")}</span>
                    <input id="admin-balance-user-id" type="text" value="${escapeHtml(adminBalanceUserId)}" />
                  </label>
                  <label class="field compact">
                    <span>${tr("조정 금액", "Сумма изменения")}</span>
                    <input id="admin-balance-amount" type="number" value="${escapeHtml(adminBalanceAmount)}" />
                  </label>
                  <div class="button-row compact-button-row">
                    <button id="admin-adjust-balance" class="primary-button">${tr("적용", "Применить")}</button>
                    <button id="admin-refresh-overview" class="secondary-button">${tr("새로고침", "Обновить")}</button>
                  </div>
                </article>
                <article class="score-card">
                  <h4>${tr("열린 방", "Открытые комнаты")}</h4>
                  <p class="score-line"><strong>${activeRooms.length}</strong></p>
                </article>
              </div>
              <div class="admin-grid">
                <article class="score-card admin-panel-card">
                  <h4>${tr("관전", "Просмотр игр")}</h4>
                  ${renderWatchRooms(activeRooms)}
                </article>
                <article class="score-card admin-panel-card">
                  <h4>${tr("유저별 잔액", "Баланс игроков")}</h4>
                  <div class="admin-ledger-list">
                    ${
                      users.length === 0
                        ? `<p class="panel-copy">${tr("표시할 계정이 없어요.", "Нет аккаунтов для отображения.")}</p>`
                        : users.map((user) => `
                            <div class="admin-room-item">
                              <div>
                                <strong>${escapeHtml(user.name)}</strong>
                                <p class="panel-copy">${escapeHtml(user.userId)} · ${getRoleLabel(user.role)}</p>
                              </div>
                              <strong>${formatWon(user.balance)}</strong>
                            </div>
                          `).join("")
                    }
                  </div>
                </article>
              </div>
              <div class="admin-grid">
                <article class="score-card admin-panel-card">
                  <h4>${tr("활동 기록", "Журнал событий")}</h4>
                  <div class="admin-audit-list">
                    ${
                      auditLog.length === 0
                        ? `<p class="panel-copy">${tr("아직 기록된 활동이 없어요.", "Событий пока нет.")}</p>`
                        : auditLog.map((entry) => `<div class="admin-audit-entry">${escapeHtml(getAuditMessage(entry))}</div>`).join("")
                    }
                  </div>
                </article>
              </div>
            </section>
          `
      }
    </section>
  `;
}

function renderWatchRooms(rooms: AdminOverview["activeRooms"]): string {
  if (rooms.length === 0) {
    return `<p class="panel-copy">${tr("지금 열린 방이 없어요.", "Сейчас нет открытых комнат.")}</p>`;
  }

  return `
    <div class="admin-room-list">
      ${rooms.map((room) => `
        <div class="admin-room-item">
          <div>
            <strong>${escapeHtml(room.roomId)}</strong>
            <p class="panel-copy">
              ${escapeHtml(room.hostName ?? tr("방장 미정", "Без хозяина"))} ·
              ${tr(`${room.playerCount}명`, `Игроков ${room.playerCount}`)} ·
              ${room.inProgress ? tr("대전 중", "Игра идёт") : tr("참가 대기", "Ожидание игроков")}
            </p>
          </div>
          <button class="secondary-button admin-watch-room-quick" data-room-id="${escapeHtml(room.roomId)}">${tr("관전", "Смотреть")}</button>
        </div>
      `).join("")}
    </div>
  `;
}

function getRoleLabel(role: AuthenticatedUserView["role"]): string {
  return role === "admin" ? tr("관리자", "Администратор") : tr("플레이어", "Игрок");
}

function getLedgerReason(reason: string): string {
  if (reason === "Round settlement") {
    return tr("라운드 정산", "Расчёт за раунд");
  }

  const adminAdjustment = /^Admin adjustment by (.+)$/.exec(reason);
  if (adminAdjustment !== null) {
    const adminId = adminAdjustment[1];
    return tr(`관리자 ${adminId}의 보유금 조정`, `Баланс изменил администратор ${adminId}`);
  }

  return reason;
}

const auditMessages: ReadonlyArray<readonly [RegExp, (...details: string[]) => string]> = [
  [/^User (.+) signed up\.$/, (id) => tr(`${id} 님이 가입했어요.`, `Регистрация игрока ${id}.`)],
  [/^User (.+) logged in\.$/, (id) => tr(`${id} 님이 로그인했어요.`, `Вход в аккаунт ${id}.`)],
  [/^User (.+) logged out\.$/, (id) => tr(`${id} 님이 로그아웃했어요.`, `Выход из аккаунта ${id}.`)],
  [/^User (.+) updated their public name to (.+)\.$/, (id, name) => tr(`${id} 님이 공개 이름을 ${name}(으)로 바꿨어요.`, `Новое имя игрока ${id} — ${name}.`)],
  [/^Admin (.+) adjusted (.+) by (.+)\.$/, (admin, id, amount) => tr(`관리자 ${admin} 님이 ${id} 님의 보유금을 ${amount}원 조정했어요.`, `Администратор ${admin} изменил баланс игрока ${id} на ${amount} ₩.`)],
  [/^Round settlement applied: (.+)\.$/, (result) => tr(`라운드 정산 완료 (${result})`, `Расчёт за раунд выполнен (${result})`)],
  [/^Test bot (.+) provisioned\.$/, (id) => tr(`테스트 봇 ${id}을(를) 준비했어요.`, `Создан тестовый бот ${id}.`)],
  [/^Purged player accounts: (.+)\.$/, (ids) => tr(`플레이어 계정을 삭제했어요 (${ids}).`, `Удалены аккаунты игроков (${ids}).`)],
  [/^Server state reset to admin-only baseline\. Removed players: (.+)\.$/, (ids) => tr(`서버를 초기화하고 플레이어를 삭제했어요 (${ids}).`, `Состояние сервера сброшено, удалены игроки (${ids}).`)],
  [/^Server state reset to admin-only baseline\.$/, () => tr("관리자 계정만 남기고 서버를 초기화했어요.", "Состояние сервера сброшено до аккаунта администратора.")],
  [/^Default admin account seeded\.$/, () => tr("기본 관리자 계정을 만들었어요.", "Создан аккаунт администратора по умолчанию.")],
  [/^Expired stale sessions: (.+)\.$/, (ids) => tr(`오래된 세션이 만료됐어요 (${ids}).`, `Срок действия старых сеансов истёк (${ids}).`)]
];

function getAuditMessage(entry: string): string {
  for (const [pattern, translate] of auditMessages) {
    const match = pattern.exec(entry);
    if (match !== null) {
      return translate(...match.slice(1));
    }
  }
  return entry;
}
