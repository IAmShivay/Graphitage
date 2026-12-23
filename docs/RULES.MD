# Project Engineering Rules and User Preferences

## 1. Zero Hardcoded String Literals Policy
- Never hardcode string literals (such as environment names, log levels, error messages, status strings, or default values) directly in business logic, controllers, models, or configuration files.
- Always define typed constants inside `src/constants/index.ts` (or domain-specific files within `src/constants/`).
- Always use `HTTP_STATUS` constants instead of raw numbers.
- Always use centralized message constants (`USER_MESSAGES`, `HEALTH_STATUS`, `DB_CONNECTION_STATUS`, `ERROR_MESSAGES`, `AUTH_MESSAGES`) instead of raw strings.
- Example:
  ```typescript
  import { HTTP_STATUS, USER_MESSAGES } from '../constants/index.js';
  
  if (!user) {
    throw new NotFoundError(USER_MESSAGES.USER_NOT_FOUND(id));
  }
  res.status(HTTP_STATUS.OK).json({ success: true, data: user });
  ```

---

## 2. No Emojis Policy
- Do not use emojis anywhere in source code, logs, console statements, error messages, or documentation.
- Maintain professional, clean text across all outputs.

---

## 3. No Comments Policy
- Do not add comments (`//`, `/* */`, `#`, `<!-- -->`) to any code files or modules unless specifically requested by the user for a designated file or module.
- Write self-documenting code with clear variable, function, and type names.

---

## 4. Official Next.js App Router Structure
- Follow the official Next.js App Router directory structure:
  - `src/app/`: Routes, `layout.tsx`, `page.tsx`, `loading.tsx`, `error.tsx`, `global-error.tsx`, `not-found.tsx`.
  - `src/components/`: Reusable React UI components organized by domain or primitives.
  - `src/lib/`: Shared client utilities and helpers.
  - `src/redux/`: Redux Toolkit store, providers, and RTK Query services.
  - `src/constants/`: Centralized application constants.
  - `src/errors/`: Centralized client-side typed error classes and messages.

---

## 5. Global Error Handling
- Backend:
  - Request Correlation ID (`x-request-id`) on every request.
  - Centralized error middleware mapping PostgreSQL codes (23505, 23503, 22P02).
  - Process traps for `uncaughtException` and `unhandledRejection` logged via Winston.
- Frontend:
  - `src/app/global-error.tsx` for root layout crashes.
  - `src/app/error.tsx` for route segment boundaries with retry mechanism.
  - `src/app/not-found.tsx` for 404 boundaries.
  - `src/lib/api-client.ts` with typed error handling and header propagation.

---

## 6. Environment Variables and Secret Management
- All dynamic values (ports, URLs, secrets, credentials, CORS origins) must be loaded exclusively from `.env`.
- No hardcoded fallback strings for secrets or URLs.
- Fail-fast validation with Zod on server startup.
- Single `.env` file per repository driven by `APP_ENV` (`development` | `qa` | `production`).

---

## 7. Database Migration Naming Convention
- Never allow Drizzle Kit to generate random nicknames (such as comic book characters).
- All migrations must use explicit semantic `snake_case` names:
  ```bash
  npm run db:generate -- <migration_name>
  ```
- If no name is passed, the generator defaults to an ISO timestamped convention (`migration_YYYY_MM_DD_HH_mm_ss`).
