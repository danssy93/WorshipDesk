import { useState, useCallback, useEffect } from "react";
import {
  IconSearch,
  IconCopy,
  IconCheck,
  IconMusic,
  IconEdit,
  IconTrash,
  IconX,
} from "@tabler/icons-react";
import {
  searchSongs,
  getAllSongs,
  updateSong,
  deleteSong,
} from "../services/api";
import type { Song } from "../types";

const COPYRIGHT_OPTIONS = [
  { value: "public-domain", label: "Public Domain" },
  { value: "licensed", label: "Licensed" },
  { value: "permission-granted", label: "Permission Granted" },
  { value: "unknown", label: "Unknown" },
];

interface Props {
  refreshKey?: number;
}

export default function SongsPage({ refreshKey = 0 }: Props) {
  const [query, setQuery] = useState("");
  const [allSongs, setAllSongs] = useState<Song[]>([]);
  const [results, setResults] = useState<Song[]>([]);
  const [selected, setSelected] = useState<Song | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingAll, setLoadingAll] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Song>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    loadAllSongs();
  }, [refreshKey]);

  const loadAllSongs = async () => {
    setLoadingAll(true);
    try {
      const res = await getAllSongs();
      setAllSongs(res.data);
    } catch {
      setAllSongs([]);
    } finally {
      setLoadingAll(false);
    }
  };

  const handleSearch = useCallback(async () => {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await searchSongs(query);
      setResults(res.data);
      if (res.data.length === 0)
        setError("No songs found. Try a different search.");
    } catch {
      setError("Could not reach the server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  const handleSelect = (song: Song) => {
    setSelected(song);
    setEditing(false);
    setConfirmDelete(false);
    setSaveError("");
  };

  const handleCopy = async () => {
    if (!selected?.lyrics) return;
    await navigator.clipboard.writeText(selected.lyrics);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleEditOpen = () => {
    if (!selected) return;
    setEditForm({ ...selected });
    setEditing(true);
    setSaveError("");
  };

  const handleEditCancel = () => {
    setEditing(false);
    setSaveError("");
  };

  const setField = (key: string, value: string | boolean) =>
    setEditForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!selected) return;
    setSaving(true);
    setSaveError("");
    try {
      const res = await updateSong(selected.id, editForm);
      const updated = res.data;
      setSelected(updated);
      setResults((r) => r.map((s) => (s.id === updated.id ? updated : s)));
      setAllSongs((a) => a.map((s) => (s.id === updated.id ? updated : s)));
      setEditing(false);
    } catch (e: any) {
      setSaveError(e?.response?.data?.message || "Failed to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    setDeleting(true);
    try {
      await deleteSong(selected.id);
      setResults((r) => r.filter((s) => s.id !== selected.id));
      setAllSongs((a) => a.filter((s) => s.id !== selected.id));
      setSelected(null);
      setConfirmDelete(false);
      setEditing(false);
    } catch {
      setSaveError("Failed to delete song.");
    } finally {
      setDeleting(false);
    }
  };

  const formatLyrics = (lyrics: string) =>
    lyrics.split("\n\n").map((block, i) => (
      <div key={i} style={s.verseBlock}>
        {block.split("\n").map((line, j) => (
          <div key={j} style={s.lyricsLine}>
            {line}
          </div>
        ))}
      </div>
    ));

  return (
    <div style={s.root}>
      <div style={s.topbar}>
        <div style={s.searchWrap}>
          <IconSearch size={15} style={s.searchIcon} />
          <input
            style={s.searchInput}
            placeholder="Search by title, artist, or lyric line…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button style={s.searchBtn} onClick={handleSearch} disabled={loading}>
          {loading ? "Searching…" : "Search"}
        </button>
      </div>

      <div style={s.body}>
        {/* Column 1 — All Songs */}
        <div style={s.col}>
          <div style={s.colHead}>
            <span style={s.colLabel}>All Songs</span>
            <span style={s.colBadge}>{allSongs.length}</span>
          </div>
          <div style={s.scroll}>
            {loadingAll && <div style={s.colEmpty}>Loading…</div>}
            {!loadingAll && allSongs.length === 0 && (
              <div style={s.colEmpty}>
                <IconMusic
                  size={24}
                  style={{ color: "var(--txt3)", marginBottom: "6px" }}
                />
                <div>No songs yet</div>
              </div>
            )}
            {allSongs.map((song) => (
              <div
                key={song.id}
                style={{
                  ...s.songRow,
                  ...(selected?.id === song.id ? s.songRowActive : {}),
                }}
                onClick={() => handleSelect(song)}
              >
                <div style={s.songTitle}>{song.title}</div>
                <div style={s.songMeta}>{song.artist || "Unknown artist"}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 2 — Search Results */}
        <div style={s.col}>
          <div style={s.colHead}>
            <span style={s.colLabel}>Search Results</span>
            {results.length > 0 && (
              <span style={s.colBadge}>{results.length}</span>
            )}
          </div>
          <div style={s.scroll}>
            {error && <div style={s.errorMsg}>{error}</div>}
            {results.length === 0 && !error && (
              <div style={s.colEmpty}>
                <IconSearch
                  size={24}
                  style={{ color: "var(--txt3)", marginBottom: "6px" }}
                />
                <div>Search to see results</div>
              </div>
            )}
            {results.map((song) => (
              <div
                key={song.id}
                style={{
                  ...s.songRow,
                  ...(selected?.id === song.id ? s.songRowActive : {}),
                }}
                onClick={() => handleSelect(song)}
              >
                <div style={s.songTitle}>{song.title}</div>
                <div style={s.songMeta}>
                  {song.artist}
                  {song.artist && " · "}
                  {song.copyrightStatus}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Column 3 — Lyrics / Edit */}
        <div style={s.lyricsCol}>
          {!selected && (
            <div style={s.emptyLyrics}>
              <IconMusic
                size={36}
                style={{ color: "var(--txt3)", marginBottom: "10px" }}
              />
              <div style={{ color: "var(--txt3)", fontSize: "13px" }}>
                Select a song to view lyrics
              </div>
            </div>
          )}

          {selected && !editing && (
            <>
              <div style={s.lyricsHead}>
                <div>
                  <div style={s.lyricsTitle}>{selected.title}</div>
                  <div style={s.lyricsMeta}>
                    {selected.artist} · {selected.copyrightStatus}
                  </div>
                </div>
                <div style={s.headActions}>
                  <button
                    style={s.iconBtn}
                    onClick={handleEditOpen}
                    title="Edit"
                  >
                    <IconEdit size={14} />
                  </button>
                  <button
                    style={{ ...s.iconBtn, ...s.iconBtnDanger }}
                    onClick={() => setConfirmDelete(true)}
                    title="Delete"
                  >
                    <IconTrash size={14} />
                  </button>
                  <button
                    style={{ ...s.copyBtn, ...(copied ? s.copyBtnDone : {}) }}
                    onClick={handleCopy}
                  >
                    {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                    {copied ? "Copied!" : "Copy lyrics"}
                  </button>
                </div>
              </div>

              {confirmDelete && (
                <div style={s.confirmBar}>
                  <span style={s.confirmText}>
                    Delete "{selected.title}"? This cannot be undone.
                  </span>
                  <button
                    style={s.confirmDeleteBtn}
                    onClick={handleDelete}
                    disabled={deleting}
                  >
                    {deleting ? "Deleting…" : "Yes, delete"}
                  </button>
                  <button
                    style={s.confirmCancelBtn}
                    onClick={() => setConfirmDelete(false)}
                  >
                    Cancel
                  </button>
                </div>
              )}

              <div style={s.lyricsBody}>
                {selected.lyrics ? (
                  formatLyrics(selected.lyrics)
                ) : (
                  <div style={s.noLyrics}>No lyrics stored.</div>
                )}
              </div>
            </>
          )}

          {selected && editing && (
            <div style={s.editPanel}>
              <div style={s.editHeader}>
                <span style={s.editTitle}>Edit Song</span>
                <button style={s.iconBtn} onClick={handleEditCancel}>
                  <IconX size={14} />
                </button>
              </div>
              <div style={s.editBody}>
                {saveError && <div style={s.errorMsg}>{saveError}</div>}
                <div style={s.editRow}>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Title *</label>
                    <input
                      style={s.editInput}
                      value={editForm.title || ""}
                      onChange={(e) => setField("title", e.target.value)}
                    />
                  </div>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Artist</label>
                    <input
                      style={s.editInput}
                      value={editForm.artist || ""}
                      onChange={(e) => setField("artist", e.target.value)}
                    />
                  </div>
                </div>
                <div style={s.editRow}>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Composer</label>
                    <input
                      style={s.editInput}
                      value={editForm.composer || ""}
                      onChange={(e) => setField("composer", e.target.value)}
                    />
                  </div>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Alternative Titles</label>
                    <input
                      style={s.editInput}
                      value={editForm.alternativeTitles || ""}
                      onChange={(e) =>
                        setField("alternativeTitles", e.target.value)
                      }
                    />
                  </div>
                </div>
                <div style={s.editRow}>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Language</label>
                    <input
                      style={s.editInput}
                      value={editForm.language || ""}
                      onChange={(e) => setField("language", e.target.value)}
                    />
                  </div>
                  <div style={s.editField}>
                    <label style={s.editLabel}>Copyright Status</label>
                    <select
                      style={s.editInput}
                      value={editForm.copyrightStatus || "unknown"}
                      onChange={(e) =>
                        setField("copyrightStatus", e.target.value)
                      }
                    >
                      {COPYRIGHT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div style={s.editField}>
                  <label style={s.editLabel}>Lyrics Source</label>
                  <input
                    style={s.editInput}
                    value={editForm.lyricsSource || ""}
                    onChange={(e) => setField("lyricsSource", e.target.value)}
                  />
                </div>
                <div style={s.editField}>
                  <label style={s.editLabel}>Lyrics</label>
                  <textarea
                    style={s.editTextarea}
                    value={editForm.lyrics || ""}
                    onChange={(e) => setField("lyrics", e.target.value)}
                    rows={10}
                  />
                </div>
                <div style={s.editField}>
                  <label style={s.editLabel}>
                    <input
                      type="checkbox"
                      checked={editForm.published || false}
                      onChange={(e) => setField("published", e.target.checked)}
                      style={{ marginRight: "6px" }}
                    />
                    Published
                  </label>
                </div>
                <div style={s.editActions}>
                  <button style={s.cancelBtn} onClick={handleEditCancel}>
                    Cancel
                  </button>
                  <button
                    style={{
                      ...s.saveBtn,
                      ...(saving ? s.saveBtnDisabled : {}),
                    }}
                    onClick={handleSave}
                    disabled={saving}
                  >
                    {saving ? "Saving…" : "Save changes"}
                  </button>
                </div>
              </div>
            </div>
          )}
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
    gap: "10px",
    flexShrink: 0,
  },
  searchWrap: { flex: 1, position: "relative" },
  searchIcon: {
    position: "absolute",
    left: "10px",
    top: "50%",
    transform: "translateY(-50%)",
    color: "var(--txt3)",
  },
  searchInput: {
    width: "100%",
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "7px",
    padding: "8px 12px 8px 32px",
    fontSize: "12px",
    color: "var(--txt)",
    outline: "none",
  },
  searchBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "7px",
    padding: "8px 16px",
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
    whiteSpace: "nowrap",
  },
  body: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr 1.6fr",
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  col: {
    borderRight: "0.5px solid var(--line)",
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    overflow: "hidden",
  },
  colHead: {
    padding: "8px 14px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
    flexShrink: 0,
  },
  colLabel: {
    fontSize: "10px",
    color: "var(--txt3)",
    textTransform: "uppercase",
    letterSpacing: "0.7px",
  },
  colBadge: {
    fontSize: "10px",
    color: "var(--txt3)",
    background: "var(--badge)",
    borderRadius: "8px",
    padding: "1px 7px",
  },
  scroll: { flex: 1, overflowY: "auto", minHeight: 0 },
  colEmpty: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--txt3)",
    fontSize: "12px",
    padding: "40px 16px",
    textAlign: "center",
  },
  songRow: {
    padding: "10px 14px",
    borderBottom: "0.5px solid var(--line)",
    cursor: "pointer",
    transition: "background 0.1s",
  },
  songRowActive: {
    background: "var(--sel)",
    borderLeft: "2px solid var(--sel-border)",
  },
  songTitle: { fontSize: "12px", color: "var(--txt)", fontWeight: 500 },
  songMeta: { fontSize: "10px", color: "var(--txt3)", marginTop: "2px" },
  errorMsg: {
    background: "var(--danger)",
    color: "var(--danger-fg)",
    fontSize: "12px",
    borderRadius: "6px",
    padding: "10px 12px",
    margin: "8px",
  },
  lyricsCol: {
    display: "flex",
    flexDirection: "column",
    minHeight: 0,
    overflow: "hidden",
  },
  lyricsHead: {
    padding: "12px 16px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
    flexShrink: 0,
  },
  lyricsTitle: { fontSize: "13px", fontWeight: 600, color: "var(--txt)" },
  lyricsMeta: { fontSize: "10px", color: "var(--txt3)", marginTop: "2px" },
  headActions: { display: "flex", alignItems: "center", gap: "6px" },
  iconBtn: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    color: "var(--txt2)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  iconBtnDanger: { color: "var(--danger-fg)" },
  copyBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "6px",
    padding: "6px 12px",
    fontSize: "11px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "5px",
    cursor: "pointer",
  },
  copyBtnDone: { opacity: 0.7 },
  confirmBar: {
    background: "var(--danger)",
    borderBottom: "0.5px solid var(--line)",
    padding: "10px 16px",
    display: "flex",
    alignItems: "center",
    gap: "10px",
    flexShrink: 0,
  },
  confirmText: { fontSize: "12px", color: "var(--danger-fg)", flex: 1 },
  confirmDeleteBtn: {
    background: "var(--danger-fg)",
    border: "none",
    color: "#fff",
    borderRadius: "6px",
    padding: "5px 12px",
    fontSize: "11px",
    fontWeight: 500,
    cursor: "pointer",
  },
  confirmCancelBtn: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    color: "var(--txt2)",
    borderRadius: "6px",
    padding: "5px 10px",
    fontSize: "11px",
    cursor: "pointer",
  },
  lyricsBody: { padding: "20px", flex: 1, overflowY: "auto", minHeight: 0 },
  verseBlock: { marginBottom: "20px" },
  lyricsLine: { fontSize: "13px", color: "var(--txt)", lineHeight: "1.9" },
  noLyrics: { color: "var(--txt3)", fontSize: "12px" },
  emptyLyrics: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
  editPanel: {
    display: "flex",
    flexDirection: "column",
    flex: 1,
    minHeight: 0,
    overflow: "hidden",
  },
  editHeader: {
    padding: "12px 16px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
    flexShrink: 0,
  },
  editTitle: { fontSize: "13px", fontWeight: 500, color: "var(--txt)" },
  editBody: {
    padding: "16px",
    flex: 1,
    overflowY: "auto",
    minHeight: 0,
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  editRow: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" },
  editField: { display: "flex", flexDirection: "column", gap: "4px" },
  editLabel: {
    fontSize: "11px",
    color: "var(--txt2)",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
  },
  editInput: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "6px",
    padding: "7px 10px",
    fontSize: "12px",
    color: "var(--txt)",
    outline: "none",
  },
  editTextarea: {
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
  editActions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "8px",
    marginTop: "4px",
  },
  cancelBtn: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    color: "var(--txt2)",
    borderRadius: "6px",
    padding: "7px 16px",
    fontSize: "12px",
    cursor: "pointer",
  },
  saveBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "6px",
    padding: "7px 16px",
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
  },
  saveBtnDisabled: { opacity: 0.5, cursor: "not-allowed" },
};
