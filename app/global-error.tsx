"use client";

/** Last-resort boundary for errors in the root layout itself, so it carries its own <html>. */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 12,
          fontFamily: "system-ui, sans-serif",
          background: "#05060e",
          color: "#e8eaf6",
          textAlign: "center",
          padding: 24,
        }}
      >
        <h1 style={{ fontSize: 22, margin: 0 }}>Vantage hit an unexpected error</h1>
        <p style={{ margin: 0, opacity: 0.7 }}>Your server is unaffected. Reload to try again.</p>
        <button
          type="button"
          onClick={reset}
          style={{ padding: "8px 16px", borderRadius: 8, border: 0, background: "#8b5cf6", color: "#fff", cursor: "pointer" }}
        >
          Reload
        </button>
      </body>
    </html>
  );
}
