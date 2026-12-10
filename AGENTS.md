# lib — instructions for LLMs

`lib` is a small, framework-free TypeScript utility library meant to be shared by front-end and back-end projects. It is a folder/submodule at `library/lib` inside a host project; there is no `package.json` here, the host owns the toolchain.

## Rules

- **Import through the `library/` alias**: `import { Logger } from "library/lib/services/logger"`. (Defined in the host's `vite.config.ts` / `tsconfig.json` `paths`.) Do not use deep relative paths from the app.
- **Keep it environment-neutral.** Code here must run in browsers *and* servers/Workers: no DOM access, no Node-only APIs, no framework imports. Browser-only code belongs in `lib-fe`.
- **Keep it dependency-free and generic.** No app-specific logic or imports from the host app or from `lib-fe`. `lib-fe` depends on `lib`, never the reverse.
- Prefer adding to an existing module over creating a new one; one concern per file, named exports only.
- Never commit secrets or real credentials; the `types/` files are shapes only.
- Type-check (`pnpm typecheck`) in the host app after changes; the library has no tests of its own yet (see TODO in `meta/comparisons.ts`). Add Vitest tests next to the source (`*.test.ts`) when changing behaviour.

## Contents

| Path                       | Exports                                                                                            | Purpose                                                                                    |
| -------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `services/logger.ts`       | `Logger`, `LogLevel`                                                                               | Singleton levelled logger                                                                  |
| `data/data.ts`             | `allCombinations`, `checkStringForExistence`, `checkStringForNonExistence`                         | Small data/string helpers                                                                  |
| `data/datetime.ts`         | `toDateKey`, `fromDateKey`, `todayKey`, `formatDayLabel`, `formatMonthLabel`                       | Local-date helpers using `YYYY-MM-DD` keys                                                 |
| `meta/comparisons.ts`      | `compareObjects`, `countOccurrencesInString`                                                       | Comparison/counting helpers                                                                |
| `security/uuid.ts`         | `uuidv4`                                                                                           | UUID v4 generation                                                                         |
| `types/authentication.ts`  | `AccessToken`, `JWTPayload`, `DpopJWTPayload`, `SessionTokenInfo`, `SessionInfo`, `CreateSessionResult`, `RefreshResult`, `VerifyResult` | Shared auth shapes (generic and DPoP-bound JWTs, sessions, refresh)                                    |
| `types/user.ts`            | `User`, `LoginRequest`, `LoginResponse`, `LogoutResponse`, `visitor`                               | Shared user/login shapes and the default anonymous user                                    |
| `icons/googleIconSvgs.tsx` | `svgs`, `SvgName`                                                                                  | A small map of Material icon names to SVG **path data** (57 icons), for inline `<svg>` use |
| `language/details.ts`      | `SERVER_MISCONFIGURATION`                                                                          | Shared message strings                                                                     |
| `util/constants.ts`        | (empty)                                                                                            | Placeholder for shared constants                                                           |

## Usage

### Logger

```ts
import { Logger } from "library/lib/services/logger";
const logger = Logger.getInstance();   // singleton; default level is 'error'
logger.setLevel('debug');              // 'debug' | 'info' | 'warn' | 'error' | 'none'; set once at app start
logger.debug("---> doThing()", value); // multiple args; Error objects are expanded (name, message, cause, stack); timestamp prefixed
```

Use this instead of `console.*` everywhere, including in `lib-fe`. Do not log secrets or tokens.

### Strings and data

- `checkStringForExistence(s)` → `true` if `s` is neither null, undefined, nor `""`; `checkStringForNonExistence(s)` is its inverse. Whitespace-only strings count as existing.
- `allCombinations(string[][])` → comma-joined combinations, e.g. `[["a","b"],["c"]]` → `["a,c","b,c"]`. With a single array it returns that array as is; an empty input is not handled.
- `countOccurrencesInString(text, search, min = 0)` → number of matches; `search` is used as a **regular expression** (escape special characters yourself); returns `min` when there are none.
- `compareObjects(a, b, skipFunctions = true)` → deep-ish equality. Known limits: arrays are compared by sorted joined strings (order is ignored, and the arrays are **sorted in place**), and primitives are strict-compared. Do not use it for objects with cycles or where element order matters; it is marked untested.

### Dates

Date keys are local-time `YYYY-MM-DD` strings (no timezone shifts, unlike `toISOString()`).

```ts
toDateKey(new Date());       // "2026-11-22"
fromDateKey("2026-11-22");   // Date at local midnight, or null if malformed
todayKey();
formatDayLabel(key);         // "Today", or a localised weekday + day + month; null if the key is invalid
formatMonthLabel(date);      // e.g. "November 2026" (locale of the runtime)
```

### UUID

`uuidv4(allowInsecure = false)` uses `crypto.randomUUID`, then `crypto.getRandomValues`. If neither exists it throws unless `allowInsecure` is `true`, in which case it falls back to `Math.random` (never use that for anything security-relevant: ids of sessions, tokens, nonces).

### Icons

`svgs` maps a name to path data in a `0 -960 960 960` Material viewBox. Render it yourself:

```tsx
<svg viewBox="0 -960 960 960" fill="currentColor"><path d={svgs.add} /></svg>
```

`SvgName` is the union of the available names. To add an icon, add its path to the object (keep it alphabetical; the `satisfies Record<string, string>` must remain). For the front-end web-component icon system with thousands of icons, use `lib-fe`'s `svg-wrapper` instead.

### Types

`types/authentication.ts` and `types/user.ts` are shared contracts between the front end and the API. Change them only together with both sides. Result types are discriminated unions on `ok` (check `result.ok` before reading other fields); `JWTPayload` is the generic claim set (password/cookie setups); `DpopJWTPayload` adds `sid` and `cnf.jkt`, which binds a token to a DPoP key thumbprint (RFC 7800 / RFC 9449). `visitor` is the id `-1` anonymous user.

## Pitfalls

- `Logger.getInstance()` defaults to level `error`, so `debug`/`info` output is silent until `setLevel` is called.
- `fromDateKey` does not validate ranges (`"2026-13-45"` rolls over); it only rejects non-numeric/zero parts.
- `util/constants.ts` is empty, and `README.md` is a stub; do not assume documentation or constants exist there.
