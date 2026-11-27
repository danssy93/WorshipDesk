import { useState, useRef } from "react";
import {
  IconWaveSine,
  IconMicrophone,
  IconPlayerStop,
  IconMusic,
} from "@tabler/icons-react";
import { identifySong, searchSongs } from "../services/api";
import type { RecognitionResult, Song } from "../types";

export default function RecognitionPage() {
  const [recording, setRecording] = useState(false);
  const [status, setStatus] = useState<
    "idle" | "recording" | "analysing" | "done" | "error"
  >("idle");
  const [results, setResults] = useState<RecognitionResult[]>([]);
  const [matched, setMatched] = useState<Song | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    setResults([]);
    setMatched(null);
    setErrorMsg("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = handleStop;
      recorder.start();
      mediaRef.current = recorder;
      setRecording(true);
      setStatus("recording");

      // Auto-stop after 12 seconds
      setTimeout(() => {
        if (mediaRef.current?.state === "recording") {
          mediaRef.current.stop();
        }
      }, 12000);
    } catch {
      setErrorMsg(
        "Microphone access denied. Please allow microphone access and try again.",
      );
      setStatus("error");
    }
  };

  const stopRecording = () => {
    if (mediaRef.current?.state === "recording") {
      mediaRef.current.stop();
    }
  };

  const handleStop = async () => {
    setRecording(false);
    setStatus("analysing");
    const blob = new Blob(chunksRef.current, { type: "audio/webm" });
    try {
      const res = await identifySong(blob);
      const hits = res.data;
      setResults(hits);

      // Try to match first result to local catalogue
      if (hits.length > 0) {
        try {
          const local = await searchSongs(hits[0].title);
          if (local.data.length > 0) setMatched(local.data[0]);
        } catch {
          /* no local match */
        }
      }
      setStatus("done");
    } catch {
      setErrorMsg(
        "Recognition failed. The backend may be unreachable or AudD returned no result.",
      );
      setStatus("error");
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.topbar}>
        <IconWaveSine size={16} style={{ color: "var(--accent-fg)" }} />
        <span style={styles.title}>Song Recognition</span>
      </div>

      <div style={styles.body}>
        {/* Record button area */}
        <div style={styles.recordArea}>
          <div style={styles.hint}>
            {status === "idle" &&
              "Press Listen to start capturing audio (up to 12 seconds)"}
            {status === "recording" &&
              "Listening… play or sing the song clearly"}
            {status === "analysing" && "Analysing audio with AudD…"}
            {status === "done" &&
              results.length === 0 &&
              "No match found. Try manual search on the Songs page."}
            {status === "done" &&
              results.length > 0 &&
              `Found ${results.length} possible match${results.length > 1 ? "es" : ""}`}
            {status === "error" && errorMsg}
          </div>

          <button
            style={{
              ...styles.listenBtn,
              ...(recording ? styles.listenBtnActive : {}),
            }}
            onClick={recording ? stopRecording : startRecording}
            disabled={status === "analysing"}
          >
            {recording ? (
              <>
                <IconPlayerStop size={18} /> Stop recording
              </>
            ) : (
              <>
                <IconMicrophone size={18} /> Listen for song
              </>
            )}
          </button>

          {status === "recording" && (
            <div style={styles.countdown}>Auto-stops in 12 seconds</div>
          )}
        </div>

        {/* Results */}
        {results.length > 0 && (
          <div style={styles.resultsWrap}>
            <div style={styles.resultsLabel}>Recognition results</div>
            {results.map((r, i) => (
              <div key={i} style={styles.resultCard}>
                <IconMusic
                  size={14}
                  style={{ color: "var(--accent-fg)", flexShrink: 0 }}
                />
                <div>
                  <div style={styles.resultTitle}>{r.title}</div>
                  <div style={styles.resultMeta}>{r.artist}</div>
                </div>
                <div style={styles.scorePill}>{Math.round(r.score * 100)}%</div>
              </div>
            ))}

            {matched && (
              <div style={styles.matchedCard}>
                <div style={styles.matchedLabel}>Found in local library</div>
                <div style={styles.matchedTitle}>{matched.title}</div>
                <div style={styles.matchedMeta}>
                  {matched.artist} · Go to Songs page to view lyrics
                </div>
              </div>
            )}

            {!matched && status === "done" && (
              <div style={styles.noMatch}>
                Song not in local library. Add it via the Add Song page.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    overflow: "hidden",
  },
  topbar: {
    background: "var(--bg2)",
    borderBottom: "0.5px solid var(--line)",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  title: { fontSize: "13px", fontWeight: 500, color: "var(--txt)" },
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "32px 24px",
    display: "flex",
    flexDirection: "column",
    gap: "24px",
  },
  recordArea: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "16px",
    padding: "32px",
    background: "var(--bg2)",
    borderRadius: "10px",
    border: "0.5px solid var(--line)",
  },
  hint: {
    fontSize: "12px",
    color: "var(--txt2)",
    textAlign: "center",
    maxWidth: "400px",
  },
  listenBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "8px",
    padding: "10px 24px",
    fontSize: "13px",
    fontWeight: 500,
    cursor: "pointer",
  },
  listenBtnActive: {
    background: "var(--danger)",
    borderColor: "var(--danger-fg)",
    color: "var(--danger-fg)",
  },
  countdown: { fontSize: "11px", color: "var(--txt3)" },
  resultsWrap: { display: "flex", flexDirection: "column", gap: "8px" },
  resultsLabel: {
    fontSize: "10px",
    color: "var(--txt3)",
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    marginBottom: "4px",
  },
  resultCard: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    background: "var(--bg2)",
    border: "0.5px solid var(--line)",
    borderRadius: "8px",
    padding: "10px 14px",
  },
  resultTitle: { fontSize: "12px", color: "var(--txt)", fontWeight: 500 },
  resultMeta: { fontSize: "10px", color: "var(--txt3)", marginTop: "1px" },
  scorePill: {
    marginLeft: "auto",
    background: "var(--accent-bg)",
    color: "var(--accent-fg)",
    fontSize: "10px",
    borderRadius: "8px",
    padding: "2px 8px",
    border: "0.5px solid var(--accent-border)",
  },
  matchedCard: {
    background: "var(--sel)",
    border: "0.5px solid var(--sel-border)",
    borderRadius: "8px",
    padding: "12px 14px",
    marginTop: "4px",
  },
  matchedLabel: {
    fontSize: "10px",
    color: "var(--accent-fg)",
    textTransform: "uppercase",
    letterSpacing: "0.7px",
    marginBottom: "4px",
  },
  matchedTitle: { fontSize: "13px", color: "var(--txt)", fontWeight: 500 },
  matchedMeta: { fontSize: "11px", color: "var(--txt3)", marginTop: "2px" },
  noMatch: {
    fontSize: "12px",
    color: "var(--txt3)",
    padding: "10px 14px",
    background: "var(--bg2)",
    borderRadius: "8px",
    border: "0.5px solid var(--line)",
  },
};
