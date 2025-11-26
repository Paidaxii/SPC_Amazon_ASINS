import * as XLSX from 'xlsx';

export interface LookupResult {
  value: string;
  image?: string;
}

/**
 * Parses a File (Excel or Text) and returns raw 2D string array.
 */
export const parseReferenceFile = (file: File): Promise<string[][]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    const isText = file.type === 'text/plain' || file.name.endsWith('.txt') || file.name.endsWith('.csv');

    reader.onload = (e) => {
      try {
        const data = e.target?.result;
        if (!data) throw new Error("File is empty");

        if (isText && typeof data === 'string') {
          resolve(parseTextData(data));
        } else {
          // Excel parse
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          if (!firstSheetName) throw new Error("No sheets found in Excel file");
          const worksheet = workbook.Sheets[firstSheetName];
          const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as string[][];
          resolve(jsonData);
        }
      } catch (err) {
        reject(err);
      }
    };

    reader.onerror = () => reject(new Error("Failed to read file"));

    if (isText) {
      reader.readAsText(file);
    } else {
      reader.readAsArrayBuffer(file);
    }
  });
};

/**
 * Parses raw text (CSV/TSV style) into 2D array.
 * Handles tabs, commas, or pipes as separators.
 */
export const parseTextData = (text: string): string[][] => {
  return text.split(/\r?\n/).map(line => {
    const trimmed = line.trim();
    if (!trimmed) return [];
    // Try tab first, then comma, then pipe
    if (trimmed.includes('\t')) return trimmed.split('\t');
    if (trimmed.includes(',')) return trimmed.split(',');
    if (trimmed.includes('|')) return trimmed.split('|');
    return trimmed.split(/\s+/); // Fallback to whitespace
  }).filter(row => row.length > 0);
};

/**
 * Creates a Map based on direction.
 * Forward: Col A -> Col B
 * Reverse: Col B -> Col A
 * Always uses the LAST occurrence of the key.
 * Captures Col C as Image URL.
 */
export const createLookupMap = (data: string[][], reverse: boolean = false): Map<string, LookupResult> => {
  const map = new Map<string, LookupResult>();

  data.forEach((row) => {
    if (row.length < 2) return;

    // Col A is index 0, Col B is index 1, Col C is index 2
    const colA = row[0] !== undefined ? String(row[0]).trim() : '';
    const colB = row[1] !== undefined ? String(row[1]).trim() : '';
    const colC = row[2] !== undefined ? String(row[2]).trim() : undefined;

    if (reverse) {
      // Key: ASIN (Col B), Value: SPC (Col A)
      if (colB) map.set(colB, { value: colA, image: colC });
    } else {
      // Key: SPC (Col A), Value: ASIN (Col B)
      if (colA) map.set(colA, { value: colB, image: colC });
    }
  });

  return map;
};
