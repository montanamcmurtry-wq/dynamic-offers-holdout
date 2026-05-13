import { useState } from 'react';
import { Info } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/app/components/ui/card';
import { Label } from '@/app/components/ui/label';
import { Slider } from '@/app/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/app/components/ui/radio-group';
import { Switch } from '@/app/components/ui/switch';
import { Button } from '@/app/components/ui/button';
import { Separator } from '@/app/components/ui/separator';
import { Badge } from '@/app/components/ui/badge';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/app/components/ui/tooltip';
import type { OfferSet, HoldoutOffer, PriorityMode } from '../mockData';

const TIER_COLORS: Record<string, string> = {
  High: 'bg-mid-blue/10 text-mid-blue',
  Medium: 'bg-teal/10 text-teal',
  Low: 'bg-default-gray/30 text-darker-gray',
};

function SectionLabel({ children, tooltip }: { children: React.ReactNode; tooltip?: string }) {
  return (
    <div className="flex items-center gap-1.5 mb-3">
      <span className="text-sm font-medium text-foreground">{children}</span>
      {tooltip && (
        <Tooltip>
          <TooltipTrigger asChild>
            <Info className="size-3.5 text-muted-foreground cursor-help" />
          </TooltipTrigger>
          <TooltipContent className="max-w-60">{tooltip}</TooltipContent>
        </Tooltip>
      )}
    </div>
  );
}

interface HoldoutSetupProps {
  offerSet: OfferSet;
}

