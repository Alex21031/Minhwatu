import type { PlayStateView, RoomView, RoundSetupStateView, ServerCapabilities } from "../server/protocol.js";
import { tr } from "./preferences.js";

import {
  onlineServerSupportsBots,
  onlineServerSupportsDisplayName,
  onlineServerSupportsHostTransfer,
  onlineServerSupportsKickPlayer,
  onlineServerSupportsReadyToggle
} from "./online-capabilities.js";

type OnlineConnectionStatus = "disconnected" | "connecting" | "connected";

export interface OnlineControlState {
  isConnected: boolean;
  totalPlayers: number;
  syncedSetupState: RoundSetupStateView | null;
  syncedPlayState: PlayStateView | null;
  connectedPlayer: RoomView["players"][number] | null;
  isHost: boolean;
  supportsReadyToggle: boolean;
  supportsDisplayName: boolean;
  supportsHostTransfer: boolean;
  supportsKickPlayer: boolean;
  supportsBots: boolean;
  hasActiveSyncedRound: boolean;
  canToggleReady: boolean;
  canStartByRoster: boolean;
  disconnectedPlayers: string[];
  notReadyPlayers: string[];
  canStartRoundSetup: boolean;
  canAutoResolveDealer: boolean;
  canDeclareGiveUp: boolean;
  canDealCards: boolean;
  canFlipDrawCard: boolean;
  canPrepareNextRound: boolean;
  canAddTestBot: boolean;
  canChangeRooms: boolean;
  canLeaveRoom: boolean;
  viewerMode: "idle" | "spectator" | RoomView["players"][number]["role"];
  showRoomExitActions: boolean;
  primaryMatchActionLabel: string;
  phaseHint: string;
}

interface OnlineControlStateArgs {
  connectionStatus: OnlineConnectionStatus;
  syncedSetupState: RoundSetupStateView | null;
  syncedPlayState: PlayStateView | null;
  syncedRoom: RoomView | null;
  connectedPlayerId: string | null;
  connectedPlayer: RoomView["players"][number] | null;
  serverCapabilities: ServerCapabilities | null;
  getPlayerLabel: (playerId: string | null) => string;
}

