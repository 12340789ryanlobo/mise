/**
 * Parse raw TheMealDB instructions into clean, evenly-sized steps.
 * Handles: \r\n delimited, numbered steps, STEP N headers, long paragraphs.
 */
export function parseSteps(raw: string): string[] {
  if (!raw || !raw.trim()) return [];

  // Normalize line endings
  let text = raw.replace(/\r\n/g, "\n").replace(/\r/g, "\n");

  // Remove standalone "STEP N" or "Step N" headers (they precede the actual content)
  text = text.replace(/^step\s*\d+\s*$/gim, "");

  // Split on newlines first
  let lines = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  // Strip leading step numbers like "1.", "1)", "Step 1:", "Step 1."
  lines = lines.map((l) =>
    l.replace(/^(?:step\s*)?\d+[\.\)\:\-]\s*/i, "").trim()
  ).filter((l) => l.length > 0);

  // If we have very few lines (1-2) but they're very long, split on sentence boundaries
  if (lines.length <= 2 && lines.some((l) => l.length > 300)) {
    const expanded: string[] = [];
    for (const line of lines) {
      // Split on ". " followed by an uppercase letter (sentence boundary)
      const sentences = line.split(/\.\s+(?=[A-Z])/).map((s) => {
        const trimmed = s.trim();
        return trimmed.endsWith(".") ? trimmed : trimmed + ".";
      });

      // Group sentences into chunks of ~1-2 sentences to make reasonable steps
      let current = "";
      for (const sentence of sentences) {
        if (current.length + sentence.length > 250 && current.length > 0) {
          expanded.push(current.trim());
          current = sentence;
        } else {
          current = current ? current + " " + sentence : sentence;
        }
      }
      if (current.trim()) expanded.push(current.trim());
    }
    lines = expanded;
  }

  // Merge very short lines (< 20 chars) with the next line — they're probably fragments
  const merged: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].length < 20 && i + 1 < lines.length) {
      merged.push(lines[i] + " " + lines[i + 1]);
      i++; // skip next
    } else {
      merged.push(lines[i]);
    }
  }

  return merged.filter((l) => l.length > 0);
}
