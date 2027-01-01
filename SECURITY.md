# Security

## Reporting a problem

Please don't open a public issue. Email [userVatsal@outlook.com](mailto:userVatsal@outlook.com) with what you found and how to repeat it.

## Guardrails in this repo

- Every push is scanned for leaked keys, including all past commits ([LeakGuard](https://github.com/userVatsal/leakguard)).
- `.env` is committed on purpose: Lovable needs it, and it only holds the public browser key. That key is safe only while row level security is on for every table.
- The service role key bypasses those rules. It must never be committed or given a `VITE_` prefix.
