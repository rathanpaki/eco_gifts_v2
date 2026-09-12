# Customer browser regression tests

Run against the two local apps, preferably production builds. Playwright is a development dependency; no authentication bypass or test-only API is added to the application.

## Public checks

1. Backend: `npm.cmd run build`, then `npm.cmd run start:prod`.
2. Frontend: `npm.cmd run build`, then `npm.cmd run start`.
3. Install the isolated test browser once: `npx.cmd playwright install chromium`.
4. Run `npm.cmd run test:e2e -- e2e/storefront.spec.ts e2e/image-recovery.spec.ts e2e/navigation.spec.ts e2e/viewport.spec.ts`.

Both desktop (1440px) and mobile (390px) run. Tests check guest checkout redirection, public-image delivery, horizontal overflow, rapid search/error recovery and filter navigation. Search responses and simulated image failures are controlled only inside their browser tests; stored products are untouched. The image-failure test supplies an existing local JPEG as the successful original response.

Navigation checks cover Escape/outside dismissal, focus restoration, exclusive mobile menu/search, short-screen suggestions, promotion focus containment, dismissed-offer refresh and home scrolling with normal/reduced-motion settings. Promotion responses are mocked in the browser only. Width checks visit home, shop, occasions and the three authentication pages at 320, 375, 390, 768 and 1440px. These checks are not Figma pixel comparisons or a full accessibility audit.

The live-photo check deliberately fails when the actual storage service is unavailable; the controlled original-photo fallback check is separate. On 9 September 2026, Firebase Storage returned HTTP 402 with a disabled billing-account message. Restore project storage access before expecting live photos to pass; do not mask this with a successful fixture or change billing from a test.

## Signed-in checks

Use a disposable customer, not an administrator. Save its session locally by running:

```powershell
npx.cmd playwright codegen --save-storage=.playwright/customer.json http://localhost:3000/sign-in
```

Sign in yourself and close the test browser. Never paste credentials or session cookies into source, logs or this task. The storage file contains authentication cookies: keep it private and delete it when finished.

If bundled Chromium fails to launch on Windows, use an installed Edge with a fresh test profile (not your normal browser profile):

```powershell
npx.cmd playwright codegen --channel=msedge --save-storage=.playwright/customer.json "http://localhost:3000/sign-in"
$env:ECO_E2E_BROWSER_CHANNEL = "msedge"
```

Set the channel in the same terminal that runs the tests below. Leaving it unset preserves the default bundled browser. Do not disable antivirus or change browser security policies to work around a launch failure.

```powershell
$env:ECO_E2E_CUSTOMER_STATE = ".playwright/customer.json"
npm.cmd run test:e2e -- e2e/account.spec.ts e2e/customizer-interaction.spec.ts
```

These checks are read-only with respect to saved customer data: they test preference loading/unsaved edits, order/impact width, checkout stages and deletion cancellation. They never place an order or delete an account. Prepare a test bag manually for checkout; otherwise that check reports skipped.

The customizer interaction check opens an available personalizable gift, edits front/back text and a local image in memory, cancels the discard dialog, then discards and reopens empty. It blocks every non-read browser API request and asserts that none was attempted. It does not save a design, upload artwork, alter the bag or establish saved-design persistence.

To check reopening a saved design, provide an existing test product path:

```powershell
$env:ECO_E2E_DESIGN_PATH = "/shop/your-test-product?customizationId=your-test-design-id"
```

The design check opens both sides and closes without editing or saving. Full text/image persistence through saving, order submission and actual account deletion remain separate acceptance work using disposable data. Missing session/design prerequisites are explicit skips, not passes.

The suite uses one worker to avoid simultaneous activity in the same test account. Session files, reports and results are git-ignored. Traces/screenshots are off by default to avoid recording private account data.

## Isolated checkout interaction checks

With the local disposable-customer session configured, run:

```powershell
npm.cmd run test:e2e -- e2e/checkout-flow.spec.ts e2e/checkout-payment.spec.ts e2e/checkout-validation.spec.ts
```

These 20 desktop/mobile checks use synthetic addresses, card metadata, bag contents and quotes supplied only inside the test browser. Authentication still goes through the running application's protected route. Every non-read `/api/` request is intercepted: expected writes receive controlled responses and unexpected writes are aborted. No order, saved card, phone verification, address or preference reaches the backend as a write.

Coverage includes late profile/card responses preserving manual choices, Back actions and stage focus, confirmation after edits or quote changes, required shipping fields and matching verified phone, expired-promotion recovery, card validation/Enter behavior, card-save failure/retry, metadata-only payloads, and duplicate-order prevention with a stable retry key. Quote refresh is triggered by an offline/online event because this app disables window-focus refetching.

This validates frontend interactions and request shape, not successful order creation, real card processing, account/card persistence, email delivery, stock reservation or transaction isolation. Those still require separate backend tests and explicitly prepared end-to-end data. No full card number or security code should appear in a request or browser storage; only synthetic input is used here.

## Performance audit

Run `npm.cmd run audit:performance` with both apps started. It performs public GET/HEAD requests, measures three local samples per route and compares six product originals against 384px WebP thumbnails. It reports no storage tokens, credentials or personal account details. It is not a browser LCP measurement or a concurrent load test.
