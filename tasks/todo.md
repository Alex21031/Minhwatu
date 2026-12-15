# Todo

## Oracle Cloud rollout

- [ ] Verify the OCI deployment target and access.
- [x] Prepare the production build and protect the bootstrap administrator before opening the service.
- [ ] Deploy the release and verify the deployed game and health endpoint.

### Review

- Verified the production build, 106 unit tests, and four Chromium E2E tests. The administrator test checks that production rejects the development password and updates a legacy store while preserving player data.

## Russian language and dark mode

- [x] Share persistent Korean/Russian and light/dark controls across the online client and calculator.
- [x] Localize the player flows, feedback, round results, and calculator without changing the room protocol or scoring.
- [x] Verify the Russian desktop and mobile layouts, in-game switching, and restored preferences in Chromium.

### Review

- Russian browser locales start in Russian. Players can change language and theme from either page, and both preferences persist across reloads and navigation.
- The production build, 105 unit tests, and 4 Chromium E2E tests passed. A full five-player round also reached settlement and rematch in Russian dark mode.
- The additional strict browser type check reports the same 15 pre-existing errors as before this change.

## Captured cards on the live table

- [x] Show each participant's full capture pile beside their seat.
- [x] Check that the same card faces appear for the capturer and opponents in Chromium, including a phone viewport.

### Review

- Every captured card is visible at its player's seat. The cards wrap as the pile grows.
- Verified the production build, 105 unit tests and 3 Chromium E2E tests. The five-player test checks the same face-up captured card from all five clients.

## Online client UI refresh

- [x] Unify the login and launcher and make match entry the primary action.
- [x] Put room readiness and the current turn action ahead of secondary information.
- [x] Verify the responsive layouts and the multiplayer flow in Chromium.

### Review

- The lobby uses the original card art. The waiting room shows readiness and the next action before management controls.
- The live table shows the active player, highlights matchable floor cards, and places the keyboard-accessible flip button directly on the draw pile.
- Verified the production build, 105 unit tests and 3 Chromium E2E tests. Also played 20 turns through settlement and opened the round history after starting the next setup.
- An additional strict check of the browser code found 15 pre-existing type errors, all reproduced on the original checkout.

- [x] Rework the standalone calculator mobile layout toward a denser, desktop-like presentation.
- [x] Keep the calculator readable on phones while preserving more two-column structure, compact spacing, and less oversized controls.
- [x] Verify the compact mobile calculator pass with `git diff -- <file>` plus a relevant build command.

## Review

- This pass will trade some oversized mobile spacing for a denser calculator layout that feels closer to the desktop version on phones.
- Phone-sized calculator layouts now keep more two-column structure until very narrow widths, shrink oversized cards and text, and only fall back to the fully stacked layout when the screen is genuinely tight.

- [x] Tighten the standalone calculator layout for comfortable phone use without changing the main game UI.
- [x] Improve mobile tap targets, panel spacing, and small-screen section flow for the calculator page.
- [x] Verify the responsive calculator pass with `git diff -- <file>` plus a relevant build command.

## Review

- This pass will focus only on calculator mobile usability: easier thumb interaction, denser but readable stacking, and cleaner small-screen flow.
- Mobile calculator spacing now uses safe-area-aware side padding, single-column action flow, larger checkbox/button targets, and tighter hero/result/history stacking for phone screens only.

- [x] Add a safe server reset path that keeps only the admin account while clearing persisted accounts, sessions, ledger history, audit log, and table state.
- [x] Expose the reset path as a runnable server tool/script for live cleanup.
- [x] Verify the cleanup path with `git diff -- <file>` plus relevant tests/build commands.

## Review

- This pass will add a one-shot server cleanup tool instead of relying on ad hoc manual file edits on the live instance.
- Added `AccountService.resetToAdminOnly()` plus a `server:reset-state` tool that preserves the admin login while resetting balances, ledgers, sessions, audit log, and the persisted table-state snapshot.
- Validation completed with `git diff -- src/server/account-service.ts`, `git diff -- src/server/account-service.test.ts`, `git diff -- package.json`, `git diff -- tasks/todo.md`, `npm test`, `npm run build`, and `npm run server:reset-state` against temporary storage paths. The new tool file is currently untracked, so `git diff -- src/server/tools/reset-server-state.ts` is empty until it is committed.

- [x] Inspect the Docker/Vite build context for the missing `calculator.html` entry during image builds.
- [x] Patch the container build stage so all required HTML/public assets are copied before `npm run build`.
- [x] Verify the deployment fix with `git diff -- <file>` plus a relevant build command.

## Review

- This pass will fix the container build regression caused by the new calculator entry not being copied into the Docker build stage.
- Added `calculator.html` and `public/` to the Docker build-stage copy list so Vite sees the extra entry module and static assets inside the container image as well.
- Validation completed with `git diff -- Dockerfile`, `git diff -- tasks/todo.md`, and `npm run build`. Local Docker CLI is unavailable in this environment, so the container build itself still needs to be re-run on Lightsail.

- [x] Harden calculator history persistence so saved rounds remain available unless the user explicitly deletes them.
- [x] Fix the partially edited auth idle-logout runtime so the workspace stays buildable.
- [x] Verify touched files with `git diff -- <file>` plus relevant build/test commands.

## Review

