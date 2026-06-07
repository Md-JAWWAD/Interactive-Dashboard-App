/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ColumnType = 'number' | 'string' | 'date';

export interface ColumnDefinition {
  id: string; // matches the key in the row objects
  name: string; // human-readable header label
  type: ColumnType;
  uniqueValues?: string[]; // cache of unique values for string types
  min?: number; // min value if number
  max?: number; // max value if number
}

export interface Dataset {
  id: string;
  name: string;
  description: string;
  columns: ColumnDefinition[];
  rows: Record<string, any>[];
  isCustom?: boolean;
}

export type ChartType = 'line' | 'bar_grouped' | 'bar_stacked' | 'area' | 'scatter' | 'pie' | 'radar';

export interface ChartConfig {
  type: ChartType;
  xAxisKey: string;
  yAxisKey: string; // numeric column
  groupByKey?: string; // categorical column to split series
  colorTheme: string; // key of pre-defined color schemes
  showGrid: boolean;
  showLegend: boolean;
  showTooltip: boolean;
  curveType: 'monotone' | 'linear' | 'step';
  showValues: boolean;
}

export interface FilterState {
  search: string;
  categoricalFilters: Record<string, string[]>; // columnId -> list of allowed values (empty means all)
  numericFilters: Record<string, { min: number; max: number; currentMin: number; currentMax: number }>; // columnId -> active range
}
