/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { ColumnDefinition } from '../types';
import { ArrowUpDown, ArrowUp, ArrowDown, Trash2, Plus, X, Check, Inbox } from 'lucide-react';

interface DataTableProps {
  columns: ColumnDefinition[];
  rows: Record<string, any>[];
  onAddRow: (row: Record<string, any>) => void;
  onDeleteRow: (index: number) => void;
}

export default function DataTable({ columns, rows, onAddRow, onDeleteRow }: DataTableProps) {
  // Sort States
  const [sortField, setSortField] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // Pagination States
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Add Row form states
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newRowData, setNewRowData] = useState<Record<string, any>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const handleSort = (colId: string) => {
    if (sortField === colId) {
      if (sortDirection === 'asc') {
        setSortDirection('desc');
      } else {
        setSortField(null);
      }
    } else {
      setSortField(colId);
      setSortDirection('asc');
    }
  };

  // Sort rows
  const sortedRows = useMemo(() => {
    if (!sortField) return rows;

    const col = columns.find((c) => c.id === sortField);
    const sorted = [...rows];

    sorted.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (valA === null || valA === undefined) valA = '';
      if (valB === null || valB === undefined) valB = '';

      if (col?.type === 'number') {
        const numA = Number(valA);
        const numB = Number(valB);
        return sortDirection === 'asc' ? numA - numB : numB - numA;
      } else {
        const strA = String(valA).toLowerCase();
        const strB = String(valB).toLowerCase();
        if (strA < strB) return sortDirection === 'asc' ? -1 : 1;
        if (strA > strB) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      }
    });

    return sorted;
  }, [rows, sortField, sortDirection, columns]);

  // Paginate rows
  const totalPages = Math.ceil(sortedRows.length / pageSize) || 1;
  const activePageRows = useMemo(() => {
    const startIdx = (currentPage - 1) * pageSize;
    return sortedRows.slice(startIdx, startIdx + pageSize);
  }, [sortedRows, currentPage, pageSize]);

  // Handle addition of rows
  const handleOpenAddForm = () => {
    const initialMap: Record<string, any> = {};
    columns.forEach((col) => {
      if (col.type === 'number') {
        initialMap[col.id] = col.min !== undefined ? col.min : 0;
      } else if (col.type === 'date') {
        initialMap[col.id] = new Date().toISOString().split('T')[0];
      } else {
        initialMap[col.id] = col.uniqueValues?.[0] || '';
      }
    });
    setNewRowData(initialMap);
    setFormError(null);
    setShowAddForm(true);
  };

  const handleFormFieldChange = (colId: string, value: any, colType: string) => {
    setNewRowData((prev) => ({
      ...prev,
      [colId]: colType === 'number' ? Number(value) : value,
    }));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validate inputs
    let error: string | null = null;
    columns.forEach((col) => {
      const val = newRowData[col.id];
      if (val === undefined || val === null || String(val).trim() === '') {
        error = `Please provide a value for '${col.name}'`;
      }
      if (col.type === 'number' && isNaN(Number(val))) {
        error = `'${col.name}' must be a valid numeric measurement.`;
      }
    });

    if (error) {
      setFormError(error);
      return;
    }

    onAddRow(newRowData);
    setShowAddForm(false);
    setNewRowData({});
  };

  return (
    <div className="bg-white rounded border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Toolbar controls */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2">
          <span className="font-bold text-slate-400 uppercase tracking-widest text-[10px]">Rows Per Page:</span>
          <select
            id="select-page-size"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="p-1 px-2.5 bg-white border border-slate-255 rounded font-bold text-slate-700 focus:outline-none text-[11px]"
          >
            <option value={5}>5 records</option>
            <option value={10}>10 records</option>
            <option value={20}>20 records</option>
            <option value={50}>50 records</option>
          </select>
        </div>

        <button
          id="btn-add-row-trigger"
          onClick={handleOpenAddForm}
          className="px-3 py-1.5 bg-blue-600 border border-blue-600 text-white text-[11px] font-bold uppercase tracking-wider rounded hover:bg-blue-700 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Plus className="w-3.5 h-3.5" /> Add Record Row
        </button>
      </div>

      {showAddForm && (
        <div className="p-4 border-b border-slate-205 bg-slate-50">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5 text-blue-600" /> Insert New Dataset Record
            </h4>
            <button
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-400 hover:text-slate-800 rounded-full hover:bg-slate-200"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <form onSubmit={handleFormSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {columns.map((col) => (
                <div key={col.id} className="text-xs">
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 truncate">
                    {col.name} ({col.type})
                  </label>
                  {col.type === 'number' ? (
                    <input
                      id={`form-input-${col.id}`}
                      type="number"
                      step="any"
                      value={newRowData[col.id] ?? ''}
                      onChange={(e) => handleFormFieldChange(col.id, e.target.value, 'number')}
                      className="w-full p-1.5 bg-white border border-slate-250 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                      required
                    />
                  ) : col.type === 'date' ? (
                    <input
                      id={`form-input-${col.id}`}
                      type="date"
                      value={newRowData[col.id] ?? ''}
                      onChange={(e) => handleFormFieldChange(col.id, e.target.value, 'date')}
                      className="w-full p-1.5 bg-white border border-slate-250 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                      required
                    />
                  ) : col.uniqueValues && col.uniqueValues.length > 0 ? (
                    <select
                      id={`form-select-${col.id}`}
                      value={newRowData[col.id] ?? ''}
                      onChange={(e) => handleFormFieldChange(col.id, e.target.value, 'string')}
                      className="w-full p-1.5 bg-white border border-slate-250 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                    >
                      {col.uniqueValues.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                      <option value="Custom Value">-- Add custom text --</option>
                    </select>
                  ) : (
                    <input
                      id={`form-input-${col.id}`}
                      type="text"
                      value={newRowData[col.id] ?? ''}
                      onChange={(e) => handleFormFieldChange(col.id, e.target.value, 'string')}
                      className="w-full p-1.5 bg-white border border-slate-250 rounded focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                      required
                    />
                  )}
                  {col.uniqueValues && newRowData[col.id] === 'Custom Value' && (
                    <input
                      id={`form-input-custom-text-${col.id}`}
                      type="text"
                      placeholder="Type custom text..."
                      onChange={(e) => handleFormFieldChange(col.id, e.target.value, 'string')}
                      className="w-full p-1.5 border border-slate-250 rounded mt-1.5 bg-white text-xs focus:outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              ))}
            </div>

            {formError && (
              <div className="text-xs bg-red-50 border border-red-200 text-red-800 p-2 rounded">
                ⚠️ {formError}
              </div>
            )}

            <div className="flex justify-end gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-3 py-1.5 border border-slate-300 hover:bg-slate-100 rounded font-semibold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 bg-blue-600 border border-blue-600 text-white font-bold rounded hover:bg-blue-700 transition-colors flex items-center gap-1 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Save Record
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Grid List View */}
      <div className="overflow-x-auto">
        {activePageRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-slate-400">
            <Inbox className="w-10 h-10 text-slate-200 mb-2" />
            <span className="text-xs font-bold uppercase text-slate-500">No records match filters</span>
            <span className="text-[11px] text-slate-400 mt-1">Try to broaden search terms or adjust constraints in the side toolbar.</span>
          </div>
        ) : (
          <table className="w-full text-[11px] text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 font-bold uppercase text-[10px] text-slate-550 select-none">
                {columns.map((col) => {
                  const isSorted = sortField === col.id;
                  return (
                    <th
                      id={`th-sort-col-${col.id}`}
                      key={col.id}
                      onClick={() => handleSort(col.id)}
                      className="p-2.5 hover:bg-slate-200 hover:text-slate-900 cursor-pointer transition-all"
                    >
                      <div className="flex items-center gap-1 justify-start">
                        <span>{col.name}</span>
                        {isSorted ? (
                          sortDirection === 'asc' ? (
                            <ArrowUp className="w-3 h-3 text-blue-600 font-bold" />
                          ) : (
                            <ArrowDown className="w-3 h-3 text-blue-600 font-bold" />
                          )
                        ) : (
                          <ArrowUpDown className="w-2.5 h-2.5 text-slate-400 opacity-75" />
                        )}
                      </div>
                    </th>
                  );
                })}
                <th className="p-2.5 w-16 text-center text-slate-400 font-normal">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 text-slate-650">
              {activePageRows.map((row, idx) => {
                // Determine actual global index in source row list
                const originalIndex = rows.indexOf(row);
                return (
                  <tr key={idx} className="hover:bg-slate-50 group transition-all">
                    {columns.map((col) => {
                      const val = row[col.id];
                      return (
                        <td key={col.id} className="p-2 truncate max-w-[200px]">
                          {col.type === 'number' && val !== null ? (
                            <span className="font-mono text-slate-900 font-bold">{val.toLocaleString()}</span>
                          ) : col.type === 'date' ? (
                            <span className="font-mono text-slate-500">{val}</span>
                          ) : (
                            <span className="text-slate-800 font-mono">{String(val ?? '')}</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="p-2 text-center">
                      <button
                        id={`btn-delete-row-${idx}`}
                        disabled={originalIndex === -1}
                        onClick={() => onDeleteRow(originalIndex)}
                        className="p-1 text-slate-300 hover:text-red-700 hover:bg-red-50 rounded opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all cursor-pointer"
                        title="Prune Record row"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination control footer bar */}
      {totalPages > 1 && (
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs">
          <span className="text-slate-500 font-mono text-[11px]">
            SHOWING PAGE <strong className="text-slate-900">{currentPage}</strong> OF <strong className="text-slate-900">{totalPages}</strong>
          </span>

          <div className="flex gap-1.5">
            <button
              id="btn-page-prev"
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-1 py-1 px-3 border border-slate-250 bg-white hover:bg-slate-100 text-slate-700 rounded disabled:opacity-40 disabled:hover:bg-white font-bold cursor-pointer select-none text-[11px]"
            >
              Previous
            </button>
            <button
              id="btn-page-next"
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-1 py-1 px-3 border border-slate-250 bg-white hover:bg-slate-100 text-slate-700 rounded disabled:opacity-40 disabled:hover:bg-white font-bold cursor-pointer select-none text-[11px]"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
