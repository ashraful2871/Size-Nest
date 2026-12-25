export const safeParse = (value: string | null) => {
  if (!value) {
    return null;
  }
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

export function parseSpreadsheet(text: string): string[][] {
  const lines = text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter((line) => line.trim() !== "");

  const grid = lines.map((line) => {
    const separator = line.includes("\t") ? "\t" : ",";
    return line.split(separator).map((cell) => cell.trim());
  });

  const width = Math.max(0, ...grid.map((row) => row.length));
  return grid.map((row) => [...row, ...Array(width - row.length).fill("")]);
}
