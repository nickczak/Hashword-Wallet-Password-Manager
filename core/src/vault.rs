//! Vault operations and session lifetime.

use crate::entry::Entry;
use serde::{Deserialize, Deserializer, Serialize};
use std::collections::HashSet;
use uuid::Uuid;

#[derive(Serialize, Deserialize)]
pub struct Vault {
    #[serde(deserialize_with = "read_entries")]
    entries: Vec<Entry>,
}

// Serde constructs the list directly, bypassing Vault::add.
fn read_entries<'de, D: Deserializer<'de>>(input: D) -> Result<Vec<Entry>, D::Error> {
    let entries = Vec::<Entry>::deserialize(input)?;
    let mut ids = HashSet::with_capacity(entries.len());
    for entry in &entries {
        if !ids.insert(entry.id()) {
            return Err(serde::de::Error::custom("duplicate entry UUID"));
        }
    }
    Ok(entries)
}

impl Vault {
    pub fn entries(&self) -> &[Entry] {
        &self.entries
    }
    // Create empty vault
    pub(crate) fn new() -> Self {
        Self {
            entries: Vec::new(),
        }
    }

    // Titles can repeat, IDs cannot.
    pub fn add(&mut self, entry: Entry) -> bool {
        if self.position(entry.id()).is_some() {
            return false;
        }
        self.entries.push(entry);
        true
    }

    fn position(&self, id: Uuid) -> Option<usize> {
        self.entries.iter().position(|entry| entry.id() == id)
    }

    pub fn remove(&mut self, id: Uuid) -> Option<Entry> {
        let index = self.position(id)?;
        Some(self.entries.remove(index))
    }

    pub fn get(&self, id: Uuid) -> Option<&Entry> {
        let index = self.position(id)?;
        self.entries.get(index)
    }

    pub fn update(&mut self, id: Uuid, replacement: Entry) -> bool {
        let Some(index) = self.position(id) else {
            return false;
        };
        self.entries[index] = replacement.with_id(id);
        true
    }

    // try/except equivalent "Result<>"
    pub(crate) fn serialize(&self) -> Result<Vec<u8>, serde_json::Error> {
        serde_json::to_vec(self) // returns Result
    }

    // ditto
    pub(crate) fn deserialize(bytes: &[u8]) -> Result<Self, serde_json::Error> {
        serde_json::from_slice(bytes)
    }
}

#[cfg(test)]
#[path = "tests/vault.rs"]
mod tests;
