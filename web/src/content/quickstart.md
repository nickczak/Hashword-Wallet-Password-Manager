# Quickstart

Create an offline vault, save a test login, then lock and reopen it. To explore the interface without installing anything, open the [browser demo](/) and enter `4AS4w0rd!`.

## Run the CLI

Install Node.js 22 or newer and Git. In a terminal, clone the repository and start the CLI.

```sh
git clone https://github.com/nickczak/Hashword-Wallet-Password-Manager.git
cd Hashword-Wallet-Password-Manager/cli
npm ci
npm run dev
```

## Create your vault

Choose a unique master password of at least 16 characters. Press **Enter** to create the encrypted file at `~/.hashword/vault`. Read the recovery notice and press **Enter** to select **OK**.

If you already have a vault, Hashword asks for its master password. There’s no reset option. You can reopen the notice with **Ctrl+P** while unlocked.

## Save a test login

1. Press **P** for passwords, then **N** to add an entry.
2. Enter `example.com` as the title and press **Enter**.
3. Open the entry, select the password field and press **I**. Type a fictional password and press **Enter** to save.
4. Press **Enter** on the masked field to reveal it for up to 15 seconds. Press **Esc** to hide it sooner.

## Lock and reopen

Press **Ctrl+L** to lock the vault. Unlock it with your master password and check that the test login is still there. Press **Ctrl+Q** to exit.

Before moving the vault to another device, read [Backups and recovery](/docs/security/#backups-and-recovery).

## Install the command

To launch Hashword from any directory, run these commands from the same `cli` directory after quitting.

```sh
npm run build
npm link
hashword
```
