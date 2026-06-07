/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  ScatterChart,
  Scatter,
  PieChart,
  Pie,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { ColumnDefinition, ChartConfig, ChartType } from '../types';
import { SlidersHorizontal, BarChart3, TrendingUp, PieChart as PieIcon, Settings, Palette } from 'lucide-react';

interface ChartViewerProps {
  columns: ColumnDefinition[];
  rows: Record<string, any>[];
  config: ChartConfig;
  onConfigChange: (updater: (prev: ChartConfig) => ChartConfig) => void;
}

// Design Color Schemes
const COLOR_THEMES: Record<string, string[]> = {
  modern_slate: ['#2563eb', '#0f172a', '#475569', '#10b981', '#f59e0b', '#ec4899', '#06b6d4'],
  emerald_forest: ['#059669', '#0d9488', '#0284c7', '#d97706', '#16a34a', '#4f46e5', '#ca8a04'],
  sunset_ember: ['#e11d48', '#ea580c', '#ca8a04', '#4f46e5', '#db2777', '#0891b2', '#059669'],
  cyber_neon: ['#aa00ff', '#00e5ff', '#ff007f', '#00ff66', '#ffaa00', '#76ff03', '#ffffff'],
  classic_ink: ['#171717', '#404040', '#737373', '#a3a3a3', '#d4d4d4', '#e5e5e5', '#115e59'],
};

