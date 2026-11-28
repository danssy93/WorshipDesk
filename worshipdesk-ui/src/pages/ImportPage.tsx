import { useState, useRef } from "react";
import {
  IconUpload,
  IconFileTypeCsv,
  IconFileTypeXml,
  IconBraces,
  IconCheck,
  IconAlertTriangle,
} from "@tabler/icons-react";
import api from "../services/api";

type ImportType = "json" | "csv" | "openlyrics";

interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

const TABS: {
  id: ImportType;
  label: string;
  icon: any;
  ext: string;
  description: string;
}[] = [
  {
    id: "json",
    label: "JSON",
    icon: IconBraces,
    ext: ".json",
    description:
      "Import from a WorshipDesk JSON file or any JSON array of songs.",
  },
  {
    id: "csv",
    label: "CSV / Excel",
    icon: IconFileTypeCsv,
    ext: ".csv",
    description:
      "Import from a spreadsheet exported as CSV. Columns: title, artist, composer, lyrics, copyrightStatus, language.",
  },
  {
    id: "openlyrics",
    label: "OpenLyrics XML",
    icon: IconFileTypeXml,
    ext: ".xml",
    description:
      "Import from OpenLyrics XML format. Supported by EasyWorship, OpenLP, and other worship software.",
  },
];

const JSON_TEMPLATE = JSON.stringify(
  {
    songs: [
      {
        title: "Song Title",
        artist: "Artist Name",
        composer: "Composer Name",
        alternativeTitles: "Other Name, Another Name",
        lyrics:
          "Verse 1 line 1\nVerse 1 line 2\n\nChorus line 1\nChorus line 2",
        copyrightStatus: "public-domain",
        lyricsSource: "Manual",
        language: "English",
        published: true,
      },
    ],
  },
  null,
  2,
);

const CSV_TEMPLATE = `title,artist,composer,lyrics,copyrightStatus,language,published
Amazing Grace,John Newton,John Newton,"Amazing grace how sweet the sound\nThat saved a wretch like me",public-domain,English,true
Way Maker,Sinach,Osinachi Kalu,"You are here moving in our midst\nI worship You",permission-granted,English,true`;

