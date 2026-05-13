import { useNavigate } from 'react-router';
import {
  CheckCircle2,
  FlaskConical,
  AlertTriangle,
  ChevronRight,
  Plus,
  Home,
} from 'lucide-react';
import { Button } from '@/app/components/ui/button';
import { calculateStatSig } from '@/lib/statSig';
import { offerSets } from './mockData';
import type { OfferSet } from './mockData';

function RecommendationChip({ recommendation }: { recommendation: string }) {
  if (recommendation === 'go-100') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium" style={{ color: '#25b89d' }}>
        <CheckCircle2 className="size-3.5" />
        Ready to go 100%
      </span>
    );
  }
  if (recommendation === 're-evaluate') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-yellow-600">
        <AlertTriangle className="size-3.5" />
        Re-evaluate
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-mid-blue">
      <FlaskConical className="size-3.5" />
      Still testing
    </span>
  );
}

function OfferSetRow({ offerSet, onClick }: { offerSet: OfferSet; onClick: () => void }) {
  const result = calculateStatSig(offerSet.holdoutGroup, offerSet.dynamicGroup, {
    minSamplePerGroup: 500,
    significanceThreshold: offerSet.config.sigThreshold,
  });

  const dynamicCVR = (result.treatmentCVR * 100).toFixed(2);
  const holdoutCVR = (result.controlCVR * 100).toFixed(2);
  const liftLabel =
    result.relativeLift > 0
      ? `+${(result.relativeLift * 100).toFixed(1)}%`
      : `${(result.relativeLift * 100).toFixed(1)}%`;
  const liftPositive = result.relativeLift > 0;

  return (
    <button
      onClick={onClick}
      className="w-full text-left px-6 py-4 flex items-center gap-6 hover:bg-muted/40 transition-colors border-b border-[#e8e8e8] last:border-0 group cursor-pointer"
    >
      {/* Name + meta */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2.5 mb-1">
          <span className="font-medium text-sm text-foreground">{offerSet.name}</span>
          {offerSet.status === 'active' && (
            <span className="inline-flex items-center px-1.5 py-px rounded text-[11px] font-medium shrink-0"
              style={{ background: 'rgba(37, 184, 157, 0.2)', color: '#25b89d' }}>
              Active
            </span>
          )}
        </div>
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>Started {offerSet.startDate}</span>
          <span>·</span>
          <span>{offerSet.daysRunning} days running</span>
          <span>·</span>
          <span>{offerSet.config.holdoutPct}% holdout</span>
          <span>·</span>
          <span>
            {offerSet.config.holdoutOffer === 'no-offer' ? 'No-offer baseline' : 'Lowest-tier baseline'}
          </span>
        </div>
      </div>

      {/* CVR comparison */}
      <div className="text-right shrink-0 w-36">
        <div className="text-[11px] text-muted-foreground mb-0.5">CVR comparison</div>
        <div className="text-sm tabular-nums">
          <span className="font-semibold text-mid-blue">{dynamicCVR}%</span>
          <span className="text-muted-foreground mx-1">vs</span>
          <span className="text-foreground">{holdoutCVR}%</span>
        </div>
        <div className={`text-xs font-medium mt-0.5 ${liftPositive ? '' : 'text-red'}`}
          style={liftPositive ? { color: '#25b89d' } : {}}>
          {liftLabel} lift
        </div>
      </div>

      {/* Test result */}
      <div className="w-44 shrink-0 text-right">
        <RecommendationChip recommendation={result.recommendation} />
        {result.recommendation === 'go-100' && (
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            {(result.confidenceLevel * 100).toFixed(1)}% confidence · p = {result.pValue.toFixed(4)}
          </div>
        )}
        {result.recommendation === 'still-testing' && (
          <div className="mt-0.5 text-[11px] text-muted-foreground">
            Day {offerSet.daysRunning} of {offerSet.config.minDurationDays} min.
          </div>
        )}
      </div>

      <ChevronRight className="size-4 text-muted-foreground shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
    </button>
  );
}

export function Offers() {
  const navigate = useNavigate();

  return (
    <div className="space-y-6 max-w-[1024px]">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <Home className="size-3.5" />
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">Offers</span>
      </nav>

      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Offers</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Personalize incentives by purchase propensity. Track holdout group results and statistical significance before going full rollout.
          </p>
        </div>
        <Button size="sm" className="gap-1.5 shrink-0">
          <Plus className="size-4" />
          New offer set
        </Button>
      </div>

      {/* Offer sets table — Figma card style: white bg, border-[#d9d9d9], rounded-lg, subtle shadow */}
      <div className="rounded-lg border border-[#d9d9d9] bg-white shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] overflow-hidden">
        {/* Column headers */}
        <div className="flex items-center gap-6 px-6 py-3 border-b border-[#e8e8e8] bg-[#fafafa]">
          <div className="flex-1 text-xs font-medium text-muted-foreground uppercase tracking-wide">Offer set</div>
          <div className="shrink-0 w-36 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">CVR comparison</div>
          <div className="shrink-0 w-44 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">Test result</div>
          <div className="w-4" />
        </div>
        {offerSets.map((os) => (
          <OfferSetRow
            key={os.id}
            offerSet={os}
            onClick={() => navigate(`/offers/${os.id}`)}
          />
        ))}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-muted-foreground">
        <span className="flex items-center gap-1.5">
          <CheckCircle2 className="size-3.5" style={{ color: '#25b89d' }} />
          Ready to go 100% — p &lt; 0.05, positive lift
        </span>
        <span className="flex items-center gap-1.5">
          <AlertTriangle className="size-3.5 text-yellow-600" />
          Re-evaluate — min. sample reached, p &gt; 0.10
        </span>
        <span className="flex items-center gap-1.5">
          <FlaskConical className="size-3.5 text-mid-blue" />
          Still testing — collecting data
        </span>
      </div>
    </div>
  );
}
