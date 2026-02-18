import { useEffect, useState } from "react";
import { fetchKeyBundlename } from "../api/Alice_Bob.js";
import { x3dhInitiation } from "../E2E/E2E-PHASE-V-X3DH/x3dhInitiation.js";
import { loadIdentity } from "../E2E/E2E-PHASE-II/loadIdentity.js";
import { initDoubleRatchetAlice } from "../E2E/E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetAlice";
import { useAuth } from "../auth/AuthProvider.jsx";
import { initDoubleRatchetBob } from "../E2E/E2E-PHASE-VI-DoubleRatchet/initDoubleRatchetBob.js";
import { x3dhResponder } from "../E2E/E2E-PHASE-V-X3DH/x3dhResponder.js";
import { aliceSend } from "../E2E/E2E-PHASE-VII/aliceSend.js";
//  import { bobReceive } from "../E2E/E2E-receiveMessage-I/bobReceive.js";
import { bobReceive } from "../E2E/E2E-FINAL/bobReceive.js";
import { sendMessage } from "../E2E/npm-final/ConversationEngine.js";
import { receiveMessage } from "../E2E/npm-final/ConversationEngine.js";
import { bobSend } from "../E2E/E2E-PHASE-VII/bobSend.js";
import { loadRatchetState } from "../E2E/PersistFullRatchetState-VII/loadRatchetState.js";
import { loadOneTimePrekeyByPublicKey } from "../E2E/E2E-PHASE-IV-OneTimePrekeys/loadOneTimePrekeys.js";
import { loadSignedPrekey } from "../E2E/E2E-PHASE-III-30DAYS-REPEAT/loadSignedPrekey.js";
const Home = () => {
  const { storageKey } = useAuth();
  const [data, setData] = useState("");
  useEffect(() => {
    async function run() {
      const data = await fetchKeyBundlename(
        "c8e4d368-de7a-416a-89db-2d7d1023f2c5",
      );
      console.log(data);
    }
  });
  //   async function receiveMessage() {
  //     const bundle = await fetchKeyBundlename(
  //       "fa1a10d6-a9d9-44ca-8626-536edee16817"
  //     );
  //     const { identityKey } = bundle;
  //     const Key = await loadIdentity(storageKey);
  //     const Key2 = await loadSignedPrekey(storageKey);
  //     const key3 = await loadOneTimePrekeyByPublicKey(
  //       "eXKAGOgqshqb1hJkp45Kjka5qqExc_ev6Qjs6TX4o0I",
  //       storageKey
  //     );
  //     console.log(key3);
  //     const { RK, E_A_pub_base64 } = await x3dhResponder(
  //       Key.privateKey,
  //       Key2.privateKey,
  //       key3.privateKey,
  //       identityKey,
  //       '_KTs9Ml7wgBONTLfkZswaYAQ5-BVr5z9rufY2y3_ywk'
  //     );
  //     const state = await initDoubleRatchetBob(RK, E_A_pub_base64);
  //     const msg = {
  //     body
  // :
  // {nonce: 'PkaDHCXTIWX5xM3AiSGM377OtIMmUxMA', ciphertext: 'McAtyxp7TwI_mTpmtyHvOPszpqv8'},
  // header
  // :
  // {dh: '_KTs9Ml7wgBONTLfkZswaYAQ5-BVr5z9rufY2y3_ywk', n: 0}
  //     };
  //    const data = await bobReceive(state, msg, storageKey);
  //     console.log(data);
  //   }
  //   async function send(params) {
  //     const state = await loadRatchetState(storageKey);
  //     state.pendingDH = true;
  //     const data = await bobSend(state, "varad11", storageKey);
  //     console.log(data);
  //   }
  //   async function receiveMessage2(params) {
  //     const state = await loadRatchetState(storageKey);
  //     const data = await bobReceive(
  //       state,
  //       {
  //    body
  // :
  // {nonce: 'A_9HOBt_QO9nWYgKArQY1WVp1BOxtfXK', ciphertext: '-fQwoxt9Bph9PzniGJqZmzHSOQBn6QY'},
  // header
  // :
  // {dh: '_KTs9Ml7wgBONTLfkZswaYAQ5-BVr5z9rufY2y3_ywk', n: 2}
  //       },
  //       storageKey
  //     );
  //     console.log(data);
  //   }

  async function send(params) {
    try {
      const message = await sendMessage(
        "f9c97753-2ae9-454d-aa9a-1dd0758baf0e",
        "varad2",storageKey
      );
      console.log(message)
    } catch (err) {
      console.error("Send failed:", err);
    }
  }
//   async function receive(params) {
//     const v = await receiveMessage(
//       null,
//       {
//         type: "prekey",
//         prekey: {
// ephemeralKey: '39BUCw_r8oyuET_E_JHIEtrrUk4bRyzghTgtOvWIt3A', identityKey: 'EmNSEC-HLKA86WS4DkaSFZDpzORBE68OSvxvMFEKJoA', oneTimePrekeyId: 'fvA6C51o7Ig14FMZDgjYBu6jkFPTDI26VDUie0uFmFA'
//         },
//         body: {
//           body: {
// nonce: 'AWCPZFNKFOLO82HO8GVpqw_cQJI3Oy9Z', ciphertext: 'sZ6KWmAbxnTp3LwBD_CJGa4tqB9H'
//           },
//           header: {
// dh: '39BUCw_r8oyuET_E_JHIEtrrUk4bRyzghTgtOvWIt3A', n: 0
//           },
//         },
//       },
//       storageKey,
//     );
//     console.log(v);
//   }
    async function receive(params) {
    const v = await receiveMessage(
      null,
      {
        type: "message",
        body: {
          body: {
nonce: 'vhW37Br_6uYIAK3HWz7vycGkNZOQ59aj', ciphertext: 'EGUus17sIVID57cW3sGOKpWrL1nk'
          },
          header: {
dh: 'iBeobehRZjqp-P_9Wy12BJnwppND5BTkBVqGJJ1upFo', n: 4
          },
        },
      },
      storageKey,
    );
    console.log(v);
  }
  return (
    <div>
      <button onClick={send}>send</button>
      <button onClick={receive}>receive</button>
    </div>
  );
};

export default Home;
