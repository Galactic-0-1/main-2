async function sendMessage(state, text, storageKey) {
  const msg = await aliceSend(state, text);

  // 🔐 Persist FIRST
  schedulePersist(state, storageKey); // debounced or immediate
// Even if persistence happens 50ms later, it is still before the next ratchet use.
  // 2️⃣ Save message to outbox (delivery safety)
  saveToOutbox(msg);  
// 🌐 Then send
  sendToServer(msg);
}
