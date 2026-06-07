/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Dataset } from '../types';

export const SAMPLE_DATASETS: Dataset[] = [
  {
    id: 'sales_performance',
    name: 'Global Sales & Operations',
    description: 'Quarterly sales transactions across divisions, regions, and products, tracking units sold, revenue, and margins.',
    columns: [
      { id: 'Date', name: 'Order Date', type: 'date' },
      { id: 'Region', name: 'Region', type: 'string', uniqueValues: ['North America', 'Europe', 'Asia Pacific', 'Latin America'] },
      { id: 'Category', name: 'Category', type: 'string', uniqueValues: ['Office Software', 'Cloud Infosec', 'Enterprise ERP', 'Support Licences'] },
      { id: 'Representative', name: 'Sales Representative', type: 'string', uniqueValues: ['Sarah Connor', 'John Miller', 'Elena Rostova', 'Kenji Sato'] },
      { id: 'Units', name: 'Units Purchased', type: 'number', min: 10, max: 250 },
      { id: 'Revenue', name: 'Revenue ($)', type: 'number', min: 1200, max: 45000 },
      { id: 'MarginPercent', name: 'Profit Margin (%)', type: 'number', min: 15, max: 85 }
    ],
    rows: [
      { Date: '2026-01-05', Region: 'North America', Category: 'Office Software', Representative: 'Sarah Connor', Units: 120, Revenue: 14400, MarginPercent: 65 },
      { Date: '2026-01-12', Region: 'Europe', Category: 'Cloud Infosec', Representative: 'Elena Rostova', Units: 85, Revenue: 21250, MarginPercent: 78 },
      { Date: '2026-01-15', Region: 'Asia Pacific', Category: 'Enterprise ERP', Representative: 'Kenji Sato', Units: 14, Revenue: 42000, MarginPercent: 45 },
      { Date: '2026-01-20', Region: 'North America', Category: 'Support Licences', Representative: 'John Miller', Units: 210, Revenue: 10500, MarginPercent: 85 },
      { Date: '2026-01-28', Region: 'Latin America', Category: 'Office Software', Representative: 'Sarah Connor', Units: 95, Revenue: 11400, MarginPercent: 55 },
      { Date: '2026-02-02', Region: 'Europe', Category: 'Enterprise ERP', Representative: 'Elena Rostova', Units: 11, Revenue: 33000, MarginPercent: 40 },
      { Date: '2026-02-08', Region: 'Asia Pacific', Category: 'Cloud Infosec', Representative: 'Kenji Sato', Units: 55, Revenue: 13750, MarginPercent: 70 },
      { Date: '2026-02-14', Region: 'North America', Category: 'Enterprise ERP', Representative: 'John Miller', Units: 15, Revenue: 45000, MarginPercent: 50 },
      { Date: '2026-02-20', Region: 'Europe', Category: 'Office Software', Representative: 'Elena Rostova', Units: 140, Revenue: 16800, MarginPercent: 60 },
      { Date: '2026-02-25', Region: 'Latin America', Category: 'Cloud Infosec', Representative: 'Sarah Connor', Units: 42, Revenue: 10500, MarginPercent: 72 },
      { Date: '2026-03-03', Region: 'Asia Pacific', Category: 'Support Licences', Representative: 'Kenji Sato', Units: 180, Revenue: 9000, MarginPercent: 80 },
      { Date: '2026-03-10', Region: 'North America', Category: 'Cloud Infosec', Representative: 'John Miller', Units: 95, Revenue: 23750, MarginPercent: 75 },
      { Date: '2026-03-15', Region: 'Europe', Category: 'Support Licences', Representative: 'Elena Rostova', Units: 240, Revenue: 12000, MarginPercent: 88 },
      { Date: '2026-03-22', Region: 'Latin America', Category: 'Enterprise ERP', Representative: 'Sarah Connor', Units: 8, Revenue: 24000, MarginPercent: 42 },
      { Date: '2026-03-29', Region: 'Asia Pacific', Category: 'Office Software', Representative: 'Kenji Sato', Units: 110, Revenue: 13200, MarginPercent: 58 },
      { Date: '2026-04-02', Region: 'North America', Category: 'Office Software', Representative: 'Sarah Connor', Units: 145, Revenue: 17400, MarginPercent: 66 },
      { Date: '2026-04-10', Region: 'Europe', Category: 'Cloud Infosec', Representative: 'Elena Rostova', Units: 110, Revenue: 27500, MarginPercent: 76 },
      { Date: '2026-04-14', Region: 'Asia Pacific', Category: 'Enterprise ERP', Representative: 'Kenji Sato', Units: 12, Revenue: 36000, MarginPercent: 44 },
      { Date: '2026-04-20', Region: 'North America', Category: 'Support Licences', Representative: 'John Miller', Units: 220, Revenue: 11000, MarginPercent: 84 },
      { Date: '2026-04-26', Region: 'Latin America', Category: 'Office Software', Representative: 'Sarah Connor', Units: 80, Revenue: 9600, MarginPercent: 56 },
      { Date: '2026-05-02', Region: 'Europe', Category: 'Enterprise ERP', Representative: 'Elena Rostova', Units: 10, Revenue: 30000, MarginPercent: 38 },
      { Date: '2026-05-09', Region: 'Asia Pacific', Category: 'Cloud Infosec', Representative: 'Kenji Sato', Units: 72, Revenue: 18000, MarginPercent: 72 },
      { Date: '2026-05-15', Region: 'North America', Category: 'Enterprise ERP', Representative: 'John Miller', Units: 14, Revenue: 42000, MarginPercent: 51 },
      { Date: '2026-05-23', Region: 'Europe', Category: 'Office Software', Representative: 'Elena Rostova', Units: 165, Revenue: 19800, MarginPercent: 62 },
      { Date: '2026-05-30', Region: 'Latin America', Category: 'Cloud Infosec', Representative: 'Sarah Connor', Units: 50, Revenue: 12500, MarginPercent: 74 }
    ]
  },
  {
    id: 'marketing_analytics',
    name: 'SaaS Marketing Campaigns',
    description: 'Ad campaign performance metrics evaluating user impressions, cost-per-click, acquisition, and conversion ratios.',
    columns: [
      { id: 'Campaign', name: 'Campaign Name', type: 'string', uniqueValues: ['Spring Growth', 'AI Solutions Showcase', 'Security Trust Drive', 'Developer Beta Hunt', 'Annual Spark Event'] },
      { id: 'Channel', name: 'Channel', type: 'string', uniqueValues: ['Google Search', 'LinkedIn Feed', 'Meta Ads', 'YouTube Preroll', 'Dev.to Sponsored'] },
      { id: 'Budget', name: 'Configured Budget ($)', type: 'number', min: 1000, max: 15000 },
      { id: 'Impressions', name: 'Ad Impressions', type: 'number', min: 5000, max: 750000 },
      { id: 'Clicks', name: 'Total Clicks', type: 'number', min: 100, max: 25000 },
      { id: 'Leads', name: 'Leads Recruited', type: 'number', min: 5, max: 4800 },
      { id: 'CostPerClick', name: 'Avg. CPC ($)', type: 'number', min: 0.15, max: 8.5 }
    ],
    rows: [
      { Campaign: 'Spring Growth', Channel: 'Google Search', Budget: 5000, Impressions: 125000, Clicks: 4500, Leads: 820, CostPerClick: 1.11 },
      { Campaign: 'Spring Growth', Channel: 'LinkedIn Feed', Budget: 8000, Impressions: 92000, Clicks: 2100, Leads: 340, CostPerClick: 3.81 },
      { Campaign: 'Spring Growth', Channel: 'Meta Ads', Budget: 6000, Impressions: 310000, Clicks: 8900, Leads: 1120, CostPerClick: 0.67 },
      { Campaign: 'AI Solutions Showcase', Channel: 'Google Search', Budget: 10000, Impressions: 180000, Clicks: 9200, Leads: 1950, CostPerClick: 1.09 },
      { Campaign: 'AI Solutions Showcase', Channel: 'LinkedIn Feed', Budget: 15000, Impressions: 140000, Clicks: 4800, Leads: 980, CostPerClick: 3.12 },
      { Campaign: 'AI Solutions Showcase', Channel: 'YouTube Preroll', Budget: 12000, Impressions: 650000, Clicks: 15200, Leads: 1450, CostPerClick: 0.79 },
      { Campaign: 'Security Trust Drive', Channel: 'Google Search', Budget: 4000, Impressions: 45000, Clicks: 1200, Leads: 250, CostPerClick: 3.33 },
      { Campaign: 'Security Trust Drive', Channel: 'LinkedIn Feed', Budget: 12000, Impressions: 85000, Clicks: 2400, Leads: 520, CostPerClick: 5.00 },
      { Campaign: 'Developer Beta Hunt', Channel: 'Dev.to Sponsored', Budget: 3500, Impressions: 64000, Clicks: 3100, Leads: 680, CostPerClick: 1.13 },
      { Campaign: 'Developer Beta Hunt', Channel: 'Google Search', Budget: 2500, Impressions: 32000, Clicks: 1100, Leads: 180, CostPerClick: 2.27 },
      { Campaign: 'Annual Spark Event', Channel: 'Meta Ads', Budget: 11000, Impressions: 520000, Clicks: 19800, Leads: 3200, CostPerClick: 0.56 },
      { Campaign: 'Annual Spark Event', Channel: 'YouTube Preroll', Budget: 15000, Impressions: 720000, Clicks: 21400, Leads: 2900, CostPerClick: 0.70 },
      { Campaign: 'Annual Spark Event', Channel: 'LinkedIn Feed', Budget: 7500, Impressions: 50000, Clicks: 1400, Leads: 210, CostPerClick: 5.36 },
      { Campaign: 'Security Trust Drive', Channel: 'Dev.to Sponsored', Budget: 3000, Impressions: 38000, Clicks: 950, Leads: 160, CostPerClick: 3.16 },
      { Campaign: 'Developer Beta Hunt', Channel: 'Meta Ads', Budget: 5000, Impressions: 190000, Clicks: 6700, Leads: 890, CostPerClick: 0.75 }
    ]
  },
  {
    id: 'user_demographics',
    name: 'Customer Surveys & Demographics',
    description: 'Demographic insights evaluating software user satisfaction scores, usage frequency, and tenure durations.',
    columns: [
      { id: 'Cohort', name: 'Age Group', type: 'string', uniqueValues: ['18-24 years', '25-34 years', '35-44 years', '45-54 years', '55+ years'] },
      { id: 'Industry', name: 'Primary Industry', type: 'string', uniqueValues: ['Hi-Tech & SaaS', 'Healthcare', 'Banking & FinTech', 'Education', 'Media & Entertainment'] },
      { id: 'Satisfaction', name: 'CSAT Score (1-10)', type: 'number', min: 1, max: 10 },
      { id: 'TenureMonths', name: 'Account Tenure (Months)', type: 'number', min: 1, max: 60 },
      { id: 'MonthlyVisits', name: 'App Launches/Month', type: 'number', min: 2, max: 120 },
      { id: 'Subscribed', name: 'Premium Subscribed', type: 'string', uniqueValues: ['Yes', 'No'] }
    ],
    rows: [
      { Cohort: '25-34 years', Industry: 'Hi-Tech & SaaS', Satisfaction: 9, TenureMonths: 18, MonthlyVisits: 45, Subscribed: 'Yes' },
      { Cohort: '18-24 years', Industry: 'Education', Satisfaction: 7, TenureMonths: 4, MonthlyVisits: 22, Subscribed: 'No' },
      { Cohort: '35-44 years', Industry: 'Banking & FinTech', Satisfaction: 10, TenureMonths: 36, MonthlyVisits: 84, Subscribed: 'Yes' },
      { Cohort: '45-54 years', Industry: 'Healthcare', Satisfaction: 8, TenureMonths: 24, MonthlyVisits: 31, Subscribed: 'Yes' },
      { Cohort: '25-34 years', Industry: 'Media & Entertainment', Satisfaction: 8, TenureMonths: 12, MonthlyVisits: 52, Subscribed: 'No' },
      { Cohort: '55+ years', Industry: 'Healthcare', Satisfaction: 9, TenureMonths: 48, MonthlyVisits: 14, Subscribed: 'Yes' },
      { Cohort: '25-34 years', Industry: 'Banking & FinTech', Satisfaction: 6, TenureMonths: 8, MonthlyVisits: 60, Subscribed: 'Yes' },
      { Cohort: '18-24 years', Industry: 'Hi-Tech & SaaS', Satisfaction: 9, TenureMonths: 11, MonthlyVisits: 92, Subscribed: 'Yes' },
      { Cohort: '35-44 years', Industry: 'Healthcare', Satisfaction: 5, TenureMonths: 15, MonthlyVisits: 18, Subscribed: 'No' },
      { Cohort: '45-54 years', Industry: 'Banking & FinTech', Satisfaction: 8, TenureMonths: 29, MonthlyVisits: 40, Subscribed: 'Yes' },
      { Cohort: '55+ years', Industry: 'Banking & FinTech', Satisfaction: 7, TenureMonths: 55, MonthlyVisits: 8, Subscribed: 'No' },
      { Cohort: '18-24 years', Industry: 'Media & Entertainment', Satisfaction: 8, TenureMonths: 2, MonthlyVisits: 38, Subscribed: 'No' },
      { Cohort: '35-44 years', Industry: 'Hi-Tech & SaaS', Satisfaction: 9, TenureMonths: 41, MonthlyVisits: 110, Subscribed: 'Yes' },
      { Cohort: '25-34 years', Industry: 'Education', Satisfaction: 7, TenureMonths: 6, MonthlyVisits: 15, Subscribed: 'No' },
      { Cohort: '45-54 years', Industry: 'Hi-Tech & SaaS', Satisfaction: 10, TenureMonths: 33, MonthlyVisits: 76, Subscribed: 'Yes' },
      { Cohort: '55+ years', Industry: 'Education', Satisfaction: 6, TenureMonths: 42, MonthlyVisits: 12, Subscribed: 'Yes' },
      { Cohort: '35-44 years', Industry: 'Media & Entertainment', Satisfaction: 8, TenureMonths: 20, MonthlyVisits: 65, Subscribed: 'No' },
      { Cohort: '25-34 years', Industry: 'Healthcare', Satisfaction: 4, TenureMonths: 5, MonthlyVisits: 28, Subscribed: 'No' }
    ]
  }
];
