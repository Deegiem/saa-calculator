// lib/calc/download.ts
// Renders the Ledger element to a JPEG and triggers a download.
// Uses html2canvas (loaded lazily by the Ledger via dynamic import).

export async function downloadSummary(element: HTMLElement): Promise<boolean> {
  try {
    // Wait for fonts to be ready so the Arabic and Latin glyphs render correctly.
    // Without this, the JPG can be captured before Noto Naskh Arabic has loaded,
    // and the صاع glyph falls back to the system Arabic font.
    await document.fonts.ready;

    // Dynamic import keeps html2canvas out of the initial bundle.
    // The Ledger also dynamic-imports this module, so this is the second
    // import point — both resolve to the same cached module.
    const html2canvas = (await import('html2canvas')).default;

    const canvas = await html2canvas(element, {
      // 2× for crisp text on high-DPI screens. The Ledger is ~400px wide
      // on desktop, so the output is ~800px — comfortable to view on a phone.
      scale: 2,

      // JPEG has no alpha channel. Without an explicit background,
      // transparent areas render as black. The Ledger's own background is
      // #0e3b2e; we pass the same color so rounded corners and padding
      // blend cleanly into the JPEG canvas.
      backgroundColor: '#0e3b2e',

      // Keep the capture clean — no scrollbars, no browser chrome.
      useCORS: true,
      logging: false,

      // Capture the whole element, not just the visible viewport.
      // The Ledger is sticky on desktop and can be taller than the viewport
      // if the user has many household rows.
      windowWidth: element.scrollWidth,
      windowHeight: element.scrollHeight,
    });

    // toDataURL with image/jpeg + quality 0.92 gives a good balance
    // between file size and text sharpness.
    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);

    // Create a temporary anchor and click it to trigger the browser download.
    const link = document.createElement('a');
    link.download = `saa-zakatul-fitr-${Date.now()}.jpg`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    return true;
  } catch {
    // Any failure (font load, html2canvas error, canvas taint) returns false.
    // The Ledger shows "Could not download image. Try the copy button instead."
    return false;
  }
}