- This pass will make calculator history resilient to non-user app flows while also cleaning up the in-progress auth runtime changes.
- Calculator history now writes both a primary and backup local-storage copy, so ordinary app flows do not wipe the saved rounds; only the explicit delete/clear actions update those keys.
- Finished wiring the browser-side idle logout controller into the auth runtime so the previous in-progress change no longer leaves the workspace in a half-edited state.
- Validation completed with `git diff -- src/web/calculator-main.ts`, `git diff -- src/web/auth-session-runtime.ts`, `git diff -- src/web/idle-session-controller.ts`, `git diff -- src/web/idle-session-controller.test.ts`, `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `npm test`, and `npm run build`.

- [ ] Inspect why inactivity-based auto logout is not firing in practice.
- [ ] Add a client-side inactivity timer that logs authenticated users out after the idle threshold.
- [ ] Align auth runtime start/stop behavior with the idle timer and verify with tests plus build.

## Review

- This pass will fix the real inactivity path instead of relying only on periodic server session cleanup.

- [x] Enforce mutually exclusive Yak selection between my side and the opponent side in the standalone calculator.
- [x] Add a calculator entry path for authenticated users in the main home flow.
- [x] Temporarily remove the main-project music controls and playback wiring without deleting the calculator or core game flows.
- [x] Switch calculator cumulative summary cards from point totals to money totals with sign-based color emphasis.
- [x] Verify each touched file with `git diff -- <file>` plus relevant build/test commands.

## Review

- This pass tightened calculator state so the same Yak cannot be selected for both sides at once, and the opposite side now shows the conflicting control as disabled.
- Added a logged-in calculator entry card to the main home launcher while keeping the public auth-landing calculator link intact.
- Temporarily removed the main-project music control path by taking out the hero toggle and its runtime/event wiring, without deleting the reusable audio files.
- Calculator cumulative summary cards now foreground money totals instead of points, and positive/negative totals use the same green/red emphasis as round results.
- Validation completed with `git diff -- src/web/calculator-logic.ts`, `git diff -- src/web/calculator-logic.test.ts`, `git diff -- src/web/calculator-main.ts`, `git diff -- src/web/calculator.css`, `git diff -- src/web/home-render.ts`, `git diff -- src/web/main.ts`, `git diff -- src/web/event-runtime.ts`, `git diff -- src/web/event-bindings.ts`, `git diff -- src/web/app-event-handlers.ts`, `git diff -- src/web/styles.css`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.

- [x] Emphasize money totals over point totals in calculator history cards.
- [x] Add a public calculator entry path from the auth landing so the page can be reached without login.
- [x] Verify touched files with `git diff -- <file>` plus relevant build/test commands.

## Review

- This pass updates hierarchy only: history cards should foreground money, and the login landing should expose a non-auth calculator entry.
- Added a direct `Open Score Calculator` link to the auth landing so users can reach the calculator without logging in.
- Calculator history cards now foreground money totals in the header and badge row, while points remain visible as secondary detail.
- Validation completed with `git diff -- src/web/home-render.ts`, `git diff -- src/web/styles.css`, `git diff -- src/web/calculator-main.ts`, `git diff -- src/web/calculator.css`, `git diff -- tasks/todo.md`, `npm test`, and `npm run build`.

- [x] Replace calculator month-order display labels with the corresponding Yak point values so the list reads as `120, 100, 80, 60, 40, 20`.
- [x] Verify touched files with `git diff -- <file>` plus a relevant build/test command.

## Review

- This pass changes calculator presentation only: the visible Yak ordering cues should use point values instead of month numbers.
- Validation completed with `git diff -- src/web/calculator-main.ts`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, and `npm run build`.

- [x] Reorder the calculator Yak list from highest-value Yak to lowest-value Yak without changing the underlying scoring rules.
- [x] Verify the touched files with `git diff -- <file>` plus a relevant build/test command.

## Review

- This pass will only change the calculator display order so high-value Yak entries appear first while settlement math stays untouched.
- Validation completed with `git diff -- src/web/calculator-logic.ts`, `git diff -- src/web/calculator-logic.test.ts`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.

- [x] Fix the calculator's base-score input flow so typing can continue past the first digit without focus or render interruptions.
- [x] Add a selectable payout-rate option for `5 points = 500 KRW` and `5 points = 100 KRW`.
- [x] Localize the calculator surface to Russian while keeping the main game untouched.
- [x] Verify each touched file with `git diff -- <file>` plus the relevant build/test commands.

## Review

- Fixed the calculator input-stall path by stopping the full-page rerender on every base-score keystroke; the score field now updates state without replacing the active input element.
- Added selectable payout rates so the calculator supports both `5 points = 500 KRW` and `5 points = 100 KRW`.
- Localized the calculator page to Russian while keeping the rest of the main game UI untouched.
- Validation completed with `git diff -- src/domain/scoring.ts`, `git diff -- src/domain/scoring.test.ts`, `git diff -- src/web/calculator-logic.ts`, `git diff -- src/web/calculator-logic.test.ts`, `git diff -- src/web/calculator-main.ts`, `git diff -- src/web/calculator.css`, `git diff -- calculator.html`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.

- [x] Inspect the current Vite entry/build setup and add a separate calculator page without breaking the existing game UI.
- [x] Implement a standalone score and `Yak` settlement calculator page with base-score input, my/opponent Yak selectors, calculate, and reset actions.
- [x] Support flexible Yak combinations, per-round result detail, and cumulative round history with delete controls.
- [x] Verify each touched file with `git diff -- <file>` plus the relevant build/test commands.

## Review

- Planned a separate calculator entry instead of extending the oversized game runtime so the new tool can ship without destabilizing the live multiplayer UI.
- The calculator will include direct base-score input, selectable Yak adjustments for both sides, round-by-round history persistence, cumulative totals, and one-click input reset.
- Added `calculator.html` plus `src/web/calculator-main.ts` and `src/web/calculator.css` for a standalone calculator page that does not depend on the existing multiplayer UI runtime.
- Added `src/web/calculator-logic.ts` and `src/web/calculator-logic.test.ts` to keep settlement math and history summarization testable outside the DOM layer.
- Replaced the temporary calculator-only Yak presets with the main project's real scoring model from `src/domain/scoring.ts`, including the same entry fee, Yak months, bonus/penalty values, and money conversion.
- The calculator now uses the real month-based Yak list, shows entry-fee and amount detail, and keeps cumulative history persisted in local storage.
- Validation completed with `git diff -- vite.config.ts`, `git diff -- tasks/todo.md`, `git status --short calculator.html src/web/calculator-main.ts src/web/calculator.css src/web/calculator-logic.ts src/web/calculator-logic.test.ts`, `npm test`, and `npm run build`.

- [x] Inspect the current web runtime and asset path strategy for adding background music safely.
- [x] Add the provided `.opus` music asset under a stable web-served path.
- [x] Add a minimal browser-side music manager plus a UI toggle for starting/stopping playback.
- [x] Verify touched files with `git diff -- <file>` plus relevant build/tests.

## Review

- Copied the provided track into `public/audio/playhwatu-theme.opus` so Vite can serve it as a static asset without bundling hacks.
- Added `src/web/audio-manager.ts` to encapsulate persistent music enablement, looping playback, and browser gesture unlock behavior.
- Wired a `Music On/Music Off` toggle into the authenticated hero header via `src/web/main.ts`, `src/web/event-runtime.ts`, `src/web/event-bindings.ts`, and `src/web/app-event-handlers.ts`.
- Added small hero-card styling in `src/web/styles.css`.
- Validation will use `git diff -- src/web/audio-manager.ts`, `git diff -- src/web/main.ts`, `git diff -- src/web/event-runtime.ts`, `git diff -- src/web/event-bindings.ts`, `git diff -- src/web/app-event-handlers.ts`, `git diff -- src/web/styles.css`, `git diff -- tasks/todo.md`, `npm run build`, and `npm test`.

- [x] Inspect server-side account/session storage to identify where stale session cleanup belongs.
- [x] Add an hourly scheduled cleanup path for expired account sessions on the server.
- [x] Cover session expiry/refresh behavior with account-service tests.
- [ ] Consider whether remaining legacy `src/web/main.ts` cleanup should continue in a separate refactor pass.
- [x] Verify each touched file with `git diff -- <file>` plus relevant tests/build commands.

## Review

- Added session TTL tracking to `src/server/account-service.ts` so stale auth sessions expire instead of blocking logins forever.
- Added `cleanupExpiredSessions()` plus hourly scheduling in `src/server/main.ts` using `SESSION_CLEANUP_INTERVAL_MS` and `SESSION_TTL_MS`, both defaulting to one hour.
- Added expiry/refresh coverage in `src/server/account-service.test.ts`.
- Validation completed with `git diff -- src/server/account-service.ts`, `git diff -- src/server/account-service.test.ts`, `git diff -- src/server/main.ts`, `git diff -- tasks/todo.md`, `npm test`, and `npm run build`.

- [x] Keep the latest synchronized round result/history visible after `Prepare Next Round` transitions the room back into setup.
- [x] Feed recent round-history HTML into the online board renderer instead of only showing result detail while the live play state is still `completed`.
- [x] Verify the post-round online result persistence fix with `git diff -- <file>` plus build/tests.

## Review

- The synchronized online board now keeps recent completed-round history visible even after `Prepare Next Round` moves the room into the next setup phase.
- Result visibility no longer depends solely on the current `completed` play state; the board reuses persisted round history for setup/idle follow-up screens too.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Simplify the live player-order display from fraction-style `2/5` labels to a single number.
- [x] Keep the seat label while showing only one ordinal order number on each live board pod.
- [x] Verify the order-label update with `git diff -- <file>` plus build/tests.

## Review

- Live board player pods now show a single-number order label such as `Order 2` instead of `Turn 2/5`.
- The seat label remains visible, so players still see both seat and order without the clutter of fraction-style turn notation.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Stop websocket reconnect loops when the server closes an older socket because a newer connection for the same account replaced it.
- [x] Surface a direct replacement message instead of endlessly auto-reconnecting a replaced client tab.
- [x] Verify the replaced-session reconnect fix with `git diff -- <file>` plus build/tests.

## Review

- The online client now inspects websocket close codes and treats server close code `4000` / `Session replaced by a newer connection.` as terminal for that browser tab.
- Replaced tabs stop auto-reconnecting and show a clear error instead of fighting the newer tab in an endless connect/disconnect loop.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Re-trigger authenticated multiplayer auto-connect when the user enters the `대전` screen, not only immediately after login/session restore.
- [x] Refresh the public room list on `대전` entry so the room screen always opens with current server state.
- [x] Verify the `대전`-entry auto-connect fix with `git diff -- <file>` plus build/tests.

## Review

- Entering the `대전` section now calls `ensureAuthenticatedOnlineConnection()` again, so users are not stranded in an idle authenticated state just because the first login-time connect was missed.
- `대전` entry also refreshes the public room list immediately, which keeps the room screen in sync with current server state.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Stop trusting persisted multiplayer server URLs now that the product uses a single fixed server endpoint.
- [x] Always seed the online session with the current page's default websocket URL so login-time auto-connect does not target stale localhost values.
- [x] Verify the login auto-connect fix with `git diff -- <file>` plus build/tests.

## Review

- `createInitialOnlineState(...)` now always uses the current page's default websocket endpoint instead of reviving a stale saved server URL from local storage.
- This removes the regression where a hidden old value like `ws://localhost:8080` could keep authenticated users stuck in `connecting` even though manual server controls were removed.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Remove manual connect/reconnect controls from the live room flow because login-driven auto-connect is the intended multiplayer path.
- [x] Narrow the active online field-update path to only the still-live room and display-name inputs.
- [x] Stabilize the persisted round-history test so valid `yak reset` outcomes do not fail verification.
- [x] Verify the auto-connect-only room flow with `git diff -- <file>` plus build/tests.

## Review

- The live room now relies on login/session restore to connect automatically and no longer exposes visible connect or server-url controls in the active UI.
- Tightened the runtime field updater so only `displayNameInput` and `roomIdInput` remain on the active path, matching the simplified single-server room flow.
- Fixed a flaky room-history persistence assertion so completed-round verification accepts both scored rounds with captured-card detail and valid reset rounds with empty player detail.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` because plain local Node runs intermittently OOM in this environment.

- [x] Remove the default admin credential hint from the public login screen.
- [x] Ensure authenticated login restores or starts multiplayer connection automatically and refreshes the public room list.
- [x] Expose a public room list in the main multiplayer room flow for all authenticated users.
- [x] Add admin room-delete authority and admin force-start authority in the synchronized room flow.
- [x] Make the player's seat/order clearer in the live board UI.
- [x] Ensure completed rounds allow leaving and allow fresh players to join the room again once it is idle.
- [x] Verify touched files with `git diff -- <file>` and run build/tests.
- [x] Remove manual connect/reconnect controls from the room/settings UI and rely on login-time automatic connection.

## Review

- Removed the public `admin / admin1234` hint from the login landing.
- Authenticated session restore and login now refresh the public room list, and websocket reconnect events also refresh the list.
- Added a public room list with `Refresh` and quick `Join` actions to the main room workflow for every authenticated user.
- Added admin-only `Start` and `Delete` actions for listed rooms, plus server-side `admin_start_room` and `delete_room` handling.
- Completed rounds are now treated as idle for room-entry purposes, so players can leave and new players can join after a hand finishes.
- Live board player pods now show `Seat N · Turn M/Total` so the user's order is explicit during play.
- Removed the visible `Server URL` and `Connect/Reconnect` controls from the room and settings surfaces because the app now assumes a single server and connects automatically after auth.
- Validation completed with `git diff -- <touched-file>`, `npm run build`, and `npm test` using `NODE_OPTIONS=--max-old-space-size=4096` due local Node OOM limits.

- [x] Restore a direct `Connect/Reconnect` control to the main `Room Control` panel.
- [x] Wire the main room panel server URL field into the authenticated event bindings.
- [x] Verify the room-control connection fix with diff/build/tests.

## Review

- Added `Server URL` plus `Connect/Reconnect` back to the main room-control panel so players can recover transport without opening Settings first.
- Bound `#online-server-url` and `#online-connect-server` in `src/web/event-bindings.ts`, reusing the existing reconnect/connect client flow.
- Validation completed with `git diff -- src/web/main.ts`, `git diff -- src/web/online-room-render.ts`, `git diff -- src/web/event-bindings.ts`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm run build`, and `npm test`.

- [x] Remove more delegated-but-dead render/template blocks from `src/web/main.ts`.
- [x] Drop unused capability imports that were only referenced by those dead lobby branches.
- [x] Remove the remaining unused home-section helpers and legacy socket stub from `src/web/main.ts`.
- [ ] Continue trimming leftover runtime code in `src/web/main.ts` until the file is closer to orchestration-only.
- [x] Verify each touched file with `git diff -- <file>` plus the relevant build/test commands for this pass.

## Review

- Deleted large dead lobby/render branches that were left behind after `online-room-render.ts` and related view modules took over.
- Removed the dead room-meta template block after `renderOnlineRoomMetaPanelView(...)`, leaving only the live delegated path.
- Dropped unused `onlineServerSupportsBots` and `onlineServerSupportsReadyToggle` imports from `src/web/main.ts`.
- Removed unused home-section label/meta helpers plus the leftover `connectOnlineServerOld()` stub.
- `src/web/main.ts` is now down to 1402 lines after this pass.
- Validation completed with `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `npm run build`, and `npm test`.

