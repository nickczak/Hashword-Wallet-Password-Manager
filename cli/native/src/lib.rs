use napi_derive::napi;

// napi-rs exposes this function to TypeScript as coreVersion().
#[napi]
pub fn core_version() -> String {
    hashword_core::VERSION.to_owned()
}
