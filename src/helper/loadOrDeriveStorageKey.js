import sodium from "libsodium-wrappers-sumo";

export async function loadOrDeriveStorageKey(passphrase, userId) {
  await sodium.ready;

  if (!passphrase || !userId) return null;

  const STORAGE_META_KEY = `storage_key_meta_${userId}`;

  const metaRaw = localStorage.getItem(STORAGE_META_KEY);

  // 🔹 First time for THIS USER on this device
  if (!metaRaw) {
    const salt = sodium.randombytes_buf(16);

    const storageKey = sodium.crypto_pwhash(
      sodium.crypto_secretbox_KEYBYTES,
      sodium.from_string(passphrase),
      salt,
      sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE,
      sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE,
      sodium.crypto_pwhash_ALG_DEFAULT
    );

    localStorage.setItem(
      STORAGE_META_KEY,
      JSON.stringify({
        salt: sodium.to_base64(salt)
      })
    );

    return storageKey;
  }

  // 🔹 Returning user on this device
  const { salt } = JSON.parse(metaRaw);

  return sodium.crypto_pwhash(
    sodium.crypto_secretbox_KEYBYTES,
    sodium.from_string(passphrase),
    sodium.from_base64(salt),
    sodium.crypto_pwhash_OPSLIMIT_INTERACTIVE,
    sodium.crypto_pwhash_MEMLIMIT_INTERACTIVE,
    sodium.crypto_pwhash_ALG_DEFAULT
  );
}