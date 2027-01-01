use napi_derive::napi;

// napi-rs exposes this function to TypeScript as coreVersion().
#[napi]
pub fn core_version() -> String {
    hashword_core::VERSION.to_owned()
}

// Keep the unlocked session in Rust. None means the handle is locked.
#[napi]
pub struct VaultHandle {
    session: Option<hashword_core::VaultSession>,
}

#[napi(object)]
pub struct EntrySummary {
    pub id: String,
    pub title: String,
    pub category: String,
}

#[napi]
impl VaultHandle {
    #[napi(factory)]
    pub fn create_vault(path: String, password: String) -> napi::Result<Self> {
        let session = hashword_core::VaultSession::create(std::path::Path::new(&path), &password)
            .map_err(|err| napi::Error::from_reason(err.to_string()))?;
        let handle = Self {
            session: Some(session),
        };

        Ok(handle)
    }

    #[napi(factory)]
    pub fn unlock_vault(path: String, password: String) -> napi::Result<Self> {
        let session = hashword_core::VaultSession::unlock(std::path::Path::new(&path), &password)
            .map_err(|err| napi::Error::from_reason(err.to_string()))?;
        let handle = Self {
            session: Some(session),
        };

        Ok(handle)
    }

    #[napi]
    pub fn lock_vault(&mut self) -> napi::Result<()> {
        let session = self.session.take();
        if let Some(session) = session {
            session.lock();
        }

        Ok(())
    }

    #[napi]
    pub fn save_vault(&mut self) -> napi::Result<()> {
        let session = self
            .session
            .as_mut()
            .ok_or_else(|| napi::Error::from_reason("Vault is locked"))?;
        session
            .save()
            .map_err(|err| napi::Error::from_reason(err.to_string()))?;

        Ok(())
    }

    #[napi]
    pub fn list_entries(&self) -> napi::Result<Vec<EntrySummary>> {
        let session = self
            .session
            .as_ref()
            .ok_or_else(|| napi::Error::from_reason("Vault is locked"))?;
        let entries = session.vault().entries();
        let summaries = entries
            .iter()
            .map(|entry| EntrySummary {
                id: entry.id().to_string(),
                title: entry.title().to_string(),
                category: match entry {
                    hashword_core::Entry::Password(_) => "Passwords".to_string(),
                    hashword_core::Entry::Wallet(_) => "Wallets".to_string(),
                },
            }) // explicitly declare type (it can be inferenced but im new to rust so doing it for
            // clarity)
            // turbofish syntax:
            .collect::<Vec<EntrySummary>>();

        Ok(summaries)
    }

    #[napi]
    pub fn add_entry(&mut self, entry: napi::bindgen_prelude::Object<'_>) -> napi::Result<String> {
        let session = self
            .session
            .as_mut()
            .ok_or_else(|| napi::Error::from_reason("Vault is locked"))?;
        let new_entry = parse_entry(entry)?;
        // add takes ownership, so keep the ID before moving the entry.
        let id = new_entry.id();
        if !session.vault_mut().add(new_entry) {
            return Err(napi::Error::from_reason("Entry ID already exists"));
        }
        Ok(id.to_string())
    }

    #[napi]
    pub fn update_entry(
        &mut self,
        id: String,
        entry: napi::bindgen_prelude::Object<'_>,
    ) -> napi::Result<()> {
        let session = self
            .session
            .as_mut()
            .ok_or_else(|| napi::Error::from_reason("Vault is locked"))?;
        let id = id
            .parse()
            .map_err(|_| napi::Error::from_reason("Invalid UUID"))?;
        let replacement = parse_entry(entry)?;

        if !session.vault_mut().update(id, replacement) {
            return Err(napi::Error::from_reason("Entry not found"));
        }
        Ok(())
    }

    #[napi]
    pub fn remove_entry(&mut self, id: String) -> napi::Result<()> {
        let session = self
            .session
            .as_mut()
            .ok_or_else(|| napi::Error::from_reason("Vault is locked"))?;
        let id = id
            .parse()
            .map_err(|_| napi::Error::from_reason("Invalid UUID"))?;
        session
            .vault_mut()
            .remove(id)
            .ok_or_else(|| napi::Error::from_reason("Entry not found"))?;
        Ok(())
    }
}

fn parse_entry(entry: napi::bindgen_prelude::Object<'_>) -> napi::Result<hashword_core::Entry> {
    let required = |field: &str| {
        entry
            .get::<String>(field)?
            .filter(|value| !value.trim().is_empty())
            .ok_or_else(|| napi::Error::from_reason(format!("{field} is required")))
    };
    let category = required("category")?;
    let title = required("title")?;
    let notes = entry.get::<String>("notes")?;

    match category.as_str() {
        "Passwords" => {
            let mut password_entry =
                hashword_core::PasswordEntry::new(title, required("password")?);
            password_entry.username = entry.get("username")?;
            password_entry.email = entry.get("email")?;
            password_entry.website = entry.get("website")?;
            password_entry.otp_secret = entry.get("otpSecret")?;
            password_entry.recovery_codes = entry
                .get::<Vec<String>>("recoveryCodes")?
                .unwrap_or_default();
            password_entry.notes = notes;
            Ok(hashword_core::Entry::Password(password_entry))
        }
        "Wallets" => {
            let mut wallet_entry = hashword_core::WalletEntry::new(
                title,
                required("network")?,
                required("publicAddress")?,
                required("walletType")?,
            );
            wallet_entry.private_key = entry.get("privateKey")?;
            wallet_entry.recovery_phrase = entry.get("recoveryPhrase")?;
            wallet_entry.passphrase = entry.get("passphrase")?;
            wallet_entry.pin = entry.get("pin")?;
            wallet_entry.notes = notes;
            Ok(hashword_core::Entry::Wallet(wallet_entry))
        }
        _ => Err(napi::Error::from_reason("Invalid category")),
    }
}
