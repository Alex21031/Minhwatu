import { test, expect, type Browser, type BrowserContext, type Locator, type Page } from "@playwright/test";

const WAIT_TIMEOUT_MS = 20_000;

interface OnlinePlayerHandle {
  context: BrowserContext;
  page: Page;
  playerId: string;
}

test.describe("online multiplayer flow", () => {
  test("five players can sign up, ready up, and reach synchronized play", async ({ browser }) => {
    test.slow();

    const roomId = createUniqueId("alpha");
    const players = await openPlayers(browser, 5);

    try {
      await connectAndEnterRoom(players[0], roomId, "create");

      for (const player of players.slice(1)) {
        await connectAndEnterRoom(player, roomId, "join");
      }

      for (const player of players) {
        await readyPlayer(player.page);
      }

      await expect(players[0].page.locator("#online-start-round-setup")).toBeEnabled({
        timeout: WAIT_TIMEOUT_MS
      });
      await players[0].page.locator("#online-start-round-setup").click();

      for (const player of players) {
        await expect(roomStage(player.page)).toHaveAttribute("data-phase", "selecting_initial_dealer", {
          timeout: WAIT_TIMEOUT_MS
        });
      }

      await resolveDealer(players[0].page);
      await expect(players[0].page.locator("#online-deal-cards")).toBeVisible({
        timeout: WAIT_TIMEOUT_MS
      });
      await players[0].page.locator("#online-deal-cards").click();

      for (const player of players) {
        await expect(player.page.getByRole("heading", { name: "더미", exact: true })).toBeVisible({
          timeout: WAIT_TIMEOUT_MS
        });
      }
      await expect(players[1].page.locator(".table-opponent-grid").getByRole("heading", {
        name: players[0].playerId.toUpperCase(),
        exact: true
      })).toBeVisible();

      const turnPlayer = await findPlayerWithVisibleAction(players, "[data-online-card-id]");
      const turnPage = turnPlayer.page;
      await turnPage.setViewportSize({ width: 390, height: 844 });
      await expect(turnPage.getByRole("heading", { name: "내 차례", exact: true })).toBeVisible();
      await turnPage.locator("#site-language").selectOption("ru");
      await turnPage.getByRole("button", { name: "Тёмная тема" }).click();
      await expect(turnPage.locator("html")).toHaveAttribute("data-theme", "dark");
      await expect(turnPage.getByRole("heading", { name: "Ваш ход", exact: true })).toBeVisible();
      await expect(turnPage.getByRole("heading", { name: "Колода", exact: true })).toBeVisible();
      expect(await turnPage.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
      let capturingPlayer = turnPlayer;
      let capturedFloorCard = await playTurn(turnPage);
      for (let turnsPlayed = 1; capturedFloorCard === null && turnsPlayed < 20; turnsPlayed += 1) {
        capturingPlayer = await findPlayerWithVisibleAction(players, "[data-online-card-id]");
        capturedFloorCard = await playTurn(capturingPlayer.page);
      }
      expect(capturedFloorCard).not.toBeNull();

      for (const viewer of players) {
        const visibleCaptures = viewer.page.getByRole("group", {
          name: viewer === turnPlayer
            ? `Взятые карты: ${capturingPlayer.playerId.toUpperCase()}`
            : `${capturingPlayer.playerId.toUpperCase()}의 획득패`,
          exact: true
        });
        await expect(visibleCaptures.locator(`img[src$="/${capturedFloorCard}.png"]`)).toBeVisible();
      }
    } finally {
      await closePlayers(players);
    }
  });

  test("six-player synchronized setup can resolve a give-up decision and continue into play", async ({ browser }) => {
    test.slow();

    const roomId = createUniqueId("giveup");
    const players = await openPlayers(browser, 6);

    try {
      await connectAndEnterRoom(players[0], roomId, "create");

      for (const player of players.slice(1)) {
        await connectAndEnterRoom(player, roomId, "join");
      }

      for (const player of players) {
        await readyPlayer(player.page);
      }

      await expect(players[0].page.locator("#online-start-round-setup")).toBeEnabled({
        timeout: WAIT_TIMEOUT_MS
      });
      await players[0].page.locator("#online-start-round-setup").click();
      await resolveDealer(players[0].page);

      for (const player of players) {
        await expect(roomStage(player.page)).toHaveAttribute("data-phase", "waiting_for_giveups", {
          timeout: WAIT_TIMEOUT_MS
        });
      }

      const chooser = await findPlayerWithVisibleAction(players, "#online-giveup-decision");
      await chooser.page.locator("#online-giveup-decision").click();

      for (const player of players) {
        await expect(roomStage(player.page)).toHaveAttribute("data-phase", "ready_to_play", {
          timeout: WAIT_TIMEOUT_MS
        });
        await expect(player.page.locator("#online-deal-cards")).toBeVisible({
          timeout: WAIT_TIMEOUT_MS
        });
      }

      await players[0].page.locator("#online-deal-cards").click();

      for (const player of players) {
        await expect(player.page.getByRole("heading", { name: "더미", exact: true })).toBeVisible({
          timeout: WAIT_TIMEOUT_MS
        });
      }
    } finally {
      await closePlayers(players);
    }
  });

  test("late join attempts are rejected once a synchronized room is already in play", async ({ browser }) => {
    test.slow();

    const roomId = createUniqueId("locked");
    const players = await openPlayers(browser, 6);

    try {
      await connectAndEnterRoom(players[0], roomId, "create");

      for (const player of players.slice(1, 5)) {
        await connectAndEnterRoom(player, roomId, "join");
      }

      for (const player of players.slice(0, 5)) {
        await readyPlayer(player.page);
      }

      await expect(players[0].page.locator("#online-start-round-setup")).toBeEnabled({
        timeout: WAIT_TIMEOUT_MS
      });
      await players[0].page.locator("#online-start-round-setup").click();
      await resolveDealer(players[0].page);
      await expect(players[0].page.locator("#online-deal-cards")).toBeVisible({
        timeout: WAIT_TIMEOUT_MS
      });
      await players[0].page.locator("#online-deal-cards").click();
      await expect(players[0].page.getByRole("heading", { name: "더미", exact: true })).toBeVisible({
        timeout: WAIT_TIMEOUT_MS
      });

      await signupAndOpenMatch(players[5].page, players[5].playerId);
      await players[5].page.locator("#online-room-id").fill(roomId);
      await players[5].page.locator("#online-join-room").click();

      await expect(players[5].page.getByRole("alert")).toHaveText("진행 중인 판이 끝나면 입장할 수 있어요.", {
        timeout: WAIT_TIMEOUT_MS
      });
    } finally {
      await closePlayers(players);
    }
  });
});

test("language and theme are shared by the game and calculator", async ({ browser }) => {
  const context = await browser.newContext({ locale: "ru-RU", viewport: { width: 360, height: 800 } });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page.getByRole("heading", { name: "Вход в игру" })).toBeVisible();
    await page.getByRole("button", { name: "Тёмная тема" }).click();
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.locator("#site-language").selectOption("ko");
    await expect(page.getByRole("heading", { name: "로비 입장" })).toBeVisible();
    await page.getByRole("link", { name: /정산 계산기/ }).click();
    await expect(page.locator("html")).toHaveAttribute("lang", "ko");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await page.locator("#site-language").selectOption("ru");
    await expect(page.locator("html")).toHaveAttribute("lang", "ru");
    await page.getByRole("button", { name: "Тёмная тема" }).click();
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await expect(page.getByRole("heading", { name: "Вход в игру" })).toBeVisible();
  } finally {
    await context.close();
  }
});

