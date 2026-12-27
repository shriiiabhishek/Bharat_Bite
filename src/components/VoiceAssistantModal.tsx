import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, X } from "lucide-react";
import { ProductRecord } from "../data/bharatbiteData";

interface ParsedOrderItem {
  product: ProductRecord;
  quantity: number;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{ 0: { transcript: string } }> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type WindowWithSpeech = Window & {
  SpeechRecognition?: new () => SpeechRecognitionInstance;
  webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
};

const WORD_NUMBERS: Record<string, number> = {
  one: 1, a: 1, an: 1, एक: 1, ek: 1,
  two: 2, दो: 2, do: 2,
  three: 3, तीन: 3, teen: 3,
  four: 4, चार: 4, char: 4,
  five: 5, पांच: 5, पाँच: 5, paanch: 5,
  six: 6, छह: 6, chhah: 6,
  seven: 7, सात: 7, saat: 7,
  eight: 8, आठ: 8, aath: 8,
  nine: 9, नौ: 9, nau: 9,
  ten: 10, दस: 10, das: 10,
};

function parseVoiceOrder(transcript: string, catalog: ProductRecord[]): ParsedOrderItem[] {
  const normalized = transcript.toLowerCase();
  const segments = normalized.split(/,|and|और|\+/i).map((s) => s.trim()).filter(Boolean);
  const found = new Map<string, ParsedOrderItem>();

  for (const segment of segments) {
    let qty = 1;
    const digitMatch = segment.match(/\b(\d+)\b/);
    if (digitMatch) {
      qty = Math.min(Math.max(parseInt(digitMatch[1], 10), 1), 25);
    } else {
      for (const [word, num] of Object.entries(WORD_NUMBERS)) {
        const regex = new RegExp(`(^|\\s)${word}(\\s|$)`, "i");
        if (regex.test(segment)) {
          qty = num;
          break;
        }
      }
    }

    for (const product of catalog) {
      const matched =
        product.aliases.some((alias) => segment.includes(alias.toLowerCase())) ||
        segment.includes(product.name.toLowerCase());
      if (matched) {
        const existing = found.get(product.id);
        if (existing) {
          existing.quantity += qty;
        } else {
          found.set(product.id, { product, quantity: qty });
        }
        break;
      }
    }
  }

  return Array.from(found.values());
}

interface VoiceAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ProductRecord[];
  onConfirmAdd: (items: ParsedOrderItem[]) => void;
}

