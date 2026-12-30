# Quickstart

Try the [terminal](/) with `4AS4w0rd!`. That’s Neil Martini’s demo vault. Yours stays on your machine.

## Run the CLI

You’ll need Git and Node.js 22 or newer.

```sh
git clone https://github.com/nickczak/Hashword-Wallet-Password-Manager.git
cd Hashword-Wallet-Password-Manager/cli
npm ci
npm run dev
```

## Create your vault

Pick a unique master password. At least 16 characters. Press **Enter**, read the warning and select **OK**.

Hashword saves your vault at `~/.hashword/vault`. You’ll enter the password once per session.

**Forget it and you’re locked out.** There’s no reset link. **Ctrl+P** brings the warning back up.

## Add a login

1. Press **P** for passwords, then **N** for a new entry.
2. Type `quickquill.ink` and press **Enter**.
3. Open the entry. Select Password, press **I** to edit and **Enter** to save.
4. Press **Enter** to reveal it for 15 seconds. **Esc** hides it early.

## Lock and reopen

**Ctrl+L** locks the vault. Enter your master password to get back in. **Ctrl+Q** quits.

[Back up the file](#backups-and-recovery) before you need it.

## Install the command

Quit the CLI. From `cli/`, run the following to use `hashword` anywhere.

```sh
npm run build
npm link
hashword
```
