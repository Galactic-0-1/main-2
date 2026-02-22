import sodium from "libsodium-wrappers-sumo";


export async function generateOneTimePrekeys(count = 100, storageKey,userId,deviceId) {
  await sodium.ready;
const STORAGE_KEY = `one_time_prekeys_${userId}_${deviceId}`;
  if (!(storageKey instanceof Uint8Array) || storageKey.length !== 32) {
    throw new Error("storageKey must be Uint8Array(32)");
  }

  const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
  const encryptedPrekeys = [];

  for (let i = 0; i < count; i++) {
    const kx = sodium.crypto_kx_keypair();

    const nonce = sodium.randombytes_buf(
      sodium.crypto_secretbox_NONCEBYTES
    );

    const cipher = sodium.crypto_secretbox_easy(
      kx.privateKey,
      nonce,
      storageKey
    );

    encryptedPrekeys.push({
      publicKey: sodium.to_base64(kx.publicKey),
      cipher: sodium.to_base64(cipher),
      nonce: sodium.to_base64(nonce)
    });
  }

  const updated = [...existing, ...encryptedPrekeys];

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updated)
  );

  return Object.freeze(
    encryptedPrekeys.map(k => k.publicKey)
  );
}