export function getOnlineControlState(args: OnlineControlStateArgs): OnlineControlState {
  const {
    connectionStatus,
    syncedSetupState,
    syncedPlayState,
    syncedRoom,
    connectedPlayerId,
    connectedPlayer,
    serverCapabilities,
    getPlayerLabel
  } = args;
  const isConnected = connectionStatus === "connected";
  const isHost = connectedPlayer !== null && syncedRoom?.hostPlayerId === connectedPlayer.playerId;
  const supportsReadyToggle = onlineServerSupportsReadyToggle(serverCapabilities);
  const supportsDisplayName = onlineServerSupportsDisplayName(serverCapabilities);
  const supportsHostTransfer = onlineServerSupportsHostTransfer(serverCapabilities);
  const supportsKickPlayer = onlineServerSupportsKickPlayer(serverCapabilities);
  const supportsBots = onlineServerSupportsBots(serverCapabilities);
  const isAdmin = serverCapabilities?.admin === true;
  const hasActiveSyncedRound = syncedSetupState !== null || syncedPlayState !== null;
  const canToggleReady =
    isConnected &&
    supportsReadyToggle &&
    connectedPlayer !== null &&
    syncedSetupState === null &&
    syncedPlayState === null;
  const meetsPlayerCount =
    syncedRoom !== null &&
    syncedRoom.players.length >= 5 &&
    syncedRoom.players.length <= 7;
  const allConnected = syncedRoom !== null && syncedRoom.players.every((player) => player.isConnected);
  const allReady = syncedRoom !== null && syncedRoom.players.every((player) => player.isReady);
  const canStartByRoster = meetsPlayerCount && allConnected && (isAdmin || allReady);
  const disconnectedPlayers =
    syncedRoom?.players.filter((player) => !player.isConnected).map((player) => getPlayerLabel(player.playerId)) ?? [];
  const notReadyPlayers =
    syncedRoom?.players.filter((player) => !player.isReady).map((player) => getPlayerLabel(player.playerId)) ?? [];
  const canStartRoundSetup =
    isConnected && (isHost || isAdmin) && canStartByRoster && syncedSetupState === null && syncedPlayState === null;
  const canAutoResolveDealer = syncedSetupState?.phase === "selecting_initial_dealer";
  const canDeclareGiveUp =
    syncedSetupState?.phase === "waiting_for_giveups" &&
    syncedSetupState.currentPlayerId === connectedPlayerId;
  const canDealCards = syncedSetupState?.phase === "ready_to_play";
  const canFlipDrawCard =
    syncedPlayState?.phase === "awaiting_draw_flip" &&
    syncedPlayState.currentPlayerId === connectedPlayerId;
  const canPrepareNextRound = syncedPlayState?.phase === "completed";
  const canAddTestBot =
    isConnected &&
    isHost &&
    supportsBots &&
    syncedRoom !== null &&
    !hasActiveSyncedRound &&
    syncedRoom.players.length < 7;
  const canChangeRooms = isConnected && !hasActiveSyncedRound;
  const canLeaveRoom =
    syncedRoom !== null &&
    (!hasActiveSyncedRound || syncedPlayState?.phase === "completed");
  const viewerMode =
    syncedRoom === null ? "idle" : connectedPlayer === null ? "spectator" : connectedPlayer.role;
  const showRoomExitActions = syncedRoom !== null;
  const primaryMatchActionLabel =
    canPrepareNextRound
      ? "Prepare Next Round"
      : canFlipDrawCard
        ? "Flip Draw Card"
        : canDealCards
          ? "Deal Cards"
          : canAutoResolveDealer
            ? "Resolve Dealer"
            : canStartRoundSetup
              ? "Start Setup"
              : canDeclareGiveUp
                ? "Choose Play Or Give Up"
                : "Waiting";
  const phaseHint =
    canPrepareNextRound
      ? tr("정산을 확인하거나 다음 판을 시작할 수 있어요.", "Посмотрите результаты или начните следующую партию.")
      : canDealCards
        ? tr("참가자 5명이 정해졌어요. 패를 나누면 대전이 시작돼요.", "Пятеро участников определены. Раздайте карты, чтобы начать партию.")
        : canDeclareGiveUp
          ? tr("이번 판에 참가할지 선택하세요.", "Решите, будете ли вы играть в этой партии.")
          : canAutoResolveDealer
            ? syncedSetupState.dealerDrawRounds.length > 0
              ? tr("같은 점수로 선이 정해지지 않았어요. 다시 뽑아 주세요.", "Ничья. Повторите жеребьёвку.")
              : tr("이번 판의 첫 순서를 뽑아 주세요.", "Проведите жеребьёвку, чтобы выбрать, кто начнёт.")
            : tr("다른 플레이어의 선택을 기다리고 있어요.", "Ждём решения другого игрока.");

  return {
    isConnected,
    totalPlayers: syncedRoom?.players.length ?? 0,
    syncedSetupState,
    syncedPlayState,
    connectedPlayer,
    isHost,
    supportsReadyToggle,
    supportsDisplayName,
    supportsHostTransfer,
    supportsKickPlayer,
    supportsBots,
    hasActiveSyncedRound,
    canToggleReady,
    canStartByRoster,
    disconnectedPlayers,
    notReadyPlayers,
    canStartRoundSetup,
    canAutoResolveDealer,
    canDeclareGiveUp,
    canDealCards,
    canFlipDrawCard,
    canPrepareNextRound,
    canAddTestBot,
    canChangeRooms,
    canLeaveRoom,
    viewerMode,
    showRoomExitActions,
    primaryMatchActionLabel,
    phaseHint
  };
}
