# Slowfix

Finds slow Postgres queries and fixes them.

```
$ npx slowfix
Read 214 queries from pg_stat_statements
3 are slow
  orders by customer   2,140 ms  ->  38 ms
  open carts             910 ms  ->  22 ms
  stock by shelf         640 ms  ->  51 ms
Wrote 1 migration: 2 new indexes, 1 changed query
Ran 86 tests: all pass
Apply it? (y/N)
```

## How it works

1. It reads the queries that your database already recorded.
2. It tries each fix on a copy of the table statistics. It never touches your data.
3. It writes a normal migration file. Nothing runs until you say yes.

The times above are from our own shop database with 4 million orders. See `bench/shop.txt`.

## What it cannot do

- Only Postgres 13 and newer.
- It does not fix slow code outside of the database.

Free for one database. MIT license.
