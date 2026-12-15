import "./calculator.css";
import "./preferences.css";

import {
  applyExclusiveYakSelection,
  CALCULATOR_YAK_PRESETS,
  calculateRoundSettlement,
  createHistoryEntry,
  summarizeHistory,
  type CalculatorYakSelectionState,
  type HistoryRoundEntry
} from "./calculator-logic.js";
import { bindPreferences, formatWon, getLocaleTag, renderPreferences, tr } from "./preferences.js";

interface CalculatorState {
  baseCardScoreInput: string;
  payoutRatePerFivePoints: 500 | 100;
  myPresetSelections: CalculatorYakSelectionState[];
  opponentPresetSelections: CalculatorYakSelectionState[];
  latestRound: HistoryRoundEntry | null;
  history: HistoryRoundEntry[];
}

const HISTORY_STORAGE_KEY = "minhwatu.settlement-calculator.history.v1";
const HISTORY_BACKUP_STORAGE_KEY = "minhwatu.settlement-calculator.history.backup.v1";
const RUSSIAN_YAK_LABELS: Readonly<Partial<Record<number, string>>> = {
  1: "Январь · Сосна и журавль",
  2: "Февраль · Слива и соловей",
  3: "Март · Цветущая сакура",
  8: "Август · Холм и луна",
  11: "Ноябрь · Павловния",
  12: "Декабрь · Дождь"
};
const appRoot = document.querySelector<HTMLDivElement>("#calculator-app");

if (appRoot === null) {
  throw new Error("Calculator app root was not found.");
}

let state = createInitialState();

bindEvents();
bindPreferences(render);
render();

function createInitialState(): CalculatorState {
  return {
    baseCardScoreInput: "",
    payoutRatePerFivePoints: 500,
    myPresetSelections: createPresetSelectionState(),
    opponentPresetSelections: createPresetSelectionState(),
    latestRound: null,
    history: loadHistory()
  };
}

function createPresetSelectionState(): CalculatorYakSelectionState[] {
  return CALCULATOR_YAK_PRESETS.map((preset) => ({
    month: preset.month,
    checked: false
  }));
}

function loadHistory(): HistoryRoundEntry[] {
  try {
    const primaryHistory = parseHistory(window.localStorage.getItem(HISTORY_STORAGE_KEY));
    if (primaryHistory !== null) {
      return primaryHistory;
    }

    const backupHistory = parseHistory(window.localStorage.getItem(HISTORY_BACKUP_STORAGE_KEY));
    return backupHistory ?? [];
  } catch {
    return [];
  }
}

function saveHistory(): void {
  const serializedHistory = JSON.stringify(state.history);
  window.localStorage.setItem(HISTORY_STORAGE_KEY, serializedHistory);
  window.localStorage.setItem(HISTORY_BACKUP_STORAGE_KEY, serializedHistory);
}

function parseHistory(raw: string | null): HistoryRoundEntry[] | null {
  if (raw === null) {
    return null;
  }

  const parsed = JSON.parse(raw) as HistoryRoundEntry[];
  if (!Array.isArray(parsed)) {
    return null;
  }

  return parsed.filter(isHistoryRoundEntry);
}

function isHistoryRoundEntry(value: unknown): value is HistoryRoundEntry {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Partial<HistoryRoundEntry>;
  return typeof candidate.id === "string"
    && typeof candidate.roundNumber === "number"
    && typeof candidate.createdAt === "string"
    && typeof candidate.finalScore === "number";
}

function bindEvents(): void {
  document.addEventListener("click", (event) => {
    const button = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-action]");
    if (button === null) {
      return;
    }

    const action = button.dataset.action;
    if (action === undefined) {
      return;
    }

    switch (action) {
      case "calculate":
        runCalculation();
        return;
      case "reset-inputs":
        resetInputs();
        return;
      case "clear-history":
        clearHistory();
        return;
      case "delete-history-entry": {
        const entryId = button.dataset.entryId;
        if (entryId !== undefined) {
          deleteHistoryEntry(entryId);
        }
        return;
      }
      default:
        return;
    }
  });

  document.addEventListener("input", (event) => {
    const target = event.target as HTMLInputElement | null;
    if (target === null) {
      return;
    }

    if (target.id === "base-card-score-input") {
      state = {
        ...state,
        baseCardScoreInput: target.value
      };
      return;
    }

    if (target.name === "payout-rate-per-five") {
      const nextRate = target.value === "100" ? 100 : 500;
      state = {
        ...state,
        payoutRatePerFivePoints: nextRate
      };
      render();
      return;
    }

    if (target.dataset.selectionOwner !== undefined && target.dataset.selectionMonth !== undefined) {
      updatePresetSelection(
        target.dataset.selectionOwner === "mine" ? "mine" : "opponent",
        Number.parseInt(target.dataset.selectionMonth, 10),
        target.checked
      );
    }
  });
}

