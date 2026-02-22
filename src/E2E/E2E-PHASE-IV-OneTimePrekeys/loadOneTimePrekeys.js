import sodium from "libsodium-wrappers-sumo";


export async function loadOneTimePrekeyByPublicKey(
  targetPublicKey,
  storageKey,userId,deviceId
) {
  await sodium.ready;
const STORAGE_KEY = `one_time_prekeys_${userId}_${deviceId}`;
  if (!storageKey || storageKey.length !== 32) {
    throw new Error("Invalid storage key");
  }

  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  const stored = JSON.parse(raw);

  for (let i = 0; i < stored.length; i++) {
    const entry = stored[i];

    const pubMatch = sodium.memcmp(
      sodium.from_base64(entry.publicKey),
      sodium.from_base64(targetPublicKey)
    );

    if (!pubMatch) continue;

    const cipher = sodium.from_base64(entry.cipher);
    const nonce = sodium.from_base64(entry.nonce);

    const privateKey = sodium.crypto_secretbox_open_easy(
      cipher,
      nonce,
      storageKey
    );

    if (!privateKey) {
      throw new Error("Prekey decryption failed");
    }
console.log(privateKey)
    // 🔥 ONE-TIME USE
    stored.splice(i, 1);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));

    return Object.freeze({
      publicKey: entry.publicKey,
      privateKey :  privateKey
    });
  }

  return null;
}
