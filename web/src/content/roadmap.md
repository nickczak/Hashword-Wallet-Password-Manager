# Linux and GrapheneOS roadmap

I want to be able to take the vault I use in my terminal, put it on my phone and unlock it with the same master password. I don’t want to have to set up an account or run a server to do that.

Right now the CLI works offline. The website is just a demo. Here’s what I’m working toward.

## 1. Make sure I can still open my vault

Before I move anything over to Rust, I want a vault saved by the current CLI that I can keep testing against. I’ll put a login and a wallet in it, leave some fields empty and use a few characters outside of ASCII.

The first test is pretty simple. Can I open that file and get back exactly what I put in? Then I’ll change the nonce, ciphertext and version in separate copies. The CLI should reject each one and leave the file alone.

## 2. Share the vault code

I don’t want to write the encryption and file handling three times. The plan is to move that part of `cli/src/lib/vault.ts` into a Rust crate and use it from all three apps.

I’ll keep the version 1 file format and use libsodium. I should be able to edit the same file back and forth between TypeScript and Rust, even after a failed unlock or an interrupted save.

## 3. Keep the terminal UI

I like the way the CLI works now. I want to keep Ink and change what happens underneath it when you unlock, edit or save something.

I’ll try a Node binding that lets Ink ask Rust for a field while the key stays in Rust. I’ll keep the TypeScript implementation around until both versions can read each other’s files and catch conflicting edits.

## 4. Run Hashword on Linux

I want to install Hashword on a clean Linux machine, point it at the vault I already have and use it without installing Node.js.

I’ll start with Tauri and an AppImage. The first things I want to try are navigating with just the keyboard, locking the screen with a field open and editing the same vault from the CLI and desktop at the same time.

## 5. Put it on my phone

I want to install an APK on GrapheneOS, turn on airplane mode and open my vault. The app shouldn’t need Google Play Services or Internet permission.

I’ll keep the file in app-private storage, exclude it from automatic backups and block screenshots of sensitive screens. I also want to check that switching apps locks the vault and that installing a signed update keeps the file intact.

## 6. Move a vault between devices

What happens if I change a password on my phone and add a wallet on my computer before I copy the file back? I want to keep both copies until I decide which one to use.

I’ll test the full trip from Linux to GrapheneOS and back, then restore an encrypted backup on a fresh device. Cancelling an import or picking a bad file should leave the original untouched.

## 7. Publish signed builds

Before I put out the Linux and GrapheneOS builds, I want an independent security review of how Hashword opens, saves and locks a vault.

I’ll address anything that blocks release, document the remaining risks and publish the signed builds with instructions for verifying the download and restoring a backup.
