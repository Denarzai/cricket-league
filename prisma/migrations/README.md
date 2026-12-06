# Migrations (MongoDB note)

The assignment asks for `prisma/migrations`. Our database is **MongoDB**, and
Prisma does **not** support `prisma migrate` for MongoDB, because MongoDB has
no fixed table structure (it is schema-less). There are no SQL tables to
"migrate".

For MongoDB, Prisma uses **`npx prisma db push`** instead. It reads
`prisma/schema.prisma` and:

1. creates the collections (`User`, `Team`, `Player`, `Match`, `Booking`, `FantasyTeam`),
2. creates the **unique indexes** (`User.email`, `Team.slug`, `Player.slug`, `Match.matchNo`),
3. regenerates the Prisma Client.

So the "migration history" of this project is the history of `schema.prisma`
in Git. Every schema change is a commit to that file, followed by `npx prisma db push`.

## Commands

```bash
npx prisma db push      # apply schema.prisma to the database (our "migrate")
npx prisma db seed      # fill it with test data (runs prisma/seed.ts)
npx prisma studio       # open the database in the browser
```