- [x] Extract auth/session lifecycle out of `src/web/main.ts` into a dedicated runtime helper module.
- [x] Extract top-level board click routing out of `src/web/main.ts` into a dedicated binding module.
- [ ] Continue deleting dead legacy render/socket blocks that still remain inside `src/web/main.ts`.
- [x] Verify each touched file with `git diff -- <file>` plus the relevant build/test commands for this pass.

## Review

- Added `src/web/auth-session-runtime.ts` so login, signup, session restore, logout, admin overview, and balance adjustment no longer live inline in `src/web/main.ts`.
- Added `src/web/board-click-bindings.ts` so the global card/floor/draw-pile click router is no longer embedded at the bottom of `src/web/main.ts`.
- `src/web/main.ts` dropped to 2514 lines after this pass, and validation completed with `git diff -- src/web/main.ts`, `git diff -- src/web/auth-session-runtime.ts`, `git diff -- src/web/board-click-bindings.ts`, `git diff -- tasks/todo.md`, `npm run build`, and `npm test`.
- This pass moved active runtime behavior out first; the remaining reduction work is now mostly dead legacy render/socket code cleanup inside `src/web/main.ts`.

- [x] Collapse the temporary `src/web/app-runtime.ts` and `src/web/app-runtime-core.ts` split back into `src/web/main.ts`.
- [x] Keep the existing screen/module decomposition while removing the extra runtime bootstrap layer.
- [ ] Continue the real decomposition work from `src/web/main.ts` by splitting auth/session, online runtime, local sandbox runtime, and dead legacy blocks.
- [x] Verify each touched file with `git diff -- <file>` plus the relevant build/test commands.

## Review

