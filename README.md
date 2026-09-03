# Booking QA Automation

UI and API test automation — Playwright, TypeScript, Page Object Model

End-to-end test automation for the QA test task: UI tests against `Booking.com` car rental section and API tests against the public `restful-api.dev` REST API.

Built with **TypeScript + Playwright**, using the Page Object Model and a stealth fixture to handle Booking.com's bot detection.

---

## Table of contents

- [What is covered](#what-is-covered)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the tests](#running-the-tests)
- [Test details](#test-details)
- [Note on Booking.com scope](#note-on-bookingcom-scope)
- [Configuration notes](#configuration-notes)
- [Known limitations](#known-limitations)

---

## What is covered

**UI tests (3 tests, Booking.com car rental section):**

1. Car rental landing page renders correctly (heading, search form, drop-off toggle visible).
2. Currency switcher updates the displayed currency in the header.
3. Help / Customer Service link in the footer navigates to the Help Center.

**API tests (6 tests, restful-api.dev):**

1. `GET /objects` returns a non-empty array.
2. `GET /objects/{nonexistent-id}` returns 404 with an error message.
3. `POST /objects` creates a new object and returns its generated id.
4. `POST` followed by `GET /objects/{id}` returns the same payload (round-trip).
5. `DELETE /objects/{id}` removes the object; subsequent `GET` returns 404.
6. `POST /objects` with an empty body — verifies actual API behavior (the API accepts empty bodies and returns 200 with `name: null`).

All tests are stable: UI passed 9/9 across 3 full-suite runs, API passed 12/12 across 2 runs.

---

## Tech stack

- **Playwright Test** `^1.59` — test runner, browser automation, built-in API client.
- **TypeScript** — strict typing for tests and Page Objects.
- **playwright-extra** + **puppeteer-extra-plugin-stealth** — patches WebDriver fingerprints so Booking.com does not detect the browser as automated. Used only in the UI project.
- **Firefox** as the UI browser — chosen after empirical testing showed Booking's Amazon WAF triggers a CAPTCHA on Chromium even with stealth, while Firefox + stealth passes.

---

## Project structure

```
booking-qa-automation/
├── pages/                              # Page Object Model
│   ├── CarRentalLandingPage.ts         # /cars/index.html — search form, currency trigger, footer
│   ├── CurrencyPicker.ts               # currency modal component
│   └── CustomerServicePage.ts          # Help Center landing
├── tests/
│   ├── fixtures.ts                     # stealth-enabled Firefox fixture for UI tests
│   ├── ui/
│   │   └── booking-cars.spec.ts        # 3 UI tests
│   └── api/
│       └── objects-crud.spec.ts        # 6 API tests
├── playwright.config.ts                # two projects: chromium (UI) and api
├── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** ≥ 18 (tested on Node 23).
- **npm** ≥ 9.
- macOS, Linux, or Windows.

---

## Installation

```bash
# 1. Clone the repository
git clone <repo-url>
cd booking-qa-automation

# 2. Install dependencies
npm install

# 3. Install Playwright browsers
npx playwright install
```

That's it — the project is ready to run.

---

## Running the tests

```bash
# Run everything (UI + API)
npm test

# Only UI tests
npm run test:ui

# Only API tests
npm run test:api

# UI tests in headed mode with 500ms slow-mo (for visual debugging)
npm run test:debug

# Open the HTML report after a run
npx playwright show-report
```

UI tests run in **headed Firefox by default** (configurable). API tests use Playwright's built-in HTTP client — no browser needed, fast.

---

## Test details

### UI tests — `tests/ui/booking-cars.spec.ts`

Each test goes through the stealth fixture which launches Firefox patched against bot detection.

| # | Test | Asserts |
|---|---|---|
| 1 | Landing page renders | Heading visible, pickup input visible, search button present, drop-off toggle present |
| 2 | Currency switcher | Click currency trigger → modal opens → select EUR → modal closes → header shows EUR |
| 3 | Help link navigates | Scroll to footer → click Customer Service → URL changes to a `/content/help.html` (or equivalent) page |

Selectors rely on `getByRole`, `getByText`, and `data-testid` attributes — no random CSS classes.

### API tests — `tests/api/objects-crud.spec.ts`

All assertions reflect the **actual** API behavior, which was probed via `curl` before writing the tests (the `restful-api.dev` documentation is minimal and was verified in practice).

| # | Test | Asserts |
|---|---|---|
| 1 | GET list | status 200, response is array, length ≥ 1 |
| 2 | GET non-existent | status 404, body.error matches `/not found/i` |
| 3 | POST creates | status 200, id truthy, name matches payload, createdAt not null |
| 4 | POST → GET round-trip | id, name, and data fields in GET match the POST payload |
| 5 | DELETE → GET 404 | DELETE returns 200 with confirmation message; subsequent GET returns 404 |
| 6 | POST with empty body | status 200, id truthy, name is null (verified actual API behavior, not assumed 400) |

Created objects in tests 3, 4, 6 are cleaned up afterwards to avoid polluting the public API.

---

## Note on Booking.com scope

The original task asked for "the core car rental flow" — pickup location, dates, search, results.

**During implementation, Booking.com's bot protection blocked end-to-end automation of the booking flow.** Specifically:

- **Amazon WAF** triggers a CAPTCHA on `cars.booking.com/search-results` after every search submit, regardless of headed/headless mode. Stealth + real Chrome did not bypass it.
- The autocomplete API (`/api/location-suggestions`) is **rate-limited** and returns `405 Human Verification` after a few requests from the same IP.
- The location dropdown options (`button[role="option"]`) do not register selection in the form's React state when clicked via Playwright, even when Stealth bypasses the surface-level fingerprint check.

Bypassing all three layers is anti-bot research, not QA automation, and does not produce reliable tests for a CI environment.

**The pragmatic choice was to keep the tests on Booking.com car rental, but cover the UI surface that is accessible to automation:** page rendering, currency switcher, and navigation to Help. The same Page Object architecture, selector strategy, and stealth fixture extend naturally to the protected booking flow once a dedicated test environment with relaxed bot protection is provided by the team.

This is documented openly because honest scoping is a more valuable signal than fighting a production WAF.

---

## Configuration notes

`playwright.config.ts` defines two projects:

- **`chromium`** (UI) — `testDir: ./tests/ui`, timeout 90s, headed Firefox via the stealth fixture (the project name is historical), locale `en-US`, timezone `America/New_York`, viewport 1280×720.
- **`api`** (API) — `testDir: ./tests/api`, timeout 15s, `baseURL: https://api.restful-api.dev`, default `Content-Type: application/json`.

`workers: 1` and `fullyParallel: false` are intentional for the UI project: parallel runs against Booking.com would multiply the chance of triggering rate limits and increase flakiness. The API project is fast enough that single-worker is not a constraint.

`retries: 2` is enabled in CI mode (`CI=true`) to absorb the rare flaky failure on third-party sites.

---

## Known limitations

- **UI tests target the unprotected surface of Booking.com car rental**, not the booking flow itself. See [Note on Booking.com scope](#note-on-bookingcom-scope).
- **The stealth fixture is not a 100% guarantee** — Booking may update its bot detection at any time and break the rendered tests. If that happens, the recommendation is to switch the UI tests to a controlled test environment rather than to fight the WAF.
- **API tests run against a public sandbox** (`restful-api.dev`). The service is shared with other users; objects created during tests are deleted in cleanup, but in a real project the tests should run against a dedicated environment.

---

## Author

Submitted as part of the QA test task by Kotenok Oleksandr.
