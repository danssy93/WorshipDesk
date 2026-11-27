import { useState, useCallback } from "react";
import {
  IconSearch,
  IconCopy,
  IconCheck,
  IconMusic,
} from "@tabler/icons-react";
import { searchSongs } from "../services/api";
import type { Song } from "../types";

export default function SongsPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Song[]>([]);
  const [selected, setSelected] = useState<Song | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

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

  const handleCopy = async () => {
    if (!selected?.lyrics) return;
    await navigator.clipboard.writeText(selected.lyrics);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatLyrics = (lyrics: string) => {
    return lyrics.split("\n\n").map((block, i) => (
      <div key={i} style={styles.verseBlock}>
        {block.split("\n").map((line, j) => (
          <div key={j} style={styles.lyricsLine}>
            {line}
          </div>
        ))}
      </div>
    ));
  };

  return (
    <div style={styles.root}>
      {/* Top search bar */}
      <div style={styles.topbar}>
        <div style={styles.searchWrap}>
          <IconSearch size={15} style={styles.searchIcon} />
          <input
            style={styles.searchInput}
            placeholder="Search by title, artist, or lyric line…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
        <button
          style={styles.searchBtn}
          onClick={handleSearch}
          disabled={loading}
        >
          {loading ? "Searching…" : "Search"}
        </button>
      </div>

      {/* Body */}
      <div style={styles.body}>
        {/* Results list */}
        <div style={styles.resultsCol}>
          <div style={styles.colHead}>
            <span style={styles.colLabel}>Results</span>
            {results.length > 0 && (
              <span style={styles.colBadge}>{results.length} songs</span>
            )}
          </div>

          {error && <div style={styles.errorMsg}>{error}</div>}

          {results.length === 0 && !error && (
            <div style={styles.emptyState}>
              <IconMusic
                size={28}
                style={{ color: "var(--txt3)", marginBottom: "8px" }}
              />
              <div>Search for a song to begin</div>
            </div>
          )}

          {results.map((song) => (
            <div
              key={song.id}
              style={{
                ...styles.songRow,
                ...(selected?.id === song.id ? styles.songRowActive : {}),
              }}
              onClick={() => setSelected(song)}
            >
              <div style={styles.songTitle}>{song.title}</div>
              <div style={styles.songMeta}>
                {song.artist}
                {song.artist && " · "}
                {song.copyrightStatus}
              </div>
            </div>
          ))}
        </div>

        {/* Lyrics panel */}
        <div style={styles.lyricsCol}>
          {selected ? (
            <>
              <div style={styles.lyricsHead}>
                <div>
                  <div style={styles.lyricsTitle}>{selected.title}</div>
                  <div style={styles.lyricsMeta}>
                    {selected.artist} · {selected.copyrightStatus}
                  </div>
                </div>
                <button
                  style={{
                    ...styles.copyBtn,
                    ...(copied ? styles.copyBtnDone : {}),
                  }}
                  onClick={handleCopy}
                >
                  {copied ? <IconCheck size={13} /> : <IconCopy size={13} />}
                  {copied ? "Copied!" : "Copy lyrics"}
                </button>
              </div>
              <div style={styles.lyricsBody}>
                {selected.lyrics ? (
                  formatLyrics(selected.lyrics)
                ) : (
                  <div style={styles.noLyrics}>
                    No lyrics stored for this song.
                  </div>
                )}
              </div>
            </>
          ) : (
            <div style={styles.emptyLyrics}>
              <IconMusic
                size={36}
                style={{ color: "var(--txt3)", marginBottom: "10px" }}
              />
              <div style={{ color: "var(--txt3)", fontSize: "13px" }}>
                Select a song to view lyrics
              </div>
            </div>
          )}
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
    gap: "10px",
  },
  searchWrap: {
    flex: 1,
    position: "relative",
  },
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
    gridTemplateColumns: "1fr 1.6fr",
    flex: 1,
    overflow: "hidden",
  },
  resultsCol: {
    borderRight: "0.5px solid var(--line)",
    display: "flex",
    flexDirection: "column",
    overflowY: "auto",
  },
  colHead: {
    padding: "8px 14px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
    position: "sticky",
    top: 0,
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
  songTitle: {
    fontSize: "12px",
    color: "var(--txt)",
    fontWeight: 500,
  },
  songMeta: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
  emptyState: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--txt3)",
    fontSize: "12px",
    padding: "40px 20px",
    textAlign: "center",
  },
  errorMsg: {
    padding: "12px 14px",
    fontSize: "12px",
    color: "var(--danger-fg)",
    background: "var(--danger)",
    margin: "8px",
    borderRadius: "6px",
  },
  lyricsCol: {
    display: "flex",
    flexDirection: "column",
    overflow: "hidden",
  },
  lyricsHead: {
    padding: "12px 16px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "var(--bg2)",
  },
  lyricsTitle: {
    fontSize: "13px",
    fontWeight: 600,
    color: "var(--txt)",
  },
  lyricsMeta: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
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
    transition: "opacity 0.2s",
  },
  copyBtnDone: {
    opacity: 0.7,
  },
  lyricsBody: {
    padding: "20px",
    flex: 1,
    overflowY: "auto",
  },
  verseBlock: {
    marginBottom: "20px",
  },
  lyricsLine: {
    fontSize: "13px",
    color: "var(--txt)",
    lineHeight: "1.9",
  },
  noLyrics: {
    color: "var(--txt3)",
    fontSize: "12px",
  },
  emptyLyrics: {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
  },
};
