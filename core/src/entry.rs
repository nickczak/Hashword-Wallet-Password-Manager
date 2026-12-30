//! Password and wallet entry types.
pub(crate) struct PasswordEntry {
    pub(crate) title: String,
    pub(crate) username: Option<String>,
    pub(crate) email: Option<String>,
    pub(crate) password: String,
    pub(crate) website: Option<String>,
    pub(crate) otp_secret: Option<String>,
    pub(crate) recovery_codes: Vec<String>,
    pub(crate) notes: Option<String>,
}

pub(crate) struct WalletEntry {
    pub(crate) title: String,
    pub(crate) network: String,
    pub(crate) public_address: String,
    pub(crate) wallet_type: String,
    pub(crate) private_key: Option<String>,
    pub(crate) recovery_phrase: Option<String>,
    pub(crate) passphrase: Option<String>,
    pub(crate) pin: Option<String>,
    pub(crate) notes: Option<String>,
}

pub(crate) enum Entry {
    Password(PasswordEntry),
    Wallet(WalletEntry),
}
