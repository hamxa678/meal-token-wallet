# Architecture

- Use the generated Lovable Cloud client for authentication and data; one client preserves a consistent session.
- Keep roles in protected user_roles and private fields in account-specific tables; browser storage cannot authorize access.
- All credit changes and request state transitions use authenticated PostgreSQL functions; locks and a ledger protect money from concurrent writes.
- Use integer cents or rounded numeric amounts for equal bill shares; the ordering student covers rounding remainder.
- Run real migration SQL in PGlite tests; fake auth schemas allow rule tests without modifying live customer accounts.
- Payment checkouts are issued on the server and linked to an owner-bound billing intent; only verified provider state may activate paid subscriptions.
- Keep test and live subscriptions separate; test payments never unlock live restaurant service.
