//! Shared Hashword library. Keep terminal and Node.js code outside this crate.

mod crypto;
mod entry;
mod session;
mod storage;
mod vault;

/// Cargo sets this from the version in core/Cargo.toml at compile time.
pub const VERSION: &str = env!("CARGO_PKG_VERSION");

pub use entry::{Entry, PasswordEntry, WalletEntry};
pub use session::VaultSession;
pub use vault::Vault;
