import { useState, useEffect, useRef } from "react";
import {
  IconSettings,
  IconCheck,
  IconUpload,
  IconX,
} from "@tabler/icons-react";

export default function SettingsPage() {
  const [churchName, setChurchName] = useState("");
  const [city, setCity] = useState("");
  const [logo, setLogo] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setChurchName(localStorage.getItem("wd-church-name") || "");
    setCity(localStorage.getItem("wd-city") || "");
    setLogo(localStorage.getItem("wd-church-logo") || null);
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Logo must be under 2MB");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setLogo(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setLogo(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleSave = () => {
    localStorage.setItem("wd-church-name", churchName.trim());
    localStorage.setItem("wd-city", city.trim());
    if (logo) {
      localStorage.setItem("wd-church-logo", logo);
    } else {
      localStorage.removeItem("wd-church-logo");
    }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    window.dispatchEvent(new Event("wd-settings-changed"));
  };

  return (
    <div style={s.root}>
      <div style={s.topbar}>
        <IconSettings size={16} style={{ color: "var(--accent-fg)" }} />
        <span style={s.title}>Settings</span>
      </div>

      <div style={s.body}>
        <div style={s.card}>
          <div style={s.cardTitle}>Church Information</div>
          <div style={s.cardSub}>Displayed in the sidebar and footer</div>

          {/* Logo upload */}
          <div style={s.field}>
            <label style={s.label}>Church Logo</label>
            <div style={s.logoWrap}>
              {logo ? (
                <div style={s.logoPreviewWrap}>
                  <img src={logo} alt="Church logo" style={s.logoPreview} />
                  <button
                    style={s.removeLogoBtn}
                    onClick={handleRemoveLogo}
                    title="Remove logo"
                  >
                    <IconX size={12} />
                  </button>
                </div>
              ) : (
                <div
                  style={s.logoEmpty}
                  onClick={() => fileRef.current?.click()}
                >
                  <IconUpload
                    size={20}
                    style={{ color: "var(--txt3)", marginBottom: "6px" }}
                  />
                  <div style={s.logoEmptyText}>Click to upload logo</div>
                  <div style={s.logoEmptyHint}>PNG, JPG · Max 2MB</div>
                </div>
              )}
              {!logo && (
                <button
                  style={s.uploadBtn}
                  onClick={() => fileRef.current?.click()}
                >
                  <IconUpload size={13} /> Choose file
                </button>
              )}
            </div>
            <input
              ref={fileRef}
              type="file"
              accept=".png,.jpg,.jpeg,.svg,.webp"
              onChange={handleLogoChange}
              style={{ display: "none" }}
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>Church Name</label>
            <input
              style={s.input}
              value={churchName}
              onChange={(e) => setChurchName(e.target.value)}
              placeholder="e.g. Church of God Mission"
            />
          </div>

          <div style={s.field}>
            <label style={s.label}>City</label>
            <input
              style={s.input}
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="e.g. Lagos"
            />
          </div>

          {saved && (
            <div style={s.successMsg}>
              <IconCheck size={13} /> Settings saved
            </div>
          )}

          <button style={s.saveBtn} onClick={handleSave}>
            Save Settings
          </button>
        </div>

        <div style={s.card}>
          <div style={s.cardTitle}>About WorshipDesk</div>
          <div style={s.cardSub}>Version information</div>
          <div style={s.infoRow}>
            <span style={s.infoLabel}>Version</span>
            <span style={s.infoValue}>1.0.0</span>
          </div>
          <div style={s.infoRow}>
            <span style={s.infoLabel}>Database</span>
            <span style={s.infoValue}>SQLite · Local</span>
          </div>
          <div style={s.infoRow}>
            <span style={s.infoLabel}>Backend</span>
            <span style={s.infoValue}>NestJS · Port 3000</span>
          </div>
          <div style={s.infoRow}>
            <span style={s.infoLabel}>Frontend</span>
            <span style={s.infoValue}>React + Vite · Port 5173</span>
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
  body: {
    flex: 1,
    overflowY: "auto",
    padding: "24px",
    display: "flex",
    flexDirection: "column",
    gap: "16px",
  },
  card: {
    background: "var(--bg2)",
    border: "0.5px solid var(--line)",
    borderRadius: "10px",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
    gap: "14px",
    maxWidth: "480px",
  },
  cardTitle: { fontSize: "13px", fontWeight: 600, color: "var(--txt)" },
  cardSub: { fontSize: "11px", color: "var(--txt3)", marginTop: "-8px" },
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
  logoWrap: { display: "flex", flexDirection: "column", gap: "8px" },
  logoPreviewWrap: { position: "relative", width: "80px", height: "80px" },
  logoPreview: {
    width: "80px",
    height: "80px",
    objectFit: "contain",
    borderRadius: "8px",
    border: "0.5px solid var(--line)",
    background: "var(--bg3)",
    padding: "4px",
  },
  removeLogoBtn: {
    position: "absolute",
    top: "-6px",
    right: "-6px",
    width: "18px",
    height: "18px",
    borderRadius: "50%",
    background: "var(--danger-fg)",
    border: "none",
    color: "#fff",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  logoEmpty: {
    width: "80px",
    height: "80px",
    borderRadius: "8px",
    border: "1px dashed var(--line)",
    background: "var(--bg3)",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
  },
  logoEmptyText: { fontSize: "9px", color: "var(--txt3)", textAlign: "center" },
  logoEmptyHint: { fontSize: "9px", color: "var(--txt3)", marginTop: "2px" },
  uploadBtn: {
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    color: "var(--txt2)",
    borderRadius: "6px",
    padding: "6px 12px",
    fontSize: "11px",
    display: "flex",
    alignItems: "center",
    gap: "5px",
    cursor: "pointer",
    alignSelf: "flex-start",
  },
  successMsg: {
    background: "var(--sel)",
    color: "var(--accent-fg)",
    fontSize: "12px",
    borderRadius: "6px",
    padding: "8px 12px",
    border: "0.5px solid var(--sel-border)",
    display: "flex",
    alignItems: "center",
    gap: "6px",
  },
  saveBtn: {
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    color: "var(--accent-fg)",
    borderRadius: "7px",
    padding: "8px 20px",
    fontSize: "12px",
    fontWeight: 500,
    cursor: "pointer",
    alignSelf: "flex-start",
  },
  infoRow: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "6px 0",
    borderBottom: "0.5px solid var(--line)",
  },
  infoLabel: { fontSize: "11px", color: "var(--txt3)" },
  infoValue: { fontSize: "11px", color: "var(--txt)" },
};
