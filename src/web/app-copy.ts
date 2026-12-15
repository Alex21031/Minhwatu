import type { PlayStateView, RoundSetupStateView } from "../server/protocol.js";
import type { HomeMenuSection, OnlineConnectionStatus } from "./app-state.js";
import { tr } from "./preferences.js";

export function getHomeSectionMeta(section: HomeMenuSection) {
  switch (section) {
    case "home":
      return { title: tr("민화투 온라인", "Минхвату онлайн"), description: "" };
    case "match":
      return {
        title: tr("온라인 대전", "Игра онлайн"),
        description: tr("새 방을 열거나 방 이름으로 친구의 방에 입장하세요.", "Создайте комнату или войдите в комнату друга по её названию.")
      };
    case "spectate":
      return {
        title: tr("관전", "Наблюдение"),
        description: tr("관전 방법과 볼 수 있는 패를 확인하세요.", "Как смотреть партию и какие карты видны зрителю.")
      };
    case "settings":
      return {
        title: tr("설정", "Настройки"),
        description: tr("계정 정보와 보유금 내역을 확인하세요.", "Данные аккаунта и история баланса.")
      };
  }
}

export function getConnectionLabel(status: OnlineConnectionStatus): string {
  switch (status) {
    case "connected": return tr("온라인", "В сети");
    case "connecting": return tr("연결 중", "Подключение");
    case "disconnected": return tr("연결 끊김", "Нет связи");
  }
}

export type OnlinePhase = "idle" | PlayStateView["phase"] | RoundSetupStateView["phase"];

export function getOnlinePhaseLabel(phase: OnlinePhase): string {
  switch (phase) {
    case "idle": return tr("참가 대기", "Ожидание игроков");
    case "selecting_initial_dealer": return tr("선 정하기", "Выбор первого игрока");
    case "waiting_for_giveups": return tr("참가 결정", "Выбор участников");
    case "ready_to_play": return tr("패 나누기", "Раздача карт");
    case "awaiting_hand_play": return tr("손패 선택", "Выбор карты с руки");
    case "awaiting_hand_choice": return tr("바닥패 맞추기", "Выбор карты со стола");
    case "awaiting_draw_flip": return tr("더미 뒤집기", "Ход из колоды");
    case "awaiting_draw_choice": return tr("뒤집은 패 맞추기", "Выбор пары для открытой карты");
    case "completed": return tr("판 종료", "Партия завершена");
  }
}

const russianPlural = new Intl.PluralRules("ru");

export function getCardCountLabel(count: number): string {
  const form = russianPlural.select(count);
  const word = form === "one" ? "карта" : form === "few" ? "карты" : "карт";
  return tr(`${count}장`, `${count} ${word}`);
}
