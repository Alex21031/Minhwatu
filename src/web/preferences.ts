type Language = "ko" | "ru";
type Theme = "light" | "dark";

const languageKey = "minhwatu.language";
const themeKey = "minhwatu.theme";

function readPreference(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function savePreference(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Keep the preference for this page when storage is unavailable.
  }
}

function loadLanguage(): Language {
  const saved = readPreference(languageKey);
  if (saved === "ru" || saved === "ko") {
    return saved;
  }
  return /^ru(?:-|$)/i.test(navigator.language) ? "ru" : "ko";
}

let language = loadLanguage();
let theme: Theme = readPreference(themeKey) === "dark" ? "dark" : "light";

export function tr(korean: string, russian: string): string {
  return language === "ru" ? russian : korean;
}

export function getLocaleTag(): "ko-KR" | "ru-RU" {
  return language === "ru" ? "ru-RU" : "ko-KR";
}

export function formatWon(amount: number, signDisplay: Intl.NumberFormatOptions["signDisplay"] = "auto"): string {
  const number = amount.toLocaleString(getLocaleTag(), { signDisplay });
  return tr(`${number}원`, `${number} ₩`);
}

export function renderPreferences(): string {
  const themeLabel = tr("어두운 모드", "Тёмная тема");
  return `
    <div class="display-preferences">
      <select id="site-language" aria-label="언어 / Язык">
        <option value="ko" lang="ko" ${language === "ko" ? "selected" : ""}>한국어</option>
        <option value="ru" lang="ru" ${language === "ru" ? "selected" : ""}>Русский</option>
      </select>
      <button id="site-theme" type="button" aria-pressed="${theme === "dark"}" aria-label="${themeLabel}" title="${themeLabel}">
        <span aria-hidden="true">◐</span>
      </button>
    </div>
  `;
}

function applyPreferences(): void {
  document.documentElement.lang = language;
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#101915" : "#f4f1e8");
  document.getElementById("site-theme")?.setAttribute("aria-pressed", String(theme === "dark"));
}

export function bindPreferences(onLanguageChange: () => void): void {
  applyPreferences();

  document.addEventListener("change", (event) => {
    const select = event.target;
    if (!(select instanceof HTMLSelectElement) || select.id !== "site-language" || (select.value !== "ru" && select.value !== "ko")) {
      return;
    }
    language = select.value;
    savePreference(languageKey, language);
    applyPreferences();
    onLanguageChange();
    document.getElementById(select.id)?.focus({ preventScroll: true });
  });

  document.addEventListener("click", (event) => {
    if (!(event.target instanceof Element) || event.target.closest("#site-theme") === null) {
      return;
    }
    theme = theme === "dark" ? "light" : "dark";
    savePreference(themeKey, theme);
    applyPreferences();
  });

  window.addEventListener("storage", (event) => {
    if (event.key === themeKey || event.key === null) {
      theme = readPreference(themeKey) === "dark" ? "dark" : "light";
      applyPreferences();
    }
    if (event.key === languageKey || event.key === null) {
      const nextLanguage = loadLanguage();
      if (nextLanguage !== language) {
        language = nextLanguage;
        applyPreferences();
        onLanguageChange();
      }
    }
  });
}
