export interface GroupMetrics {
  impressions: number;
  conversions: number;
  revenue: number;
}

export type Recommendation = 'go-100' | 're-evaluate' | 'still-testing';

export interface StatSigResult {
  controlCVR: number;
  treatmentCVR: number;
  relativeLift: number;
  absoluteLift: number;
  zScore: number;
  pValue: number;
  confidenceLevel: number;
  isSignificant: boolean;
  recommendation: Recommendation;
  revenuePerImpression: { control: number; treatment: number };
  revenueUplift: number;
}

export interface StatSigOptions {
  minSamplePerGroup?: number;
  significanceThreshold?: number;
  inconclusiveThreshold?: number;
}

const DEFAULT_MIN_SAMPLE = 500;
const DEFAULT_SIG_THRESHOLD = 0.05;
const DEFAULT_INCONCLUSIVE_THRESHOLD = 0.10;

// Abramowitz & Stegun approximation (error < 7.5e-8)
function normalCDF(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const poly =
    t *
    (0.31938153 +
      t *
        (-0.356563782 +
          t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
  const pdf = Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
  const cdf = 1 - pdf * poly;
  return z >= 0 ? cdf : 1 - cdf;
}

/**
 * Two-proportion Z-test comparing treatment (dynamic offers) vs. control (holdout).
 * Returns p-value, confidence level, relative lift, and a go/no-go recommendation.
 *
 * Recommendation logic:
 *   p < significanceThreshold  AND  lift > 0  →  'go-100'
 *   p < significanceThreshold  AND  lift ≤ 0  →  're-evaluate'
 *   minSample met  AND  p > inconclusiveThreshold  →  're-evaluate'
 *   otherwise  →  'still-testing'
 */
export function calculateStatSig(
  control: GroupMetrics,
  treatment: GroupMetrics,
  options: StatSigOptions = {},
): StatSigResult {
  const minSample = options.minSamplePerGroup ?? DEFAULT_MIN_SAMPLE;
  const sigThreshold = options.significanceThreshold ?? DEFAULT_SIG_THRESHOLD;
  const inconclusiveThreshold =
    options.inconclusiveThreshold ?? DEFAULT_INCONCLUSIVE_THRESHOLD;

  const p1 = control.conversions / control.impressions;
  const p2 = treatment.conversions / treatment.impressions;
  const pooled =
    (control.conversions + treatment.conversions) /
    (control.impressions + treatment.impressions);

  const se = Math.sqrt(
    pooled * (1 - pooled) * (1 / control.impressions + 1 / treatment.impressions),
  );

  const zScore = se === 0 ? 0 : (p2 - p1) / se;
  const pValue = 2 * (1 - normalCDF(Math.abs(zScore)));
  const confidenceLevel = 1 - pValue;
  const isSignificant = pValue < sigThreshold;
  const relativeLift = p1 === 0 ? 0 : (p2 - p1) / p1;
  const absoluteLift = p2 - p1;

  const hasMinSample =
    control.impressions >= minSample && treatment.impressions >= minSample;

  let recommendation: Recommendation;
  if (isSignificant) {
    recommendation = relativeLift > 0 ? 'go-100' : 're-evaluate';
  } else if (hasMinSample && pValue > inconclusiveThreshold) {
    recommendation = 're-evaluate';
  } else {
    recommendation = 'still-testing';
  }

  return {
    controlCVR: p1,
    treatmentCVR: p2,
    relativeLift,
    absoluteLift,
    zScore,
    pValue,
    confidenceLevel,
    isSignificant,
    recommendation,
    revenuePerImpression: {
      control: control.revenue / control.impressions,
      treatment: treatment.revenue / treatment.impressions,
    },
    revenueUplift:
      treatment.revenue / treatment.impressions -
      control.revenue / control.impressions,
  };
}
