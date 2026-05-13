import { useState } from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  FlaskConical,
  TrendingUp,
  TrendingDown,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, ReferenceLine, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Badge } from '@/app/components/ui/badge';
import { Button } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/app/components/ui/table';
import { ChartContainer, ChartTooltip, ChartTooltipContent } from '@/app/components/ui/chart';
import { calculateStatSig } from '@/lib/statSig';
import type { OfferSet } from '../mockData';

const TIER_COLORS: Record<string, string> = {
  High: 'bg-mid-blue/10 text-mid-blue',
  Medium: 'bg-teal/10 text-teal',
  Low: 'bg-default-gray/30 text-darker-gray',
};

function fmt(n: number, decimals = 0) {
  return n.toLocaleString('en-US', { maximumFractionDigits: decimals });
}
function fmtPct(n: number, decimals = 2) {
  return `${(n * 100).toFixed(decimals)}%`;
}
function fmtDollars(n: number) {
  return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}
function fmtDelta(n: number, suffix = 'pp', positive = true) {
  const sign = n > 0 ? '+' : '';
  const color = (n > 0) === positive ? 'text-green' : 'text-red';
  return <span className={color}>{sign}{n.toFixed(2)}{suffix}</span>;
}

interface SignificanceBannerProps {
  result: ReturnType<typeof calculateStatSig>;
  onGoFull: () => void;
}

