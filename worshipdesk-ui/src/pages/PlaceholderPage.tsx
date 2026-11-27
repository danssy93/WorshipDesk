interface Props {
  title: string;
  description: string;
}

export default function PlaceholderPage({ title, description }: Props) {
  return (
    <div
      style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        color: "var(--txt3)",
        gap: "8px",
      }}
    >
      <div style={{ fontSize: "14px", fontWeight: 500, color: "var(--txt2)" }}>
        {title}
      </div>
      <div style={{ fontSize: "12px", textAlign: "center", maxWidth: "300px" }}>
        {description}
      </div>
    </div>
  );
}
