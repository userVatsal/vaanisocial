# Vaani Social

A text-first social network for the Indian diaspora. Live at [vaani.life](https://vaani.life).

People post short messages called vaaks, join communities called sabhas, and follow others at home and abroad.

## What's in it

- **Feed:** posts, replies, likes, reposts, polls, images and video
- **Communities:** sabhas with their own banner, members and posts
- **Messages:** private conversations with images
- **Safety:** reporting, blocking and muting
- **Accounts:** sign-up, email confirmation and password reset

## Built with

React and TypeScript on TanStack Start, Tailwind CSS, and Supabase for the database, login and file storage. It was built with [Lovable](https://lovable.dev), an AI app builder.

| Folder | What it holds |
| --- | --- |
| `src/routes` | One file per page |
| `src/components` | Shared interface pieces |
| `src/lib` | Data loading and helpers |
| `supabase/migrations` | Every database change, including the access rules |

## Security

Row level security is turned on for every table, so the database itself decides who can read or change each row. See [SECURITY.md](SECURITY.md).

## Known gaps

- There are no automated tests yet.
- It is built and published through Lovable. A clean install elsewhere fails, because the newest TanStack Start needs Vite 8 and the project uses Vite 7.
