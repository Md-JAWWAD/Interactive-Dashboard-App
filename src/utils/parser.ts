/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ColumnDefinition, ColumnType, Dataset, FilterState } from '../types';

/**
 * Robustly parses CSV or TSV text into an array of objects.
 * Handles quoted cells with escaped commas.
 */
export function parseCSVOrTSV(text: string): Record<string, any>[] {
  const trimmed = text.trim();
  if (!trimmed) return [];

  // Detect delimiter (tab vs comma vs semicolon)
  const firstLine = trimmed.split('\n')[0] || '';
  let delimiter = ',';
  if (firstLine.includes('\t')) {
    delimiter = '\t';
  } else if (firstLine.includes(';') && !firstLine.includes(',')) {
    delimiter = ';';
  }

  const lines: string[] = [];
  let currentLine = '';
  let insideQuote = false;

  // Split lines respecting quoted line breaks
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (char === '"') {
      insideQuote = !insideQuote;
      currentLine += char;
    } else if (char === '\n' && !insideQuote) {
      lines.push(currentLine);
      currentLine = '';
    } else if (char === '\r') {
      // Skip carriage returns
    } else {
      currentLine += char;
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }

  if (lines.length < 2) return [];

  // Helper to parse a line into tokens under delimiter
  const parseLine = (line: string): string[] => {
    const tokens: string[] = [];
    let token = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        inQuotes = !inQuotes;
        // Keep quote characters or strip them? We can strip bounding double quotes.
      } else if (char === delimiter && !inQuotes) {
        tokens.push(token.trim().replace(/^"|"$/g, ''));
        token = '';
      } else {
        token += char;
      }
    }
    tokens.push(token.trim().replace(/^"|"$/g, ''));
    return tokens;
  };

  const headers = parseLine(lines[0]);
  const rows: Record<string, any>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const tokens = parseLine(lines[i]);
    const row: Record<string, any> = {};

    headers.forEach((header, index) => {
      if (!header) return;
      const originalValue = tokens[index] !== undefined ? tokens[index] : '';
      row[header] = originalValue;
    });

    rows.push(row);
  }

  return rows;
}

/**
 * Attempts to parse pasted content as JSON array.
 */