function updatePresetSelection(owner: "mine" | "opponent", month: number, checked: boolean): void {
  const nextSelections = applyExclusiveYakSelection(
    state.myPresetSelections,
    state.opponentPresetSelections,
    owner,
    month,
    checked
  );
  state = {
    ...state,
    myPresetSelections: nextSelections.mineSelections,
    opponentPresetSelections: nextSelections.opponentSelections
  };
  render();
}

function runCalculation(): void {
  const result = calculateRoundSettlement({
    baseCardScore: parseInteger(state.baseCardScoreInput),
    myYakMonths: collectSelectedYakMonths("mine"),
    opponentYakMonths: collectSelectedYakMonths("opponent"),
    moneyPerFivePoints: state.payoutRatePerFivePoints
  });

  const entry = createHistoryEntry(
    result,
    state.history.length + 1,
    new Date().toISOString(),
    createId()
  );

  state = {
    ...state,
    latestRound: entry,
    history: [...state.history, entry]
  };
  saveHistory();
  render();
}

function collectSelectedYakMonths(owner: "mine" | "opponent"): number[] {
  const selections = owner === "mine" ? state.myPresetSelections : state.opponentPresetSelections;
  return selections
    .filter((selection) => selection.checked)
    .map((selection) => selection.month);
}

function resetInputs(): void {
  state = {
    ...state,
    baseCardScoreInput: "",
    payoutRatePerFivePoints: 500,
    myPresetSelections: createPresetSelectionState(),
    opponentPresetSelections: createPresetSelectionState()
  };
  render();
}

function deleteHistoryEntry(entryId: string): void {
  const nextHistory = state.history
    .filter((entry) => entry.id !== entryId)
    .map((entry, index) => ({
      ...entry,
      roundNumber: index + 1
    }));

  state = {
    ...state,
    history: nextHistory,
    latestRound: state.latestRound?.id === entryId
      ? nextHistory.at(-1) ?? null
      : state.latestRound
  };
  saveHistory();
  render();
}

function clearHistory(): void {
  state = {
    ...state,
    history: [],
    latestRound: null
  };
  saveHistory();
  render();
}

function render(): void {
  const title = tr("정산 계산기", "Калькулятор очков");
  document.title = tr("민화투 정산 계산기", "Калькулятор очков минхвату");
  const latestRound = state.latestRound ?? state.history.at(-1) ?? null;
  const historySummary = summarizeHistory(state.history);
  const totalAmountToneClass =
    historySummary.totalAmountWon > 0
      ? "positive"
      : historySummary.totalAmountWon < 0
        ? "negative"
        : "";
  const latestAmountToneClass =
    latestRound === null
      ? ""
      : latestRound.amountWon > 0
        ? "positive"
        : latestRound.amountWon < 0
          ? "negative"
          : "";

  appRoot.innerHTML = `
    <main class="calc-shell">
      <div class="calc-toolbar">
        <a class="calc-back" href="/">← ${tr("게임으로", "К игре")}</a>
        ${renderPreferences()}
      </div>
      <section class="calc-hero">
        <div>
          <h1>${title}</h1>
          <p class="calc-lede">${tr("화투 점수와 약을 입력하면 참가비, 약 점수, 최종 정산액을 계산할 수 있어요.", "Введите очки по картам и отметьте як, чтобы рассчитать взнос, поправки за як и сумму расчёта.")}</p>
        </div>
        <div class="calc-hero-stats">
          <article class="calc-stat">
            <span class="calc-stat-label">${tr("정산 횟수", "Раундов")}</span>
            <strong>${historySummary.roundCount.toLocaleString(getLocaleTag())}</strong>
          </article>
          <article class="calc-stat">
            <span class="calc-stat-label">${tr("누적 정산액", "Общий итог")}</span>
            <strong class="${totalAmountToneClass}">${formatWon(historySummary.totalAmountWon, "exceptZero")}</strong>
          </article>
          <article class="calc-stat">
            <span class="calc-stat-label">${tr("최근 정산액", "Последний итог")}</span>
            <strong class="${latestAmountToneClass}">${latestRound === null ? "—" : formatWon(latestRound.amountWon, "exceptZero")}</strong>
          </article>
        </div>
      </section>

      <section class="calc-grid">
        <div class="calc-stack">
          <section class="calc-panel">
            <div class="calc-panel-header">
              <div>
                <h2>${tr("점수 입력", "Ввод очков")}</h2>
              </div>
            </div>

            <div class="calc-input-grid">
              <div class="calc-field">
                <label for="base-card-score-input">${tr("기본 카드 점수", "Базовые очки по картам")}</label>
                <input
                  id="base-card-score-input"
                  class="calc-input"
                  type="number"
                  inputmode="numeric"
                  placeholder="${tr("예: 70", "Например, 70")}"
                  aria-describedby="base-card-score-hint"
                  value="${escapeAttribute(state.baseCardScoreInput)}"
                />
                <p class="calc-hint" id="base-card-score-hint">${tr("참가비를 빼기 전, 모은 패의 점수를 입력하세요.", "Укажите сумму очков по собранным картам до вычета взноса.")}</p>
              </div>

              <div class="calc-field">
                <span id="payout-rate-label" class="calc-field-label">${tr("정산 단가", "Тариф расчёта")}</span>
                <div class="rate-selector" role="group" aria-labelledby="payout-rate-label">
                  ${renderPayoutRateOption(500)}
                  ${renderPayoutRateOption(100)}
                </div>
              </div>

              <div class="yak-panels">
                ${renderYakPanel("mine", tr("내 약", "Мой як"))}
                ${renderYakPanel("opponent", tr("상대 약", "Як соперника"))}
              </div>

              <div class="calc-actions">
                <button class="primary-button" data-action="calculate">${tr("정산 계산", "Рассчитать")}</button>
                <button class="secondary-button" data-action="reset-inputs">${tr("입력 초기화", "Сбросить ввод")}</button>
                <button class="danger-button" data-action="clear-history">${tr("기록 모두 지우기", "Очистить историю")}</button>
              </div>
            </div>
          </section>

          ${renderLatestResult(latestRound)}
        </div>

        <aside class="calc-stack">
          <section class="calc-panel">
            <div class="calc-panel-header">
              <div>
                <h2>${tr("정산 기록", "История расчётов")}</h2>
              </div>
            </div>
            <div class="history-summary">
              <div>
                <strong>${tr(`총 ${historySummary.roundCount}판`, `Раундов: ${historySummary.roundCount}`)}</strong>
                <div class="history-meta ${totalAmountToneClass}">${tr("누적 정산액", "Общий итог")} ${formatWon(historySummary.totalAmountWon, "exceptZero")}</div>
              </div>
            </div>
            ${renderHistoryList()}
          </section>
        </aside>
      </section>
    </main>
  `;
}