async function openPlayers(browser: Browser, count: number): Promise<OnlinePlayerHandle[]> {
  const players: OnlinePlayerHandle[] = [];

  for (let index = 0; index < count; index += 1) {
    const context = await browser.newContext();
    const page = await context.newPage();
    players.push({
      context,
      page,
      playerId: createUniqueId(`player${index + 1}`)
    });
  }

  return players;
}

async function closePlayers(players: readonly OnlinePlayerHandle[]): Promise<void> {
  await Promise.all(players.map((player) => player.context.close()));
}

async function connectAndEnterRoom(
  player: OnlinePlayerHandle,
  roomId: string,
  mode: "create" | "join"
): Promise<void> {
  await signupAndOpenMatch(player.page, player.playerId);
  await waitForMatchConnection(player.page);
  await player.page.locator("#online-room-id").fill(roomId);

  if (mode === "create") {
    await player.page.locator("#online-create-room").click();
  } else {
    await player.page.locator("#online-room-id").press("Enter");
  }

  await expect(roomStage(player.page)).toHaveAttribute("data-phase", "idle", {
    timeout: WAIT_TIMEOUT_MS
  });
  await expect(player.page.getByRole("heading", { name: roomId, exact: true })).toBeVisible({
    timeout: WAIT_TIMEOUT_MS
  });
}

