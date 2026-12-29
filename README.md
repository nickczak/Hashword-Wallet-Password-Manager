# Hashword

An experimental offline password and wallet manager for the terminal.
The CLI stores one encrypted file on your computer. There are no accounts,
network requests, cloud sync or password recovery. The website is a static
demo and guide with fictional data.

**Use test data only.** This project has not been independently audited.
It cannot protect you from someone who controls your operating system.

## Platform plan

The CLI and static site are available today. The [Linux and GrapheneOS roadmap](web/src/content/roadmap.md)
starts with version 1 test fixtures, then a shared Rust core, CLI integration,
a Tauri Linux desktop application, and a signed Android APK. Native builds are not available yet.

See the [local TypeScript API](web/src/content/api.md) for the current file and session interface.
There is no network API.

## Run the CLI

Use Node.js 22 or newer. From the repository root:

```sh
cd cli
npm ci
npm run dev
```

To install the command from this checkout, run `npm run build`, then
`npm link` and `hashword` from the CLI directory.

First launch creates `~/.hashword/vault` after you confirm a master password
of at least 16 characters. Later launches open that file. There is no account
migration. An old website password cannot retrieve local entries.

| Key | Action |
| --- | --- |
| P / W | Switch passwords and wallets |
| N | Add a titled entry |
| J / K or arrows | Navigate entries and fields |
| Enter | Open, confirm, or reveal a masked field after checking the master password |
| I / Escape | Edit / cancel or go back |
| D then Y | Delete the selected entry from the list |
| Ctrl+L / Ctrl+Q | Lock / quit |

Changes save on confirmation. Locking also happens after five idle minutes.
With the CLI closed, copy the encrypted file to a secure backup location.
You need the original password to use a backup. See [storage and security](docs/vault-encryption.md).

## Website

See [web/README.md](web/README.md) for the standalone demo. Enter `4AS4w0rd!` in the password field to unlock the demo and reuse it to reveal fictional secrets. The website cannot open a CLI vault.

## Checks

Run `npm test`, `npm run typecheck` and `npm run build` at the root for the CLI.
Run the same commands plus `npm run lint` inside `web/` for the site.