export default function ImportPage({
  onImportDone,
}: {
  onImportDone?: () => void;
}) {
  const [activeTab, setActiveTab] = useState<ImportType>("json");
  const [jsonText, setJsonText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const activeTabInfo = TABS.find((t) => t.id === activeTab)!;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
    setResult(null);
    setError("");
  };

  const handleImport = async () => {
    setLoading(true);
    setResult(null);
    setError("");

    try {
      let res: any;

      if (activeTab === "json") {
        if (!jsonText.trim()) {
          setError("Paste your JSON content first.");
          setLoading(false);
          return;
        }
        let parsed: any;
        try {
          parsed = JSON.parse(jsonText);
        } catch {
          setError("Invalid JSON. Check your format and try again.");
          setLoading(false);
          return;
        }
        const songs = Array.isArray(parsed) ? parsed : parsed.songs;
        if (!songs || !Array.isArray(songs)) {
          setError(
            'JSON must contain a "songs" array or be an array of songs.',
          );
          setLoading(false);
          return;
        }
        res = await api.post("/songs/import/json", { songs });
      } else {
        if (!file) {
          setError("Please select a file first.");
          setLoading(false);
          return;
        }
        const form = new FormData();
        form.append("file", file);
        const endpoint =
          activeTab === "csv"
            ? "/songs/import/csv"
            : "/songs/import/openlyrics";
        res = await api.post(endpoint, form, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      }

      setResult(res.data);
      setJsonText("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
      if (onImportDone) onImportDone();
    } catch (e: any) {
      setError(
        e?.response?.data?.message ||
          "Import failed. Check the backend is running.",
      );
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const content = activeTab === "json" ? JSON_TEMPLATE : CSV_TEMPLATE;
    const type = activeTab === "json" ? "application/json" : "text/csv";
    const ext = activeTab === "json" ? "json" : "csv";
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `worshipdesk-import-template.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={styles.root}>
      <div style={styles.topbar}>
        <IconUpload size={16} style={{ color: "var(--accent-fg)" }} />
        <span style={styles.title}>Import Songs</span>
      </div>

      <div style={styles.body}>
        {/* Tabs */}
        <div style={styles.tabs}>
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <div
                key={tab.id}
                style={{
                  ...styles.tab,
                  ...(activeTab === tab.id ? styles.tabActive : {}),
                }}
                onClick={() => {
                  setActiveTab(tab.id);
                  setResult(null);
                  setError("");
                  setFile(null);
                  setJsonText("");
                }}
              >
                <Icon size={14} />
                {tab.label}
              </div>
            );
          })}
        </div>

        <div style={styles.card}>
          {/* Description */}
          <div style={styles.description}>{activeTabInfo.description}</div>

          {/* JSON input */}
          {activeTab === "json" && (
            <div style={styles.field}>
              <div style={styles.fieldHeader}>
                <label style={styles.label}>Paste JSON content</label>
                <button style={styles.templateBtn} onClick={downloadTemplate}>
                  Download template
                </button>
              </div>
              <textarea
                style={styles.textarea}
                value={jsonText}
                onChange={(e) => setJsonText(e.target.value)}
                placeholder={JSON_TEMPLATE}
                rows={16}
                spellCheck={false}
              />
            </div>
          )}

          {/* File upload for CSV and OpenLyrics */}
          {(activeTab === "csv" || activeTab === "openlyrics") && (
            <div style={styles.field}>
              <div style={styles.fieldHeader}>
                <label style={styles.label}>
                  Select {activeTab === "csv" ? "CSV" : "XML"} file
                </label>
                {activeTab === "csv" && (
                  <button style={styles.templateBtn} onClick={downloadTemplate}>
                    Download CSV template
                  </button>
                )}
              </div>

              <div
                style={styles.dropzone}
                onClick={() => fileRef.current?.click()}
              >
                <IconUpload
                  size={24}
                  style={{ color: "var(--txt3)", marginBottom: "8px" }}
                />
                {file ? (
                  <div style={styles.fileName}>{file.name}</div>
                ) : (
                  <>
                    <div style={styles.dropText}>Click to select file</div>
                    <div style={styles.dropHint}>
                      {activeTab === "csv"
                        ? ".csv files only"
                        : ".xml files only"}
                    </div>
                  </>
                )}
              </div>
              <input
                ref={fileRef}
                type="file"
                accept={activeTabInfo.ext}
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
            </div>
          )}

          {/* EasyWorship note */}
          {activeTab === "openlyrics" && (
            <div style={styles.infoBox}>
              <strong>Using EasyWorship?</strong> Go to File → Export → Export
              Songs → select OpenLyrics format → save the .xml file → import it
              here.
              <br />
              <br />
              <strong>Using OpenLP?</strong> Go to File → Export → Song Export
              Wizard → select OpenLyrics → import the exported file here.
            </div>
          )}

          {/* Error */}
          {error && (
            <div style={styles.errorMsg}>
              <IconAlertTriangle size={13} /> {error}
            </div>
          )}

          {/* Result */}
          {result && (
            <div style={styles.resultBox}>
              <div style={styles.resultRow}>
                <IconCheck size={14} style={{ color: "var(--accent-fg)" }} />
                <span style={styles.resultImported}>
                  {result.imported} song{result.imported !== 1 ? "s" : ""}{" "}
                  imported successfully
                </span>
              </div>
              {result.skipped > 0 && (
                <div style={styles.resultSkipped}>
                  {result.skipped} skipped (duplicates or missing data)
                </div>
              )}
              {result.errors.length > 0 && (
                <div style={styles.resultErrors}>
                  <div style={styles.errorsLabel}>Details:</div>
                  {result.errors.map((e, i) => (
                    <div key={i} style={styles.errorLine}>
                      • {e}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Import button */}
          <button
            style={{
              ...styles.importBtn,
              ...(loading ? styles.importBtnDisabled : {}),
            }}
            onClick={handleImport}
            disabled={loading}
          >
            <IconUpload size={14} />
            {loading ? "Importing…" : `Import ${activeTabInfo.label}`}
          </button>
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
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  tabs: { display: "flex", gap: "4px" },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    padding: "7px 14px",
    borderRadius: "7px",
    fontSize: "12px",
    color: "var(--txt2)",
    cursor: "pointer",
    background: "var(--bg2)",
    border: "0.5px solid var(--line)",
    transition: "all 0.15s",
  },
  tabActive: {
    background: "var(--sel)",
    color: "var(--txt)",
    borderColor: "var(--sel-border)",
  },
  card: {
    background: "var(--bg2)",
    border: "0.5px solid var(--line)",
    borderRadius: "10px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
    maxWidth: "720px",
  },
  description: { fontSize: "12px", color: "var(--txt2)", lineHeight: 1.6 },
  field: { display: "flex", flexDirection: "column", gap: "8px" },
  fieldHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  label: { fontSize: "11px", color: "var(--txt2)", fontWeight: 500 },
  templateBtn: {
    background: "transparent",
    border: "0.5px solid var(--line)",
    color: "var(--txt3)",
    borderRadius: "5px",
    padding: "3px 8px",
    fontSize: "10px",
    cursor: "pointer",
  },
  textarea: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "7px",
    padding: "12px",
    fontSize: "11px",
    color: "var(--txt)",
    outline: "none",
    resize: "vertical",
    lineHeight: 1.7,
    fontFamily: "monospace",
  },
  dropzone: {
    background: "var(--bg3)",
    border: "1px dashed var(--line)",
    borderRadius: "8px",
    padding: "32px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    transition: "border-color 0.15s",
  },
  fileName: { fontSize: "12px", color: "var(--accent-fg)", fontWeight: 500 },
  dropText: { fontSize: "12px", color: "var(--txt2)" },
  dropHint: { fontSize: "10px", color: "var(--txt3)", marginTop: "4px" },
  infoBox: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    borderRadius: "7px",
    padding: "12px",
    fontSize: "11px",
    color: "var(--txt2)",
    lineHeight: 1.7,
  },
  errorMsg: {
    background: "var(--danger)",
    color: "var(--danger-fg)",
    fontSize: "12px",
    borderRadius: "6px",
    padding: "10px 12px",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  resultBox: {
    background: "var(--sel)",
    border: "0.5px solid var(--sel-border)",
    borderRadius: "7px",
    padding: "14px",
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  resultRow: { display: "flex", alignItems: "center", gap: "6px" },
  resultImported: { fontSize: "13px", color: "var(--txt)", fontWeight: 500 },
  resultSkipped: { fontSize: "11px", color: "var(--txt2)" },
  resultErrors: {
    display: "flex",
    flexDirection: "column",
    gap: "3px",
    marginTop: "4px",
  },
  errorsLabel: {
    fontSize: "10px",
    color: "var(--txt3)",
    textTransform: "uppercase",
    letterSpacing: "0.6px",
  },
  errorLine: { fontSize: "11px", color: "var(--txt2)" },
  importBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "7px",
    padding: "10px 20px",
    fontSize: "12px",
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
    gap: "6px",
    cursor: "pointer",
    alignSelf: "flex-start",
  },
  importBtnDisabled: { opacity: 0.5, cursor: "not-allowed" },
};
