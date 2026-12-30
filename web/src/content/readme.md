# Hashword README

Hashword is an experimental terminal password and wallet manager. The CLI works offline after installation. Use fictional data while the project is under review.

## Platform status

**Available today:** the TypeScript CLI and this browser demo. The CLI stores one encrypted file locally. No account, server or cloud sync is required.

**Planned:** a shared Rust vault core, a Linux desktop app and a signed Android APK for GrapheneOS. See the roadmap for milestones. There are no native app downloads yet.

## Install from source

Install Node.js 22 or newer and Git, then run these commands in a terminal.

```sh
git clone https://github.com/nickczak/Hashword-Wallet-Password-Manager.git
cd Hashword-Wallet-Password-Manager/cli
npm ci
npm run build
npm link
hashword
```

To run without installing a global command, use `npm start` after the build.

## Create your first vault

Choose a unique master password of at least 16 characters. Enter it once per session. Hashword saves your encrypted vault at `~/.hashword/vault`. Later launches ask you to unlock that file.

## Keyboard controls

- **P / W** switch between passwords and wallets.
- **N** adds a new entry. Give it a title and press Enter.
- **J / K** or the arrow keys move through entries and fields.
- **Enter** opens an entry. Press it on a masked field to reveal the value for up to 15 seconds without retyping your password.
- **I** edits the selected field. Enter saves and Escape cancels.
- **D** in the list asks for confirmation before deleting one entry.
- **Ctrl+L** locks the vault. **Ctrl+Q** quits.

The online demo has its own sample entries. Enter `4AS4w0rd!` to unlock it and reveal fictional values. Nothing you enter there transfers to the CLI.