function SignificanceBanner({ result, onGoFull }: SignificanceBannerProps) {
  const { recommendation, confidenceLevel, zScore, pValue } = result;

  if (recommendation === 'go-100') {
    return (
      <div className="rounded-xl border border-green/30 bg-green/8 p-5">
        <div className="flex items-start gap-4">
          <CheckCircle2 className="size-5 text-green mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-green text-sm">Test has reached statistical significance</div>
            <p className="text-sm text-foreground/80 mt-1">
              Your Dynamic Offers strategy is outperforming the holdout group at{' '}
              <strong>{(confidenceLevel * 100).toFixed(1)}% confidence</strong>. This offer set is
              ready to roll out to 100% of eligible shoppers.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>Z-score: <strong>{zScore.toFixed(2)}</strong></span>
              <span>p-value: <strong>{pValue.toFixed(4)}</strong></span>
              <span>Confidence: <strong>{(confidenceLevel * 100).toFixed(1)}%</strong></span>
              <span>Lift: <strong>+{(result.relativeLift * 100).toFixed(1)}% CVR</strong></span>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button size="sm" onClick={onGoFull}>Go 100% Dynamic →</Button>
            <Button size="sm" variant="outline">Download report</Button>
          </div>
        </div>
      </div>
    );
  }

  if (recommendation === 're-evaluate') {
    return (
      <div className="rounded-xl border border-yellow/40 bg-yellow/8 p-5">
        <div className="flex items-start gap-4">
          <AlertTriangle className="size-5 text-yellow-600 mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-yellow-700 text-sm">Test is inconclusive — re-evaluation recommended</div>
            <p className="text-sm text-foreground/80 mt-1">
              Minimum sample size has been reached but the result did not meet your{' '}
              {(1 - pValue) < 0.90 ? '90%' : '95%'} significance threshold. Consider adjusting your
              offer mapping or extending the test window.
            </p>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <span>Z-score: <strong>{zScore.toFixed(2)}</strong></span>
              <span>p-value: <strong>{pValue.toFixed(4)}</strong></span>
              <span>Observed lift: <strong>{result.relativeLift >= 0 ? '+' : ''}{(result.relativeLift * 100).toFixed(1)}% CVR</strong></span>
            </div>
          </div>
          <Button size="sm" variant="outline">Download report</Button>
        </div>
      </div>
    );
  }

  // still-testing
  return (
    <div className="rounded-xl border border-mid-blue/20 bg-mid-blue/5 p-5">
      <div className="flex items-start gap-4">
        <FlaskConical className="size-5 text-mid-blue mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="font-semibold text-mid-blue text-sm">Test in progress — collecting data</div>
          <p className="text-sm text-foreground/80 mt-1">
            The test is still building toward the minimum sample size. Results will be evaluated once
            enough impressions have been collected in both groups.
          </p>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span>Z-score: <strong>{zScore.toFixed(2)}</strong></span>
            <span>Current confidence: <strong>{(confidenceLevel * 100).toFixed(1)}%</strong></span>
            <span>Holdout impressions: <strong>{fmt(500)} needed</strong></span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  label: string;
  value: string;
  delta?: string | null;
  deltaPositive?: boolean;
  subValue?: string;
}

function MetricCard({ label, value, delta, subValue }: MetricCardProps) {
  return (
    <Card size="sm">
      <CardContent className="pt-4">
        <div className="text-xs text-muted-foreground mb-1">{label}</div>
        <div className="text-2xl font-semibold tabular-nums">{value}</div>
        {delta && <div className="text-sm font-medium text-green mt-1">{delta}</div>}
        {subValue && <div className="text-xs text-muted-foreground mt-1">{subValue}</div>}
      </CardContent>
    </Card>
  );
}

interface HoldoutDashboardProps {
  offerSet: OfferSet;
}

export function HoldoutDashboard({ offerSet }: HoldoutDashboardProps) {
  const [showStatDetails, setShowStatDetails] = useState(false);
  const [wentFull, setWentFull] = useState(false);

  const result = calculateStatSig(offerSet.holdoutGroup, offerSet.dynamicGroup, {
    minSamplePerGroup: 500,
    significanceThreshold: offerSet.config.sigThreshold,
  });

  const chartConfig = {
    dynamicCVR: { label: 'Dynamic offers', color: 'var(--color-mid-blue)' },
    holdoutCVR: { label: 'Holdout group', color: 'var(--color-dark-gray)' },
  };

  const dynamicCVRPct = (result.treatmentCVR * 100).toFixed(2);
  const holdoutCVRPct = (result.controlCVR * 100).toFixed(2);
  const liftPct = `+${(result.relativeLift * 100).toFixed(1)}%`;
  const absPP = `+${(result.absoluteLift * 100).toFixed(2)}pp`;
  const revUplift = fmtDollars(result.revenueUplift);

  const dynamicRevPerImp = result.revenuePerImpression.treatment;
  const holdoutRevPerImp = result.revenuePerImpression.control;

  return (
    <div className="space-y-6">
      {/* Significance banner */}
      <SignificanceBanner
        result={result}
        onGoFull={() => setWentFull(true)}
      />

      {wentFull && (
        <div className="rounded-lg border border-green/30 bg-green/8 px-4 py-3 text-sm text-green font-medium">
          ✓ Offer set queued to roll out to 100% of eligible shoppers at next send cycle.
        </div>
      )}

      {/* Key metrics */}
      <div className="grid grid-cols-4 gap-4">
        <MetricCard
          label="Dynamic CVR"
          value={`${dynamicCVRPct}%`}
          delta={`${liftPct} lift`}
          subValue={`vs. ${holdoutCVRPct}% holdout`}
        />
        <MetricCard
          label="Absolute lift"
          value={absPP}
          subValue="percentage points over holdout"
        />
        <MetricCard
          label="Rev / impression (dynamic)"
          value={`$${dynamicRevPerImp.toFixed(2)}`}
          delta={`${revUplift} / imp vs. holdout`}
          subValue={`vs. $${holdoutRevPerImp.toFixed(2)} holdout`}
        />
        <MetricCard
          label="Total dynamic revenue"
          value={fmtDollars(offerSet.dynamicGroup.revenue)}
          subValue={`${fmt(offerSet.dynamicGroup.impressions)} impressions`}
        />
      </div>

      {/* CVR trend chart */}
      <Card>
        <CardHeader className="border-b pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium">CVR over time</CardTitle>
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-3 rounded-full bg-mid-blue" />
                Dynamic offers
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block size-3 rounded-full bg-dark-gray" />
                Holdout group
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-5">
          <ChartContainer config={chartConfig} className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={offerSet.timeSeries} margin={{ top: 4, right: 8, bottom: 0, left: -8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-light-gray)" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: 'var(--color-darker-gray)' }}
                  tickLine={false}
                  axisLine={false}
                  interval={offerSet.timeSeries.length > 10 ? 6 : 0}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: 'var(--color-darker-gray)' }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v}%`}
                  domain={['auto', 'auto']}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(value, name) => [
                        `${Number(value).toFixed(1)}%`,
                        name === 'dynamicCVR' ? 'Dynamic offers' : 'Holdout group',
                      ]}
                    />
                  }
                />
                {offerSet.config.minDurationDays <= offerSet.daysRunning && (
                  <ReferenceLine
                    x={`Day ${offerSet.config.minDurationDays}`}
                    stroke="var(--color-dark-gray)"
                    strokeDasharray="4 2"
                    label={{ value: 'Min. duration', position: 'top', fontSize: 10, fill: 'var(--color-darker-gray)' }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="dynamicCVR"
                  stroke="var(--color-mid-blue)"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
                <Line
                  type="monotone"
                  dataKey="holdoutCVR"
                  stroke="var(--color-dark-gray)"
                  strokeWidth={2}
                  strokeDasharray="5 3"
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Performance comparison table */}
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-lg font-medium">Group comparison</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Metric</TableHead>
                <TableHead className="text-right font-medium text-mid-blue">Dynamic offers</TableHead>
                <TableHead className="text-right">Holdout group</TableHead>
                <TableHead className="text-right pr-6">Δ vs. holdout</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="pl-6 text-muted-foreground">Impressions</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmt(offerSet.dynamicGroup.impressions)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(offerSet.holdoutGroup.impressions)}</TableCell>
                <TableCell className="text-right pr-6 text-muted-foreground">—</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="pl-6 text-muted-foreground">Conversions</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmt(offerSet.dynamicGroup.conversions)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmt(offerSet.holdoutGroup.conversions)}</TableCell>
                <TableCell className="text-right pr-6 text-muted-foreground">—</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="pl-6 text-muted-foreground">CVR</TableCell>
                <TableCell className="text-right font-semibold tabular-nums">{fmtPct(result.treatmentCVR)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtPct(result.controlCVR)}</TableCell>
                <TableCell className="text-right pr-6 tabular-nums">
                  {fmtDelta(result.absoluteLift * 100, 'pp')}
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="pl-6 text-muted-foreground">Revenue</TableCell>
                <TableCell className="text-right font-medium tabular-nums">{fmtDollars(offerSet.dynamicGroup.revenue)}</TableCell>
                <TableCell className="text-right tabular-nums">{fmtDollars(offerSet.holdoutGroup.revenue)}</TableCell>
                <TableCell className="text-right pr-6 text-muted-foreground">—</TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="pl-6 text-muted-foreground">Rev / impression</TableCell>
                <TableCell className="text-right font-medium tabular-nums">${dynamicRevPerImp.toFixed(2)}</TableCell>
                <TableCell className="text-right tabular-nums">${holdoutRevPerImp.toFixed(2)}</TableCell>
                <TableCell className="text-right pr-6 tabular-nums">
                  {fmtDelta(dynamicRevPerImp - holdoutRevPerImp, '', true)}
                  <span className="text-muted-foreground"> /imp</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Per-offer breakdown */}
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-lg font-medium">Per-offer breakdown (dynamic group)</CardTitle>
        </CardHeader>
        <CardContent className="pt-0 px-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Offer</TableHead>
                <TableHead>Tier</TableHead>
                <TableHead className="text-right">Impressions</TableHead>
                <TableHead className="text-right">Conversions</TableHead>
                <TableHead className="text-right">CVR</TableHead>
                <TableHead className="text-right pr-6">Revenue</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {offerSet.tiers.map((tier) => {
                const cvr = tier.conversions / tier.impressions;
                const vsHoldout = cvr - result.controlCVR;
                return (
                  <TableRow key={tier.propensity}>
                    <TableCell className="pl-6 font-medium">{tier.offerLabel}</TableCell>
                    <TableCell>
                      <Badge className={TIER_COLORS[tier.propensity]} variant="outline">
                        {tier.propensity}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(tier.impressions)}</TableCell>
                    <TableCell className="text-right tabular-nums">{fmt(tier.conversions)}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      <span className="font-medium">{(cvr * 100).toFixed(1)}%</span>
                      <span className="ml-1.5 text-xs">
                        {vsHoldout > 0 ? (
                          <span className="text-green flex items-center justify-end gap-0.5">
                            <TrendingUp className="size-3" />+{(vsHoldout * 100).toFixed(1)}pp
                          </span>
                        ) : (
                          <span className="text-red flex items-center justify-end gap-0.5">
                            <TrendingDown className="size-3" />{(vsHoldout * 100).toFixed(1)}pp
                          </span>
                        )}
                      </span>
                    </TableCell>
                    <TableCell className="text-right pr-6 tabular-nums">{fmtDollars(tier.revenue)}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Statistical details (collapsible) */}
      <div>
        <button
          onClick={() => setShowStatDetails(!showStatDetails)}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          {showStatDetails ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
          Statistical test details
        </button>
        {showStatDetails && (
          <Card className="mt-3">
            <CardContent className="pt-5">
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Test method</div>
                  <div className="font-medium">Two-proportion Z-test</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Z-score</div>
                  <div className="font-medium tabular-nums">{result.zScore.toFixed(4)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">p-value (two-tailed)</div>
                  <div className="font-medium tabular-nums">{result.pValue.toFixed(6)}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Confidence level</div>
                  <div className="font-medium tabular-nums">{(result.confidenceLevel * 100).toFixed(2)}%</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Significance threshold</div>
                  <div className="font-medium">p &lt; {offerSet.config.sigThreshold}</div>
                </div>
                <div>
                  <div className="text-xs text-muted-foreground mb-1">Relative CVR lift</div>
                  <div className="font-medium tabular-nums text-green">+{(result.relativeLift * 100).toFixed(2)}%</div>
                </div>
              </div>
              <Separator className="my-4" />
              <p className="text-xs text-muted-foreground">
                The Z-test compares conversion rates between the dynamic offer group and holdout
                using a pooled standard error. A p-value below the threshold means the observed
                difference is unlikely to be due to chance. Coupon redemption is assumed at
                conversion time — net revenue is the primary recommended metric.
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
