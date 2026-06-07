/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { ColumnDefinition } from '../types';
import { LayoutGrid, Download, RefreshCw, Calculator } from 'lucide-react';

interface PivotTableProps {
  columns: ColumnDefinition[];
  rows: Record<string, any>[];
}

type AggType = 'sum' | 'mean' | 'count' | 'min' | 'max';

export default function PivotTable({ columns, rows }: PivotTableProps) {
  const categoricalCols = columns.filter((col) => col.type === 'string');
  const numericCols = columns.filter((col) => col.type === 'number');

  // Pivot states with baseline defaults
  const [rowField, setRowField] = useState<string>(categoricalCols[0]?.id || '');
  const [colField, setColField] = useState<string>(categoricalCols[1]?.id || categoricalCols[0]?.id || '');
  const [aggMetric, setAggMetric] = useState<string>(numericCols[0]?.id || '');
  const [aggType, setAggType] = useState<AggType>('sum');

  // Trigger quick swap of row / column selections
  const handleSwapAxis = () => {
    const temp = rowField;
    setRowField(colField);
    setColField(temp);
  };

  // Compute Pivot Matrices
  const pivotResults = useMemo(() => {
    if (rows.length === 0 || !rowField || !colField || !aggMetric) {
      return { rowKeys: [], colKeys: [], grid: {}, rowTotals: {}, colTotals: {}, grandTotal: 0 };
    }

    // 1. Collect unique keys for Rows & Columns
    const rowKeysSet = new Set<string>();
    const colKeysSet = new Set<string>();

    rows.forEach((row) => {
      const rfVal = String(row[rowField] !== null && row[rowField] !== undefined ? row[rowField] : '(empty)');
      const cfVal = String(row[colField] !== null && row[colField] !== undefined ? row[colField] : '(empty)');
      rowKeysSet.add(rfVal);
      colKeysSet.add(cfVal);
    });

    const rowKeys = Array.from(rowKeysSet).sort();
    const colKeys = Array.from(colKeysSet).sort();

    // 2. Aggregate data into a multi-key map: grid[rowVal][colVal] = [values]
    const rawGrid: Record<string, Record<string, number[]>> = {};
    
    rowKeys.forEach((rk) => {
      rawGrid[rk] = {};
      colKeys.forEach((ck) => {
        rawGrid[rk][ck] = [];
      });
    });

    rows.forEach((row) => {
      const rfVal = String(row[rowField] !== null && row[rowField] !== undefined ? row[rowField] : '(empty)');
      const cfVal = String(row[colField] !== null && row[colField] !== undefined ? row[colField] : '(empty)');
      const metricVal = Number(row[aggMetric]);

      if (!isNaN(metricVal) && rawGrid[rfVal] && rawGrid[rfVal][cfVal]) {
        rawGrid[rfVal][cfVal].push(metricVal);
      }
    });

    // Helper aggregator
    const computeAgg = (nums: number[], method: AggType): number => {
      if (nums.length === 0) return 0;
      switch (method) {
        case 'sum':
          return nums.reduce((a, b) => a + b, 0);
        case 'mean':
          return nums.reduce((a, b) => a + b, 0) / nums.length;
        case 'count':
          return nums.length;
        case 'min':
          return Math.min(...nums);
        case 'max':
          return Math.max(...nums);
        default:
          return 0;
      }
    };

    // 3. Compute active aggregated grid
    const grid: Record<string, Record<string, number>> = {};
    const rowTotals: Record<string, number> = {};
    const colTotals: Record<string, number> = {};
    
    // Rows list for aggregate totals
    const rowValueLists: Record<string, number[]> = {};
    const colValueLists: Record<string, number[]> = {};
    const grandValueList: number[] = [];

    rowKeys.forEach((rk) => {
      grid[rk] = {};
      rowValueLists[rk] = [];

      colKeys.forEach((ck) => {
        if (!colValueLists[ck]) colValueLists[ck] = [];
        
        const cellNumbers = rawGrid[rk][ck];
        const val = computeAgg(cellNumbers, aggType);
        
        grid[rk][ck] = val;

        // Collect elements for overall margins
        if (aggType === 'count') {
          rowValueLists[rk].push(...cellNumbers);
          colValueLists[ck].push(...cellNumbers);
          grandValueList.push(...cellNumbers);
        } else {
          // For sum, min, max, average we store cell-level outcomes to recalculate aggregates cleanly
          if (cellNumbers.length > 0) {
            rowValueLists[rk].push(...cellNumbers);
            colValueLists[ck].push(...cellNumbers);
            grandValueList.push(...cellNumbers);
          }
        }
      });

      rowTotals[rk] = computeAgg(rowValueLists[rk], aggType);
    });

    colKeys.forEach((ck) => {
      colTotals[ck] = computeAgg(colValueLists[ck], aggType);
    });

    const grandTotal = computeAgg(grandValueList, aggType);

    return {
      rowKeys,
      colKeys,
      grid,
      rowTotals,
      colTotals,
      grandTotal,
    };
  }, [rows, rowField, colField, aggMetric, aggType]);

  const { rowKeys, colKeys, grid, rowTotals, colTotals, grandTotal } = pivotResults;

  return (
    <div className="space-y-4">
      {/* Parameter Control Panel */}
      <div className="p-4 bg-white border border-slate-200 rounded shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1 bg-slate-150 rounded text-slate-700">
              <Calculator className="w-4 h-4" />
            </div>
            <h3 className="font-bold text-slate-700 text-xs tracking-wider uppercase">Cross-Tab Pivot Settings</h3>
          </div>
          <button
            id="btn-pivot-swap"
            onClick={handleSwapAxis}
            className="text-[10px] text-slate-600 hover:text-blue-600 flex items-center gap-1 cursor-pointer font-bold uppercase tracking-wider bg-slate-50 px-2 py-1 border border-slate-200 rounded transition-all"
          >
            <RefreshCw className="w-2.5 h-2.5" /> Swap Axes
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block text-slate-400 uppercase tracking-widest font-bold text-[9px] mb-1.5">
              Row Rows Field (Dimension)
            </label>
            <select
              id="select-pivot-row"
              value={rowField}
              onChange={(e) => setRowField(e.target.value)}
              className="w-full p-2 border border-slate-250 rounded bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {categoricalCols.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 uppercase tracking-widest font-bold text-[9px] mb-1.5">
              Column Columns Field (Dimension)
            </label>
            <select
              id="select-pivot-col"
              value={colField}
              onChange={(e) => setColField(e.target.value)}
              className="w-full p-2 border border-slate-250 rounded bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {categoricalCols.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 uppercase tracking-widest font-bold text-[9px] mb-1.5">
              Aggregate Target (Metric)
            </label>
            <select
              id="select-pivot-metric"
              value={aggMetric}
              onChange={(e) => setAggMetric(e.target.value)}
              className="w-full p-2 border border-slate-250 rounded bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              {numericCols.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-400 uppercase tracking-widest font-bold text-[9px] mb-1.5">
              Aggregation Method
            </label>
            <select
              id="select-pivot-aggregate-type"
              value={aggType}
              onChange={(e) => setAggType(e.target.value as AggType)}
              className="w-full p-2 border border-slate-250 rounded bg-white text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="sum">Sum Total</option>
              <option value="mean">Average (Mean)</option>
              <option value="count">Count records</option>
              <option value="min">Minimum Value</option>
              <option value="max">Maximum Value</option>
            </select>
          </div>
        </div>
      </div>

      {/* Render Summary Table */}
      <div className="bg-white border border-slate-200 rounded shadow-sm overflow-hidden">
        {rows.length === 0 || !rowField || !colField ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <LayoutGrid className="w-10 h-10 text-slate-200 mb-2" />
            <span className="text-xs font-bold uppercase text-slate-500">Ready to compile spreadsheet cross-totals.</span>
            <span className="text-[11px] text-slate-400 mt-1">Please select parameters to evaluate matriculate totals.</span>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[700px]">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-550 header-row select-none">
                  <td className="p-2.5 border-r border-slate-200 font-bold bg-slate-200 italic font-mono text-[10px]">
                    {rowField ? columns.find((c) => c.id === rowField)?.name : 'Rows'} \ {colField ? columns.find((c) => c.id === colField)?.name : 'Cols'}
                  </td>
                  {colKeys.map((ck) => (
                    <td key={ck} className="p-2.5 text-center font-mono font-bold text-[10px]">
                      {ck}
                    </td>
                  ))}
                  <td className="p-2.5 text-center font-bold bg-blue-600 text-white min-w-[100px] text-[10px] uppercase tracking-wider">
                    Row Aggregate
                  </td>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-150 text-slate-650">
                {rowKeys.map((rk) => (
                  <tr key={rk} className="hover:bg-slate-50 transition-all">
                    <td className="p-2 font-bold bg-slate-50 border-r border-slate-200 text-slate-800 sticky left-0 shadow-xs">
                      {rk}
                    </td>
                    {colKeys.map((ck) => {
                      const val = grid[rk]?.[ck] ?? 0;
                      return (
                        <td key={ck} className="p-2 text-center font-mono font-semibold text-slate-600">
                          {aggType === 'count' ? val : val.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}
                        </td>
                      );
                    })}
                    <td className="p-2 text-center font-bold bg-slate-100 border-l border-slate-150 font-mono text-slate-800">
                      {aggType === 'count' ? rowTotals[rk] : rowTotals[rk]?.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}
                    </td>
                  </tr>
                ))}

                {/* Bottom aggregation totals row */}
                <tr className="bg-slate-100 font-bold border-t border-slate-300 text-slate-800 select-none">
                  <td className="p-3 border-r border-slate-200 font-bold text-[10px] uppercase text-slate-550">
                    Column Aggregates
                  </td>
                  {colKeys.map((ck) => (
                    <td key={ck} className="p-3 text-center font-mono font-bold text-[11px]">
                      {aggType === 'count' ? colTotals[ck] : colTotals[ck]?.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}
                    </td>
                  ))}
                  <td className="p-3 text-center bg-blue-600 text-white font-mono font-bold text-xs">
                    {aggType === 'count' ? grandTotal : grandTotal?.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 1 })}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
