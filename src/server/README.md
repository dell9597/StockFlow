# Server code

Route handlers use `http.ts` for credential checks, validation and response envelopes.
`identity.ts` gates all HTTP access pending production authentication. Catalog, order,
inventory and dashboard services share the Prisma client in `db.ts`. The order service
owns the transaction while PostgreSQL triggers create stock movements and apply balances.
See [the HTTP contract](../../docs/api.md) and [database design](../../docs/database-erd.md).
