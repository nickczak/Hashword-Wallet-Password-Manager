use napi_derive::napi;

// napi-rs exposes this function to TypeScript as coreVersion().
#[napi]
pub fn core_version() -> String {
    hashword_core::VERSION.to_owned()
}

// Keep the unlocked session in Rust. None means the handle is locked.
#[napi]
pub struct VaultHandle {
    #[allow(dead_code)]
    session: Option<hashword_core::VaultSession>,
}

#[napi(object)]
pub struct EntrySummary {
    pub id: String,
    pub title: String,
}

#[napi]
impl VaultHandle {
    #[napi(factory)]
    pub fn create_vault(_path: String, _password: String) -> napi::Result<Self> {
        // TODO: Create a vault and return a handle to its session.
        Err(napi::Error::from_reason("createVault is not implemented"))
    }

    #[napi(factory)]
    pub fn unlock_vault(_path: String, _password: String) -> napi::Result<Self> {
        // TODO: Unlock the existing vault and return a session handle.
        Err(napi::Error::from_reason("unlockVault is not implemented"))
    }

    #[napi]
    pub fn lock_vault(&mut self) -> napi::Result<()> {
        // TODO: Take the session out of the handle and lock it.
        Err(napi::Error::from_reason("lockVault is not implemented"))
    }

    #[napi]
    pub fn save_vault(&mut self) -> napi::Result<()> {
        // TODO: Reject locked handles and save the current session.
        Err(napi::Error::from_reason("saveVault is not implemented"))
    }

    #[napi]
    pub fn list_entries(&self) -> napi::Result<Vec<EntrySummary>> {
        // TODO: Return only IDs and titles for the CLI list.
        Err(napi::Error::from_reason("listEntries is not implemented"))
    }

    #[napi]
    pub fn add_entry(&mut self, _entry: napi::bindgen_prelude::Object<'_>) -> napi::Result<String> {
        // TODO: Validate the entry, add it, and return its generated ID.
        Err(napi::Error::from_reason("addEntry is not implemented"))
    }

    #[napi]
    pub fn update_entry(
        &mut self,
        _id: String,
        _entry: napi::bindgen_prelude::Object<'_>,
    ) -> napi::Result<()> {
        // TODO: Replace the entry while preserving its ID.
        Err(napi::Error::from_reason("updateEntry is not implemented"))
    }

    #[napi]
    pub fn remove_entry(&mut self, _id: String) -> napi::Result<()> {
        // TODO: Remove the entry by ID and report missing entries.
        Err(napi::Error::from_reason("removeEntry is not implemented"))
    }
}
