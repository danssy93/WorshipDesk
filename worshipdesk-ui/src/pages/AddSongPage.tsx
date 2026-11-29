import { useState } from "react";
import {
  IconPlus,
  IconCheck,
  IconDownload,
  IconLoader,
  IconX,
} from "@tabler/icons-react";
import { createSong, fetchLyrics } from "../services/api";

const COPYRIGHT_OPTIONS = [
  { value: "public-domain", label: "Public Domain" },
  { value: "licensed", label: "Licensed" },
  { value: "permission-granted", label: "Permission Granted" },
  { value: "unknown", label: "Unknown" },
];

interface LyricsCandidate {
  title: string;
  artist: string;
  lyrics: string;
  source: string;
}

interface Props {
  onSaved?: () => void;
}

export default function AddSongPage({ onSaved }: Props) {
  const [form, setForm] = useState({
    title: "",
    artist: "",
    composer: "",
    alternativeTitles: "",
    lyrics: "",
    copyrightStatus: "unknown",
    lyricsSource: "",
    language: "English",
    published: false,
  });
  const [previewCandidate, setPreviewCandidate] =
    useState<LyricsCandidate | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Fetch state
  const [fetching, setFetching] = useState(false);
  const [fetchMsg, setFetchMsg] = useState("");
  const [fetchSuccess, setFetchSuccess] = useState(false);
  const [candidates, setCandidates] = useState<LyricsCandidate[]>([]);
  const [showCandidates, setShowCandidates] = useState(false);

  const set = (key: string, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleFetchLyrics = async () => {
    if (!form.title.trim()) {
      setFetchMsg("Enter a song title first.");
      setFetchSuccess(false);
      return;
    }
    setFetching(true);
    setFetchMsg("");
    setFetchSuccess(false);
    setCandidates([]);
    setShowCandidates(false);

    try {
      const res = await fetchLyrics(form.title, form.artist);
      const { candidates: hits, found } = res.data;

      if (found && hits.length > 0) {
        setCandidates(hits);
        setShowCandidates(true);
        setFetchMsg(
          `Found ${hits.length} result${hits.length > 1 ? "s" : ""} — select the correct one`,
        );
        setFetchSuccess(true);
      } else {
        setFetchMsg("No lyrics found online. Please type them manually.");
        setFetchSuccess(false);
      }
    } catch {
      setFetchMsg("Could not reach the lyrics service. Check your connection.");
      setFetchSuccess(false);
    } finally {
      setFetching(false);
    }
  };

  const handleSelectCandidate = (candidate: LyricsCandidate) => {
    set("lyrics", candidate.lyrics);
    set("lyricsSource", candidate.source);
    setShowCandidates(false);
    setCandidates([]);
    setPreviewCandidate(null);
    setFetchMsg(`Lyrics applied from ${candidate.source}`);
    setFetchSuccess(true);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setError("Song title is required.");
      return;
    }
    if (!form.lyrics.trim()) {
      setError("Lyrics are required.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await createSong(form);
      setSaved(true);
      setFetchMsg("");
      setFetchSuccess(false);
      setCandidates([]);
      setShowCandidates(false);
      setForm({
        title: "",
        artist: "",
        composer: "",
        alternativeTitles: "",
        lyrics: "",
        copyrightStatus: "unknown",
        lyricsSource: "",
        language: "English",
        published: false,
      });
      setTimeout(() => setSaved(false), 2000);
      if (onSaved) onSaved();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          "Failed to save song. Check the backend is running.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={s.root}>
      <div style={s.topbar}>
        <IconPlus size={16} style={{ color: "var(--accent-fg)" }} />
        <span style={s.title}>Add Song</span>
      </div>

      <div style={s.body}>
        <div style={s.form}>
          {error && <div style={s.errorMsg}>{error}</div>}
          {saved && (
            <div style={s.successMsg}>
              <IconCheck size={13} /> Song saved — redirecting to library…
            </div>
          )}

          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>Song Title *</label>
              <input
                style={s.input}
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Way Maker"
              />
            </div>
            <div style={s.field}>
              <label style={s.label}>Artist</label>
              <input
                style={s.input}
                value={form.artist}
                onChange={(e) => set("artist", e.target.value)}
                placeholder="e.g. Sinach"
              />
              <span style={s.fieldHint}>
                For lyrics fetch, use the recording artist not the composer
              </span>
            </div>
          </div>

          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>Composer</label>
              <input
                style={s.input}
                value={form.composer}
                onChange={(e) => set("composer", e.target.value)}
                placeholder="e.g. Osinachi Kalu"
              />
            </div>
            <div style={s.field}>
              <label style={s.label}>Alternative Titles</label>
              <input
                style={s.input}
                value={form.alternativeTitles}
                onChange={(e) => set("alternativeTitles", e.target.value)}
                placeholder="Comma-separated"
              />
            </div>
          </div>

          <div style={s.row}>
            <div style={s.field}>
              <label style={s.label}>Language</label>
              <input
                style={s.input}
                value={form.language}
                onChange={(e) => set("language", e.target.value)}
                placeholder="e.g. English, Yoruba, Igbo"
              />
            </div>
            <div style={s.field}>
              <label style={s.label}>Copyright Status</label>
              <select
                style={s.input}
                value={form.copyrightStatus}
                onChange={(e) => set("copyrightStatus", e.target.value)}
              >
                {COPYRIGHT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div style={s.field}>
            <label style={s.label}>Lyrics Source</label>
            <input
              style={s.input}
              value={form.lyricsSource}
              onChange={(e) => set("lyricsSource", e.target.value)}
              placeholder="Auto-filled when lyrics are fetched"
            />
          </div>

          {/* Lyrics field with fetch */}
          <div style={s.field}>
            <div style={s.lyricsLabelRow}>
              <label style={s.label}>
                Lyrics *{" "}
                <span style={s.hint}>(separate verses with a blank line)</span>
              </label>
              <button
                style={{
                  ...s.fetchBtn,
                  ...(fetching ? s.fetchBtnDisabled : {}),
                }}
                onClick={handleFetchLyrics}
                disabled={fetching}
              >
                {fetching ? (
                  <>
                    <IconLoader size={12} /> Fetching…
                  </>
                ) : (
                  <>
                    <IconDownload size={12} /> Fetch lyrics online
                  </>
                )}
              </button>
            </div>

            {fetchMsg && (
              <div
                style={{
                  ...s.fetchMsg,
                  ...(fetchSuccess ? s.fetchMsgSuccess : s.fetchMsgWarn),
                }}
              >
                {fetchMsg}
              </div>
            )}

            {/* Candidates list */}
            {showCandidates && candidates.length > 0 && (
              <div style={s.candidatesBox}>
                <div style={s.candidatesHeader}>
                  <span style={s.candidatesTitle}>
                    Select the correct result
                  </span>
                  <button
                    style={s.candidatesClose}
                    onClick={() => {
                      setShowCandidates(false);
                      setPreviewCandidate(null);
                    }}
                  >
                    <IconX size={13} />
                  </button>
                </div>

                {/* Candidate rows */}
                {candidates.map((c, i) => (
                  <div
                    key={i}
                    style={{
                      ...s.candidateRow,
                      ...(previewCandidate === c ? s.candidateRowActive : {}),
                    }}
                    onClick={() => setPreviewCandidate(c)}
                  >
                    <div style={s.candidateInfo}>
                      <div style={s.candidateTitle}>{c.title}</div>
                      <div style={s.candidateMeta}>
                        {c.artist} · {c.source}
                      </div>
                      <div style={s.candidatePreview}>
                        {c.lyrics.split("\n").slice(0, 2).join(" · ")}…
                      </div>
                    </div>
                    {previewCandidate === c ? (
                      <div style={s.candidateSelected}>Selected</div>
                    ) : (
                      <div style={s.candidateUse}>Preview</div>
                    )}
                  </div>
                ))}

                {/* Preview panel */}
                {previewCandidate && (
                  <div style={s.previewPanel}>
                    <div style={s.previewHeader}>
                      <div>
                        <div style={s.previewTitle}>
                          {previewCandidate.title}
                        </div>
                        <div style={s.previewMeta}>
                          {previewCandidate.artist} · {previewCandidate.source}
                        </div>
                      </div>
                      <button
                        style={s.useBtn}
                        onClick={() => handleSelectCandidate(previewCandidate)}
                      >
                        <IconCheck size={13} /> Use this
                      </button>
                    </div>
                    <div style={s.previewLyrics}>
                      {previewCandidate.lyrics.split("\n").map((line, i) => (
                        <div
                          key={i}
                          style={line === "" ? s.previewBreak : s.previewLine}
                        >
                          {line || "\u00A0"}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            <textarea
              style={s.textarea}
              value={form.lyrics}
              onChange={(e) => set("lyrics", e.target.value)}
              placeholder={
                "You are here, moving in our midst\nI worship You, I worship You\n\nWay Maker, Miracle Worker\nPromise Keeper, Light in the darkness"
              }
              rows={12}
            />
          </div>

          <div style={s.publishRow}>
            <label style={s.checkLabel}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => set("published", e.target.checked)}
                style={{ marginRight: "6px" }}
              />
              Publish song (makes it visible in search)
            </label>
            <button
              style={{ ...s.saveBtn, ...(saving ? s.saveBtnDisabled : {}) }}
              onClick={handleSubmit}
              disabled={saving}
            >
              {saving ? (
                "Saving…"
              ) : (
                <>
                  <IconPlus size={13} /> Save Song
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  root: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  topbar: {
    background: "var(--bg2)",
    borderBottom: "0.5px solid var(--line)",
    padding: "12px 16px",
    display: "flex",
    alignItems: "center",
    gap: "8px",
    flexShrink: 0,
  },
  title: { fontSize: "13px", fontWeight: 500, color: "var(--txt)" },
  body: { flex: 1, overflowY: "auto", padding: "24px" },
  form: {
    maxWidth: "720px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  row: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" },
  field: { display: "flex", flexDirection: "column", gap: "5px" },
  label: { fontSize: "11px", color: "var(--txt2)", fontWeight: 500 },
  hint: { fontSize: "10px", color: "var(--txt3)", fontWeight: 400 },
  fieldHint: { fontSize: "10px", color: "var(--txt3)", marginTop: "2px" },
  input: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "6px",
    padding: "8px 10px",
    fontSize: "12px",
    color: "var(--txt)",
    outline: "none",
  },
  lyricsLabelRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  fetchBtn: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    color: "var(--txt2)",
    borderRadius: "6px",
    padding: "5px 10px",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    cursor: "pointer",
  },
  fetchBtnDisabled: { opacity: 0.5, cursor: "not-allowed" },
  fetchMsg: { fontSize: "11px", borderRadius: "6px", padding: "7px 10px" },
  fetchMsgSuccess: {
    background: "var(--sel)",
    color: "var(--accent-fg)",
    border: "0.5px solid var(--sel-border)",
  },
  fetchMsgWarn: { background: "var(--danger)", color: "var(--danger-fg)" },
  candidatesBox: {
    background: "var(--bg2)",
    border: "0.5px solid var(--line)",
    borderRadius: "8px",
    overflow: "hidden",
  },
  candidatesHeader: {
    padding: "8px 12px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg3)",
  },
  candidatesTitle: { fontSize: "11px", color: "var(--txt2)", fontWeight: 500 },
  candidatesClose: {
    background: "transparent",
    border: "none",
    color: "var(--txt3)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
  },
  candidateRow: {
    padding: "10px 12px",
    borderBottom: "0.5px solid var(--line)",
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "12px",
    transition: "background 0.1s",
  },
  candidateInfo: { flex: 1, minWidth: 0 },
  candidateTitle: { fontSize: "12px", color: "var(--txt)", fontWeight: 500 },
  candidateMeta: { fontSize: "10px", color: "var(--txt3)", marginTop: "2px" },
  candidatePreview: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "3px",
    whiteSpace: "nowrap",
    overflow: "hidden",
    textOverflow: "ellipsis",
  },
  candidateUse: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "5px",
    padding: "4px 10px",
    fontSize: "10px",
    fontWeight: 500,
    flexShrink: 0,
  },
  textarea: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "6px",
    padding: "10px",
    fontSize: "12px",
    color: "var(--txt)",
    outline: "none",
    resize: "vertical",
    lineHeight: "1.8",
    fontFamily: "inherit",
  },
  publishRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: "4px",
  },
  checkLabel: {
    fontSize: "12px",
    color: "var(--txt2)",
    display: "flex",
    alignItems: "center",
    cursor: "pointer",
  },
  saveBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "7px",
    padding: "8px 20px",
    fontSize: "12px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
  },
  saveBtnDisabled: { opacity: 0.5, cursor: "not-allowed" },
  errorMsg: {
    background: "var(--danger)",
    color: "var(--danger-fg)",
    fontSize: "12px",
    borderRadius: "6px",
    padding: "10px 12px",
  },
  successMsg: {
    background: "var(--sel)",
    color: "var(--accent-fg)",
    fontSize: "12px",
    borderRadius: "6px",
    padding: "10px 12px",
    border: "0.5px solid var(--sel-border)",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  candidateRowActive: {
    background: "var(--sel)",
    borderLeft: "2px solid var(--sel-border)",
  },
  candidateSelected: {
    background: "var(--sel)",
    border: "0.5px solid var(--sel-border)",
    color: "var(--accent-fg)",
    borderRadius: "5px",
    padding: "4px 10px",
    fontSize: "10px",
    fontWeight: 500,
    flexShrink: 0,
  },
  previewPanel: {
    borderTop: "0.5px solid var(--line)",
    background: "var(--bg)",
  },
  previewHeader: {
    padding: "10px 12px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
  },
  previewTitle: {
    fontSize: "12px",
    fontWeight: 600,
    color: "var(--txt)",
  },
  previewMeta: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
  previewLyrics: {
    padding: "12px",
    maxHeight: "200px",
    overflowY: "auto",
  },
  previewLine: {
    fontSize: "12px",
    color: "var(--txt)",
    lineHeight: "1.8",
  },
  previewBreak: {
    height: "10px",
  },
  useBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "6px",
    padding: "6px 14px",
    fontSize: "11px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "5px",
    cursor: "pointer",
  },
};
