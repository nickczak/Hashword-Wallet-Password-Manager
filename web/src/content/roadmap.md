# Linux and GrapheneOS roadmap

**Today:** Hashword runs as a Node.js terminal application. The website contains a fictional demo. Desktop packages and Android builds are planned.

**Goal:** Open the same encrypted vault on Linux and GrapheneOS, offline, with one master password. Keep the website independent of real vaults. No accounts, remote recovery, telemetry or automatic sync.

## 1. Capture the existing file format

Start in `cli/src/lib/vault.ts`. Document version 1 and generate a disposable test vault containing a login, a wallet, Unicode text and empty fields. Use only fictional data and a known test password. Include fixtures with a modified nonce, ciphertext and unsupported version.

**Done when:** the TypeScript tests can open the good fixture, reject each invalid one and prove that failures leave the original bytes unchanged.

## 2. Build the Rust vault core

Create a `core/` crate. Separate file handling, cryptography and entry operations. Use maintained libsodium bindings and match version 1 exactly, including salt length, Argon2id costs, base64 variant and secretbox nonces. Keep keys inside the core and clear mutable key buffers on lock.

**Done when:** the Rust and TypeScript implementations can each open, edit and reopen files saved by the other. Include wrong passwords, simultaneous edits, interrupted writes and backups in the tests.

## 3. Move the terminal client onto the core

Keep the Ink interface. First prototype a narrow Node binding to Rust with opaque vault handles. Expose summaries and individual fields as needed. Keep the existing TypeScript implementation as a reference until compatibility tests pass.

**Done when:** the CLI can create, unlock, edit, reveal, save and lock a test vault offline through Rust. Confirm no key material appears in console output or errors.

## 4. Ship the Linux desktop preview

Build a React interface in `app/` using Tauri 2. Connect it to the same Rust crate through a small set of allowed commands. Keep keyboard navigation, masked fields and manual locking. Lock on idle and screen lock. Start with an AppImage, then evaluate DEB and RPM packages.

**Done when:** the packaged app runs on a clean Linux system without a Node.js installation, opens a CLI-created vault and refuses to overwrite newer changes.

## 5. Build the GrapheneOS preview

Adapt the interface for touch and Android lifecycle events. Store the vault in app-private storage excluded from automatic backups. Omit the Internet permission, avoid Google Play Services dependencies, block screenshots on sensitive screens and lock on backgrounding. Keep the signing key backed up separately from vault data.

**Done when:** a signed APK installs and upgrades on a GrapheneOS test device, works in airplane mode, and returns to a locked screen after switching apps or restarting. Inspect the final manifest and test the on-device backup policy.

## 6. Verify portable backups

Support user-initiated encrypted export and import. Validate a copy before replacing any file. Preserve the previous vault on cancellation or failure. When two copies diverge, require an explicit choice and retain both until the user decides.

**Done when:** a Linux → GrapheneOS → Linux round trip preserves entries and encrypted backups restore on a fresh device.

## 7. Review security and publish releases

Document the remaining risks, review packaging and signing, and arrange an independent security review before release.

**Done when:** release blockers are resolved and signed Linux and GrapheneOS builds ship with verification and restore instructions.
