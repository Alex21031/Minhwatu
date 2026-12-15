import { escapeHtml } from "./html.js";
import { renderFeedback } from "./client-feedback.js";
import { renderPreferences, tr } from "./preferences.js";

interface RenderAuthLandingArgs {
  loginSelected: boolean;
  error: string | null;
  loginUserId: string;
  loginPassword: string;
  signupUserId: string;
  signupName: string;
  signupPassword: string;
  busy: boolean;
  checking: boolean;
}

interface RenderHomeMenuRootArgs {
  identityLabel: string;
  matchButtonHtml: string;
  calculatorButtonHtml: string;
  spectateButtonHtml: string;
  settingsButtonHtml: string;
}

interface RenderHomeMenuSectionPageArgs {
  title: string;
  description: string;
  panelHtml: string;
}

export function renderBrand(): string {
  return `<div class="site-brand"><span class="brand-stamp" aria-hidden="true">花</span><span>${tr("민화투", "Минхвату")}<small>PLAY HWATU</small></span></div>`;
}

function renderCardFan(): string {
  return `<div class="hwatu-fan" aria-hidden="true">
    <span class="hwatu-fan-orbit"></span>
    <img class="fan-pine" src="/cards/minhwatu/exported/01_1.png" alt="" />
    <img class="fan-maple" src="/cards/minhwatu/exported/10_1.png" alt="" />
    <img class="fan-blossom" src="/cards/minhwatu/exported/03_1.png" alt="" />
  </div>`;
}

export function renderAuthLandingView(args: RenderAuthLandingArgs): string {
  const {
    loginSelected,
    error,
    loginUserId,
    loginPassword,
    signupUserId,
    signupName,
    signupPassword,
    busy,
    checking
  } = args;

  return `
    <div class="site-frame auth-frame">
      <header class="site-header">${renderBrand()}${renderPreferences()}</header>
      <main class="auth-layout">
        <section class="hwatu-hero auth-stage">
          <div class="hwatu-hero-copy">
            <span class="hero-caption">${tr("5인 온라인 대전", "Онлайн-игра для пятерых")}</span>
            <h1>${tr("친구들과<br />민화투 한 판", "Минхвату<br />с друзьями")}</h1>
            <p>${tr("방을 열고 친구들을 초대해 보세요.", "Создайте комнату и пригласите друзей.")}</p>
          </div>
          ${renderCardFan()}
        </section>
        <section class="auth-panel" aria-labelledby="auth-title">
          <h2 id="auth-title">${loginSelected ? tr("로비 입장", "Вход в игру") : tr("계정 만들기", "Создание аккаунта")}</h2>
          <div class="auth-tab-row" role="group" aria-label="${tr("계정 메뉴", "Аккаунт")}">
            <button type="button" class="${loginSelected ? "auth-tab-active" : ""}" id="auth-show-login" aria-pressed="${loginSelected}" ${busy || checking ? "disabled" : ""}>${tr("로그인", "Вход")}</button>
            <button type="button" class="${loginSelected ? "" : "auth-tab-active"}" id="auth-show-signup" aria-pressed="${!loginSelected}" ${busy || checking ? "disabled" : ""}>${tr("회원가입", "Регистрация")}</button>
          </div>
          ${renderFeedback(error)}
          ${
            loginSelected
              ? `
                <form class="auth-form" id="auth-login-form">
                  <label class="field">
                    <span>${tr("아이디", "Логин")}</span>
                    <input id="auth-login-user-id" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" type="text" value="${escapeHtml(loginUserId)}" required />
                  </label>
                  <label class="field">
                    <span>${tr("비밀번호", "Пароль")}</span>
                    <input id="auth-login-password" name="password" autocomplete="current-password" type="password" value="${escapeHtml(loginPassword)}" required />
                  </label>
                  <button id="auth-login-submit" type="submit" class="primary-button" ${busy || checking ? "disabled" : ""}>${checking ? tr("로그인 확인 중…", "Проверка сеанса…") : busy ? tr("로그인 중…", "Вход…") : tr("로그인", "Войти")}</button>
                </form>
              `
              : `
                <form class="auth-form" id="auth-signup-form">
                  <label class="field">
                    <span>${tr("아이디", "Логин")}</span>
                    <input id="auth-signup-user-id" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" type="text" value="${escapeHtml(signupUserId)}" required />
                  </label>
                  <label class="field">
                    <span>${tr("게임에서 사용할 이름", "Имя в игре")}</span>
                    <input id="auth-signup-name" name="nickname" autocomplete="nickname" type="text" value="${escapeHtml(signupName)}" required />
                  </label>
                  <label class="field">
                    <span>${tr("비밀번호", "Пароль")}</span>
                    <input id="auth-signup-password" name="password" autocomplete="new-password" type="password" value="${escapeHtml(signupPassword)}" required />
                  </label>
                  <button id="auth-signup-submit" type="submit" class="primary-button" ${busy ? "disabled" : ""}>${busy ? tr("가입 중…", "Создаём аккаунт…") : tr("가입하기", "Зарегистрироваться")}</button>
                </form>
              `
          }
          <a class="auth-calculator-link" href="/calculator.html">${tr("정산 계산기", "Калькулятор очков")} <span aria-hidden="true">↗</span></a>
        </section>
      </main>
    </div>
  `;
}

export function renderHomeMenuRootView(args: RenderHomeMenuRootArgs): string {
  const {
    identityLabel,
    matchButtonHtml,
    calculatorButtonHtml,
    spectateButtonHtml,
    settingsButtonHtml
  } = args;

  return `
    <div class="launcher">
      <section class="hwatu-hero launcher-hero">
        <div class="hwatu-hero-copy">
          <span class="hero-caption">${tr(`${escapeHtml(identityLabel)}님, 어서 오세요`, `Привет, ${escapeHtml(identityLabel)}!`)}</span>
          <h1>${tr("민화투 한 판<br />어떠세요?", "Сыграем<br />в минхвату?")}</h1>
          <p>${tr("방을 만들거나 다른 플레이어의 방에 입장하세요.", "Создайте комнату или присоединитесь к другой игре.")}</p>
          ${matchButtonHtml}
        </div>
        ${renderCardFan()}
      </section>
      <nav class="launcher-tools" aria-label="${tr("로비 메뉴", "Меню игры")}">
        ${calculatorButtonHtml}
        ${spectateButtonHtml}
        ${settingsButtonHtml}
      </nav>
    </div>
  `;
}

export function renderHomeMenuSectionPageView(args: RenderHomeMenuSectionPageArgs): string {
  const {
    title,
    description,
    panelHtml
  } = args;

  return `
    <section class="lobby-page">
      <button class="secondary-button lobby-back" id="home-back-button"><span aria-hidden="true">←</span> ${tr("로비", "Лобби")}</button>
      <h1>${title}</h1>
      <p class="page-description">${description}</p>
      ${panelHtml}
    </section>
  `;
}