- Removed the temporary `app-runtime -> app-runtime-core -> main` bootstrap chain so `src/web/main.ts` is once again the browser runtime entry.
- The existing extracted modules remain in place, so the next refactor target stays the same: reduce the runtime body by continuing to peel auth/session, online runtime, local sandbox runtime, and dead legacy blocks away from `src/web/main.ts`.
- Validation completed with `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `npm run build`, and `npm test`.

- [x] Reduce `src/web/main.ts` from a giant runtime file into a tiny entry bootstrap.
- [x] Move the browser runtime into dedicated web modules for app state, helper logic, socket client behavior, and local round actions.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the entry/runtime split.

## Review

- `src/web/main.ts` is now a one-line bootstrap that imports `src/web/app-runtime.ts`, so the actual entry file is no longer thousands of lines long.
- Added `src/web/app-state.ts`, `src/web/app-helpers.ts`, `src/web/online-client.ts`, and `src/web/local-round-actions.ts` to peel state, pure helpers, multiplayer socket behavior, and local round actions away from the entrypoint.
- `src/web/app-runtime.ts` now owns the browser runtime while `main.ts` stays focused on bootstrapping, which is the correct long-term shape for further screen-level decomposition.
- Validation completed with `npm test` and `npm run build`.

- [x] Split the table/board screen rendering out of `src/web/main.ts` instead of only shaving helper functions.
- [x] Keep online idle table, online live table, synchronized setup summary, action dock, and local play board behavior unchanged after the move.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the table-screen extraction.

## Review

- Added `src/web/table-render.ts` to own the heavy board/table screen markup that previously lived inline in the web entry file.
- `src/web/main.ts` now delegates online idle-table, online live-table, synchronized board, action-dock, and local play-board rendering to that module.
- This pass reduced `src/web/main.ts` from 3506 lines to 3222 lines.
- Validation completed with `npm test` and `npm run build`.

- [x] Move additional home and hero copy helpers out of `src/web/main.ts`.
- [x] Replace inline capability-wrapper helpers in `src/web/main.ts` with direct module imports.
- [x] Remove more unreachable legacy return blocks from `src/web/main.ts` where extraction already exists.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the follow-up `main.ts` reduction pass.

## Review

- Added `src/web/app-copy.ts` so home-section metadata plus hero/secondary copy no longer need to live in the web entry file.
- `src/web/main.ts` now imports online capability helpers directly instead of keeping one-line wrapper functions inline.
- Removed additional dead return blocks from delegated render functions, including the detailed round-history renderer and extra home-menu button branch.
- Validation completed with `npm test` and `npm run build`.

- [x] Split DOM event binding and auth/admin API requests out of `src/web/main.ts`.
- [x] Route the auth, home, settings, spectate, and online room UI through dedicated render modules while preserving behavior.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the additional `main.ts` decomposition pass.

## Review

- Added `src/web/event-bindings.ts` so the main web entry no longer owns the full DOM listener setup inline.
- Added `src/web/auth-api.ts` so authentication and admin overview/balance requests are isolated from the browser entrypoint state machine.
- Connected `src/web/home-render.ts`, `src/web/account-menu-render.ts`, and `src/web/online-room-render.ts` into the active render path, so `main.ts` now delegates those screen surfaces through dedicated modules.
- Validation completed with `npm test` and `npm run build`.

- [x] Split online capability checks, persisted-session helpers, and online control-state calculation out of `src/web/main.ts`.
- [x] Keep multiplayer room flow, reconnect, and room-control behavior unchanged after the additional split.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the extra `main.ts` decomposition.

## Review

- Added `src/web/online-capabilities.ts`, `src/web/online-session.ts`, and `src/web/online-control.ts` so `main.ts` no longer owns those pure helpers inline.
- `src/web/main.ts` now delegates online capability checks, persisted-session IO, and room-control-state calculation to dedicated modules.
- `src/web/main.ts` dropped from 3804 lines to 3637 lines after the additional split.
- Validation completed with `npm test` and `npm run build`.

- [x] Split the online board and round-summary rendering responsibilities out of the oversized web entry file.
- [x] Keep the multiplayer board, captured-card display, result summary, and round-history rendering behavior unchanged after the split.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the rendering-module refactor.

## Review

- Added `src/web/online-render.ts` to own the online board layout plus detailed score and history rendering.
- Updated `src/web/main.ts` to call the extracted rendering module instead of keeping all online board/result concerns inline.
- Validation completed with `npm test` and `npm run build`.

- [x] Show all captured cards on the live board instead of truncating the preview.
- [x] Wrap crowded captured-card displays into two rows instead of using a scroll interaction.
- [x] Expand round result and round history detail to show captured cards plus full score breakdowns.
- [x] Add host-controlled test bots for multiplayer verification.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant tests and build commands for the capture/result/bot update.

## Review

- Live pods now show every captured card with stacked two-row wrapping instead of truncating to a small preview.
- Completed-round summaries and recent round history now render captured cards plus base, entry, yak, final, money, and count detail.
- Hosts can add ready test bots to idle multiplayer rooms, and the server auto-plays bot give-up and turn actions for verification.
- Validation completed with `npm test` and `npm run build`.

- [x] Add a practical HTTPS deployment path for the Lightsail host so Chrome access is reliable.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant validation commands for the HTTPS deployment update.

- [x] Keep recently captured cards visible on the live board preview so new captures do not appear to vanish.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the live capture-preview fix.

- [x] Keep other players' visible names prominent on the live board after the recent table redesign.
- [x] Block duplicate account logins at the server session layer.
- [x] Add a repeatable player-account purge tool that keeps the admin account and works for live-server maintenance.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the account and live-board update.

- [x] Restore the missing Ready control without re-expanding the Room Control panel.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the ready-button restoration.

- [x] Redesign the online table to a board-first layout with opponents at the top, the table center in the middle, and the local hand anchored at the bottom.
- [x] Rework the online play surface to feel closer to a real game table without changing synchronized game actions.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the board layout redesign.

- [x] Reduce the Room Control surface to the core room-entry actions only.
- [x] Remove non-essential room summary/status blocks while keeping room create/join behavior intact.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the room-control simplification.

- [x] Add Lightsail helper scripts for Docker installation and repeatable app deploy/update flows.
- [x] Update the deployment runbook so it points to the helper scripts and exact Ubuntu 22.04 command order.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the deployment-helper update.

- [x] Split production server and web build outputs so deployment artifacts do not overwrite each other.
- [x] Add Lightsail-ready container and reverse-proxy files for the Node server and static web client.
- [x] Update the client default WebSocket endpoint and deployment docs for reverse-proxied production hosting.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the deployment update.

- [x] Persist live room state so rooms, synchronized setup, and synchronized play can survive a server restart.
- [x] Store recent per-room round results and surface them in the live client after a round completes.
- [x] Strengthen the post-round UX with a clearer completed-state summary and recent-results view on the board.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the server-state persistence and round-history update.

- [x] Add a persistent per-user balance ledger so each player can review why their KRW changed.
- [x] Surface the player's own balance history in Settings without exposing private ledger data to other players.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the balance-ledger update.

- [x] Persist account data and balances to a local server data file so signup, login, and settlement survive a server restart.
- [x] Cover the new account persistence behavior with automated tests.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the account-persistence update.

- [x] Keep the focused board layout active even after the synchronized round reaches `completed`.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the completed-round focus polish.

- [x] Hide non-essential side rails during active synchronized play so the board becomes the full focus surface.
- [x] Keep the logged-in player's balance visible on the board throughout the round.
- [x] Allow room exit after a synchronized round is completed, with server-side leave rules updated to match.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the in-game focus and post-round leave update.

- [x] Refresh the Playwright multiplayer tests so they match the current login-first, auto-connect match UI.
- [x] Add a synchronized 6-player give-up flow to E2E coverage.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the E2E coverage refresh.

- [x] Remove home-screen clipping by replacing the launcher's fixed-height row balance with content-safe sizing.
- [x] Let the home launcher grow or scroll naturally on shorter desktop heights instead of hiding content.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the home-screen clipping fix.

- [x] Move the command deck to the right side of the live room and make the game table the clear center surface.
- [x] Rebalance the active-room grid so the board gets more width than the supporting control column.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the board-centered layout pass.

- [x] Strip the command deck down to room-critical controls only and remove low-value summary cards from the live room surface.
- [x] Rework the command deck layout so the remaining room controls breathe without feeling cramped.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the command-deck reduction pass.

- [x] Redesign the active-room player rail so each player card shows clearer role, readiness, and presence state at a glance.
- [x] Add a board-side action dock so current turn controls live closer to the table instead of only inside the command summary.
- [x] Tighten the active-room status hierarchy so room, turn, and lock states read instantly without scanning multiple cards.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the active-room completion pass.

- [x] Restore persistent room-entry actions so `Create Room` and `Join Room` do not disappear from the live room flow.
- [x] Clarify the room-entry controls with explicit labels instead of short ambiguous button text.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the room-entry regression fix.

- [x] Replace the listed Online Command stack with state-based action cards that show only relevant actions.
- [x] Remove redundant command buttons such as manual room refresh from the live room surface.
- [x] Make the top Back control sticky so it remains visible while scrolling section pages.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the command-panel simplification pass.

- [x] Replace the active-room side composition with a player rail plus central room console inspired by competitive game lobby layouts.
- [x] Remove the separate outer rail during active-room view so the room feels like one contained surface.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the active-room layout redesign.

- [x] Rework the launcher, command deck, table surface, and roster visuals into a more premium final-polish pass.
- [x] Strengthen visual hierarchy so the home launcher, live command deck, and in-game board read as distinct product surfaces.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the UI polish pass.

- [x] Remove the redundant post-login connection controls from the live match command deck.
- [x] Auto-connect authenticated users to the multiplayer server instead of requiring a second manual connect step.
- [x] Move server URL and public-name editing into the settings page, and keep logout separate from room controls.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the post-login connection simplification.

- [x] Remove redundant post-login account input from the live command deck and separate logout into its own session surface.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the post-login command-deck cleanup.

- [x] Review the current server/client flow and map where authentication, account balance, admin controls, and spectator access need to hook in.
- [x] Add a server-authoritative account system with signup, login, session validation, admin role support, and protected websocket identification.
- [x] Apply round settlement to player balances immediately when a synchronized round completes, and cover the balance updates with tests.
- [x] Gate the web app behind a landing/login flow, expose only public names to other players, and add admin account-management and live-spectate controls.
- [x] Re-enable page scrolling where needed and tighten the UI details around the new landing/lobby/admin surfaces.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the auth/account/admin update.

## Review

- Added a host-level Caddy HTTPS path for Lightsail in [deploy/lightsail/install-caddy-ubuntu.sh](/d:/Game/Minhwatu/deploy/lightsail/install-caddy-ubuntu.sh), [deploy/lightsail/configure-caddy-site.sh](/d:/Game/Minhwatu/deploy/lightsail/configure-caddy-site.sh), and [deploy/caddy/Caddyfile.template](/d:/Game/Minhwatu/deploy/caddy/Caddyfile.template), so `playhwatu.com` can terminate TLS cleanly in front of Docker.
- Updated [README.md](/d:/Game/Minhwatu/README.md) and [docs/deploy-lightsail.md](/d:/Game/Minhwatu/docs/deploy-lightsail.md) with the exact `HTTP_PORT=8081 + Caddy` flow to reduce Chrome HTTPS-first access failures on the public domain.
- Verified the HTTPS deployment update with `git diff -- README.md`, `git diff -- docs/deploy-lightsail.md`, `git diff -- deploy/lightsail/install-caddy-ubuntu.sh`, `git diff -- deploy/lightsail/configure-caddy-site.sh`, `git diff -- deploy/caddy/Caddyfile.template`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `bash -n deploy/lightsail/install-caddy-ubuntu.sh`, `bash -n deploy/lightsail/configure-caddy-site.sh`, and `npm run build`.
- Fixed the live-board capture preview in [src/web/main.ts](/d:/Game/Minhwatu/src/web/main.ts) so each player pod now shows the most recently captured cards instead of truncating to the oldest cards, which made fresh captures appear to vanish after leaving the floor.
- Recorded the regression pattern in [tasks/lessons.md](/d:/Game/Minhwatu/tasks/lessons.md): truncated capture previews must prioritize recent captures.
- Verified the capture-preview fix with `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.
- Strengthened live-board identity visibility by giving each online player pod a clearer nameplate treatment in [src/web/styles.css](/d:/Game/Minhwatu/src/web/styles.css), so opponent nicknames remain readable during active play.
- Blocked duplicate account logins in [src/server/account-service.ts](/d:/Game/Minhwatu/src/server/account-service.ts) and covered the new session rule in [src/server/account-service.test.ts](/d:/Game/Minhwatu/src/server/account-service.test.ts).
- Added the live-maintenance purge helper at [src/server/tools/purge-player-accounts.ts](/d:/Game/Minhwatu/src/server/tools/purge-player-accounts.ts), exposed it via [package.json](/d:/Game/Minhwatu/package.json), and documented the live-server command in [README.md](/d:/Game/Minhwatu/README.md) and [docs/deploy-lightsail.md](/d:/Game/Minhwatu/docs/deploy-lightsail.md).
- Re-ran `npm run accounts:purge-players` and confirmed [data/accounts.json](/d:/Game/Minhwatu/data/accounts.json) now contains only the `admin` account in the local persistent store.
- Verified the account and live-board update with `git diff -- README.md`, `git diff -- docs/deploy-lightsail.md`, `git diff -- package.json`, `git diff -- src/server/account-service.ts`, `git diff -- src/server/account-service.test.ts`, `git diff -- src/server/tools/purge-player-accounts.ts`, `git diff -- src/web/main.ts`, `git diff -- src/web/styles.css`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.
- Restored the `Set Ready` / `Set Not Ready` button in the simplified room-entry panel at [src/web/main.ts](/d:/Game/Minhwatu/src/web/main.ts) without bringing back the removed room-summary clutter.
- Recorded the regression pattern in [tasks/lessons.md](/d:/Game/Minhwatu/tasks/lessons.md): room-entry simplification must keep required lobby actions visible.
- Verified the ready-button restoration with `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `git diff -- tasks/lessons.md`, `npm test`, and `npm run build`.
- Reworked the online table in [src/web/main.ts](/d:/Game/Minhwatu/src/web/main.ts) and [src/web/styles.css](/d:/Game/Minhwatu/src/web/styles.css) into a board-first layout: opponents now sit across the top, the live floor and draw pile hold the center, and the local player's hand is anchored at the bottom.
- Replaced the old all-sections-in-one grid with player pods, a larger central arena, and a slimmer status banner so the synchronized board reads more like a real table.
- Kept the existing synchronized game actions intact while moving only the presentation layer.
- Verified the board redesign with `git diff -- src/web/main.ts`, `git diff -- src/web/styles.css`, `git diff -- tasks/todo.md`, `npm test`, and `npm run build`.
- Simplified the visible `Room Control` panel in [src/web/main.ts](/d:/Game/Minhwatu/src/web/main.ts) so it now shows only the room-name input plus `Create Room` and `Join Room`, while keeping the underlying room-entry behavior unchanged.
- Removed the visible room summary clutter from that panel and kept only server error / compatibility warnings plus a minimal viewer-mode line.
- Verified the room-control simplification with `git diff -- src/web/main.ts`, `git diff -- tasks/todo.md`, `npm test`, and `npm run build`.
- Added Ubuntu 22.04 helper scripts for Docker installation, first deploy, and repeatable updates in [deploy/lightsail/install-docker-ubuntu.sh](/d:/Game/Minhwatu/deploy/lightsail/install-docker-ubuntu.sh), [deploy/lightsail/deploy.sh](/d:/Game/Minhwatu/deploy/lightsail/deploy.sh), and [deploy/lightsail/update.sh](/d:/Game/Minhwatu/deploy/lightsail/update.sh).
- Updated the Lightsail runbook to use those scripts and included a first-day command sequence for a fresh instance in [docs/deploy-lightsail.md](/d:/Game/Minhwatu/docs/deploy-lightsail.md).
- Verified the deployment-helper update with `git diff -- <file>`, `npm test`, `npm run build`, and `bash -n` on each new shell script.
- Split production artifacts so `npm run build` now writes compiled server files to `build/server` and the static web client to `build/web`, avoiding the previous `dist` collision.
- Added a Lightsail-oriented Docker stack with [Dockerfile](/d:/Game/Minhwatu/Dockerfile), [docker-compose.yml](/d:/Game/Minhwatu/docker-compose.yml), [.env.example](/d:/Game/Minhwatu/.env.example), and [deploy/nginx/default.conf](/d:/Game/Minhwatu/deploy/nginx/default.conf).
- Updated the browser's default production websocket target to `ws(s)://<host>/ws`, which matches the included reverse-proxy setup.
- Added a concrete Ubuntu 22.04 deployment runbook in [docs/deploy-lightsail.md](/d:/Game/Minhwatu/docs/deploy-lightsail.md).
- Verified the deployment update with `git diff -- <file>`, `npm test`, and `npm run build`.
- Attempted `docker compose config`, but Docker CLI is not installed in this local environment, so container validation on this machine is still pending.
- Added file-backed multiplayer table persistence so rooms, seated players, ready states, synchronized setup, active play, action logs, and recent room results now survive a server restart through `data/table-state.json`.
- Added per-room round history that records each completed round's status, next dealer, settlement summary, and player deltas, then restores that history after reload.
- Strengthened the completed-round UX by surfacing recent rounds directly on the board result panel, so players can review the latest outcomes before leaving or preparing the next round.
- Added a persistent per-user wallet ledger so every admin balance adjustment and scored round settlement now leaves a player-visible KRW history trail.
- Surfaced that private wallet history in `Settings`, giving each logged-in player a direct explanation for current balance without exposing ledger details in the public room UI.
- Added file-backed account persistence so signup records, public names, balances, and admin audit history now survive server restarts through `data/accounts.json` by default.
- Kept session tokens in memory while persisting account state only, which preserves a simple security model: balances survive restarts, but users must log in again after the server reboots.
- Added an automated restart-style test that seeds a user, adjusts balance, recreates the account service from disk, and verifies the login and balance restore correctly.
- Kept the board-first focused layout active through the synchronized `completed` state, so side rails do not pop back in before the player leaves or prepares the next round.
- Added a focused in-game mode: while synchronized play is active, the player rail and command deck disappear so the board owns the full room surface.
- Added always-visible balance chips on the live board and status strip, so the player can track their current KRW balance throughout the round.
- Allowed room exit after the synchronized round reaches `completed`, and covered the new leave rule with a server test.
- Refreshed Playwright multiplayer coverage so the browser tests now follow the real login-first, auto-connect room flow instead of the removed manual connect UI.
- Added a synchronized 6-player give-up E2E path and kept the existing 5-player start plus late-join rejection scenarios green.
- Removed the launcher clipping by replacing the home screen's fixed row balance with content-sized rows and allowing the home shell to scroll vertically when the viewport is short.
- Moved the live-room command deck to the right column and let the board render first in the room console, so the table now reads as the primary center surface.
- Rebalanced the active-room grid widths and gave the online board a taller minimum stage, which makes the game area larger while keeping the right-side command deck usable and sticky.
- Reduced the live command deck to room-critical controls only: the crowded server/viewer/session/round summary cards are gone, the room actions now sit in one larger control card, and the command column itself is wider so the remaining controls do not feel squeezed.
- Completed the active-room completion pass: the player rail now shows host/ready/offline/role pills, the board has a dedicated action dock for live setup and turn actions, and the command card now focuses on room flow plus a clearer room-to-setup-to-game timeline.
- Restored `Create Room` and `Join Room` as always-visible primary room-entry actions in the live room flow, using disabled state instead of removing the controls entirely when room changes are locked.
- Renamed the room-entry buttons so the create flow is obvious again instead of hiding behind short generic labels.
- Replaced the stacked `Online Command` list with context-driven action cards and removed low-value buttons like manual refresh, so only relevant room or round actions remain visible.
- Made the section-page `Back` control sticky at the top so navigation remains accessible while scrolling.
- Rebuilt the active-room composition into a single room studio: a left player rail and a central room console with tab-styled header, so the command area no longer feels bolted beside a separate panel.
- Added a stronger final-polish visual pass: the launcher now has spotlight metrics, the command deck has alert/note states, the table surface reads more like a felt stage, and the room rail has clearer host/presence summaries.
- Tightened button, card, and panel treatment so interactive surfaces feel more like a game client and less like utility forms.
- Removed the post-login `Connection` panel from the live match workflow, promoted connection state to a passive status card, and let login trigger the websocket connection automatically.
- Moved server URL reconnect controls and public-name editing into `Settings`, so the match surface now focuses only on room and round actions.
- Removed the redundant post-login account input from the command deck and moved logout into a dedicated session block, while keeping account ID visible as read-only session info.
- Added a server-authoritative account layer with signup, login, session restore, admin balance control, audit history, and immediate post-round balance settlement.
- Moved multiplayer websocket identification behind authenticated sessions and added admin live-watch support without seating the admin in the room.
- Updated the web app so login is mandatory before lobby access, admin watch/balance tools are visible in dedicated panels, and publicly rendered player identity prefers display names over raw IDs.
- Restored page-level scrolling and tightened the launcher/match/settings/spectate surfaces with new status cards, admin lists, and roster presentation.
- Fixed unit tests by explicitly seeding account fixtures and updated Playwright E2E to follow the new signup-first flow.
- Added a Vite dev proxy for `/api` and `/health` so local auth/admin HTTP calls work during browser development and automated E2E runs.

