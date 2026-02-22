// conversationId.js
export function buildConversationId(myDeviceId, remoteDeviceId) {
  if (!myDeviceId || !remoteDeviceId) {
    throw new Error("Missing device IDs");
  }

  return `${myDeviceId}:${remoteDeviceId}`;
}