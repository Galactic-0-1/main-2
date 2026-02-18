import { x3dhInitiation } from "../E2E-PHASE-V-X3DH/x3dhInitiation";
import { x3dhResponder } from "../E2E-PHASE-V-X3DH/x3dhResponder";
import { initDoubleRatchetAlice } from "../E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetAlice";
import { initDoubleRatchetBob } from "../E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetBob";
import { aliceSend } from "../E2E-PHASE-VII/aliceSend";
import { aliceReceive } from "../E2E-FINAL/aliceReceive";
import { persistRatchetState } from "../PersistFullRatchetState-VII/persistRatchetState";
import { loadRatchetState } from "../PersistFullRatchetState-VII/loadRatchetState";
async function sender(
  state = null,
  receive = null,
  send = null,
  plaintext = null,
  ciphertext = null,
  storageKey = null,
  AliceIdentitKeypair = null,
  BobIdentityPublicKey = null,
  BobSignedPrekeyPublic = null,
  BobSignaturePublic = null,
  BobOneTimePrekeyPublic = null,
) {
    
  if (state) {
    const statex3dh = await x3dhInitiation(
      AliceIdentitKeypair,
      BobIdentityPublicKey,
      BobSignedPrekeyPublic,
      BobSignaturePublic,
      BobOneTimePrekeyPublic,
    );
    // state  =   RK,CK,E_A
    const stateDoubleRatchet = await initDoubleRatchetAlice(
      statex3dh.RK,
      statex3dh.E_A,
    );
    const ciphertext = await aliceSend(
      stateDoubleRatchet,
      plaintext,
      storageKey,
    );
    await persistRatchetState(stateDoubleRatchet, storageKey);
    return ciphertext;
  }
   if (!state) {
  if(receive){
     const state = loadRatchetState(storageKey)
const message = await aliceReceive(state,ciphertext,storageKey)
return message
  }
      if (send) {
        const state = loadRatchetState(storageKey)
      const ciphertext = await aliceSend(state, plaintext, storageKey);
      return ciphertext;
    }
}
}
async function receiver(
  state = null,
    receive = null,
  send = null,
  plaintext = null,
  ciphertext = null,
  storageKey = null,
  BobIdentityKeypair = null,
  BobSignedPrekeyKeypair = null,
  BobOneTimePrekeyKeypair = null,
  AliceIdentityPublicKey = null,
  AliceEphemeralPublicKey = null,
) {
  if (state) {
    const statex3dh = await x3dhResponder(
      BobIdentityKeypair,
      BobSignedPrekeyKeypair,

      BobOneTimePrekeyKeypair,
      AliceIdentityPublicKey,
      AliceEphemeralPublicKey,
    );
    // state  =   RK,CK,E_A
    const stateDoubleRatchet = await initDoubleRatchetBob(
      statex3dh.RK,
      statex3dh.E_A_pub_base64,
    );
    const message = await aliceReceive(
      stateDoubleRatchet,
      ciphertext,
      storageKey,
    );
    await persistRatchetState(stateDoubleRatchet, storageKey);
    return message;
  }
  if (!state) {
    if (send) {
        const state = loadRatchetState(storageKey)
      const ciphertext = await aliceSend(state, plaintext, storageKey);
      return ciphertext;
    }
     if(receive){
     const state = loadRatchetState(storageKey)
const message = await aliceReceive(state,ciphertext,storageKey)
return message
  }
  }
}
