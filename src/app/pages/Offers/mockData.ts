import type { GroupMetrics } from '@/lib/statSig';

export type HoldoutOffer = 'no-offer' | 'lowest-tier';
export type PriorityMode = 'conversion' | 'margin';
export type OfferSetStatus = 'active' | 'paused' | 'completed';

export interface OfferTier {
  propensity: 'High' | 'Medium' | 'Low';
  offerLabel: string;
  offerType: string;
  impressions: number;
  conversions: number;
  revenue: number;
}

export interface TimeSeriesPoint {
  label: string;
  dynamicCVR: number;
  holdoutCVR: number;
}

export interface HoldoutConfig {
  holdoutPct: number;
  holdoutOffer: HoldoutOffer;
  priorityMode: PriorityMode;
  minDurationDays: number;
  sigThreshold: number;
  autoAdvance: boolean;
}

export interface OfferSet {
  id: string;
  name: string;
  status: OfferSetStatus;
  eligibilityCriteria: string;
  daysRunning: number;
  startDate: string;
  config: HoldoutConfig;
  tiers: OfferTier[];
  dynamicGroup: GroupMetrics;
  holdoutGroup: GroupMetrics;
  timeSeries: TimeSeriesPoint[];
}

// ─── Offer Set 1: Cart Abandoners (statistically significant → go 100%) ───────

const cartAbandonersTiers: OfferTier[] = [
  {
    propensity: 'High',
    offerLabel: 'Free Shipping',
    offerType: 'free-shipping',
    impressions: 6180,
    conversions: 618,
    revenue: 56040,
  },
  {
    propensity: 'Medium',
    offerLabel: '15% off $50+',
    offerType: 'pct-off-threshold',
    impressions: 7416,
    conversions: 594,
    revenue: 48120,
  },
  {
    propensity: 'Low',
    offerLabel: '10% off',
    offerType: 'pct-off',
    impressions: 4944,
    conversions: 270,
    revenue: 23730,
  },
];

// Dynamic: 18,540 impressions, 1,482 conv → 7.99% CVR
// Holdout: 2,060 impressions, 124 conv → 6.02% CVR
// Z ≈ 3.17, p ≈ 0.0016 → significant → go-100
const cartAbandonersTimeSeries: TimeSeriesPoint[] = [
  { label: 'Day 1', dynamicCVR: 5.8, holdoutCVR: 5.7 },
  { label: 'Day 2', dynamicCVR: 6.2, holdoutCVR: 5.9 },
  { label: 'Day 3', dynamicCVR: 6.5, holdoutCVR: 6.0 },
  { label: 'Day 4', dynamicCVR: 6.8, holdoutCVR: 5.9 },
  { label: 'Day 5', dynamicCVR: 7.1, holdoutCVR: 6.1 },
  { label: 'Day 6', dynamicCVR: 7.4, holdoutCVR: 6.0 },
  { label: 'Day 7', dynamicCVR: 7.6, holdoutCVR: 6.2 },
  { label: 'Day 8', dynamicCVR: 7.8, holdoutCVR: 6.0 },
  { label: 'Day 9', dynamicCVR: 7.9, holdoutCVR: 5.9 },
  { label: 'Day 10', dynamicCVR: 7.7, holdoutCVR: 6.1 },
  { label: 'Day 11', dynamicCVR: 8.1, holdoutCVR: 6.0 },
  { label: 'Day 12', dynamicCVR: 8.3, holdoutCVR: 6.2 },
  { label: 'Day 13', dynamicCVR: 8.5, holdoutCVR: 5.8 },
  { label: 'Day 14', dynamicCVR: 8.4, holdoutCVR: 6.1 },
  { label: 'Day 15', dynamicCVR: 8.6, holdoutCVR: 6.0 },
  { label: 'Day 16', dynamicCVR: 8.2, holdoutCVR: 5.9 },
  { label: 'Day 17', dynamicCVR: 8.9, holdoutCVR: 6.2 },
  { label: 'Day 18', dynamicCVR: 8.7, holdoutCVR: 6.0 },
  { label: 'Day 19', dynamicCVR: 8.5, holdoutCVR: 6.1 },
  { label: 'Day 20', dynamicCVR: 8.8, holdoutCVR: 5.9 },
  { label: 'Day 21', dynamicCVR: 9.1, holdoutCVR: 6.0 },
];

// ─── Offer Set 2: Browse Abandoners (still testing — low sample in holdout) ───

const browseAbandonersTiers: OfferTier[] = [
  {
    propensity: 'High',
    offerLabel: '10% off',
    offerType: 'pct-off',
    impressions: 1120,
    conversions: 78,
    revenue: 8640,
  },
  {
    propensity: 'Medium',
    offerLabel: '$5 off $40+',
    offerType: 'dollar-off-threshold',
    impressions: 840,
    conversions: 50,
    revenue: 5180,
  },
  {
    propensity: 'Low',
    offerLabel: 'No offer',
    offerType: 'no-offer',
    impressions: 280,
    conversions: 17,
    revenue: 1100,
  },
];

// Dynamic: 2,240 impressions, 145 conv → 6.47% CVR
// Holdout: 380 impressions, 22 conv → 5.79% CVR
// Z ≈ 0.87, p ≈ 0.38, holdout < 500 min sample → still-testing
const browseAbandonersTimeSeries: TimeSeriesPoint[] = [
  { label: 'Day 1', dynamicCVR: 5.5, holdoutCVR: 5.2 },
  { label: 'Day 2', dynamicCVR: 6.1, holdoutCVR: 5.8 },
  { label: 'Day 3', dynamicCVR: 6.4, holdoutCVR: 6.0 },
  { label: 'Day 4', dynamicCVR: 6.7, holdoutCVR: 5.6 },
  { label: 'Day 5', dynamicCVR: 6.5, holdoutCVR: 5.7 },
];

export const offerSets: OfferSet[] = [
  {
    id: 'cart-abandoners-bfcm',
    name: 'Cart Abandoners – BFCM Prep',
    status: 'active',
    eligibilityCriteria: 'Cart abandoned · US shoppers · Last 30 days',
    daysRunning: 21,
    startDate: 'Apr 22, 2026',
    config: {
      holdoutPct: 10,
      holdoutOffer: 'no-offer',
      priorityMode: 'conversion',
      minDurationDays: 14,
      sigThreshold: 0.05,
      autoAdvance: false,
    },
    tiers: cartAbandonersTiers,
    dynamicGroup: { impressions: 18540, conversions: 1482, revenue: 127890 },
    holdoutGroup: { impressions: 2060, conversions: 124, revenue: 8230 },
    timeSeries: cartAbandonersTimeSeries,
  },
  {
    id: 'browse-abandoners-new',
    name: 'Browse Abandoners – New Visitors',
    status: 'active',
    eligibilityCriteria: 'Browse abandoned · New visitors · 0 prior purchases',
    daysRunning: 5,
    startDate: 'May 8, 2026',
    config: {
      holdoutPct: 15,
      holdoutOffer: 'lowest-tier',
      priorityMode: 'margin',
      minDurationDays: 14,
      sigThreshold: 0.05,
      autoAdvance: true,
    },
    tiers: browseAbandonersTiers,
    dynamicGroup: { impressions: 2240, conversions: 145, revenue: 14920 },
    holdoutGroup: { impressions: 380, conversions: 22, revenue: 1880 },
    timeSeries: browseAbandonersTimeSeries,
  },
];
