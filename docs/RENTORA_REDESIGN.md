# Rentora admin redesign

## Scope

The eight supplied Rentora prototypes are in `docs/rentora-reference-screens/`. The original implementation guide and historical reference screens remain available unchanged. The updated UI uses the original database-backed frontend, not a rebuilt demo application.

- `app/globals.css`: centralized color, typography, spacing, control, card, table, dialog and responsive tokens. The building portion of the supplied prototype is a small local decorative banner asset; the interface is real HTML/React, not an embedded screenshot.
- `components/shell.tsx`: Rentora navigation, logo, global search, account/settings access, and responsive navigation.
- `components/workspace.tsx`: reusable page header, stat, avatar, progress, occupancy and key/value primitives.
- `components/ui.tsx` and `components/data-ui.tsx`: retained form, button, badge, loading, validation, pagination and modal utilities; updated focus handling and repeated-submit protection.
- `features/`: updated overview, houses/rooms, managers, residents, rent, electricity and settings. Existing API calls, inputs, edit actions, billing tools and receipt history remain available.

## Deliberate compatibility choices

- Manager creation retains the existing required full name, mobile, NID and eight-digit app password. House assignment remains a separate operation from the house detail page, as specified in the original connection guide. No unsupported manager-creation API parameter or non-atomic compound write was introduced.
- The resident form shows room-derived rent and meter information from the existing room selector response. Rent remains editable; the room owns the meter.
- Existing manager NID masking, meter linking/replacement, resident allocation, rent terms, moves, end tenancy, deactivation, billing generation, meter baseline, tariffs, corrections, collections, receipt printing, reversals, archival, delete confirmation and account settings are retained. Additional existing controls are styled in the same design system even if absent from the supplied images.
- The prototype bell links to existing recent activity in settings; it does not invent a notification API or unread count. Settings is reachable from the sidebar account and top-right profile. Global search links to the existing house, manager and resident search endpoints (room search is through resident/assigned-room lookup). Vacant rooms remain reachable through house details.
- The existing BDT integer-minor-unit payloads, version parameters, CSRF/authentication and idempotent financial-write code remain in use. The visible currency symbol is now ৳. Payment confirmation retains the selected bill ID and blocks mismatched confirmation. Late aborted resource responses are ignored.
- No backend route, database schema, migration, credential or Flutter app has been changed. The actual backend must continue enforcing all permissions, scope, financial invariants and deletion constraints.

## Verification performed

- TypeScript syntax transpilation: all source `.ts` and `.tsx` files passed with zero syntax errors using the locally available TypeScript compiler. This is not a dependency-aware TypeScript typecheck.
- CSS parsing completed without stylesheet parse errors.
- Existing named form-input comparison against the uploaded source: no named input removed.
- Offline browser rendering of nine views (the eight prototype states plus settings) using the actual component structure and stylesheet, with isolated test data and placeholder SVG icons instead of installed React/Next/lucide dependencies. Desktop (1504 px), tablet (768 px) and mobile (390 px) checks showed no document-level horizontal overflow. Long tables scroll inside their own containers. Test data and the temporary preview harness are not included in the production project.
- `npm ci` was attempted but npm registry DNS resolution failed (`EAI_AGAIN`). The exact dependencies could not be installed in this environment, so a full Next.js build, dependency-aware typecheck, ESLint run, and authenticated live API integration test were not completed. Do not deploy before running the commands in the README and validating existing workflows with your backend.

## Recommended deployment smoke tests

Sign in with the existing admin; view the dashboard for a month with real records; search, page and edit houses/managers/residents; add a vacant room; validate tenancy assignment and meter display; inspect rent and electricity by house/month; test payment and correction workflows on a non-production test account; confirm settings and logout; verify a non-empty house cannot be hard deleted. Test desktop and mobile, including horizontally scrollable tables and confirmation dialogs. No migration is required for this redesign.
