import { useState } from "react";
import { IconPlus, IconCheck } from "@tabler/icons-react";
import { createSong } from "../services/api";

const COPYRIGHT_OPTIONS = [
  { value: "public-domain", label: "Public Domain" },
  { value: "licensed", label: "Licensed" },
  { value: "permission-granted", label: "Permission Granted" },
  { value: "unknown", label: "Unknown" },
];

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
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, value: string | boolean) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setError("Song title is required.");
      return;
    }
    if (!form.lyrics.trim()) {
      setError("Lyrics are required.");
      return;
    }
    setSaved(true);
    if (onSaved) onSaved();
    setError("");
    try {
      await createSong(form);
      setSaved(true);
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
      setTimeout(() => setSaved(false), 3000);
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
    <div style={styles.root}>
      <div style={styles.topbar}>
        <IconPlus size={16} style={{ color: "var(--accent-fg)" }} />
        <span style={styles.title}>Add Song</span>
      </div>

      <div style={styles.body}>
        <div style={styles.form}>
          {error && <div style={styles.errorMsg}>{error}</div>}
          {saved && (
            <div style={styles.successMsg}>
              <IconCheck size={13} /> Song saved successfully
            </div>
          )}

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Song Title *</label>
              <input
                style={styles.input}
                value={form.title}
                onChange={(e) => set("title", e.target.value)}
                placeholder="e.g. Way Maker"
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Artist</label>
              <input
                style={styles.input}
                value={form.artist}
                onChange={(e) => set("artist", e.target.value)}
                placeholder="e.g. Sinach"
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Composer</label>
              <input
                style={styles.input}
                value={form.composer}
                onChange={(e) => set("composer", e.target.value)}
                placeholder="e.g. Osinachi Kalu"
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Alternative Titles</label>
              <input
                style={styles.input}
                value={form.alternativeTitles}
                onChange={(e) => set("alternativeTitles", e.target.value)}
                placeholder="Comma-separated e.g. Miracle Worker, Promise Keeper"
              />
            </div>
          </div>

          <div style={styles.row}>
            <div style={styles.field}>
              <label style={styles.label}>Language</label>
              <input
                style={styles.input}
                value={form.language}
                onChange={(e) => set("language", e.target.value)}
                placeholder="e.g. English, Yoruba, Igbo"
              />
            </div>
            <div style={styles.field}>
              <label style={styles.label}>Copyright Status</label>
              <select
                style={styles.input}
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

          <div style={styles.field}>
            <label style={styles.label}>Lyrics Source</label>
            <input
              style={styles.input}
              value={form.lyricsSource}
              onChange={(e) => set("lyricsSource", e.target.value)}
              placeholder="e.g. Genius, manual, church permission"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>
              Lyrics * (separate verses with a blank line)
            </label>
            <textarea
              style={styles.textarea}
              value={form.lyrics}
              onChange={(e) => set("lyrics", e.target.value)}
              placeholder={
                "You are here, moving in our midst\nI worship You, I worship You\n\nWay Maker, Miracle Worker\nPromise Keeper, Light in the darkness"
              }
              rows={12}
            />
          </div>

          <div style={styles.publishRow}>
            <label style={styles.checkLabel}>
              <input
                type="checkbox"
                checked={form.published}
                onChange={(e) => set("published", e.target.checked)}
                style={{ marginRight: "6px" }}
              />
              Publish song (makes it visible in search)
            </label>

            <button
              style={{
                ...styles.saveBtn,
                ...(saving ? styles.saveBtnDisabled : {}),
              }}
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
  input: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "6px",
    padding: "8px 10px",
    fontSize: "12px",
    color: "var(--txt)",
    outline: "none",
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
};