export function HoldoutSetup({ offerSet }: HoldoutSetupProps) {
  const [holdoutPct, setHoldoutPct] = useState(offerSet.config.holdoutPct);
  const [holdoutOffer, setHoldoutOffer] = useState<HoldoutOffer>(offerSet.config.holdoutOffer);
  const [priorityMode, setPriorityMode] = useState<PriorityMode>(offerSet.config.priorityMode);
  const [minDuration, setMinDuration] = useState(offerSet.config.minDurationDays);
  const [sigThreshold, setSigThreshold] = useState(offerSet.config.sigThreshold);
  const [autoAdvance, setAutoAdvance] = useState(offerSet.config.autoAdvance);
  const [saved, setSaved] = useState(false);

  const lowestTier = offerSet.tiers[offerSet.tiers.length - 1];
  const dynamicPct = 100 - holdoutPct;

  function handleSave() {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="space-y-6">
      {/* Propensity → Offer Mapping */}
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-lg font-medium">Propensity tier → offer mapping</CardTitle>
        </CardHeader>
        <CardContent className="pt-5">
          <div className="space-y-3">
            {offerSet.tiers.map((tier) => (
              <div key={tier.propensity} className="flex items-center justify-between py-2.5 px-3 rounded-lg bg-muted/50 border border-border/60">
                <div className="flex items-center gap-3">
                  <Badge className={TIER_COLORS[tier.propensity]} variant="outline">
                    {tier.propensity} propensity
                  </Badge>
                  <span className="text-sm font-medium">{tier.offerLabel}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {((tier.conversions / tier.impressions) * 100).toFixed(1)}% CVR
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-xs text-muted-foreground">
            Propensity scoring runs at trigger time. Users are served the offer mapped to their tier, subject to the holdout split below.
          </p>
        </CardContent>
      </Card>

      {/* Holdout Group Configuration */}
      <Card>
        <CardHeader className="border-b pb-4">
          <CardTitle className="text-lg font-medium">Holdout group configuration</CardTitle>
        </CardHeader>
        <CardContent className="pt-5 space-y-7">

          {/* Split ratio */}
          <div>
            <SectionLabel tooltip="Percentage of eligible shoppers who receive the holdout offer instead of a dynamic offer. Minimum 2 weeks of data is required before results are actionable.">
              Holdout split
            </SectionLabel>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <Slider
                  value={[holdoutPct]}
                  onValueChange={([v]) => setHoldoutPct(v)}
                  min={5}
                  max={50}
                  step={5}
                />
              </div>
              <div className="flex items-center justify-center w-16 h-8 rounded-md border border-border bg-muted text-sm font-medium tabular-nums">
                {holdoutPct}%
              </div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-muted-foreground">
              <span>{holdoutPct}% holdout group</span>
              <span>{dynamicPct}% dynamic offers</span>
            </div>
            {/* Visual split bar */}
            <div className="mt-3 flex rounded-md overflow-hidden h-5 text-xs font-medium">
              <div
                className="flex items-center justify-center bg-mid-blue text-white transition-all duration-200"
                style={{ width: `${dynamicPct}%` }}
              >
                {dynamicPct >= 30 && `${dynamicPct}% Dynamic`}
              </div>
              <div
                className="flex items-center justify-center bg-default-gray/60 text-darker-gray transition-all duration-200"
                style={{ width: `${holdoutPct}%` }}
              >
                {holdoutPct >= 15 && `${holdoutPct}% Holdout`}
              </div>
            </div>
          </div>

          <Separator />

          {/* Holdout offer */}
          <div>
            <SectionLabel tooltip="What the holdout group receives. 'No offer' is the true baseline — it measures lift against sending nothing. 'Lowest tier' measures lift against your floor discount.">
              Holdout offer
            </SectionLabel>
            <RadioGroup
              value={holdoutOffer}
              onValueChange={(v) => setHoldoutOffer(v as HoldoutOffer)}
              className="space-y-3"
            >
              <label className="flex items-start gap-3 p-3 rounded-lg border border-border cursor-pointer hover:bg-muted/40 transition-colors has-[input:checked]:border-mid-blue has-[input:checked]:bg-subdued-blue-hover">
                <RadioGroupItem value="no-offer" id="holdout-no-offer" className="mt-0.5" />
                <div>
                  <div className="text-sm font-medium">No offer</div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    True baseline — measures incremental lift from any discount vs. no discount. Best for calculating real margin impact.
                  </div>
                </div>
              </label>
              <label className="flex items-start gap-3 p-3 rounded-lg border border-border cursor-pointer hover:bg-muted/40 transition-colors has-[input:checked]:border-mid-blue has-[input:checked]:bg-subdued-blue-hover">
                <RadioGroupItem value="lowest-tier" id="holdout-lowest-tier" className="mt-0.5" />
                <div>
                  <div className="text-sm font-medium">
                    Lowest tier offer
                    <span className="ml-2 text-xs font-normal text-muted-foreground">
                      ({lowestTier.offerLabel})
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground mt-0.5">
                    Measures lift of the full dynamic system over your floor discount. Holdout users always receive the minimum offer.
                  </div>
                </div>
              </label>
            </RadioGroup>
          </div>

          <Separator />

          {/* Priority mode */}
          <div>
            <SectionLabel tooltip="When a user qualifies for multiple offers, this determines which one wins.">
              Conflict priority
            </SectionLabel>
            <div className="flex rounded-lg border border-border overflow-hidden w-fit">
              {(['conversion', 'margin'] as PriorityMode[]).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setPriorityMode(mode)}
                  className={`px-4 py-2 text-sm font-medium transition-colors cursor-pointer ${
                    priorityMode === mode
                      ? 'bg-mid-blue text-white'
                      : 'bg-card text-foreground hover:bg-muted'
                  }`}
                >
                  {mode === 'conversion' ? 'Prioritize conversion' : 'Prioritize margin'}
                </button>
              ))}
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {priorityMode === 'conversion'
                ? 'Highest-value offer wins — maximizes CVR, higher discount spend.'
                : 'Lowest-cost offer wins — protects margin, potentially lower CVR.'}
            </p>
          </div>

          <Separator />

          {/* Test parameters */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <SectionLabel tooltip="Minimum calendar days before statistical significance is evaluated. Accounts for weekly traffic cycles.">
                Minimum test duration
              </SectionLabel>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={7}
                  max={90}
                  value={minDuration}
                  onChange={(e) => setMinDuration(Number(e.target.value))}
                  className="w-20 h-8 px-2 rounded-md border border-border bg-card text-sm text-center tabular-nums focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <span className="text-sm text-muted-foreground">days</span>
              </div>
            </div>

            <div>
              <SectionLabel tooltip="Confidence level required before surfacing a 'Go 100%' or 'Re-evaluate' recommendation.">
                Significance threshold
              </SectionLabel>
              <div className="flex rounded-lg border border-border overflow-hidden w-fit">
                {[
                  { label: '90%', value: 0.10 },
                  { label: '95%', value: 0.05 },
                  { label: '99%', value: 0.01 },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSigThreshold(opt.value)}
                    className={`px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                      sigThreshold === opt.value
                        ? 'bg-mid-blue text-white'
                        : 'bg-card text-foreground hover:bg-muted'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Separator />

          {/* Auto-advance */}
          <div className="flex items-center justify-between">
            <div>
              <SectionLabel>Auto-advance on significance</SectionLabel>
              <p className="text-xs text-muted-foreground -mt-2">
                {autoAdvance
                  ? 'Automatically rolls out to 100% when the test reaches significance and minimum duration.'
                  : 'Flags the result and waits for your manual review before rolling out.'}
              </p>
            </div>
            <Switch
              checked={autoAdvance}
              onCheckedChange={setAutoAdvance}
            />
          </div>
        </CardContent>
      </Card>

      {/* Save */}
      <div className="flex justify-end gap-3">
        <Button variant="outline">Cancel</Button>
        <Button onClick={handleSave}>
          {saved ? 'Saved ✓' : 'Save configuration'}
        </Button>
      </div>
    </div>
  );
}