- [x] Review the current home/menu hierarchy against the new game-client reference and identify which surfaces need a full structural reset.
- [x] Rebuild the home screen into a cleaner launcher layout with a stronger hero stage, prominent mode tiles, and a compact status side rail.
- [x] Restyle the selected section pages so match, spectate, and settings feel like full product pages with a clear back path instead of plain forms in a frame.
- [x] Align the active-room command deck and surrounding chrome with the same cleaner client-style visual system so the transition from menu to game feels intentional.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the launcher redesign.

- [x] Inspect repository state and confirm existing instruction and task files.
- [x] Add `AGENTS.md` with the provided local editing, orchestration, verification, and quality rules.
- [x] Create initial project bootstrap files that reference `AGENTS.md`.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run a repository validation command to confirm the scaffold is present.
- [x] Review existing lessons and current project documents before expanding the product scope.
- [x] Document the online Minhwatu MVP in `docs/project-spec.md`.
- [x] Update `README.md` to reflect the defined MVP and document-first workflow.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run a relevant validation command for the documentation update.
- [x] Review the current spec and identify which open implementation questions were answered by the user.
- [x] Update `tasks/lessons.md` with the rule for promoting user clarifications into explicit spec requirements.
- [x] Update `docs/project-spec.md` to reflect the confirmed dealer tie-break, seat assignment, spectator visibility, and no-timeout rule.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run a relevant validation command for the spec clarification update.
- [x] Identify the inferred first-game dealer rule that was replaced by an explicit user correction.
- [x] Update `tasks/lessons.md` to record that inferred gameplay tie-break rules must be replaced immediately when the user provides a precise rule.
- [x] Update `docs/project-spec.md` with the corrected first-game dealer selection rule: lowest month, then highest score, then redraw among tied players.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run a relevant validation command for the dealer-rule correction.
- [x] Inspect the repository and decide the first implementation slice with the highest leverage for the MVP.
- [x] Add a minimal backend project scaffold for the server-authoritative game core.
- [x] Implement core domain modules for card metadata, seat assignment, and first-game dealer selection.
- [x] Add automated tests for seat assignment and dealer-selection tie-break behavior.
- [x] Ignore and clean generated local artifacts that should not stay in the repository.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the new backend scaffold.
- [x] Re-run build and test verification immediately before publishing the current work.
- [x] Stage and commit the current documentation and backend scaffold changes.
- [x] Push the current `main` branch state to GitHub.
- [x] Choose the next implementation slice after the backend scaffold and confirm it should be the round-setup flow.
- [x] Implement round-setup domain logic for first-dealer resolution, give-up ordering, and five-player locking.
- [x] Extend room helpers to support turn-order lookup and round participant role transitions.
- [x] Add automated tests for round setup, forced give-up cases, and ready-to-play transitions.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the round-setup flow.
- [x] Choose the next unambiguous implementation slice after round setup and scope it to final-five dealing only.
- [x] Implement standard-deck generation and deterministic dealing helpers for Minhwatu.
- [x] Implement final-five round preparation with hands, floor cards, and draw pile.
- [x] Add automated tests for deck uniqueness, dealing counts, and dealing order.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the dealing flow.
- [x] Choose the next milestone as a local browser UI built on top of the current setup and dealing engine.
- [x] Add a web app scaffold and update package scripts for local development and production build.
- [x] Implement a browser UI for room creation, dealer selection, give-up decisions, and final-five dealing.
- [x] Style the interface as a usable Minhwatu table using the current card assets.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands, including a production web build.
- [x] Choose the next gameplay slice as turn resolution and local UI interaction on top of the dealt table.
- [x] Implement gameplay domain logic for playing a card, matching floor cards, drawing from the pile, capturing cards, and advancing turns.
- [x] Add automated tests for capture resolution, no-match behavior, and round completion.
- [x] Integrate the gameplay turn engine into the browser UI so cards can be played locally.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands, including the production web build.
- [x] Record the new redeal correction pattern in `tasks/lessons.md`.
- [x] Update the spec with the rule that any dealt hand or floor containing all four cards of one month forces a reset and redeal.
- [x] Implement deal validation and automatic redeal support for four-of-a-kind month detection in hands or floor cards.
- [x] Add automated tests for invalid deals and redeal behavior, and connect the browser UI to the new rule.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands, including the production web build.
- [x] Choose the next gameplay slice as end-of-round scoring, yak handling, and settlement.
- [x] Implement card metadata and scoring domain logic for base points, yak detection, reset conditions, and final money settlement.
- [x] Add automated tests for category totals, yak stacking, yak reset conditions, and settlement math.
- [x] Integrate round result summaries into the browser UI when a round completes.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands, including the production web build.
- [x] Review the current spec and extract the user-authored gameplay rules into a dedicated documentation section.
- [x] Update `docs/project-spec.md` so the user's confirmed rules are readable directly as product rules, not only as implementation summaries.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run a relevant validation command for the documentation update.
- [x] Re-verify the current working tree before publishing the latest gameplay, scoring, asset, and documentation updates.
- [x] Create a git commit for the current local changes.
- [x] Push the latest `main` branch state to GitHub.
- [x] Inspect the current play engine and browser UI to identify where automatic capture resolution must be replaced with player-driven choices.
- [x] Update the gameplay domain so hand play and draw-step resolution can pause for player choice between capture targets or discarding to the floor.
- [x] Update the browser UI so the active player explicitly flips the draw card and chooses capture or discard actions in both turn steps.
- [x] Add or update automated tests for manual choice flow and verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the manual choice update.
- [x] Update the rules so discarding is forbidden whenever a matching floor card exists in either turn step.
- [x] Enforce the no-discard-on-match rule in the play engine and browser UI.
- [x] Update tests, lessons, and spec for the corrected turn rule.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the no-discard-on-match update.
- [x] Record which months start on the floor as an initial three-of-a-kind during dealing.
- [x] Update the play engine so the fourth matching card captures all three initial floor cards at once.
- [x] Update tests, UI text, lessons, and spec for the initial floor triple-capture rule.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the triple-capture update.
- [x] Extend the browser UI so clicking the floor can trigger discard when discard is the valid action.
- [x] Extend the browser UI so clicking the draw pile can flip the draw card when that is the valid action.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the interaction update.
- [x] Add a next-round setup helper that restores waiting players and starts a new round with a known dealer.
- [x] Add automated tests for post-round rematch setup and dealer carry-over.
- [x] Update the browser UI so a completed round can transition directly into the next-round setup flow.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the next-round flow.
- [x] Add a 6/7-player pre-giveup dealing phase so all entrants receive hand cards before give-up decisions.
- [x] Preserve hidden floor cards through give-up resolution and reveal them only after the final five active players are locked.
- [x] Update the browser UI so 6/7-player rooms can progress through dealt hands, give-up choices, and then into normal play.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the 6/7-player flow fix.
- [x] Remove the extra manual hand-deal step from the 6/7-player test flow so dealer resolution leads directly into give-up decisions.
- [x] Sync the top-level room view with setup-state room changes so seat roles reflect 6/7-player progress correctly.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the 6/7-player usability fix.
- [x] Update the locked 6/7-player give-up flow so surrendered hand cards are reinserted into the middle of the draw pile.
- [x] Add or update automated tests and spec text for the surrendered-card draw-pile rule.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the surrendered-card reinsertion rule.
- [x] Add a minimal in-memory multiplayer room service for authoritative room creation, joining, and snapshot broadcasting.
- [x] Add a WebSocket server entrypoint and shared protocol types for the first online play slice.
- [x] Document how to run the local multiplayer server and verify with diff/build/test.
- [x] Allow the active player to change the selected hand card before confirming the hand-step action.
- [x] Add or update tests for hand-card reselection and verify with diff/build/test.
- [x] Add a browser-side online lobby panel that connects to the WebSocket server and shows synchronized room snapshots.
- [x] Wire identify/create/join/leave/snapshot actions from the browser to the shared multiplayer protocol.
- [x] Verify the online lobby slice with diff/build/test and update the docs/work log.
- [x] Extend the multiplayer server snapshot to include active play state after dealing.
- [x] Add server-authoritative actions for dealing, turn-step selection, draw resolution, and next-round preparation.
- [x] Connect the browser online lobby to those new play actions and verify with diff/build/test.
- [x] Broadcast synchronized room snapshots with both `setupState` and `playState` from the WebSocket server.
- [x] Add multiplayer table-service tests for deal, turn-step progression, and next-round handoff.
- [x] Render synchronized online play controls in the browser for deal, hand selection, floor choice, draw flip, discard, and next-round preparation.
- [x] Project multiplayer setup and play snapshots per viewer so active players do not receive hidden opponent information.
- [x] Let synchronized give-up and play views show only the current player's private hand while spectators can still see all cards.
- [x] Update the online lobby rendering to handle hidden cards and draw-pile counts without relying on raw server card order.
- [x] Move synchronized online gameplay out of the narrow lobby summary and into the main table panel.
- [x] Rework the online board layout so player hands, floor cards, and draw pile use the wider board surface instead of stacked list panels.
- [x] Restore click-to-flip behavior for the synchronized online draw pile after the board layout move.
- [x] Add a server-authoritative per-room action log that records synchronized setup and play events.
- [x] Include the synchronized action log in the multiplayer room snapshot protocol and cover it with automated tests.
- [x] Render the synchronized action log in the online UI so players can follow shared turn history without relying on transient local messages.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the synchronized action log update.
- [x] Allow the multiplayer server to keep a player's room membership briefly during disconnects so browser refresh can reconnect cleanly.
- [x] Replace an existing socket cleanly when the same `playerId` identifies again, without duplicating room broadcasts or dropping the seat.
- [x] Persist the online client session in `localStorage` and auto-reconnect with a room snapshot request on page reload.
- [x] Add automated tests for reconnect grace-period and session-replacement behavior.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the reconnect-recovery update.
- [x] Add server-authoritative host ownership and per-player ready state to multiplayer room snapshots.
- [x] Restrict synchronized round setup so only the host can start and only when every seated player is ready.
- [x] Add online UI controls that show host/ready status and let each player toggle their own ready state.
- [x] Add or update automated tests for host reassignment, ready toggling, and start permission checks.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the host-ready lobby update.
- [x] Add authoritative per-player connected status to multiplayer room state and room snapshots.
- [x] Mark players disconnected during reconnect grace periods and restore their connected status on successful re-identify.
- [x] Require all seated players to be both connected and ready before the host can start synchronized setup.
- [x] Show connected/disconnected presence in the online lobby and clarify why start is locked.
- [x] Add or update automated tests for disconnect presence and start blocking while a player is offline.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the connection-presence update.
- [x] Reframe the top-level web UI so online multiplayer is the primary workspace and local prototype controls are secondary.
- [x] Update the hero/header and sidebar copy to reflect online room state instead of local-only terminology.
- [x] Move local sandbox controls and logs into a compact secondary section that does not compete with the synchronized board.
- [x] Adjust styles for the new online-first information hierarchy and mobile layout.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the online-first UI update.
- [x] Record the `set_ready` protocol-mismatch bug and the stale-server lesson before changing code.
- [x] Add explicit multiplayer protocol capability metadata so the client can detect whether the running server supports ready toggling.
- [x] Update the online lobby UI to disable ready toggling against stale servers and show a targeted recovery message instead of a generic unhandled-message error.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the ready-toggle compatibility fix.
- [x] Add room-level display names so online players are not forced to use raw `playerId` strings as their visible identity.
- [x] Add a server-authoritative multiplayer action to update a player's display name and broadcast the new room snapshot.
- [x] Update the online lobby and synchronized board UI to edit and render display names while preserving `playerId` as the stable network identity.
- [x] Add or update automated tests for display-name updates.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the display-name usability update.
- [x] Add server-authoritative host-transfer support so the current host can delegate room ownership to another seated player.
- [x] Add server-authoritative kick support so the current host can remove another seated player from the room.
- [x] Update the multiplayer protocol, lobby UI, and room snapshots to expose host-transfer and kick controls without adding room locking.
- [x] Add or update automated tests for host transfer and kicking behavior, including progress reset on roster changes.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the host-transfer and kick update.
- [x] Block joining a room while synchronized round setup or synchronized play is already active, so outsiders cannot reset a live room by joining.
- [x] Keep idle lobby joins working normally and return a clear server error when a join is blocked by active room progress.
- [x] Update the online UI copy so room entry failures explain that active rooms only accept new players after the round returns to idle.
- [x] Add automated tests for join blocking during active setup and active play.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the active-room join guard.
- [x] Harden live-room leave handling so manual `leave_room` cannot destroy an active synchronized round.
- [x] Normalize remaining room players back to idle waiting roles whenever active setup/play is reset by kick, leave, or disconnect expiry.
- [x] Add automated tests for active-round leave blocking and idle-state restoration after forced roster changes.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the leave/disconnect hardening update.
- [x] Add Playwright-based E2E infrastructure that can launch the multiplayer server and web client together.
- [x] Add a multiplayer happy-path browser test that covers connect, room creation/join, readying five players, starting setup, and reaching synchronized play.
- [x] Add an E2E regression test that confirms active rooms reject late join attempts.
- [x] Document the E2E command in project scripts or README as needed.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build, unit-test, and E2E commands for the Playwright update.
- [x] Reproduce the reported scoring bug with a concrete captured-card case or result snapshot.
- [x] Fix the scoring formula or card metadata only after the mismatch is proven against the documented rules.
- [x] Add or update automated scoring tests for the reproduced mismatch.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the scoring fix.
- [x] Replace category-derived base scoring with the user-provided per-card point table.
- [x] Add card-level point metadata so base score is computed directly from `cardId`.
- [x] Update scoring and metadata tests to match the user-provided point values.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the direct point-table update.
- [x] Correct `08_3` from 20 points to 10 points in the direct point table.
- [x] Update the exact deck metadata expectations so the month-8 layout and category totals match the corrected `08_3` value.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the `08_3` point correction.
- [x] Review the current online-first web UI structure and identify the highest-impact presentation improvements.
- [x] Refine the main board and control-panel markup/styles so online play information is easier to scan during play.
- [x] Improve responsive spacing, card grouping, and visual hierarchy without changing gameplay behavior.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the UI refinement.
- [x] Record the user's rejection of the current UI structure and scope the redesign around a new information hierarchy instead of incremental polish.
- [x] Replace the page layout so controls, table, roster, logs, and sandbox use a new workspace composition.
- [x] Rebuild the main table presentation so the active board feels like the center of the product rather than one panel among many.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the structural UI redesign.
- [x] Remove no-longer-useful sandbox/history log panels from the workspace.
- [x] Reorganize the online command deck into shorter menu-like sections so the main actions are easier to find.
- [x] Keep the new workspace layout but simplify the rails now that logs are gone.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the command-menu cleanup.
- [x] Remove the `Local Sandbox` surface entirely from the web UI now that it is no longer needed.
- [x] Move the `Command Deck` out of the left rail and into the center workflow so it reads like the primary start menu.
- [x] Simplify the remaining workspace rails after removing the sandbox and recentering command controls.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the command-deck recentering update.
- [x] Split the no-room home screen from the in-game table flow so the app can show a dedicated main-menu composition before room entry.
- [x] Add a framed central home menu with `대전`, `연습`, `관전`, and `설정` selections inspired by the provided reference.
- [x] Reuse the existing multiplayer command controls inside the new home-menu flow without breaking the active-room table layout.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the main-menu screen update.
- [x] Remove the `연습` branch from the main menu and simplify the root menu options.
- [x] Change the home flow so the root menu and selected section are separate pages with a dedicated back button.
- [x] Refine the menu visuals so the centered hub and section pages feel more intentional and polished.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the page-based menu update.
- [x] Rebuild the home and live-game layouts so their primary workflow fits within a single viewport without page scrolling.
- [x] Move the active-room command deck and table into a denser side-by-side dashboard so game controls and cards are visible together.
- [x] Tighten panel sizing, hero spacing, and card scale so the app stays readable while fitting the screen.
- [x] Verify each touched file with `git diff -- <file>`.
- [x] Run the relevant build and test commands for the single-screen layout update.

