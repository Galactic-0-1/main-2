// loadRatchetState.js
import sodium from "libsodium-wrappers-sumo";
import { buildConversationId } from "./conversationId.js";

export async function loadRatchetState(
  myDeviceId,
  remoteDeviceId,
  storageKey
) {
  await sodium.ready;

  if (!storageKey) {
    throw new Error("Missing storageKey");
  }

  const conversationId = buildConversationId(
    myDeviceId,
    remoteDeviceId
  );

  const raw = localStorage.getItem(
    `ratchet:${conversationId}`
  );

  if (!raw) return null;

  const { nonce, cipher } = JSON.parse(raw);

  const plaintext = sodium.crypto_secretbox_open_easy(
    sodium.from_base64(cipher),
    sodium.from_base64(nonce),
    storageKey
  );

  if (!plaintext) {
    throw new Error(
      "Ratchet state corrupted or wrong passphrase"
    );
  }

  const data = JSON.parse(sodium.to_string(plaintext));

  return {
    RK: sodium.from_base64(data.RK),
    CKs: sodium.from_base64(data.CKs),
    CKr: sodium.from_base64(data.CKr),

    DHs: data.DHs
      ? {
          publicKey: sodium.from_base64(data.DHs.publicKey),
          privateKey: sodium.from_base64(data.DHs.privateKey),
        }
      : null,

    DHr: data.DHr
      ? sodium.from_base64(data.DHr)
      : null,

    Ns: data.Ns,
    Nr: data.Nr,

    pendingDH: data.pendingDH ?? false,

    skippedKeys: new Map(
      data.skippedKeys.map(([k, v]) => [
        k,
        sodium.from_base64(v),
      ])
    ),

    usedMessageKeys: new Set(data.usedMessageKeys),
  };
}