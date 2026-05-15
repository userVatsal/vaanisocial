// Shared vaani brand styles for auth email templates.
// Body background MUST stay white (#ffffff) — brand accents go inside.

export const main = {
  backgroundColor: "#ffffff",
  fontFamily:
    "'DM Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
  margin: 0,
  padding: 0,
};

export const container = {
  maxWidth: "520px",
  margin: "0 auto",
  padding: "40px 32px",
};

export const wordmark = {
  fontFamily: "'Instrument Serif', Georgia, serif",
  fontSize: "28px",
  color: "#6b21d6",
  letterSpacing: "-0.01em",
  margin: "0 0 32px",
  fontWeight: 400 as const,
};

export const h1 = {
  fontFamily: "'Instrument Serif', Georgia, serif",
  fontSize: "32px",
  fontWeight: 400 as const,
  color: "#0d0b18",
  letterSpacing: "-0.02em",
  lineHeight: "1.2",
  margin: "0 0 20px",
};

export const text = {
  fontSize: "15px",
  color: "#6b6485",
  lineHeight: "1.6",
  margin: "0 0 20px",
};

export const link = {
  color: "#6b21d6",
  textDecoration: "underline",
};

export const button = {
  backgroundColor: "#6b21d6",
  color: "#ffffff",
  fontSize: "15px",
  fontWeight: 500 as const,
  borderRadius: "12px",
  padding: "13px 24px",
  textDecoration: "none",
  display: "inline-block",
  margin: "8px 0 28px",
};

export const codeStyle = {
  fontFamily: "'JetBrains Mono', Courier, monospace",
  fontSize: "26px",
  letterSpacing: "0.2em",
  fontWeight: 600 as const,
  color: "#0d0b18",
  backgroundColor: "#f3f0fb",
  borderRadius: "12px",
  padding: "16px 24px",
  display: "inline-block",
  margin: "0 0 28px",
};

export const footer = {
  fontSize: "13px",
  color: "#a9a3c2",
  lineHeight: "1.5",
  margin: "32px 0 0",
  borderTop: "1px solid #e6e1f5",
  paddingTop: "20px",
};

export const tagline = {
  fontFamily: "'Instrument Serif', Georgia, serif",
  fontSize: "13px",
  fontStyle: "italic" as const,
  color: "#a9a3c2",
  margin: "4px 0 0",
};
