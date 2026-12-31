//! Password and wallet entry types.

use serde::{Deserialize, Serialize};
use uuid::Uuid;

#[derive(Serialize, Deserialize, zeroize::ZeroizeOnDrop)]
pub struct PasswordEntry {
    #[zeroize(skip)]
    pub id: Uuid,
    pub title: String,
    pub username: Option<String>,
    pub email: Option<String>,
    pub password: String,
    pub website: Option<String>,
    pub otp_secret: Option<String>,
    pub recovery_codes: Vec<String>,
    pub notes: Option<String>,
}

impl PasswordEntry {
    pub fn new(title: String, password: String) -> Self {
        Self {
            id: Uuid::new_v4(),
            title,
            password,
            username: None,
            email: None,
            website: None,
            otp_secret: None,
            recovery_codes: Vec::new(),
            notes: None,
        }
    }
}

#[derive(Serialize, Deserialize, zeroize::ZeroizeOnDrop)]
pub struct WalletEntry {
    #[zeroize(skip)]
    pub id: Uuid,
    pub title: String,
    pub network: String,
    pub public_address: String,
    pub wallet_type: String,
    pub private_key: Option<String>,
    pub recovery_phrase: Option<String>,
    pub passphrase: Option<String>,
    pub pin: Option<String>,
    pub notes: Option<String>,
}

impl WalletEntry {
    pub fn new(
        title: String,
        network: String,
        public_address: String,
        wallet_type: String,
    ) -> Self {
        Self {
            id: Uuid::new_v4(),
            title,
            network,
            public_address,
            wallet_type,
            private_key: None,
            recovery_phrase: None,
            passphrase: None,
            pin: None,
            notes: None,
        }
    }
}

#[derive(Serialize, Deserialize)]
pub enum Entry {
    Password(PasswordEntry),
    Wallet(WalletEntry),
}

impl Entry {
    pub fn title(&self) -> &str {
        match self {
            Self::Password(entry) => &entry.title,
            Self::Wallet(entry) => &entry.title,
        }
    }

    pub fn id(&self) -> Uuid {
        match self {
            Self::Password(entry) => entry.id,
            Self::Wallet(entry) => entry.id,
        }
    }

    pub(crate) fn with_id(mut self, id: Uuid) -> Self {
        match &mut self {
            Self::Password(entry) => entry.id = id,
            Self::Wallet(entry) => entry.id = id,
        }
        self
    }
}