export default function ChartViewer({ columns, rows, config, onConfigChange }: ChartViewerProps) {
  const [activeTab, setActiveTab] = useState<'chart' | 'config'>('chart');

  const stringCols = columns.filter((c) => c.type === 'string' || c.type === 'date');
  const numericCols = columns.filter((c) => c.type === 'number');

  // Trigger quick presets
  const handleConfigPropertyChange = (key: keyof ChartConfig, val: any) => {
    onConfigChange((prev) => ({
      ...prev,
      [key]: val,
    }));
  };

  // Formulate data for Recharts depending on groupings and selections
  const chartData = useMemo(() => {
    if (rows.length === 0) return [];

    const { xAxisKey, yAxisKey, groupByKey, type } = config;

    // A. For Pie or Radar charts, we often need aggregate values summed/grouped by unique XAxis categories
    if (type === 'pie' || type === 'radar') {
      const aggregates: Record<string, { xVal: string; sum: number; count: number }> = {};
      
      rows.forEach((row) => {
        const rawX = String(row[xAxisKey] ?? 'Unknown');
        const rawY = Number(row[yAxisKey] ?? 0);

        if (!aggregates[rawX]) {
          aggregates[rawX] = { xVal: rawX, sum: 0, count: 0 };
        }
        aggregates[rawX].sum += isNaN(rawY) ? 0 : rawY;
        aggregates[rawX].count += 1;
      });

      return Object.values(aggregates).map((item) => ({
        name: item.xVal,
        value: Math.round(item.sum * 100) / 100,
        average: Math.round((item.sum / (item.count || 1)) * 100) / 100,
        count: item.count,
      }));
    }

    // B. If a "Group By" series splitter is selected for Line/Bar/Area
    if (groupByKey && groupByKey !== 'none') {
      // Group by X-Axis unique values
      // Inside each X-Axis group, find the numeric values for each "Group By" Category
      const groupedData: Record<string, Record<string, any>> = {};

      rows.forEach((row) => {
        const xVal = String(row[xAxisKey] ?? 'Unknown');
        const gVal = String(row[groupByKey] ?? 'Other');
        const yVal = Number(row[yAxisKey] ?? 0);

        if (!groupedData[xVal]) {
          groupedData[xVal] = { name: xVal };
        }
        
        // Sum values if duplicates exist for cleaner render
        const currentSum = groupedData[xVal][gVal] || 0;
        groupedData[xVal][gVal] = Math.round((currentSum + yVal) * 100) / 100;
      });

      return Object.values(groupedData);
    }

    // C. Default Standard flat array (Map keys directly)
    return rows.map((row) => {
      const xVal = row[xAxisKey];
      return {
        ...row,
        name: xVal !== null && xVal !== undefined ? String(xVal) : '',
        [yAxisKey]: Number(row[yAxisKey] ?? 0),
      };
    });
  }, [rows, config]);

  // Extract distinct grouping keys if one is configured
  const seriesKeys = useMemo(() => {
    const { groupByKey, type } = config;
    if (type === 'pie' || type === 'radar') {
      return ['value'];
    }
    if (groupByKey && groupByKey !== 'none') {
      return Array.from(new Set(rows.map((row) => String(row[groupByKey] ?? 'Other')).filter(Boolean))).sort();
    }
    return [config.yAxisKey];
  }, [rows, config]);

  const activeColors = COLOR_THEMES[config.colorTheme] || COLOR_THEMES.modern_slate;

  return (
    <div className="bg-white rounded border border-slate-200 overflow-hidden shadow-sm flex flex-col h-full min-h-[450px]">
      {/* Tab Select Header */}
      <div className="flex border-b border-slate-200 bg-slate-50 justify-between items-center px-4 shrink-0">
        <div className="flex">
          <button
            id="tab-chart-viewer-view"
            onClick={() => setActiveTab('chart')}
            className={`px-4 py-3 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
              activeTab === 'chart'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5 text-blue-600" />
            Active Visualization
          </button>
          <button
            id="tab-chart-viewer-config"
            onClick={() => setActiveTab('config')}
            className={`px-4 py-3 text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 border-b-2 transition-all cursor-pointer ${
              activeTab === 'config'
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            Chart Customizer
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="font-semibold bg-slate-100 tracking-tight text-slate-600 px-2 py-0.5 rounded text-[10px] uppercase border border-slate-200">
            {config.type.replace('_', ' ')}
          </span>
        </div>
      </div>

      {activeTab === 'chart' ? (
        <div className="p-4 flex-1 flex flex-col min-h-0 bg-white">
          {rows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-gray-400 text-center">
              <BarChart3 className="w-12 h-12 text-gray-200 mb-3" />
              <p className="text-sm font-semibold">No data available for plotting</p>
              <p className="text-xs text-gray-400 max-w-sm mt-1">
                Configure dataset values, check filter settings or clear search terms to update chart rows.
              </p>
            </div>
          ) : (
            <div className="flex-1 min-h-[300px] w-full flex items-center justify-center relative">
              <ResponsiveContainer width="99%" height="100%">
                {(() => {
                  const dataWithNoLabels = chartData;
                  
                  // LINE CHART
                  if (config.type === 'line') {
                    return (
                      <LineChart data={dataWithNoLabels} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />}
                        <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 11 }} />
                        <YAxis stroke="#6b7280" style={{ fontSize: 11 }} />
                        {config.showTooltip && <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e5e7eb' }} />}
                        {config.showLegend && <Legend wrapperStyle={{ fontSize: 11 }} />}
                        {seriesKeys.map((key, i) => (
                          <Line
                            id={`line-series-${key}`}
                            key={key}
                            type={config.curveType}
                            dataKey={key}
                            stroke={activeColors[i % activeColors.length]}
                            strokeWidth={2.5}
                            activeDot={{ r: 6 }}
                            label={config.showValues ? { fill: '#374151', fontSize: 10, position: 'top' } : false}
                          />
                        ))}
                      </LineChart>
                    );
                  }

                  // BAR CHART (Stacked vs Grouped)
                  if (config.type === 'bar_grouped' || config.type === 'bar_stacked') {
                    const isStacked = config.type === 'bar_stacked';
                    return (
                      <BarChart data={dataWithNoLabels} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />}
                        <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 11 }} />
                        <YAxis stroke="#6b7280" style={{ fontSize: 11 }} />
                        {config.showTooltip && <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e5e7eb' }} />}
                        {config.showLegend && <Legend wrapperStyle={{ fontSize: 11 }} />}
                        {seriesKeys.map((key, i) => (
                          <Bar
                            id={`bar-series-${key}`}
                            key={key}
                            dataKey={key}
                            stackId={isStacked ? 'stacked' : undefined}
                            fill={activeColors[i % activeColors.length]}
                            radius={isStacked ? [0, 0, 0, 0] : [4, 4, 0, 0]}
                            label={config.showValues ? { fill: '#374151', fontSize: 10, position: 'top' } : false}
                          />
                        ))}
                      </BarChart>
                    );
                  }

                  // AREA CHART
                  if (config.type === 'area') {
                    return (
                      <AreaChart data={dataWithNoLabels} margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        {config.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />}
                        <XAxis dataKey="name" stroke="#6b7280" style={{ fontSize: 11 }} />
                        <YAxis stroke="#6b7280" style={{ fontSize: 11 }} />
                        {config.showTooltip && <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8, borderColor: '#e5e7eb' }} />}
                        {config.showLegend && <Legend wrapperStyle={{ fontSize: 11 }} />}
                        {seriesKeys.map((key, i) => {
                          const col = activeColors[i % activeColors.length];
                          return (
                            <React.Fragment key={key}>
                              <defs>
                                <linearGradient id={`grad-${key}-${i}`} x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor={col} stopOpacity={0.35} />
                                  <stop offset="95%" stopColor={col} stopOpacity={0.01} />
                                </linearGradient>
                              </defs>
                              <Area
                                id={`area-series-${key}`}
                                type={config.curveType}
                                dataKey={key}
                                stroke={col}
                                strokeWidth={2}
                                fill={`url(#grad-${key}-${i})`}
                                label={config.showValues ? { fill: '#374151', fontSize: 10, position: 'top' } : false}
                              />
                            </React.Fragment>
                          );
                        })}
                      </AreaChart>
                    );
                  }

                  // SCATTER PLOT
                  if (config.type === 'scatter') {
                    // X-Axis must be numeric for scatter plot (fallback to X index if text index)
                    const dataWithIndexes = dataWithNoLabels.map((d, i) => ({
                      ...d,
                      scatterX: isNaN(Number(d[config.xAxisKey])) ? i : Number(d[config.xAxisKey]),
                    }));

                    return (
                      <ScatterChart margin={{ top: 20, right: 30, left: 10, bottom: 20 }}>
                        {config.showGrid && <CartesianGrid strokeDasharray="3 3" opacity={0.6} />}
                        <XAxis
                          type="number"
                          dataKey="scatterX"
                          name={config.xAxisKey}
                          stroke="#6b7280"
                          style={{ fontSize: 11 }}
                          label={{ value: config.xAxisKey, position: 'insideBottom', offset: -5, fontSize: 11, fill: '#6b7280' }}
                        />
                        <YAxis
                          type="number"
                          dataKey={config.yAxisKey}
                          name={config.yAxisKey}
                          stroke="#6b7280"
                          style={{ fontSize: 11 }}
                        />
                        {config.showTooltip && <Tooltip cursor={{ strokeDasharray: '3 3' }} />}
                        {config.showLegend && <Legend wrapperStyle={{ fontSize: 11 }} />}
                        <Scatter
                          id="scatter-series-element"
                          name={`${config.xAxisKey} vs ${config.yAxisKey}`}
                          data={dataWithIndexes}
                          fill={activeColors[0]}
                        />
                      </ScatterChart>
                    );
                  }

                  // PIE CHART
                  if (config.type === 'pie') {
                    return (
                      <PieChart margin={{ top: 10, bottom: 10 }}>
                        {config.showTooltip && <Tooltip formatter={(value) => [`$${value}`, 'Aggregate Value']} />}
                        {config.showLegend && <Legend wrapperStyle={{ fontSize: 11 }} />}
                        <Pie
                          id="pie-chart-element"
                          data={dataWithNoLabels}
                          cx="50%"
                          cy="50%"
                          innerRadius="42%"
                          outerRadius="75%"
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={activeColors[index % activeColors.length]} />
                          ))}
                        </Pie>
                      </PieChart>
                    );
                  }

                  // RADAR CHART
                  if (config.type === 'radar') {
                    return (
                      <RadarChart cx="50%" cy="50%" outerRadius="72%" data={dataWithNoLabels}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis dataKey="name" style={{ fontSize: 10, fill: '#374151' }} />
                        <PolarRadiusAxis angle={30} domain={[0, 'auto']} style={{ fontSize: 9 }} />
                        <Radar
                          id="radar-chart-element"
                          name={config.yAxisKey}
                          dataKey="value"
                          stroke={activeColors[0]}
                          fill={activeColors[0]}
                          fillOpacity={0.25}
                        />
                        {config.showTooltip && <Tooltip />}
                      </RadarChart>
                    );
                  }

                  return null;
                })()}
              </ResponsiveContainer>
            </div>
          )}
        </div>
      ) : (
        <div className="p-4 overflow-y-auto flex-1 min-h-[300px] bg-white text-xs divide-y divide-slate-150 space-y-4">
          {/* Chart Type selection */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Visualization Layout / Type
              </label>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'line', label: 'Line Chart' },
                  { id: 'bar_grouped', label: 'Grouped Bar' },
                  { id: 'bar_stacked', label: 'Stacked Bar' },
                  { id: 'area', label: 'Area Chart' },
                  { id: 'scatter', label: 'Scatter Plot' },
                  { id: 'pie', label: 'Pie/Donut' },
                  { id: 'radar', label: 'Radar Spider' },
                ].map((t) => {
                  const isSel = config.type === t.id;
                  return (
                    <button
                      id={`preset-chart-${t.id}`}
                      key={t.id}
                      onClick={() => handleConfigPropertyChange('type', t.id as ChartType)}
                      className={`py-1.5 px-1 text-[11px] font-bold text-center rounded border transition-all cursor-pointer ${
                        isSel
                          ? 'border-blue-600 bg-blue-50 text-blue-700 font-bold shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-400 text-slate-650'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Design theme selector */}
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1">
                <Palette className="w-3.5 h-3.5 text-blue-600" /> Color Accent Scheme
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {Object.entries(COLOR_THEMES).map(([themeName, paletteColors]) => {
                  const isSel = config.colorTheme === themeName;
                  return (
                    <button
                      id={`theme-select-${themeName}`}
                      key={themeName}
                      onClick={() => handleConfigPropertyChange('colorTheme', themeName)}
                      className={`flex items-center gap-2 p-1.5 rounded border transition-all cursor-pointer ${
                        isSel ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600' : 'border-slate-220 bg-white hover:border-slate-400'
                      }`}
                    >
                      <div className="flex -space-x-1 shrink-0">
                        {paletteColors.slice(0, 3).map((col, idx) => (
                          <div
                            key={idx}
                            style={{ backgroundColor: col }}
                            className="w-3 h-3 rounded-full border border-white"
                          />
                        ))}
                      </div>
                      <span className="text-[10px] uppercase font-bold text-slate-600 leading-none truncate">
                        {themeName.replace('_', ' ')}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Axes mapping config */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 py-4">
            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Horizontal Value (X-Axis)
              </label>
              <select
                id="select-chart-xaxis"
                value={config.xAxisKey}
                onChange={(e) => handleConfigPropertyChange('xAxisKey', e.target.value)}
                className="w-full p-2 bg-white border border-slate-250 rounded text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {stringCols.concat(numericCols).map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name} ({col.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Metric Aggregator (Y-Axis)
              </label>
              <select
                id="select-chart-yaxis"
                value={config.yAxisKey}
                onChange={(e) => handleConfigPropertyChange('yAxisKey', e.target.value)}
                className="w-full p-2 bg-white border border-slate-250 rounded text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {numericCols.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">
                Splitting Dimension (Group By)
              </label>
              <select
                id="select-chart-groupby"
                value={config.groupByKey || 'none'}
                onChange={(e) => handleConfigPropertyChange('groupByKey', e.target.value)}
                disabled={config.type === 'pie' || config.type === 'radar'}
                className="w-full p-2 bg-white border border-slate-250 rounded text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
              >
                <option value="none">-- No Grouping --</option>
                {stringCols.map((col) => (
                  <option key={col.id} value={col.id}>
                    {col.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Aesthetic Toggle Switch checkboxes */}
          <div className="py-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <h4 className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Layout Adjustments
              </h4>
              <div className="space-y-1.5">
                <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
                  <input
                    id="checkbox-show-grid"
                    type="checkbox"
                    checked={config.showGrid}
                    onChange={(e) => handleConfigPropertyChange('showGrid', e.target.checked)}
                    className="rounded text-blue-600 border-slate-350 focus:ring-0 cursor-pointer"
                  />
                  <span>Render grid lines</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
                  <input
                    id="checkbox-show-legend"
                    type="checkbox"
                    checked={config.showLegend}
                    onChange={(e) => handleConfigPropertyChange('showLegend', e.target.checked)}
                    className="rounded text-blue-600 border-slate-350 focus:ring-0 cursor-pointer"
                  />
                  <span>Display series legend</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
                  <input
                    id="checkbox-show-tooltip"
                    type="checkbox"
                    checked={config.showTooltip}
                    onChange={(e) => handleConfigPropertyChange('showTooltip', e.target.checked)}
                    className="rounded text-blue-600 border-slate-350 focus:ring-0 cursor-pointer"
                  />
                  <span>Hover descriptions / tooltip</span>
                </label>
              </div>
            </div>

            <div>
              <h4 className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                Line & Form Customization
              </h4>
              <div className="space-y-2">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Curve Smoothing (Line/Area)</span>
                  <select
                    id="select-chart-curve"
                    value={config.curveType}
                    disabled={config.type !== 'line' && config.type !== 'area'}
                    onChange={(e) => handleConfigPropertyChange('curveType', e.target.value)}
                    className="p-1 px-2.5 bg-white border border-slate-300 rounded text-xs font-medium focus:outline-none focus:ring-0 disabled:opacity-50"
                  >
                    <option value="monotone">Monotone Curve (Smooth)</option>
                    <option value="linear">Straight (Linear)</option>
                    <option value="step">Step segments</option>
                  </select>
                </div>

                <label className="flex items-center gap-2 cursor-pointer select-none text-[11px] text-slate-600 font-medium">
                  <input
                    id="checkbox-show-labels"
                    type="checkbox"
                    checked={config.showValues}
                    onChange={(e) => handleConfigPropertyChange('showValues', e.target.checked)}
                    className="rounded text-blue-600 border-slate-350 focus:ring-0 cursor-pointer"
                  />
                  <span>Pin numbers over charts (Lines/Bars)</span>
                </label>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded border border-slate-200 self-center">
              <h5 className="font-bold text-slate-700 text-xs uppercase tracking-wider mb-1">Pairing Information</h5>
              <p className="text-[10px] text-slate-500 leading-relaxed font-sans">
                Change axes bindings at any time to query new dimensions. For Pie/Radar charts we sum categories seamlessly.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
