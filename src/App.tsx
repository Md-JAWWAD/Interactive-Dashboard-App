/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { SAMPLE_DATASETS } from './data/samples';
import { Dataset, ChartConfig, FilterState } from './types';
import { filterRows, calculateColumnStats } from './utils/parser';
import DataImporter from './components/DataImporter';
import FilterControls from './components/FilterControls';
import ChartViewer from './components/ChartViewer';
import PivotTable from './components/PivotTable';
import DataTable from './components/DataTable';

import {
  LayoutDashboard,
  TrendingUp,
  Table,
  Calculator,
  Database,
  BarChart3,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  User,
  Clock
} from 'lucide-react';

export default function App() {
  // Main reactive dataset state (defaulting to the first sample, Global Sales)
  const [activeDataset, setActiveDataset] = useState<Dataset>(SAMPLE_DATASETS[0]);

  // Tab navigation: 'dashboard' (Charts & KPIs) | 'table' (Raw Rows) | 'pivot' (Pivot table) | 'import' (Import / Samples loader)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'table' | 'pivot' | 'import'>('dashboard');

  // Chart settings
  const [chartConfig, setChartConfig] = useState<ChartConfig>(() => {
    const ds = SAMPLE_DATASETS[0];
    const numFields = ds.columns.filter((c) => c.type === 'number');
    const catFields = ds.columns.filter((c) => c.type === 'string' || c.type === 'date');
    return {
      type: 'bar_grouped',
      xAxisKey: catFields[0]?.id || ds.columns[0]?.id || '',
      yAxisKey: numFields[0]?.id || '',
      groupByKey: 'none',
      colorTheme: 'modern_slate',
      showGrid: true,
      showLegend: true,
      showTooltip: true,
      curveType: 'monotone',
      showValues: false,
    };
  });

  // Filters State
  const [filterState, setFilterState] = useState<FilterState>(() => {
    const ds = SAMPLE_DATASETS[0];
    const defaultCategoricalFilters: Record<string, string[]> = {};
    const defaultNumericFilters: Record<string, { min: number; max: number; currentMin: number; currentMax: number }> = {};

    ds.columns.forEach((col) => {
      if (col.type === 'string') {
        defaultCategoricalFilters[col.id] = [];
      } else if (col.type === 'number') {
        const vals = ds.rows.map((r) => Number(r[col.id])).filter((v) => !isNaN(v) && v !== null);
        const min = vals.length > 0 ? Math.min(...vals) : 0;
        const max = vals.length > 0 ? Math.max(...vals) : 100;

        defaultNumericFilters[col.id] = {
          min,
          max,
          currentMin: min,
          currentMax: max,
        };
      }
    });

    return {
      search: '',
      categoricalFilters: defaultCategoricalFilters,
      numericFilters: defaultNumericFilters,
    };
  });

  // Handle setting a dataset (either sample selection or custom paste upload)
  const handleSelectDataset = (ds: Dataset) => {
    setActiveDataset(ds);

    const numFields = ds.columns.filter((c) => c.type === 'number');
    const catFields = ds.columns.filter((c) => c.type === 'string' || c.type === 'date');

    // Sync default chart config to new dataset dimensions
    const defaultChart: ChartConfig = {
      type: 'bar_grouped',
      xAxisKey: catFields[1]?.id || catFields[0]?.id || ds.columns[0]?.id || '',
      yAxisKey: numFields[0]?.id || '',
      groupByKey: 'none',
      colorTheme: 'modern_slate',
      showGrid: true,
      showLegend: true,
      showTooltip: true,
      curveType: 'monotone',
      showValues: false,
    };
    setChartConfig(defaultChart);

    // Sync default filter state to new dataset values
    const defaultCategoricalFilters: Record<string, string[]> = {};
    const defaultNumericFilters: Record<string, { min: number; max: number; currentMin: number; currentMax: number }> = {};

    ds.columns.forEach((col) => {
      if (col.type === 'string') {
        defaultCategoricalFilters[col.id] = [];
      } else if (col.type === 'number') {
        const vals = ds.rows.map((r) => Number(r[col.id])).filter((v) => !isNaN(v) && v !== null);
        const min = vals.length > 0 ? Math.min(...vals) : 0;
        const max = vals.length > 0 ? Math.max(...vals) : 100;

        defaultNumericFilters[col.id] = {
          min,
          max,
          currentMin: min,
          currentMax: max,
        };
      }
    });

    setFilterState({
      search: '',
      categoricalFilters: defaultCategoricalFilters,
      numericFilters: defaultNumericFilters,
    });

    // Jump directly to view dashboard visual outputs
    setActiveTab('dashboard');
  };

  // CRUD operation: Add Row
  const handleAddRow = (newRow: Record<string, any>) => {
    setActiveDataset((prev) => {
      const updatedRows = [...prev.rows, newRow];

      // Re-examine columns scale limits and categories
      const updatedColumns = prev.columns.map((col) => {
        if (col.type === 'number') {
          const val = Number(newRow[col.id]);
          if (!isNaN(val)) {
            const newMin = col.min !== undefined ? Math.min(col.min, val) : val;
            const newMax = col.max !== undefined ? Math.max(col.max, val) : val;
            return { ...col, min: newMin, max: newMax };
          }
        } else if (col.type === 'string') {
          const val = String(newRow[col.id] || '');
          if (val && col.uniqueValues && !col.uniqueValues.includes(val)) {
            return { ...col, uniqueValues: [...col.uniqueValues, val].sort() };
          }
        }
        return col;
      });

      return {
        ...prev,
        columns: updatedColumns,
        rows: updatedRows,
      };
    });

    // Expand filter limits safely
    setFilterState((prev) => {
      const nextNumeric = { ...prev.numericFilters };
      Object.keys(nextNumeric).forEach((colId) => {
        const bounds = nextNumeric[colId];
        if (!bounds) return;
        const val = Number(newRow[colId]);
        if (!isNaN(val)) {
          const minVal = Math.min(bounds.min, val);
          const maxVal = Math.max(bounds.max, val);
          nextNumeric[colId] = {
            min: minVal,
            max: maxVal,
            currentMin: bounds.currentMin === bounds.min ? minVal : bounds.currentMin,
            currentMax: bounds.currentMax === bounds.max ? maxVal : bounds.currentMax,
          };
        }
      });
      return {
        ...prev,
        numericFilters: nextNumeric,
      };
    });
  };

  // CRUD Operation: Delete Row
  const handleDeleteRow = (index: number) => {
    setActiveDataset((prev) => {
      const updatedRows = [...prev.rows];
      updatedRows.splice(index, 1);
      return {
        ...prev,
        rows: updatedRows,
      };
    });
  };

  // Compute filtered subset dynamically using useMemo
  const filteredRows = useMemo(() => {
    return filterRows(activeDataset.rows, activeDataset.columns, filterState);
  }, [activeDataset.rows, activeDataset.columns, filterState]);

  // Compute high-level KPI metrics on the filtered list
  const kpiMetrics = useMemo(() => {
    const numericCols = activeDataset.columns.filter((c) => c.type === 'number');
    return numericCols.slice(0, 3).map((col) => {
      const stats = calculateColumnStats(filteredRows, col.id, 'number');
      return {
        id: col.id,
        name: col.name,
        sum: stats.sum || 0,
        mean: stats.mean || 0,
        min: stats.min || 0,
        max: stats.max || 0,
        count: stats.count,
      };
    });
  }, [filteredRows, activeDataset.columns]);

  return (
    <div id="dashboard-app-container" className="min-h-screen bg-slate-50 text-slate-900 font-sans select-none overflow-hidden flex flex-col transition-all">
      
      {/* Top High Density Header Navigation */}
      <header id="main-app-header" className="h-16 border-b border-slate-200 bg-white flex items-center justify-between px-6 shrink-0 z-40 sticky top-0">
        <div className="flex items-center">
          <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold mr-3 select-none">V</div>
          <span className="font-bold text-slate-800 tracking-tight mr-4">VISUALIZE.IO</span>
          <span className="hidden sm:inline px-2.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] rounded uppercase font-bold tracking-wider mr-4">
            CLUSTER: NODE-04
          </span>
          <span className="hidden md:inline px-2.5 py-0.5 bg-blue-50 text-blue-600 text-[10px] rounded uppercase font-bold tracking-wider">
            Last Sync: 15:33:21
          </span>
        </div>

        {/* User Status / App Telemetry */}
        <div className="flex items-center space-x-4 text-xs font-mono">
          <div className="flex items-center text-slate-500 gap-1.5">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>UTC: <strong className="text-slate-850 font-bold">2026-06-07</strong></span>
          </div>
          <div className="h-4 w-[1px] bg-slate-200" />
          <div className="flex items-center text-slate-500 gap-1.5 max-w-[200px] truncate">
            <User className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate" title="themdjawwad@gmail.com">themdjawwad@gmail.com</span>
          </div>
        </div>
      </header>

      {/* Main Grid Workspace Layout */}
      <main className="flex-1 w-full mx-auto px-6 py-5 overflow-y-auto space-y-4">
        
        {/* Dynamic active dataset explanation banner */}
        <div className="p-4 bg-white border border-slate-200 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-0.5">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Active Data Registry</span>
            <h2 className="text-sm font-bold text-slate-800">{activeDataset.name}</h2>
            <p className="text-xs text-slate-500 max-w-3xl leading-relaxed">{activeDataset.description}</p>
          </div>
          <button
            id="btn-switch-dataset-trigger"
            onClick={() => setActiveTab('import')}
            className="shrink-0 px-3 py-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer shadow-xs"
          >
            <Database className="w-3.5 h-3.5 text-slate-400" /> Direct Import / Swap Dataset
          </button>
        </div>

        {/* Workspace Split Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* Left: Filter Controls Sidebar (Takes 3 columns) */}
          <aside className="lg:col-span-3 h-full lg:sticky lg:top-20">
            <FilterControls
              columns={activeDataset.columns}
              rowsCount={activeDataset.rows.length}
              filteredCount={filteredRows.length}
              filterState={filterState}
              onChange={setFilterState}
            />
          </aside>

          {/* Right: Tabbed Canvas (Takes 9 columns) */}
          <section className="lg:col-span-9 space-y-4">
            
            {/* High Density Tab Swapper Control bar */}
            <div className="bg-white border border-slate-200 rounded flex items-center shadow-sm overflow-hidden p-0.5 divide-x divide-slate-100">
              {[
                { id: 'dashboard', label: 'Operational Insights', icon: TrendingUp },
                { id: 'table', label: 'Raw Records Grid', icon: Table },
                { id: 'pivot', label: 'Cross-Tab Pivot', icon: Calculator },
                { id: 'import', label: 'Data Manager', icon: Database },
              ].map((tab) => {
                const Icon = tab.icon;
                const isSelected = activeTab === tab.id;
                return (
                  <button
                    id={`tab-selector-${tab.id}`}
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex-1 px-4 py-2 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 text-blue-700 border-b-2 border-blue-600 font-bold'
                        : 'text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Render KPI Summary cards row ONLY when visual dashboard tab is active */}
            {activeTab === 'dashboard' && kpiMetrics.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {kpiMetrics.map((kpi, idx) => {
                  // Make different progress widths for the mock timeline indicator based on metric name or index
                  const percentages = ['75%', '48%', '90%'];
                  const barColors = ['bg-blue-600', 'bg-emerald-600', 'bg-amber-500'];
                  return (
                    <div
                      id={`kpi-metric-card-${kpi.id}`}
                      key={kpi.id}
                      className="bg-white border border-slate-200 p-4 rounded flex flex-col justify-between shadow-sm"
                    >
                      <div>
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                            {kpi.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-tighter">
                            Active Node
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between mt-1">
                          <span className="text-2xl font-mono font-bold text-slate-800">
                            {kpi.sum.toLocaleString(undefined, { maximumFractionDigits: idx === 2 ? 1 : 0 })}
                          </span>
                          <span className="text-[11px] text-green-600 bg-green-50 px-1.5 py-0.2 rounded font-bold">
                            +12.5%
                          </span>
                        </div>
                      </div>

                      {/* Sparkline Load / Progress Indicator */}
                      <div className="w-full h-1 bg-slate-100 mt-3 rounded overflow-hidden">
                        <div className={`${barColors[idx % barColors.length]} h-full`} style={{ width: percentages[idx % percentages.length] }}></div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-100 grid grid-cols-2 text-[9px] text-slate-400 font-mono gap-1">
                        <div>
                          MEAN: <strong className="text-slate-650 block text-[10px]">{kpi.mean.toLocaleString(undefined, { maximumFractionDigits: 1 })}</strong>
                        </div>
                        <div>
                          RANGE: <strong className="text-slate-650 block text-[10px]">{kpi.min.toLocaleString(undefined, { maximumFractionDigits: 0 })} - {kpi.max.toLocaleString(undefined, { maximumFractionDigits: 0 })}</strong>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Main Switchboard for Canvas contents */}
            <div className="min-h-[400px]">
              {activeTab === 'dashboard' && (
                <div className="h-full">
                  <ChartViewer
                    columns={activeDataset.columns}
                    rows={filteredRows}
                    config={chartConfig}
                    onConfigChange={setChartConfig}
                  />
                </div>
              )}

              {activeTab === 'table' && (
                <DataTable
                  columns={activeDataset.columns}
                  rows={filteredRows}
                  onAddRow={handleAddRow}
                  onDeleteRow={handleDeleteRow}
                />
              )}

              {activeTab === 'pivot' && (
                <PivotTable
                  columns={activeDataset.columns}
                  rows={filteredRows}
                />
              )}

              {activeTab === 'import' && (
                <DataImporter
                  activeDataset={activeDataset}
                  onSelectDataset={handleSelectDataset}
                />
              )}
            </div>

          </section>

        </div>
      </main>

      {/* Footer bar branding credentials details */}
      <footer id="footer-workspace-credentials" className="h-14 border-t border-slate-200 bg-white flex items-center justify-between px-6 text-[11px] text-slate-400 shrink-0">
        <div>© 2026 VISUALIZE.IO workspace. Built with high density operational patterns.</div>
        <div className="font-mono text-[10px] text-slate-300">Cluster: Node-04 • Active Server Port: 3000 • Production Stable Build</div>
      </footer>
    </div>
  );
}
