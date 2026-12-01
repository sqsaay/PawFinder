# Authentication

The Auth.js v5 configuration is organized in this folder:

- `auth.config.ts` contains edge-safe pages and authorization callback configuration.
- `auth.ts` contains the Credentials provider, database lookup, bcrypt verification, and JWT/session callbacks.

`proxy.ts` remains in the project root because Next.js loads its proxy convention from the project root or `src/`.