function renderYakPanel(owner: "mine" | "opponent", title: string): string {
  const selections = owner === "mine" ? state.myPresetSelections : state.opponentPresetSelections;
  const oppositeSelections = owner === "mine" ? state.opponentPresetSelections : state.myPresetSelections;

  return `
    <section class="yak-panel">
      <h3>${title}</h3>
      <div class="yak-group">
        <div class="yak-list">
          ${CALCULATOR_YAK_PRESETS.map((preset) => {
            const selection = selections.find((entry) => entry.month === preset.month);
            const oppositeSelection = oppositeSelections.find((entry) => entry.month === preset.month);
            const isLocked = oppositeSelection?.checked === true && selection?.checked !== true;
            return `
              <label class="yak-row ${isLocked ? "yak-row-disabled" : ""}">
                <input
                  class="yak-checkbox"
                  type="checkbox"
                  data-selection-owner="${owner}"
                  data-selection-month="${preset.month}"
                  ${selection?.checked === true ? "checked" : ""}
                  ${isLocked ? "disabled" : ""}
                />
                <span class="yak-copy">
                  <strong>${formatYakLabel(preset.month)}</strong>
                  <span>${tr(`보너스 +${preset.bonus}점 · 상대 감점 −${preset.penalty}점`, `Бонус +${preset.bonus} · штраф соперникам −${preset.penalty}`)}</span>
                </span>
              </label>
            `;
          }).join("")}
        </div>
      </div>
    </section>
  `;
}

