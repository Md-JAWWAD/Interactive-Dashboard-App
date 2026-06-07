/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { SAMPLE_DATASETS } from '../data/samples';
import { Dataset, ColumnDefinition, ColumnType } from '../types';
import { parseCSVOrTSV, parseJSON, buildColumnsForRows } from '../utils/parser';
import { FileSpreadsheet, ClipboardList, CheckCircle2, AlertTriangle, Play, Database, FileText } from 'lucide-react';

interface DataImporterProps {
  activeDataset: Dataset;
  onSelectDataset: (dataset: Dataset) => void;
}

export default function DataImporter({ activeDataset, onSelectDataset }: DataImporterProps) {
  const [inputText, setInputText] = useState('');
  const [customName, setCustomName] = useState('My Paste Dataset');
  const [parseError, setParseError] = useState<string | null>(null);
  const [parseSuccessInfo, setParseSuccessInfo] = useState<{ rowCount: number; colCount: number } | null>(null);
  
  // Temporary parsed rows and columns that are being configured
  const [tempRows, setTempRows] = useState<Record<string, any>[]>([]);
  const [tempCols, setTempCols] = useState<ColumnDefinition[]>([]);
  
  const [importMode, setImportMode] = useState<'sample' | 'paste'>('sample');

  const handleSampleSelect = (ds: Dataset) => {
    onSelectDataset(ds);
  };

  const handlePasteParse = () => {
    setParseError(null);
    setParseSuccessInfo(null);
    
    if (!inputText.trim()) {
      setParseError('Please paste some CSV, TSV, or JSON data first.');
      return;
    }

    let parsedRows: Record<string, any>[] = [];
    
    // Attempt parse as JSON
    const jsonParsed = parseJSON(inputText);
    if (jsonParsed) {
      parsedRows = jsonParsed;
    } else {
      // Fallback to CSV / TSV
      parsedRows = parseCSVOrTSV(inputText);
    }

    if (parsedRows.length === 0) {
      setParseError('Failed to parse text. Please ensure it is valid CSV, TSV, or JSON.');
      return;
    }

    const columns = buildColumnsForRows(parsedRows);
    setTempRows(parsedRows);
    setTempCols(columns);
    setParseSuccessInfo({
      rowCount: parsedRows.length,
      colCount: columns.length,
    });
  };

  const handleColTypeChange = (colId: string, newType: ColumnType) => {
    const updatedCols = tempCols.map((col) => {
      if (col.id === colId) {
        return { ...col, type: newType };
      }
      return col;
    });

    // Cast the temp rows values to matching types
    const updatedRows = tempRows.map((row) => {
      const newRow = { ...row };
      const val = newRow[colId];
      if (val === null || val === undefined || String(val).trim() === '') {
        newRow[colId] = newType === 'number' ? null : '';
      } else if (newType === 'number') {
        const num = Number(val);
        newRow[colId] = isNaN(num) ? 0 : num;
      } else {
        newRow[colId] = String(val);
      }
      return newRow;
    });

    // Re-verify min/max and unique values
    updatedCols.forEach((col) => {
      if (col.id === colId) {
        if (newType === 'string') {
          const unique = Array.from(new Set(updatedRows.map((r) => String(r[colId] || '')).filter(Boolean)));
          col.uniqueValues = unique.sort();
          delete col.min;
          delete col.max;
        } else if (newType === 'number') {
          const nums = updatedRows.map((r) => Number(r[colId])).filter((n) => !isNaN(n) && n !== null);
          col.min = nums.length > 0 ? Math.min(...nums) : 0;
          col.max = nums.length > 0 ? Math.max(...nums) : 100;
          delete col.uniqueValues;
        } else {
          delete col.min;
          delete col.max;
          delete col.uniqueValues;
        }
      }
    });

    setTempCols(updatedCols);
    setTempRows(updatedRows);
  };

  const handleApplyCustomDataset = () => {
    if (tempRows.length === 0 || tempCols.length === 0) return;

    const newDataset: Dataset = {
      id: 'custom_' + Date.now(),
      name: customName.trim() || 'Imported Dataset',
      description: `User uploaded dataset with ${tempRows.length} rows and ${tempCols.length} custom-formatted columns.`,
      columns: tempCols,
      rows: tempRows,
      isCustom: true,
    };

    onSelectDataset(newDataset);
    // Reset paste state
    setInputText('');
    setTempRows([]);
    setTempCols([]);
    setParseSuccessInfo(null);
  };

  return (
    <div className="space-y-4">
      {/* Selector tab header */}
      <div className="bg-white border border-slate-200 rounded flex items-center shadow-sm overflow-hidden p-0.5 divide-x divide-slate-100 shrink-0">
        <button
          id="btn-import-sample"
          onClick={() => setImportMode('sample')}
          className={`flex-1 px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            importMode === 'sample'
              ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <Database className="w-3.5 h-3.5" />
          Pre-loaded Samples
        </button>
        <button
          id="btn-import-paste"
          onClick={() => setImportMode('paste')}
          className={`flex-1 px-4 py-2 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            importMode === 'paste'
              ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600 font-bold'
              : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
          }`}
        >
          <ClipboardList className="w-3.5 h-3.5" />
          Paste Custom Data
        </button>
      </div>

      {importMode === 'sample' ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {SAMPLE_DATASETS.map((ds) => {
            const isSelected = activeDataset.id === ds.id;
            return (
              <div
                id={`sample-card-${ds.id}`}
                key={ds.id}
                onClick={() => handleSampleSelect(ds)}
                className={`flex flex-col justify-between p-4 rounded border transition-all cursor-pointer select-none ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-400 hover:shadow-xs'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="p-1.5 bg-slate-100 rounded text-slate-700">
                      <FileSpreadsheet className="w-4 h-4" />
                    </span>
                    {isSelected && (
                      <span className="text-[9px] bg-blue-600 text-white font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                        Active
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-slate-800 text-sm">{ds.name}</h3>
                  <p className="text-[10px] text-mono text-slate-400 font-bold font-mono mt-1">
                    {ds.rows.length} ROWS • {ds.columns.length} COLS
                  </p>
                  <p className="text-xs text-slate-500 mt-2.5 leading-relaxed">
                    {ds.description}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-slate-150 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-slate-400 truncate max-w-[70%]">
                    Headers: {ds.columns.map((c) => c.name).slice(0, 2).join(', ')}...
                  </span>
                  {!isSelected && (
                    <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider inline-flex items-center gap-1">
                      LOAD <Play className="w-2 h-2" />
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Input Form Column */}
            <div className="bg-white p-4 rounded border border-slate-200 space-y-4 shadow-sm">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                  Dataset Label / Name
                </label>
                <input
                  id="custom-name-input"
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="e.g., Marketing Performance"
                  className="w-full text-xs px-3 py-1.5 rounded border border-slate-250 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Tabular Raw Data (CSV / JSON Array)
                  </label>
                  <span className="text-[10px] font-mono text-slate-400">Auto-detects lines</span>
                </div>
                <textarea
                  id="custom-text-input"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Region,Units,Revenue,Date&#10;North,12,360,2026-06-01&#10;South,8,240,2026-06-02&#10;West,15,450,2026-06-03"
                  className="w-full h-56 text-xs font-mono p-2 bg-slate-50 rounded border border-slate-250 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
                />
              </div>

              <div className="flex justify-between items-center">
                <button
                  id="btn-parse-data"
                  onClick={handlePasteParse}
                  className="px-3 py-1.5 bg-blue-600 border border-blue-600 text-white rounded text-[11px] font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Play className="w-3 h-3" />
                  Parse Data Fields
                </button>
                {parseSuccessInfo && (
                  <span className="text-[10px] font-mono text-green-700 flex items-center gap-1 bg-green-50 px-2 py-0.5 rounded border border-green-200">
                    <CheckCircle2 className="w-3 h-3" /> {parseSuccessInfo.rowCount} rows, {parseSuccessInfo.colCount} cols
                  </span>
                )}
              </div>

              {parseError && (
                <div className="p-2.5 bg-amber-50 rounded border border-amber-205 flex gap-2 text-xs text-amber-800">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{parseError}</span>
                </div>
              )}
            </div>

            {/* Analysis & Verification Column */}
            <div className="bg-white p-4 rounded border border-slate-200 flex flex-col justify-between shadow-sm">
              <div>
                <h3 className="font-bold text-slate-750 text-xs mb-1 uppercase tracking-wider">
                  Override Column Types
                </h3>
                <p className="text-xs text-slate-500 mb-3">
                  Check if our parser auto-detected columns correctly. Change types to filter/render charts properly.
                </p>

                {tempCols.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 border rounded border-dashed border-slate-250 bg-slate-50/50">
                    <ClipboardList className="w-8 h-8 text-slate-300 mb-1.5 animate-pulse" />
                    <span className="text-[11px] text-slate-400 text-center px-4">
                      Paste CSV/JSON data in the editor and click "Parse Data Fields" above to preview.
                    </span>
                  </div>
                ) : (
                  <div className="max-h-72 overflow-y-auto border border-slate-200 rounded divide-y divide-slate-150">
                    {tempCols.map((col) => {
                      const sampleVals = tempRows.slice(0, 3).map((r) => String(r[col.id] ?? ''));
                      
                      return (
                        <div key={col.id} className="p-2 flex items-center justify-between text-xs hover:bg-slate-50">
                          <div className="space-y-0.5 max-w-[60%]">
                            <span className="font-bold text-slate-750 block truncate font-mono text-[11px]">{col.name}</span>
                            <span className="text-[10px] text-slate-400 truncate block">
                              Samples: {sampleVals.join(', ')}
                            </span>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <span className="text-[9px] font-bold text-slate-400 uppercase">Type:</span>
                            <select
                              id={`select-col-type-${col.id}`}
                              value={col.type}
                              onChange={(e) => handleColTypeChange(col.id, e.target.value as ColumnType)}
                              className="px-1.5 py-1 bg-white border border-slate-250 rounded text-[11px] text-slate-800 font-bold focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                            >
                              <option value="string">Category</option>
                              <option value="number">Metric</option>
                              <option value="date">Date</option>
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {tempRows.length > 0 && (
                <div className="mt-4 pt-3 border-t border-slate-200 flex items-center justify-between">
                  <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest font-mono">
                    System Ready
                  </div>
                  <button
                    id="btn-apply-dataset"
                    onClick={handleApplyCustomDataset}
                    className="px-3 py-1.5 bg-blue-600 border border-blue-600 text-white rounded text-[11px] font-bold uppercase tracking-wider hover:bg-blue-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Import and Set Active
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick paste helper hints */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-500 bg-slate-50 border border-slate-200 p-4 rounded">
            <div>
              <h4 className="font-bold text-slate-700 uppercase tracking-widest text-[10px] mb-1 flex items-center gap-1">
                <FileText className="w-3.5 h-3.5 text-blue-600" /> CSV / TSV Format
              </h4>
              <p className="leading-relaxed text-[11px]">
                Standard values separated by commas or tabs. The first row must contain columns names (e.g. <code>Date,Region,Expense</code>). Each line represents a single record.
              </p>
            </div>
            <div>
              <h4 className="font-bold text-slate-700 uppercase tracking-widest text-[10px] mb-1 flex items-center gap-1">
                <ClipboardList className="w-3.5 h-3.5 text-blue-600" /> JSON Array of Objects
              </h4>
              <p className="leading-relaxed text-[11px]">
                A valid JSON list of items representing tables rows: e.g. <code>{"[{\"Year\": 2026, \"ROI\": 45}, {\"Year\": 2027, \"ROI\": 68}]"}</code>.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
