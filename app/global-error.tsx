"use client";

// Replaces the whole page when the layout itself fails, so it brings its own styles.
export default function GlobalError({ retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, padding: "15vh 20px", font: "500 17px/1.6 system-ui, sans-serif", color: "#2A1C18", background: "#FFFFFF" }}>
        <title>Something went wrong | NihoLearn</title>
        <main role="alert" style={{ maxWidth: 480, margin: "0 auto" }}>
          <h1 style={{ fontSize: 28, lineHeight: 1.2 }}>NihoLearn did not load</h1>
          <p>Our server did not answer. Your saved answers are safe.</p>
          <button
            type="button"
            onClick={retry}
            style={{ minHeight: 52, padding: "0 24px", border: 0, borderRadius: 10, font: "700 17px system-ui, sans-serif", color: "#FFFFFF", background: "#4B2A20", cursor: "pointer" }}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