export function VoiceAssistantModal({
  isOpen,
  onClose,
  products,
  onConfirmAdd,
}: VoiceAssistantModalProps) {
  const [speechLang, setSpeechLang] = useState<"en-IN" | "hi-IN">("en-IN");
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [statusMessage, setStatusMessage] = useState(
    "Press the microphone button to speak, or type your order manually."
  );
  const [parsedItems, setParsedItems] = useState<ParsedOrderItem[]>([]);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechSupported =
    typeof window !== "undefined" &&
    Boolean(
      (window as WindowWithSpeech).SpeechRecognition ||
        (window as WindowWithSpeech).webkitSpeechRecognition
    );

  useEffect(() => {
    setParsedItems(parseVoiceOrder(transcript, products));
  }, [transcript, products]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  if (!isOpen) return null;

  const startListening = () => {
    const win = window as WindowWithSpeech;
    const SpeechCtor = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechCtor) {
      setStatusMessage(
        "Browser speech recognition is unavailable here. Please use the text box below."
      );
      return;
    }

    const recognition = new SpeechCtor();
    recognition.lang = speechLang;
    recognition.continuous = false;
    recognition.interimResults = true;

    recognition.onresult = (event) => {
      let combined = "";
      for (let i = 0; i < event.results.length; i += 1) {
        combined += event.results[i][0].transcript + " ";
      }
      setTranscript(combined.trim());
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      setStatusMessage(`Voice input paused (${event.error}). You can edit or type manually.`);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    setIsListening(true);
    setStatusMessage(
      speechLang === "hi-IN"
        ? "Listening in Hindi... try saying: मुझे दो मसाला डोसा, तीन चाय और एक पानी की बोतल चाहिए"
        : "Listening in English... try saying: I want two masala dosas, three teas and one water bottle"
    );
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      setStatusMessage("Microphone could not start. Please type your order below.");
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    setStatusMessage("Stopped listening. Review detected items before adding to cart.");
  };

  const applySamplePhrase = (phrase: string) => {
    setTranscript(phrase);
    setStatusMessage("Sample phrase loaded. Review matching dishes below before confirming.");
  };

  return (
    <div
      className="bb-backdrop bb-backdrop-center"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopListening();
          onClose();
        }
      }}
    >
      <div className="bb-modal bb-modal-anim" role="dialog" aria-label="BharatBite Voice Assistant">
        <div className="bb-panel-header">
          <div>
            <h2 className="bb-panel-title">BharatBite Voice Assistant</h2>
            <p style={{ margin: "2px 0 0", fontSize: "0.78rem", color: "var(--bb-ink-muted)" }}>
              No order is ever placed automatically without your confirmation.
            </p>
          </div>
          <button
            type="button"
            className="bb-icon-btn"
            onClick={() => {
              stopListening();
              onClose();
            }}
            aria-label="Close voice assistant"
          >
            <X size={18} />
          </button>
        </div>

        <div className="bb-panel-body">
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            <div style={{ display: "flex", gap: 6 }}>
              <button
                type="button"
                className={`bb-btn bb-btn-sm ${speechLang === "en-IN" ? "bb-btn-forest" : "bb-btn-outline"}`}
                onClick={() => setSpeechLang("en-IN")}
              >
                English (India)
              </button>
              <button
                type="button"
                className={`bb-btn bb-btn-sm ${speechLang === "hi-IN" ? "bb-btn-forest" : "bb-btn-outline"}`}
                onClick={() => setSpeechLang("hi-IN")}
              >
                हिन्दी (Hindi)
              </button>
            </div>

            {!speechSupported && (
              <span style={{ fontSize: "0.76rem", color: "var(--bb-saffron)", fontWeight: 500 }}>
                Speech API unavailable · Manual input active
              </span>
            )}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 14,
              padding: "20px 16px",
              background: "var(--bb-ivory)",
              borderRadius: "var(--bb-radius-md)",
              border: "1px solid var(--bb-border)",
              marginBottom: 18,
            }}
          >
            <button
              type="button"
              className={`bb-mic-orb ${isListening ? "is-listening" : ""}`}
              onClick={isListening ? stopListening : startListening}
              aria-label={isListening ? "Stop listening" : "Start voice ordering"}
            >
              {isListening ? <MicOff size={26} /> : <Mic size={26} />}
            </button>

            {isListening && (
              <div className="bb-wave-bars" aria-hidden="true">
                <span className="bb-wave-bar" />
                <span className="bb-wave-bar" />
                <span className="bb-wave-bar" />
                <span className="bb-wave-bar" />
              </div>
            )}

            <p style={{ margin: 0, fontSize: "0.84rem", textAlign: "center", color: "var(--bb-ink-secondary)" }}>
              {statusMessage}
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center" }}>
              <button
                type="button"
                className="bb-btn bb-btn-outline bb-btn-sm"
                onClick={() =>
                  applySamplePhrase("I want two masala dosas, three teas and one water bottle")
                }
              >
                Try English Example
              </button>
              <button
                type="button"
                className="bb-btn bb-btn-outline bb-btn-sm"
                onClick={() =>
                  applySamplePhrase("मुझे दो मसाला डोसा, तीन चाय और एक पानी की बोतल चाहिए")
                }
              >
                Try Hindi Example
              </button>
            </div>
          </div>

          <div className="bb-field" style={{ marginBottom: 16 }}>
            <label className="bb-label" htmlFor="voiceTranscriptInput">
              Recognized Sentence (editable)
            </label>
            <textarea
              id="voiceTranscriptInput"
              rows={2}
              className="bb-textarea"
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
              placeholder="Speak or type e.g. 2 masala dosa, 3 chai, 1 water bottle"
            />
          </div>

          <div>
            <p className="bb-label" style={{ margin: "0 0 8px" }}>
              Matched Dishes ({parsedItems.length})
            </p>
            {parsedItems.length === 0 ? (
              <p style={{ margin: 0, fontSize: "0.84rem", color: "var(--bb-ink-muted)" }}>
                No menu items matched yet. Mention items like Masala Dosa, Indori Poha, Dal Baati,
                Chai, or Water Bottle.
              </p>
            ) : (
              <div style={{ border: "1px solid var(--bb-border)", borderRadius: "var(--bb-radius-sm)" }}>
                {parsedItems.map((item) => (
                  <div
                    key={item.product.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "10px 14px",
                      borderBottom: "1px solid var(--bb-border)",
                      fontSize: "0.88rem",
                    }}
                  >
                    <span>
                      <strong>{item.quantity}×</strong> {item.product.name}
                    </span>
                    <span className="bb-mono">
                      ₹{(item.product.regularPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          className="bb-panel-footer"
          style={{ display: "flex", justifyContent: "space-between", gap: 10 }}
        >
          <button
            type="button"
            className="bb-btn bb-btn-outline bb-btn-sm"
            onClick={() => setTranscript("")}
          >
            Clear
          </button>
          <button
            type="button"
            className="bb-btn bb-btn-primary bb-btn-sm"
            disabled={parsedItems.length === 0}
            style={{ opacity: parsedItems.length === 0 ? 0.5 : 1 }}
            onClick={() => {
              onConfirmAdd(parsedItems);
              setTranscript("");
              onClose();
            }}
          >
            Confirm &amp; Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}
