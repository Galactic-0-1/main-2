import { useEffect, useState } from "react";
import { generateDicewarePassphrase } from "../E2E/Diceware/optimizedGenerator";
import { loadOrDeriveStorageKey } from "../helper/loadOrDeriveStorageKey";
import { useAuth } from "../auth/AuthProvider";
import { useNavigate } from "react-router-dom";

export default function CreatePassphrase() {
  const [passphrase, setPassphrase] = useState("");
  const [words, setWords] = useState([]);
  const [challengeIndex, setChallengeIndex] = useState(null);
  const [userInput, setUserInput] = useState("");
  const [error, setError] = useState(false);

  const { setStorageKey , userId } = useAuth();

  const navigate = useNavigate();

  // Generate phrase once
  useEffect(() => {
    async function generate() {
      const phrase = await generateDicewarePassphrase(5);
      const split = phrase.split(" ");
      setPassphrase(phrase);
      setWords(split);

      // Random index between 0–4
      const randomIndex = Math.floor(Math.random() * split.length);
      setChallengeIndex(randomIndex);
    }
    generate();
  }, []);

  async function handleContinue() {
    if (!words.length) return;

    if (userInput.trim() !== words[challengeIndex]) {
      setError(true);
      return;
    }

    setError(false);

  const storageKey = await loadOrDeriveStorageKey(
  passphrase,
  userId
);
    console.log(storageKey);
    setStorageKey(storageKey);

    // Clear sensitive data
    setPassphrase("");
    setWords([]);
    setUserInput("");

    navigate("/app");
  }


  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-title">Save Your Recovery Passphrase</h1>

        <div
          style={{
            background: "#111",
            padding: "15px",
            borderRadius: "8px",
            fontSize: "18px",
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: "15px",
          }}
        >
          {passphrase || "Generating..."}
        </div>

        <p style={{ color: "orange", fontSize: "14px" }}>
          ⚠ Write this down. If lost, your encrypted data cannot be recovered. :
          Come up with your own mnemonic to remember your phrase. It might be a
          story, scenario, or sentence that you will be able to remember and
          that can remind you of the particular words you chose, in order.
        </p>

        {challengeIndex !== null && (
          <div style={{ marginTop: "20px" }}>
            <p>
              To confirm, type word #{challengeIndex + 1} from your passphrase:
            </p>

            <input
              value={userInput}
              onChange={(e) => setUserInput(e.target.value.trim())}
              placeholder={`Enter word #${challengeIndex + 1}`}
              autoComplete="off"
            />

            {error && (
              <p style={{ color: "red" }}>
                Incorrect word. Please check your passphrase.
              </p>
            )}

            <button onClick={handleContinue} style={{ marginTop: "15px" }}>
              Confirm & Continue
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
