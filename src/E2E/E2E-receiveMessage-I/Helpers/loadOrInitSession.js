async function loadOrInitSession(storageKey) {
  const saved = loadRatchetState(storageKey);
  const outbox = loadOutbox();

// If ratchet state exists → DO NOT run X3DH again
  if (saved) {
    // 🔁 CRASH RECOVERY PATH
    console.log("Ratchet state restored");
    return saved;
  }

//   How do you know a message WAS delivered?
// The server sends an acknowledgement:
// {
//   "type": "ack",
//   "mid": "abc123"
// }
// When Alice receives this:
// removeFromOutbox(mid);
// That’s it.

  // ❗ Only if NO state exists
  console.log("No ratchet state, running X3DH");
  const { RK, E_A } = await runX3DH();
  const state = await initDoubleRatchetAlice(RK, E_A);
for (const msg of outbox.unsentMessages()) {
  sendToServer(msg);
}

  persistRatchetState(state, storageKey);
  return state;
}
