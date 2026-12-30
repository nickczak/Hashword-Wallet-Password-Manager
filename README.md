<p align="center"><img src="hashword_logo.png" alt="Hashword logo" width="560"></p>

<h4 align="center">An Offline Wallet & Password Manager for your computer</h4>

<p align="center">
  <a href="https://hashword.site"><img src="https://img.shields.io/website?url=https%3A%2F%2Fhashword.site&amp;label=Vercel%20deployment&amp;logo=vercel" alt="Vercel deployment status"></a>
  <a href="https://hashword.site"><img src="https://img.shields.io/badge/website-hashword.site-blue" alt="Website: hashword.site"></a>
</p>

---

<p align="center"><img src="showcase-desktop.gif" alt="Earlier Hashword terminal interface demonstration"></p>

Hashword stores your passwords and wallets in one encrypted file on your computer.
The CLI works offline. The website is a demo with fictional data.

**Use test data only.** Hashword is experimental and hasn't been independently audited.

## Run the website

Use Node.js 22 or newer. From the repository root:

```sh
cd web
npm ci
npm run dev
```

Open http://localhost:3000 and enter `4AS4w0rd!` in the password field to unlock
the demo. The website cannot access your local vault.
See [website setup](web/README.md) for more details.

## Run the CLI

From the repository root:

```sh
cd cli
npm ci
npm run dev
```

On first launch, create a master password of at least 16 characters.
Enter it once per session. Press `Enter` on a masked field to reveal it for up to 15 seconds.
Hashword saves your encrypted vault at `~/.hashword/vault`. Keep a secure
backup. There is no password recovery.

Press `N` to add an entry, `Enter` to open it, and `I` to edit a field.
`Ctrl+L` locks the vault and `Ctrl+Q` exits. The vault also locks after five
minutes of inactivity. See [vault security](docs/vault-encryption.md).

To install the local command from `cli/`:

```sh
npm run build
npm link
hashword
```

## Checks

Root scripts target the CLI:

```sh
npm test
npm run typecheck
npm run build
```

Run website checks separately:

```sh
npm --prefix web test
npm --prefix web run typecheck
npm --prefix web run lint
npm --prefix web run build
```

## Next steps

Build a shared Rust vault core, then bring Hashword to Linux desktop and
GrapheneOS. See the [roadmap](web/src/content/roadmap.md) and the
[current CLI API](web/src/content/api.md).
