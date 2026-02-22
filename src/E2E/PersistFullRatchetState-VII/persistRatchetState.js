import sodium from "libsodium-wrappers-sumo";
import { serializeRatchetState } from "./serializeRatchetState.js";
import { buildConversationId } from "./buildConversationId.js";

export async function persistRatchetState(
  myDeviceId,
  remoteDeviceId,
  state,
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

  const nonce = sodium.randombytes_buf(
    sodium.crypto_secretbox_NONCEBYTES
  );

  const serialized = await serializeRatchetState(state);
  const plaintext = sodium.from_string(serialized);

  const cipher = sodium.crypto_secretbox_easy(
    plaintext,
    nonce,
    storageKey
  );

  localStorage.setItem(
    `ratchet:${conversationId}`,
    JSON.stringify({
      nonce: sodium.to_base64(nonce),
      cipher: sodium.to_base64(cipher),
    })
  );
}