function renderLatestResult(latestRound: HistoryRoundEntry | null): string {
  if (latestRound === null) {
    return `
      <section class="calc-panel">
        <div class="calc-panel-header">
          <div>
            <h2>${tr("최근 정산", "Последний расчёт")}</h2>
          </div>
        </div>
        <div class="empty-state">${tr("아직 계산한 결과가 없어요.", "Расчётов пока нет.")}</div>
      </section>
    `;
  }

  return `
    <section class="calc-panel">
      <div class="calc-panel-header">
        <div>
          <h2>${tr("최근 정산", "Последний расчёт")}</h2>
        </div>
        <span class="calc-badge">${formatRoundNumber(latestRound.roundNumber)}</span>
      </div>

      <div class="result-grid">
        <article class="result-total">
          <span class="calc-stat-label">${tr("최종 점수", "Итоговые очки")}</span>
          <div class="result-score ${latestRound.finalScore >= 0 ? "positive" : "negative"}">${formatSignedScore(latestRound.finalScore)}</div>
          <div class="history-meta">${formatDateTime(latestRound.createdAt)}</div>
        </article>
        <article class="result-detail">
          <div class="result-metrics">
            <div class="metric-card">
              <span>${tr("기본 점수", "Базовые очки")}</span>
              <strong>${formatSignedScore(latestRound.baseCardScore)}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("참가비", "Вступительный взнос")}</span>
              <strong>${formatSignedScore(latestRound.entryFee)}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("약 점수 합계", "Итоговая поправка за як")}</span>
              <strong>${formatSignedScore(latestRound.yakNetScore)}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("내 약 보너스", "Бонус за мой як")}</span>
              <strong>${formatSignedScore(latestRound.myYakTotal)}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("상대 약 감점", "Штраф за як соперника")}</span>
              <strong>${formatSignedScore(-latestRound.opponentYakPenaltyTotal)}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("정산액", "Сумма расчёта")}</span>
              <strong>${formatWon(latestRound.amountWon, "exceptZero")}</strong>
            </div>
            <div class="metric-card">
              <span>${tr("정산 단가", "Тариф")}</span>
              <strong>${formatPayoutRate(latestRound.moneyPerFivePoints)}</strong>
            </div>
          </div>
        </article>
      </div>

      ${renderYakLineItems(latestRound.lineItems)}
    </section>
  `;
}

function renderHistoryList(): string {
  if (state.history.length === 0) {
    return `<div class="empty-state">${tr("저장된 정산 기록이 없어요.", "История пока пуста.")}</div>`;
  }

  return `
    <div class="history-list">
      ${[...state.history].reverse().map((entry) => `
        <article class="history-card">
          <div class="history-header">
            <div>
              <strong>${formatRoundNumber(entry.roundNumber)}</strong>
              <div class="history-meta">${formatDateTime(entry.createdAt)}</div>
            </div>
            <div class="history-round-money ${entry.amountWon >= 0 ? "positive" : "negative"}">${formatWon(entry.amountWon, "exceptZero")}</div>
          </div>
          <div class="history-summary">
            <div class="history-tags">
              <span class="history-tag">${tr("최종 점수", "Очки")} ${formatSignedScore(entry.finalScore)}</span>
              <span class="history-tag">${tr("기본 점수", "База")} ${formatSignedScore(entry.baseCardScore)}</span>
              <span class="history-tag">${tr("약 점수", "Як")} ${formatSignedScore(entry.yakNetScore)}</span>
              <span class="history-tag">${formatPayoutRate(entry.moneyPerFivePoints)}</span>
            </div>
            <button class="ghost-button" data-action="delete-history-entry" data-entry-id="${escapeAttribute(entry.id)}">${tr("삭제", "Удалить")}</button>
          </div>
          ${renderYakLineItems(entry.lineItems)}
        </article>
      `).join("")}
    </div>
  `;
}

function renderYakLineItems(items: HistoryRoundEntry["lineItems"]): string {
  if (items.length === 0) {
    return `<div class="empty-state">${tr("선택한 약이 없어요.", "Як не отмечен.")}</div>`;
  }

  return `
    <div class="line-item-list">
      ${items.map((item) => `
        <div class="line-item ${item.side}">
          <div>
            <strong>${formatYakLabel(item.month)}</strong>
            <small>${item.side === "mine" ? tr("내 약", "Мой як") : tr("상대 약", "Як соперника")}</small>
          </div>
          <strong>${formatSignedScore(item.impact)}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function renderPayoutRateOption(rate: 500 | 100): string {
  return `
    <label class="rate-option">
      <input
        type="radio"
        name="payout-rate-per-five"
        value="${rate}"
        ${state.payoutRatePerFivePoints === rate ? "checked" : ""}
      />
      <span>${formatPayoutRate(rate)}</span>
    </label>
  `;
}

function parseInteger(value: string): number {
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) ? parsed : 0;
}

function formatSignedScore(value: number): string {
  return value.toLocaleString(getLocaleTag(), { signDisplay: "exceptZero" });
}

function formatPayoutRate(rate: number): string {
  return tr(`5점당 ${formatWon(rate)}`, `${formatWon(rate)} за 5 очков`);
}

function formatYakLabel(month: number): string {
  const koreanName = CALCULATOR_YAK_PRESETS.find((preset) => preset.month === month)?.label;
  return tr(koreanName ?? `${month}월 약`, RUSSIAN_YAK_LABELS[month] ?? `Як · месяц ${month}`);
}

function formatRoundNumber(roundNumber: number): string {
  return tr(`${roundNumber}판`, `Раунд ${roundNumber}`);
}

function formatDateTime(value: string): string {
  return new Intl.DateTimeFormat(getLocaleTag(), {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function createId(): string {
  if ("randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function escapeAttribute(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("\"", "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}