# Review

- Added project workflow documents: `AGENTS.md`, `README.md`, `docs/project-spec.md`, `tasks/todo.md`, and `tasks/lessons.md`.
- Added a basic `.gitignore` for common editor and build artifacts.
- Verified touched files with `git diff -- <file>`. Because the files are new and untracked, `git diff -- <file>` returned no patch output.
- Ran a scaffold validation command and confirmed all required bootstrap files exist.
- Expanded `docs/project-spec.md` into a concrete online Minhwatu MVP spec covering room flow, five-player participation locking, dealer rules, dealing flow, turn order, scoring, `Yak`, and settlement.
- Updated `README.md` so the repository summary now reflects the defined multiplayer MVP and points back to the main product spec.
- Verified `tasks/todo.md`, `docs/project-spec.md`, and `README.md` with `git diff -- <file>`.
- Ran a documentation validation command and confirmed the required MVP sections exist.
- Promoted user answers for dealer tie-breaks, seat assignment, spectator visibility, and no-timeout behavior into explicit gameplay rules in `docs/project-spec.md`.
- Added a process lesson to immediately turn answered open questions into concrete spec requirements.
- Verified `tasks/todo.md`, `tasks/lessons.md`, and `docs/project-spec.md` with `git diff -- <file>`.
- Ran a spec clarification validation command and confirmed all newly fixed rules are present in the documentation.
- Replaced the inferred first-game dealer tie-break with the user-defined rule: lowest month, then higher score, then redraw among tied players only.
- Added a lesson to remove inferred gameplay tie-break rules as soon as the user provides an exact precedence.
- Verified `tasks/todo.md`, `tasks/lessons.md`, and `docs/project-spec.md` with `git diff -- <file>`.
- Ran a dealer-rule validation command and confirmed the corrected precedence is present in the spec.
- Added a minimal Node.js + TypeScript backend scaffold with `package.json`, `tsconfig.json`, and `src/` domain modules.
- Implemented server-domain logic for card identifiers, initial dealer selection, next-dealer tie-breaks, room seat assignment, and spectator restoration.
- Added automated tests for seat assignment and dealer selection redraw behavior.
- Updated `.gitignore` to ignore Python and Node-generated artifacts and removed the generated `scripts/__pycache__/` directory after falling back to a simple Python cleanup command.
- Ran `npm run build` and `npm test`, both of which passed.
- Re-ran `npm run build` and `npm test` before publishing and both passed again.
- Committed the current documentation and backend scaffold changes as `8d6a3f1` (`Add backend game core scaffold`).
- Pushed `main` to `origin/main`.
- Added a round-setup state machine that moves from initial dealer selection into give-up handling and then into a five-player ready-to-play state.
- Extended room helpers with dealer-based turn order, participant role assignment, and full waiting-state restoration between rounds.
- Added round-setup tests covering five-player direct start, seven-player give-up ordering, early finalization after enough give-ups, and forced final give-up behavior.
- Ran `npm run build` and `npm test` for the round-setup flow and both passed.
- Added standard Minhwatu deck generation, deck cutting, and deterministic final-five dealing helpers.
- Implemented final-five round preparation with active-player hands, revealed floor cards, and the remaining draw pile.
- Added automated tests for deck uniqueness, cut behavior, deal order, and final-five dealing counts.
- Ran `npm run build` and `npm test` for the dealing flow and both passed.
- Added a Vite-based local web app scaffold and updated package scripts for `dev`, `build`, and `preview`.
- Implemented a browser UI for room seating, dealer draw rounds, give-up decisions, and final-five dealing on top of the existing domain engine.
- Styled the app as a playable Minhwatu table and rendered real card assets from the current repository.
- Ran `npm run build` and `npm test`, and confirmed the production web build succeeded.
- Added a gameplay turn engine for hand play, floor matching, draw-step resolution, capture piles, turn advancement, and round completion.
- Added tests for matching captures, no-match floor growth, and round completion when hands and the draw pile are exhausted.
- Integrated the new turn engine into the browser UI so the current player can click cards to play through the dealt round locally.
- Ran `npm run build` and `npm test` again, and confirmed the updated production web build succeeded.
- Updated the spec so any dealt hand or floor containing all four cards of one month forces an immediate reset and redeal.
- Added deal validation plus automatic redeal support for four-of-a-kind month detection in player hands and on the floor.
- Added tests for invalid hands, invalid floor deals, and successful automatic redeal; updated the browser UI log to show when extra redeals happen.
- Ran `npm run build` and `npm test`, and confirmed the production web build still succeeded after the redeal rule change.
- Added card metadata and a scoring engine for base points, entry-fee deduction, Yak bonuses and penalties, three-player Yak reset, and final money settlement.
- Added tests for metadata totals, captured-card summaries, Yak stacking, Yak reset, and settlement math.
- Integrated end-of-round score summaries into the browser UI, including next-dealer preview when the round scores normally.
- Ran `npm run build` and `npm test`, and confirmed the production web build still succeeded after the scoring and settlement work.
- Added a dedicated user-rule reference section to `docs/project-spec.md` so the confirmed gameplay rules are readable directly as product rules instead of only through implementation-oriented summaries.
- Re-verified the working tree with `git diff -- <file>`, `npm run build`, and `npm test` before publishing the latest gameplay, scoring, asset, and documentation updates.
- Committed the current work as `0b435ec` (`Add scoring flow and update game rules`) and pushed `main` to `origin/main`.
- Replaced automatic capture resolution with a choice-driven turn state machine so the active player now selects a matching floor card or discards in both the hand step and the draw step, and explicitly flips the draw card in the UI.
- Tightened the turn rule so discarding is no longer allowed when a matching floor card exists, removed that UI path for matching states, and enforced the same restriction in the domain tests and spec.
- Added initial floor triple tracking to the deal state and updated the turn engine so the fourth matching card captures all three initial floor cards at once, with matching spec, UI guidance, and automated tests.
- Extended the UI so the floor itself can be clicked to discard when discard is the only valid action, and the draw pile itself can be clicked to flip the next draw card, while keeping button behavior unchanged.
- Added a next-round setup helper and a completed-round UI action so the local prototype can restore waiting players, keep the room alive, and continue into the next round with the computed next dealer.
- Restored the 6-player and 7-player rule order by dealing hands before give-up decisions, keeping the floor hidden through give-up resolution, and then revealing that locked floor when the final five start play.
- Removed the extra 6/7-player hand-deal click, synced the top-level room view with setup-state role changes, and fixed the give-up-phase header so the browser UI no longer crashes when entering a 6-player or 7-player play test.
- Updated the locked 6/7-player round state so cards from players who give up are preserved and reinserted into the middle of the draw pile before the final five start play.
- Added the first online slice with an in-memory room service, a WebSocket server entrypoint, shared client/server message types, and local run commands for room creation, joining, leaving, and room snapshot broadcasting.
- Fixed the local turn UX so the active player can click a different hand card before confirming the hand-step action, instead of being locked into the first misclick.
- Added a browser-side online lobby panel that can connect to the WebSocket server, identify a player, create or join a room, leave a room, and render the latest synchronized room snapshot without disturbing the local prototype table.
- Extended the online lobby and WebSocket server so connected clients can start synchronized round setup, auto-resolve the first dealer on the server, and process synchronized give-up decisions through the shared round-setup engine.
- Extended the WebSocket server and multiplayer table service so synchronized room snapshots now include active play state, and clients can deal cards, resolve hand and draw choices, and prepare the next server-authoritative round.
- Expanded the online lobby UI to render synchronized hands, floor cards, draw-pile state, captured cards, and completed-round results while sending server-authoritative turn actions from the browser.
- Added multiplayer table-service tests that cover synchronized dealing, one full server-authoritative turn, and completed-round handoff back into next-round setup.
- Added per-viewer server snapshot projection so active players no longer receive hidden opponent hands or live draw-pile order through the multiplayer protocol.
- Updated synchronized give-up and play rendering to show card backs for hidden information while spectators and surrendered players can still inspect every card.
- Added server view tests that lock the privacy rules for active-player and spectator snapshots during both give-up setup and live play.
- Moved synchronized online gameplay rendering out of the cramped lobby panel and onto the main board surface so floor cards, draw pile, and player hands use the full table width.
- Simplified the online lobby summary to focus on room control and status, while the right-side board now shows the actual synchronized setup and play state.
- Restored click-to-flip and click-to-discard delegation on the synchronized online board after the main-table layout move so the online draw pile and discardable floor zones behave like the local board again.
- Added a server-authoritative synchronized action log to room snapshots so multiplayer clients can render shared setup and turn history directly from the server state.
- Updated the online lobby to show the synchronized action log in a dedicated panel and stopped spamming the local prototype log on every `room_snapshot`.
- Added multiplayer table-service assertions for synchronized action-log entries during setup, turn progression, and next-round preparation.
- Added a socket-session registry with disconnect grace periods so the server can preserve room membership during refreshes and replace older sockets when the same `playerId` reconnects.
- Updated the WebSocket server to auto-send a room snapshot after `identify` when the reconnecting player still belongs to an active room.
- Persisted the online client session in `localStorage` and enabled automatic reconnect attempts after reloads or transient disconnects.
- Added automated tests for session replacement, grace-period cancellation, and disconnect expiry before re-running the full test/build validation.
- Added host ownership and per-player ready flags to multiplayer room state so online clients receive authoritative lobby status in every room snapshot.
- Restricted synchronized round setup to the room host and required all seated players to be ready before the round can start.
- Updated the online lobby UI to show host/ready labels and expose a per-player ready toggle before the synchronized setup phase begins.
- Added tests for host reassignment, ready-state updates, and host-only setup permissions before re-running `npm test` and `npm run build`.
- Added authoritative connected presence to room players so reconnect grace periods no longer leave offline players looking fully available.
- Updated disconnect/reconnect handling to broadcast presence changes immediately while still preserving room membership until grace-period expiry.
- Tightened synchronized start permissions so the host needs every seated player to be both connected and ready before setup can begin.
- Updated the online lobby copy to list disconnected and not-ready players explicitly, reducing ambiguity around start locks.
- Reframed the hero, main board, and sidebar copy so the synchronized online room is the default workspace instead of the local prototype.
- Moved the local prototype controls and log into a collapsible `Local Sandbox` panel so they remain available without competing with the online board.
- Replaced the old default local board landing state with an online onboarding panel that points users toward connect, join/create, ready, and host-start actions.
- Added styles for the collapsible sandbox layout and re-ran the full test/build verification after the UI hierarchy change.
- Added protocol capability metadata to the multiplayer `connected` message so the browser can tell whether the running server supports ready toggling.
- Updated the online lobby to disable the ready button against stale servers and translate the old generic `Unhandled message type` error into a direct restart instruction for `npm run server`.
- Re-ran `git diff -- <file>`, `npm test`, and `npm run build` for the ready-toggle compatibility fix.
- Added room-level `displayName` support so visible player identity is no longer tied to the raw network `playerId`.
- Added a server-authoritative `set_display_name` action, connected capability flag, room-service/table-service support, and coverage in multiplayer tests.
- Updated the online lobby and synchronized board to edit, persist, and render display names while keeping `playerId` visible as a secondary identifier.
- Re-ran `git diff -- <file>`, `npm test`, and `npm run build` for the display-name usability update.
- Added server-authoritative host transfer so the current host can delegate room ownership to another seated player without changing room membership.
- Added server-authoritative kicking so the host can remove another player, notify the kicked client, and reset synchronized setup/play progress when the roster changes.
- Updated the multiplayer protocol and online lobby UI with `Make Host` and `Kick` controls while explicitly leaving room locking out of scope.
- Added automated coverage for room-service and table-service host transfer and kick flows, including progress reset on kicks.
- Blocked room joins while synchronized setup or synchronized play is active, so outsiders can no longer reset a live room just by joining.
- Kept idle lobby joins working and translated blocked-join failures into direct UI guidance that active rooms only accept new players after returning to idle.
- Added automated tests for active-setup and active-play join blocking before re-running `npm test` and `npm run build`.
- Hardened manual room exit so `leave_room`, `create_room`, and switching to another room are all blocked while the player's current synchronized round is active.
- Normalized remaining room players back to idle `waiting` roles whenever active setup/play is reset by a kick or forced disconnect-expiry leave.
- Updated disconnect-expiry handling to use the forced-reset path explicitly, while keeping user-facing leave/switch attempts blocked during live rounds.
- Added automated tests for active-room leave blocking, active-room switch blocking, forced active leave recovery, and post-kick idle-role restoration before re-running `npm test` and `npm run build`.
- Added Playwright browser E2E infrastructure with a config that boots both the WebSocket server and the Vite client automatically for test runs.
- Added a five-player synchronized happy-path browser test that covers connect, create/join, ready, setup start, dealer auto-resolution, and reaching live play.
- Added an active-room late-join regression browser test so the UI now proves the server rejects outsiders once synchronized play has started.
- Documented `npm run test:e2e` and the one-time `npx playwright install chromium` step, then re-ran `npm run test:e2e`, `npm test`, and `npm run build`.
- Reproduced the scoring mismatch as a card-metadata problem, not a settlement-formula problem: the local deck mapping used Japanese 11/12 month ordering while the product rules use Korean `11월 오동 / 12월 비`.
- Reclassified the full 48-card metadata table around the corrected Korean month ordering, which moves month 11 to `광 + 피 3장` and month 12 to `광 + 열끗 2장 + 띠 1장`.
- Added full-deck category-layout assertions and month-11/month-12 scoring assertions before re-running `npm test` and `npm run build`.
- Replaced category-derived base scoring with a direct `cardId -> pointValue` mapping so the engine now follows the user's explicit card table exactly.
- Updated category metadata to be derived from each card's direct point value, which changes the effective deck totals to `광 6 / 열끗 9 / 띠 10 / 피 23` under the user-provided table.
- Added full-deck point-layout assertions, adjusted round-scoring expectations, and stabilized `npm test` by setting Node test concurrency to 1 after parallel runs hit environment-level OOM failures.
- Corrected `08_3` from 20 points to 10 points and updated the month-8 deck expectations so the effective category totals are now `광 5 / 열끗 10 / 띠 10 / 피 23`.
- Re-ran `git diff -- <file>`, `npm test`, and `npm run build` for the single-card point correction.
- Refined the online-first UI without changing gameplay behavior by adding a clearer board status strip, denser roster cards, and a two-column stage layout that separates floor and draw-pile zones from the wider hand/captured/result sections.
- Tightened visual hierarchy in the command panel and logs with stronger panel backgrounds, sticky desktop controls, more consistent button sizing, and better scroll containment for long action histories.
- Improved responsive behavior so the staged board collapses cleanly to one column on smaller screens while preserving larger card-group spacing on desktop.
- Replaced the previous two-pane layout with a three-part workspace: left command deck, centered live table, and right rail for roster, synced history, and the local sandbox.
- Rebuilt the online table into a seat ribbon plus table surface so the actual board reads as the product center instead of one content block inside a sidebar-heavy layout.
- Validation passed with `npm test` and `npm run build`; the first build attempt failed with `ENOSPC`, so regenerated output and local npm cache were cleared before re-running the successful build.
- Removed both workspace log panels so the right rail now focuses only on roster and sandbox tools.
- Reworked the left command deck into `Connection`, `Room`, and `Match` menu sections so the primary actions are grouped by task instead of one long control list.
- Re-ran `git diff -- <file>`, `npm test`, and `npm run build` for the log removal and command-menu cleanup.
- Removed the `Local Sandbox` surface from the web UI entirely instead of keeping it as a collapsed fallback.
- Recentered the `Command Deck` into the main workflow above the live table so room entry and match start read like a single start menu.
- Simplified the remaining layout to a two-column workspace: center command-and-table flow plus a right-side roster rail.
- Split the no-room experience away from the in-game table so the product now has a dedicated pre-game home screen instead of forcing the live-table layout to do both jobs.
- Added a framed central home menu with `대전`, `연습`, `관전`, and `설정` selections, then routed the existing multiplayer controls into the `대전` panel.
- Kept the active-room experience intact so once a room is live, the UI still switches back to the synchronized command-and-table workflow with the roster on the right.
- Removed the `연습` branch from the main menu and kept the root menu focused on `대전`, `관전`, and `설정`.
- Changed the home navigation so the root hub and each selected section are separate pages, with a dedicated `Back` button to return to the center menu.
- Expanded the central hub, added stronger title framing, and gave the section pages a more intentional framed layout instead of showing the root menu underneath.
- Rebuilt both the home screen and active-room layout around the viewport so the primary workflow fits into one screen on desktop instead of forcing page scrolling.
- Moved the live-room command deck and table into a denser side-by-side dashboard while keeping the roster isolated in the right rail.
- Tightened hero height, panel padding, seat density, and card scale so the screen carries more useful state at once without feeling bloated.
- Replaced the old circular hub with a launcher-style home screen: featured showcase banner, large mode tiles, and a compact session status rail inspired by dedicated game clients.
- Restyled the selected section pages so `대전`, `관전`, and `설정` read like separate product pages with a banner header and persistent back path instead of framed forms.
- Brought the active-room command deck into the same darker client-style chrome so the transition from launcher to live table feels visually consistent.
- Re-ran `git diff -- <file>`, `npm test`, and `npm run build` for the launcher redesign.
- [x] Clear expired auth session on websocket identify failure instead of leaving the room UI stuck in `connecting`.
- [x] Close unauthenticated websocket sessions on server-side identify errors so the client can recover cleanly.

## Review

- Restored a usable multiplayer recovery path when the saved auth token has expired.
- Client now signs out locally on `Session is invalid or expired.` websocket errors and drops back to a clean disconnected state.
- Server now closes failed `identify` sockets so the UI does not remain stuck in `connecting`.
- [x] Confirm the `git commit` failure is caused by a stale `.git/index.lock`, not an active Git process.
- [x] Remove the stale `.git/index.lock` without altering existing working tree changes.
- [x] Re-run Git status checks to verify the repository accepts Git commands again.

## Review

- Found `.git/index.lock` in [d:\Game\Minhwatu\.git\index.lock](/d:/Game/Minhwatu/.git/index.lock) with no running `git` process, so the lock was stale.
- Preserved the existing uncommitted change in [src/domain/cards.ts](/d:/Game/Minhwatu/src/domain/cards.ts) and limited the fix to removing the stale lock file.
- Verified recovery by re-running Git commands after cleanup.
