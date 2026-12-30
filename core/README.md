# Hashword core

Start in [src/lib.rs](src/lib.rs). This is the entry point for the Rust library.
Cargo is Rust’s build tool. A crate is a Rust library or executable. The root
`Cargo.toml` groups two crates so you can build both from the repo root.

- `core/` is the shared library. It has no Node.js dependencies.
- `cli/native/` translates calls between Node.js and Rust using napi-rs.

## First run

Use Node.js 22+, stable Rust with Cargo (edition 2024), and a system linker.
From the repo root, install the CLI dependencies once and check the bridge.

```sh
npm --prefix cli ci
npm run core:version
```

The first build downloads Rust dependencies. The last line should be `0.1.0`.
Run `npm run dev` to open the terminal UI. Press Ctrl+Q to exit.
Restart the CLI after changing Rust code so Cargo rebuilds the binding.

## Follow the version call

1. `cli/src/index.tsx` calls `core.coreVersion()` for `--core-version`.
2. `cli/src/core.ts` loads the compiled `hashword.node` file and describes the function to TypeScript.
3. `cli/native/src/lib.rs` exposes `core_version()` to Node with `#[napi]`.
4. `core/src/lib.rs` gets `VERSION` from `core/Cargo.toml`.

In Rust, `mod entry;` loads `entry.rs`. Items are private by default.
Use `pub` when another module needs to access something. Start with the entry
types in `src/entry.rs`. The crypto, storage and vault modules are empty.

## During development

```sh
cargo check -p hashword-core
cargo test -p hashword-core
cargo fmt --all
cargo clippy --workspace
```

The core is a library, so it has no `main()` or `cargo run` command.
`npm run build` compiles the native library for your machine and builds the CLI.
Keep `Cargo.lock` in Git. The generated binary and `target/` stay local.