async function signupAndOpenMatch(page: Page, playerId: string): Promise<void> {
  await page.goto("/");
  await page.locator("#auth-show-signup").click();
  await page.locator("#auth-signup-user-id").fill(playerId);
  await page.locator("#auth-signup-name").fill(playerId.toUpperCase());
  await page.locator("#auth-signup-password").fill("pass1234");
  await page.locator("#auth-signup-password").press("Enter");
  await page.locator("[data-home-menu-section='match']").click();
}

async function waitForMatchConnection(page: Page): Promise<void> {
  await expect(page.locator("#online-create-room")).toBeEnabled({
    timeout: WAIT_TIMEOUT_MS
  });
}

async function readyPlayer(page: Page): Promise<void> {
  const readyButton = page.locator("#online-toggle-ready");
  await expect(readyButton).toBeVisible({
    timeout: WAIT_TIMEOUT_MS
  });
  await expect(readyButton).toBeEnabled({
    timeout: WAIT_TIMEOUT_MS
  });

  if ((await readyButton.getAttribute("aria-pressed")) === "true") {
    return;
  }

  await readyButton.click();
  await expect(readyButton).toHaveAttribute("aria-pressed", "true", {
    timeout: WAIT_TIMEOUT_MS
  });
}

async function findPlayerWithVisibleAction(
  players: readonly OnlinePlayerHandle[],
  selector: string
): Promise<OnlinePlayerHandle> {
  const deadline = Date.now() + WAIT_TIMEOUT_MS;

  while (Date.now() < deadline) {
    for (const player of players) {
      if (await player.page.locator(selector).first().isVisible()) {
        return player;
      }
    }

    await players[0]?.page.waitForTimeout(250);
  }

  throw new Error(`No player exposed action ${selector} before timeout.`);
}

async function playTurn(page: Page): Promise<string | null> {
  await page.locator("[data-online-card-id]").first().click();
  await expect(roomStage(page)).toHaveAttribute("data-phase", "awaiting_hand_choice");
  const handCapture = await resolveChoice(page, "#online-discard-hand-choice");
  await expect(roomStage(page)).toHaveAttribute("data-phase", "awaiting_draw_flip");
  await page.getByRole("button", { name: /한 장.*뒤집기|Открыть/ }).press("Enter");
  await expect(roomStage(page)).toHaveAttribute("data-phase", "awaiting_draw_choice");
  const drawCapture = await resolveChoice(page, "#online-discard-draw-choice");
  await expect(roomStage(page)).toHaveAttribute("data-phase", /^(awaiting_hand_play|completed)$/);
  await expect(page.getByRole("heading", { name: /^(내 차례|Ваш ход)$/ })).toHaveCount(0);
  return handCapture ?? drawCapture;
}

async function resolveChoice(page: Page, discardSelector: string): Promise<string | null> {
  const action = page.locator(`[data-online-floor-card-id], ${discardSelector}`).first();
  const capturedFloorCard = await action.getAttribute("data-online-floor-card-id");
  await action.click();
  return capturedFloorCard;
}

async function resolveDealer(page: Page): Promise<void> {
  const dealerButton = page.locator("#online-auto-resolve-dealer");
  await expect(dealerButton).toBeVisible();
  while (await dealerButton.isVisible()) {
    const draws = await dealerButton.getAttribute("data-draw-count");
    await dealerButton.click();
    await expect(page.locator(`#online-auto-resolve-dealer[data-draw-count="${draws}"]`)).toHaveCount(0);
  }
}

function roomStage(page: Page): Locator {
  return page.locator(".match-room");
}

function createUniqueId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
