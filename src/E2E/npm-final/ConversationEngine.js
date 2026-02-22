import sodium from "libsodium-wrappers-sumo";
import { fetchKeyBundlename } from "../../api/Alice_Bob.js";
import { loadIdentity } from "../E2E-PHASE-II/loadIdentity.js";
import { loadRatchetState } from "../PersistFullRatchetState-VII/loadRatchetState.js";
import { aliceSend } from "../E2E-PHASE-VII/aliceSend.js";
import { x3dhResponder } from "../E2E-PHASE-V-X3DH/x3dhResponder.js";
import { x3dhInitiation } from "../E2E-PHASE-V-X3DH/x3dhInitiation.js";
import { initDoubleRatchetAlice } from "../E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetAlice.js";
import { initDoubleRatchetBob } from "../E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetBob.js";
import { loadSignedPrekey } from "../E2E-PHASE-III-30DAYS-REPEAT/loadSignedPrekey.js";
import { loadOneTimePrekeyByPublicKey } from "../E2E-PHASE-IV-OneTimePrekeys/loadOneTimePrekeys.js";
import { aliceReceive } from "../E2E-FINAL/aliceReceive.js";
import { persistRatchetState } from "../PersistFullRatchetState-VII/persistRatchetState.js";
export async function sendMessage(conversationId, plaintext, storageKey,userId,deviceId) {
  await sodium.ready;

  let state = await loadRatchetState(conversationId, storageKey);
  console.log(state);
  let message;

  /* -------------------------------------------- */
  /* FIRST MESSAGE → X3DH                        */
  /* -------------------------------------------- */

  if (!state) {
    console.log("running");
    const { identityKey, signedPrekey, oneTimePrekey } =
      await fetchKeyBundlename(conversationId);
    console.log(identityKey, signedPrekey, oneTimePrekey);
    const { privateKey, publicKey } = await loadIdentity(storageKey,userId,deviceId);
    console.log(privateKey);
    console.log(
      privateKey,
      identityKey,
      signedPrekey.public_key,
      signedPrekey.signature,
      oneTimePrekey.public_key,
    );
    const statex3dh = await x3dhInitiation(
      privateKey,
      identityKey,
      signedPrekey.public_key,
      signedPrekey.signature,
      oneTimePrekey.public_key,
    );
    console.log(statex3dh);
    state = await initDoubleRatchetAlice(statex3dh.RK, statex3dh.E_A);
    console.log(statex3dh.RK, statex3dh.E_A);
    console.log(state);
    console.log(statex3dh.E_A);

    const encrypted = await aliceSend(
      state,
      plaintext,
      storageKey,
      conversationId,
    );
    console.log(encrypted);
    message = {
      type: "prekey",
      prekey: {
        ephemeralKey: sodium.to_base64(statex3dh.E_A.publicKey),
        identityKey: sodium.to_base64(publicKey),
        oneTimePrekeyId: oneTimePrekey.public_key,
      },
      body: encrypted,
    };
    console.log(message);
  } else {
    console.log("running");

    console.log(state);
    const encrypted = await aliceSend(
      state,
      plaintext,
      storageKey,
      conversationId,
    );

    message = {
      type: "message",
      body: encrypted,
    };
  }

  await persistRatchetState(conversationId, state, storageKey);

  return message;
}

export async function receiveMessage(
  conversationId,
  encryptedMessage,
  storageKey,
) {
  await sodium.ready;
  let state = await loadRatchetState(conversationId, storageKey,userId);
  console.log(storageKey instanceof Uint8Array);
  console.log(storageKey.length);

  console.log(encryptedMessage.body);
  /* -------------------------------------------- */
  /* PREKEY MESSAGE                              */
  /* -------------------------------------------- */

  if (encryptedMessage.type === "prekey") {
    console.log("running");
    const prekey = encryptedMessage.prekey;
    console.log(prekey);
    console.log("storageKey", storageKey);
    const BobIdentityKeypair = await loadIdentity(storageKey,userId,deviceId);
    const BobSignedPrekeyKeypair = await loadSignedPrekey(storageKey,userId,deviceId);
    const BobOneTimePrekeyKeypair = await loadOneTimePrekeyByPublicKey(
      prekey.oneTimePrekeyId,
      storageKey,userId,deviceId
    );
    console.log(BobOneTimePrekeyKeypair.privateKey);

    const x3dh = await x3dhResponder(
      BobIdentityKeypair.privateKey,
      BobSignedPrekeyKeypair.privateKey,
      BobOneTimePrekeyKeypair.privateKey,
      prekey.identityKey,
      prekey.ephemeralKey,
    );
    console.log(x3dh);
    state = await initDoubleRatchetBob(
      x3dh.RK,
      sodium.from_base64(prekey.ephemeralKey),
    );
    console.log("state", state);
    const plaintext = await aliceReceive(
      state,
      encryptedMessage.body,
      storageKey,
      conversationId,
    );

    await persistRatchetState(conversationId, state, storageKey);

    return plaintext;
  }

  /* -------------------------------------------- */
  /* NORMAL MESSAGE                              */
  /* -------------------------------------------- */

  if (!state) {
    throw new Error("No session found");
  }

  const plaintext = await aliceReceive(
    state,
    encryptedMessage.body,
    storageKey,
    conversationId,
  );

  await persistRatchetState(conversationId, state, storageKey);

  return plaintext;
}
