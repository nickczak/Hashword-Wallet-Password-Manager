# Hashword website

Static Next.js website with a browser-only demo. It requires no backend,
database, accounts or environment variables. The website renders these documents directly:

- [README and installation](src/content/readme.md)
- [Quickstart](src/content/quickstart.md)
- [Vault reference](src/content/api.md)
- [Security overview](src/content/security.md)
- [Linux and GrapheneOS roadmap](src/content/roadmap.md)

From this directory with Node.js 22 or newer:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. Use fictional data only. Enter `4AS4w0rd!` in the password field to unlock the demo.
Use the same public password to reveal a fictional value. Locking, refreshing
or switching tabs clears demo changes. **Reset demo** restores the sample entries without locking.

Run `npm run build` and publish the contents of `out/` to a static host.
For local preview, `npm start` serves the build with Python 3 on localhost.
Run `npm test`, `npm run lint` and `npm run typecheck` to check changes.
