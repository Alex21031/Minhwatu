import { getOnlinePhaseLabel, type OnlinePhase } from "./app-copy.js";
import { escapeHtml } from "./html.js";
import { tr } from "./preferences.js";

interface RenderActiveRoomWorkspaceArgs {
  titleOwner: string | null;
  roomId: string | null;
  playerCount: number;
  phase: OnlinePhase;
  isFocusedPlay: boolean;
  tableHtml: string;
  onlineLobbyHtml: string;
  roomMetaHtml: string;
}

export function renderActiveRoomWorkspaceView(args: RenderActiveRoomWorkspaceArgs): string {
  const owner = escapeHtml(args.titleOwner ?? tr("미정", "не назначен"));
  const phase = args.isFocusedPlay ? tr("대전", "Партия") : getOnlinePhaseLabel(args.phase);
  return `
    <section class="match-room ${args.isFocusedPlay ? "match-room-live" : ""}" data-phase="${args.phase}">
      <header class="match-room-header">
        <div>
          <p>${tr(`대전방 · ${owner} 방장`, `Комната · Владелец: ${owner}`)}</p>
          <h1>${escapeHtml(args.roomId ?? tr("대전방", "Комната"))}</h1>
        </div>
        <span class="match-room-phase">${phase} · ${tr(`${args.playerCount}명`, `игроков: ${args.playerCount}`)}</span>
      </header>
      ${args.tableHtml}
      ${args.isFocusedPlay ? "" : `
        <div class="match-room-side">
          ${args.roomMetaHtml}
          ${args.onlineLobbyHtml}
        </div>
      `}
    </section>
  `;
}
