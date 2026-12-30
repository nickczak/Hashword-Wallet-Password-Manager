# An offline wallet & password manager for your computer

Hashword keeps your logins and wallet details together in one encrypted file on your computer. Open it in your terminal and use it offline. You don’t need an account or an internet connection.

## Try the demo

Open the **demo** tab and enter `4AS4w0rd!` to explore Neil Martini’s fictional vault. Select **quickquill.ink**, open the password field and enter the same demo password to reveal it. Switch to **Wallets** to see how a wallet entry is organized.

You can edit the examples and choose **reset demo** to start over. The website can’t open your local vault or save changes to it.

## What you can keep in your vault

- **Passwords** group a website, username, email and password with recovery codes, a one-time password secret and notes.
- **Wallets** group a network, public address and wallet type with private keys, recovery phrases, passphrases, PINs and notes.

## Use Hashword in your terminal

Choose a master password of at least 16 characters when you create your vault. You only need to enter it once per session.

- **Find an entry.** Press **P** for passwords or **W** for wallets. Move with the arrow keys or **J / K**, then press **Enter** to open an entry.
- **Add or edit.** Press **N** to create an entry. Give it a title, then select a field and press **I** to edit. **Enter** saves your change and **Esc** cancels it.
- **Reveal a secret.** Press **Enter** on a masked field to see it for up to 15 seconds. Press **Esc** to hide it sooner.
- **Lock up.** Press **Ctrl+L** before stepping away or **Ctrl+Q** to quit. Hashword also locks automatically after five minutes of inactivity.

## Back up your vault

With Hashword closed, copy `~/.hashword/vault` to a secure backup location. You’ll need your original master password to open the backup. **If you forget it, there’s no password reset.** Press **Ctrl+P** in an unlocked vault to reread the recovery notice.

## Get Hashword

The terminal app is available now. Follow the [installation instructions on GitHub](https://github.com/nickczak/Hashword-Wallet-Password-Manager#run-the-cli) to run it on your computer.

Linux desktop and GrapheneOS apps are planned. The **roadmap** tab covers what’s next.
