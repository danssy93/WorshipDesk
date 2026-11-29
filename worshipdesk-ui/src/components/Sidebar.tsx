import { useState, useEffect } from "react";
import {
  IconMusic,
  IconWaveSine,
  IconBook,
  IconPresentation,
  IconPlus,
  IconSettings,
  IconBuildingChurch,
  IconSun,
  IconMoon,
  IconUpload,
} from "@tabler/icons-react";

interface Props {
  active: string;
  onNavigate: (page: string) => void;
  theme: "dark" | "light";
  onToggleTheme: () => void;
}

const navItems = [
  { id: "songs", label: "Songs", icon: IconMusic, section: "Main" },
  {
    id: "recognition",
    label: "Recognition",
    icon: IconWaveSine,
    section: "Main",
  },
  { id: "bible", label: "Bible", icon: IconBook, section: "Tools" },
  {
    id: "projection",
    label: "Projection",
    icon: IconPresentation,
    section: "Tools",
  },
  { id: "add-song", label: "Add Song", icon: IconPlus, section: "Admin" },
  { id: "import", label: "Import Songs", icon: IconUpload, section: "Admin" },
  { id: "settings", label: "Settings", icon: IconSettings, section: "Admin" },
];

const sections = ["Main", "Tools", "Admin"];

export default function Sidebar({
  active,
  onNavigate,
  theme,
  onToggleTheme,
}: Props) {
  const [churchName, setChurchName] = useState(
    localStorage.getItem("wd-church-name") || "My Church",
  );
  const [city, setCity] = useState(localStorage.getItem("wd-city") || "Lagos");

  const [logo, setLogo] = useState<string | null>(
    localStorage.getItem("wd-church-logo") || null,
  );
  useEffect(() => {
    const handler = () => {
      setChurchName(localStorage.getItem("wd-church-name") || "My Church");
      setCity(localStorage.getItem("wd-city") || "Lagos");
      setLogo(localStorage.getItem("wd-church-logo") || null);
    };
    window.addEventListener("wd-settings-changed", handler);
    return () => window.removeEventListener("wd-settings-changed", handler);
  }, []);

  return (
    <aside style={styles.sidebar}>
      <div style={styles.logoRow}>
        <div style={styles.logoLeft}>
          {logo ? (
            <img src={logo} alt="logo" style={styles.logoImg} />
          ) : (
            <div style={styles.logoIcon}>⛪</div>
          )}
          <div>
            <div style={styles.logoName}>WorshipDesk</div>
            <div style={styles.logoSub}>Media operator console</div>
          </div>
        </div>
        <button
          style={styles.toggleBtn}
          onClick={onToggleTheme}
          title="Toggle theme"
        >
          {theme === "dark" ? <IconSun size={15} /> : <IconMoon size={15} />}
        </button>
      </div>

      <nav style={styles.nav}>
        {sections.map((section) => (
          <div key={section}>
            <div style={styles.sectionLabel}>{section}</div>
            {navItems
              .filter((i) => i.section === section)
              .map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <div
                    key={item.id}
                    style={{
                      ...styles.navItem,
                      ...(isActive ? styles.navItemActive : {}),
                    }}
                    onClick={() => onNavigate(item.id)}
                  >
                    <Icon size={15} />
                    <span>{item.label}</span>
                    {item.id === "songs" && <span style={styles.liveDot} />}
                  </div>
                );
              })}
          </div>
        ))}
      </nav>

      <div style={styles.churchInfo}>
        <div style={styles.churchRow}>
          <IconBuildingChurch size={12} />
          <span style={styles.churchName}>{churchName}</span>
        </div>
        <div style={styles.churchLib}>{city} · Local library</div>
      </div>
    </aside>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    background: "var(--bg2)",
    borderRight: "0.5px solid var(--line)",
    display: "flex",
    flexDirection: "column",
    width: "220px",
    flexShrink: 0,
  },
  logoRow: {
    padding: "16px 14px 12px",
    borderBottom: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
  },
  logoName: {
    fontSize: "14px",
    fontWeight: 600,
    color: "var(--txt)",
  },
  logoSub: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
  toggleBtn: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    background: "var(--bg3)",
    border: "0.5px solid var(--line)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "var(--txt2)",
    cursor: "pointer",
  },
  nav: {
    padding: "10px 8px",
    flex: 1,
    overflowY: "auto",
  },
  sectionLabel: {
    fontSize: "10px",
    color: "var(--txt3)",
    textTransform: "uppercase",
    letterSpacing: "0.8px",
    padding: "10px 8px 4px",
  },
  navItem: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    padding: "7px 10px",
    borderRadius: "6px",
    fontSize: "12px",
    color: "var(--txt2)",
    cursor: "pointer",
    marginBottom: "1px",
    transition: "background 0.15s",
  },
  navItemActive: {
    background: "var(--sel)",
    color: "var(--txt)",
    borderLeft: "2px solid var(--sel-border)",
  },
  liveDot: {
    width: "6px",
    height: "6px",
    borderRadius: "50%",
    background: "var(--accent-fg)",
    marginLeft: "auto",
  },
  churchInfo: {
    padding: "10px 14px",
    borderTop: "0.5px solid var(--line)",
  },
  churchRow: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    color: "var(--txt3)",
  },
  churchName: {
    fontSize: "11px",
    color: "var(--txt3)",
  },
  churchLib: {
    fontSize: "10px",
    color: "var(--txt3)",
    marginTop: "2px",
  },
  logoLeft: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },
  logoImg: {
    width: "28px",
    height: "28px",
    objectFit: "contain",
    borderRadius: "6px",
  },
  logoIcon: {
    width: "28px",
    height: "28px",
    borderRadius: "6px",
    background: "var(--accent-bg)",
    border: "0.5px solid var(--accent-border)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "14px",
  },
};
