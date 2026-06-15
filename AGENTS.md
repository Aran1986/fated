# Backend Architecture & Modularity Rules

**CRITICAL RULE FOR ALL FUTURE TASKS**:
1. **Never** add new route handlers, logic, or mocked endpoints directly into `server.ts`.
2. The `server.ts` file must remain lean and ONLY mount an overarching API router.
3. Every new feature, endpoint domain, or grouping (e.g., `tarot`, `oracle`, `crush`, `horoscope`) **MUST** be placed in its own dedicated router file inside the `server/api/` directory (e.g., `server/api/tarot.ts`).
4. Utility functions (like randomizers or astrology calculations) **MUST** be kept in `server/utils/`.
5. When the user requests improvements or adds new sections, you must maintain this exact modular structure and avoid polluting `server.ts`.
