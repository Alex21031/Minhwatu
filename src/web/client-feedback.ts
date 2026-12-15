import { escapeHtml } from "./html.js";
import { tr } from "./preferences.js";

const messages: Record<string, [string, string]> = {
  "ID already exists.": ["이미 사용 중인 아이디예요.", "Этот логин уже занят."],
  "Invalid ID or password.": ["아이디 또는 비밀번호가 올바르지 않아요.", "Неверный логин или пароль."],
  "This account is already logged in.": ["이 계정은 이미 로그인되어 있어요.", "В этот аккаунт уже выполнен вход."],
  "ID is required.": ["아이디를 입력해 주세요.", "Введите логин."],
  "Name is required.": ["게임에서 사용할 이름을 입력해 주세요.", "Введите имя игрока."],
  "Password must be at least 4 characters long.": ["비밀번호는 4자 이상이어야 해요.", "Пароль должен содержать не менее четырёх символов."],
  "Authentication failed.": ["로그인 또는 가입에 실패했어요.", "Не удалось войти или зарегистрироваться."],
  "Logged out due to inactivity.": ["오랫동안 활동이 없어 로그아웃됐어요.", "Сеанс завершён из-за отсутствия активности."],
  "Session expired. Please sign in again.": ["로그인 시간이 만료됐어요. 다시 로그인해 주세요.", "Сеанс истёк. Войдите снова."],
  "Session is invalid or expired.": ["로그인 시간이 만료됐어요. 다시 로그인해 주세요.", "Сеанс истёк. Войдите снова."],
  "This account is active in another tab or newer connection.": ["다른 탭이나 기기에서 이 계정을 사용하고 있어요.", "Этот аккаунт используется в другой вкладке или на другом устройстве."],
  "로그인 이후에만 가능합니다.": ["로그인한 뒤 이용해 주세요.", "Сначала войдите в аккаунт."],
  "방 이름을 입력해 주세요.": ["방 이름을 입력해 주세요.", "Введите название комнаты."],
  "Failed to reach multiplayer server.": ["게임 서버에 연결할 수 없어요.", "Не удаётся подключиться к игровому серверу."],
  "Connect to the multiplayer server first.": ["게임 서버에 연결된 뒤 시도해 주세요.", "Дождитесь подключения к игровому серверу."],
  "Received invalid server payload.": ["게임 서버에서 잘못된 응답을 받았어요.", "От игрового сервера получен некорректный ответ."],
  "This room is in an active round. New players can join after the room returns to idle.": [
    "진행 중인 판이 끝나면 입장할 수 있어요.",
    "В комнате уже идёт партия. Войти можно после её завершения."
  ],
  "Finish the active synchronized round before leaving or switching rooms.": [
    "이번 판이 끝나면 방을 나가거나 옮길 수 있어요.",
    "Выйти или сменить комнату можно после завершения партии."
  ],
  "Room is already full.": ["방에 빈자리가 없어요.", "В комнате нет свободных мест."],
  "Player is not currently in a room.": ["입장 중인 방이 없어요.", "Вы не находитесь ни в одной комнате."],
  "Every seated player must be ready before the host can start.": ["모든 참가자가 준비해야 시작할 수 있어요.", "Для начала партии все игроки должны подтвердить готовность."],
  "Every seated player must be connected before the host can start.": ["모든 참가자가 연결되어야 시작할 수 있어요.", "Для начала партии все игроки должны быть в сети."],
  "The round is already completed.": ["이미 끝난 판이에요.", "Эта партия уже завершена."],
  "Only admins can watch rooms without joining.": ["관리자만 방에 입장하지 않고 관전할 수 있어요.", "Наблюдать без входа в комнату может только администратор."],
  "Failed to load admin overview.": ["관리자 정보를 불러올 수 없어요.", "Не удалось загрузить данные администратора."],
  "Failed to adjust balance.": ["보유금을 변경할 수 없어요.", "Не удалось изменить баланс."],
  "Adjustment amount must be a non-zero number.": ["0이 아닌 금액을 입력해 주세요.", "Введите сумму, отличную от нуля."]
};

export function renderFeedback(message: string | null): string {
  if (message === null) {
    return "";
  }
  const translated = localizeMessage(message);
  return `<p class="feedback-error" role="alert">${escapeHtml(translated)}</p>`;
}

function localizeMessage(message: string): string {
  const pair = Object.hasOwn(messages, message) ? messages[message] : undefined;
  if (pair !== undefined) {
    return tr(...pair);
  }

  const room = /^Room (.+) (already exists|does not exist|no longer exists)\.$/s.exec(message);
  if (room !== null) {
    return room[2] === "already exists"
      ? tr(`‘${room[1]}’ 방이 이미 있어요.`, `Комната «${room[1]}» уже существует.`)
      : tr(`‘${room[1]}’ 방을 찾을 수 없어요.`, `Комната «${room[1]}» не найдена.`);
  }
  if (/^It is not .+'s turn\.$/s.test(message)) {
    return tr("아직 내 차례가 아니에요.", "Сейчас не ваш ход.");
  }
  if (message.includes("server is outdated") || message.includes("does not support")) {
    return tr("이 기능을 사용하려면 게임 서버를 업데이트해야 해요.", "Для этой функции нужно обновить игровой сервер.");
  }
  return message;
}