export function parseJSON(text: string): Record<string, any>[] | null {
  try {
    const parsed = JSON.parse(text.trim());
    if (Array.isArray(parsed)) {
      return parsed;
    }
    if (parsed && typeof parsed === 'object') {
      return [parsed];
    }
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Evaluates types and summarizes bounds for rows.
 */
export function buildColumnsForRows(rows: Record<string, any>[]): ColumnDefinition[] {
  if (rows.length === 0) return [];
  const keys = Object.keys(rows[0]);

  return keys.map((key) => {
    // Collect non-empty values to gauge the type
    const nonNullValues = rows
      .map((r) => r[key])
      .filter((v) => v !== null && v !== undefined && String(v).trim() !== '');

    let detectedType: ColumnType = 'string';

    if (nonNullValues.length > 0) {
      // Test for numeric
      const isNumeric = nonNullValues.every((val) => {
        const num = Number(val);
        return !isNaN(num);
      });

      if (isNumeric) {
        detectedType = 'number';
      } else {
        // Test for date
        const isDate = nonNullValues.every((val) => {
          const timestamp = Date.parse(val);
          // A rudimentary date check - needs to look like a date string and not just a small number like "10"
          return !isNaN(timestamp) && isNaN(Number(val)) && String(val).length > 5;
        });

        if (isDate) {
          detectedType = 'date';
        }
      }
    }

    // Now, cast values in rows to correct types
    rows.forEach((row) => {
      const v = row[key];
      if (v === null || v === undefined || String(v).trim() === '') {
        row[key] = detectedType === 'number' ? null : '';
      } else if (detectedType === 'number') {
        row[key] = Number(v);
      } else if (detectedType === 'date') {
        // Keep string form but normalize if possible
        try {
          const d = new Date(v);
          row[key] = d.toISOString().split('T')[0];
        } catch {
          row[key] = String(v);
        }
      } else {
        row[key] = String(v);
      }
    });

    const colDef: ColumnDefinition = {
      id: key,
      name: key,
      type: detectedType,
    };

    if (detectedType === 'string') {
      const unique = Array.from(new Set(rows.map((r) => String(r[key] || '')).filter(Boolean)));
      colDef.uniqueValues = unique.sort();
    } else if (detectedType === 'number') {
      const nums = rows.map((r) => Number(r[key])).filter((num) => !isNaN(num) && num !== null);
      if (nums.length > 0) {
        colDef.min = Math.min(...nums);
        colDef.max = Math.max(...nums);
      }
    }

    return colDef;
  });
}

/**
 * Applies filters on a list of rows given ColumnDefinitions and FilterState.
 */
export function filterRows(
  rows: Record<string, any>[],
  columns: ColumnDefinition[],
  filterState: FilterState
): Record<string, any>[] {
  return rows.filter((row) => {
    // 1. Text Search matching any field
    if (filterState.search) {
      const query = filterState.search.toLowerCase();
      const matchesSearch = columns.some((col) => {
        const val = row[col.id];
        if (val === null || val === undefined) return false;
        return String(val).toLowerCase().includes(query);
      });
      if (!matchesSearch) return false;
    }

    // 2. Categorical filters
    for (const [colId, selectedValues] of Object.entries(filterState.categoricalFilters)) {
      if (selectedValues && selectedValues.length > 0) {
        const rowVal = String(row[colId] || '');
        if (!selectedValues.includes(rowVal)) {
          return false;
        }
      }
    }

    // 3. Numeric filters
    for (const [colId, bounds] of Object.entries(filterState.numericFilters)) {
      const rowVal = row[colId];
      if (rowVal === null || rowVal === undefined || isNaN(Number(rowVal))) {
        // Row is missing numeric value, so we exclude it if a filter bounds is set
        if (bounds.currentMin > bounds.min || bounds.currentMax < bounds.max) {
          return false;
        }
      } else {
        const num = Number(rowVal);
        if (num < bounds.currentMin || num > bounds.currentMax) {
          return false;
        }
      }
    }

    return true;
  });
}

/**
 * Calculates metrics for a specific column in filtered rows.
 */
export function calculateColumnStats(
  rows: Record<string, any>[],
  colId: string,
  type: ColumnType
): {
  count: number;
  nullCount: number;
  sum?: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
  stdDev?: number;
  uniqueCount?: number;
} {
  const count = rows.length;
  const colValues = rows.map((r) => r[colId]);
  const nullCount = colValues.filter((v) => v === null || v === undefined || String(v).trim() === '').length;

  if (type === 'number') {
    const numbers = colValues
      .map((v) => Number(v))
      .filter((v) => !isNaN(v) && v !== null && v !== undefined);

    if (numbers.length === 0) {
      return { count, nullCount, sum: 0, mean: 0, min: 0, max: 0 };
    }

    const sum = numbers.reduce((acc, curr) => acc + curr, 0);
    const mean = sum / numbers.length;

    // Median
    const sorted = [...numbers].sort((a, b) => a - b);
    const mid = Math.floor(sorted.length / 2);
    const median = sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;

    const min = Math.min(...numbers);
    const max = Math.max(...numbers);

    // Standard deviation
    const variance = numbers.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / numbers.length;
    const stdDev = Math.sqrt(variance);

    return {
      count,
      nullCount,
      sum,
      mean,
      median,
      min,
      max,
      stdDev,
    };
  } else {
    // Strings/Dates: Calculate unique count
    const uniqueVals = Array.from(new Set(colValues.filter((v) => v !== null && v !== undefined && String(v).trim() !== '')));
    return {
      count,
      nullCount,
      uniqueCount: uniqueVals.length,
    };
  }
}
