/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ColumnDefinition, FilterState } from '../types';
import { Search, Filter, RotateCcw, ChevronDown, Check, X } from 'lucide-react';

interface FilterControlsProps {
  columns: ColumnDefinition[];
  rowsCount: number;
  filteredCount: number;
  filterState: FilterState;
  onChange: (updater: (prev: FilterState) => FilterState) => void;
}

export default function FilterControls({
  columns,
  rowsCount,
  filteredCount,
  filterState,
  onChange,
}: FilterControlsProps) {
  
  const handleSearchChange = (val: string) => {
    onChange((prev) => ({
      ...prev,
      search: val,
    }));
  };

  const handleCategoricalToggle = (colId: string, value: string) => {
    onChange((prev) => {
      const activeList = prev.categoricalFilters[colId] || [];
      const newList = activeList.includes(value)
        ? activeList.filter((v) => v !== value)
        : [...activeList, value];

      return {
        ...prev,
        categoricalFilters: {
          ...prev.categoricalFilters,
          [colId]: newList,
        },
      };
    });
  };

  const handleNumericRangeChange = (colId: string, type: 'currentMin' | 'currentMax', val: number) => {
    onChange((prev) => {
      const bounds = prev.numericFilters[colId];
      if (!bounds) return prev;

      let nextVal = val;
      if (type === 'currentMin') {
        nextVal = Math.min(Math.max(val, bounds.min), bounds.currentMax);
      } else {
        nextVal = Math.max(Math.min(val, bounds.max), bounds.currentMin);
      }

      return {
        ...prev,
        numericFilters: {
          ...prev.numericFilters,
          [colId]: {
            ...bounds,
            [type]: nextVal,
          },
        },
      };
    });
  };

  const handleResetFilters = () => {
    onChange((prev) => {
      // Clear categoricals
      const nextCategorical: Record<string, string[]> = {};
      Object.keys(prev.categoricalFilters).forEach((colId) => {
        nextCategorical[colId] = [];
      });

      // Reset numeric scales
      const nextNumeric: Record<string, typeof prev.numericFilters[string]> = {};
      Object.entries(prev.numericFilters).forEach(([colId, bounds]) => {
        nextNumeric[colId] = {
          ...bounds,
          currentMin: bounds.min,
          currentMax: bounds.max,
        };
      });

      return {
        search: '',
        categoricalFilters: nextCategorical,
        numericFilters: nextNumeric,
      };
    });
  };

  // Determine if there are active filters
  const hasActiveFilters =
    filterState.search ||
    Object.values(filterState.categoricalFilters).some((arr) => arr.length > 0) ||
    Object.values(filterState.numericFilters).some((b) => b.currentMin > b.min || b.currentMax < b.max);

  const categoricalColumns = columns.filter((col) => col.type === 'string' && col.uniqueValues && col.uniqueValues.length > 0);
  const numericColumns = columns.filter((col) => col.type === 'number');

  return (
    <div className="bg-white rounded border border-slate-200 divide-y divide-slate-150 shadow-sm h-full flex flex-col">
      {/* Header Stat Area */}
      <div className="p-3 bg-slate-50 border-b border-slate-200 rounded-t">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-slate-100 rounded text-slate-600">
              <Filter className="w-3.5 h-3.5" />
            </span>
            <span className="font-bold text-slate-700 text-xs uppercase tracking-wider">Filters & Scope</span>
          </div>
          {hasActiveFilters && (
            <button
              id="btn-reset-filters"
              onClick={handleResetFilters}
              className="text-[10px] text-slate-500 hover:text-blue-600 flex items-center gap-1 transition-all cursor-pointer font-bold uppercase tracking-wider"
            >
              <RotateCcw className="w-2.5 h-2.5" /> Reset
            </button>
          )}
        </div>
        <div className="text-[11px] text-slate-500 font-mono mt-3 flex items-baseline gap-1">
          <span className="text-base font-bold text-slate-900">{filteredCount}</span>
          <span>/</span>
          <span className="font-semibold text-slate-700">{rowsCount}</span>
          <span className="text-[10px] uppercase text-slate-400 tracking-wider">records match</span>
        </div>
      </div>

      {/* Global Search Bar */}
      <div className="p-3">
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
          Global Text Search
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
          <input
            id="filter-search-input"
            type="text"
            value={filterState.search}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search matching cells..."
            className="w-full text-xs pl-8 pr-7 py-1.5 rounded border border-slate-250 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 bg-slate-50 placeholder-slate-400"
          />
          {filterState.search && (
            <button
              onClick={() => handleSearchChange('')}
              className="absolute right-2 top-2 p-0.5 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-900"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* Categorical Accordions */}
      <div className="p-3 space-y-3.5 max-h-[300px] overflow-y-auto">
        {categoricalColumns.length > 0 && (
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Categorical Attributes
          </h4>
        )}
        {categoricalColumns.map((col) => {
          const selected = filterState.categoricalFilters[col.id] || [];
          return (
            <div key={col.id} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-slate-750 truncate">{col.name}</span>
                {selected.length > 0 && (
                  <span className="text-[9px] bg-blue-600 text-white font-mono px-1.5 py-0.2 rounded">
                    {selected.length} SEL
                  </span>
                )}
              </div>

              <div className="space-y-0.5 max-h-32 overflow-y-auto pr-1">
                {col.uniqueValues?.map((val) => {
                  const isChecked = selected.includes(val);
                  return (
                    <label
                      key={val}
                      onClick={() => handleCategoricalToggle(col.id, val)}
                      className="flex items-center justify-between text-xs py-0.5 px-1 rounded hover:bg-slate-100 cursor-pointer select-none border border-transparent"
                    >
                      <span className="text-slate-600 truncate pr-2 text-[11px] font-mono">{val}</span>
                      <div
                        id={`cb-${col.id}-${val.replace(/\s+/g, '-')}`}
                        className={`w-3.5 h-3.5 rounded border flex items-center justify-center transition-all ${
                          isChecked
                            ? 'bg-blue-600 border-blue-600 text-white'
                            : 'border-slate-300 bg-white hover:border-slate-400'
                        }`}
                      >
                        {isChecked && <Check className="w-2 h-2 stroke-[3]" />}
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Numeric Sliders */}
      <div className="p-3 space-y-3.5 max-h-[250px] overflow-y-auto">
        {numericColumns.length > 0 && (
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
            Numerical Metrics
          </h4>
        )}
        {numericColumns.map((col) => {
          const bounds = filterState.numericFilters[col.id];
          if (!bounds) return null;

          // Avoid render division errors or flat values
          const stepSize = bounds.max - bounds.min > 100 ? 1 : (bounds.max - bounds.min) / 100 || 1;

          return (
            <div key={col.id} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700 truncate text-[11px]">{col.name}</span>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <div className="w-[45%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">Min</span>
                    <input
                      id={`num-min-input-${col.id}`}
                      type="number"
                      value={Math.round(bounds.currentMin * 100) / 100}
                      onChange={(e) => handleNumericRangeChange(col.id, 'currentMin', Number(e.target.value))}
                      className="w-full text-[10px] p-1 border border-slate-200 rounded font-mono bg-slate-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                  <span className="text-xs text-slate-400 mt-2">-</span>
                  <div className="w-[45%]">
                    <span className="text-[9px] text-slate-400 font-bold uppercase block">Max</span>
                    <input
                      id={`num-max-input-${col.id}`}
                      type="number"
                      value={Math.round(bounds.currentMax * 100) / 100}
                      onChange={(e) => handleNumericRangeChange(col.id, 'currentMax', Number(e.target.value))}
                      className="w-full text-[10px] p-1 border border-slate-200 rounded font-mono bg-slate-50 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="space-y-0.5 pt-1">
                  <input
                    id={`slider-min-${col.id}`}
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={stepSize}
                    value={bounds.currentMin}
                    onChange={(e) => handleNumericRangeChange(col.id, 'currentMin', Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-blue-600"
                  />
                  <input
                    id={`slider-max-${col.id}`}
                    type="range"
                    min={bounds.min}
                    max={bounds.max}
                    step={stepSize}
                    value={bounds.currentMax}
                    onChange={(e) => handleNumericRangeChange(col.id, 'currentMax', Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded appearance-none cursor-pointer accent-blue-500"
                  />
                </div>
                <div className="flex justify-between text-[9px] font-mono text-slate-400">
                  <span>R: {Math.round(bounds.min)}</span>
                  <span>{Math.round(bounds.max)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
