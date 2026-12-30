//! Shared Hashword library. Keep terminal and Node.js code outside this crate.

mod crypto;
mod entry;
mod storage;
mod vault;

/// Cargo sets this from the version in core/Cargo.toml at compile time.
pub const VERSION: &str = env!("CARGO_PKG_VERSION");
