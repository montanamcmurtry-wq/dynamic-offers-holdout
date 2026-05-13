import { useNavigate, useParams } from 'react-router';
import { Home, ChevronRight, Copy, ChevronDown, Play, Pause } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/app/components/ui/tabs';
import { Button } from '@/app/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/app/components/ui/dropdown-menu';
import { offerSets } from '../mockData';
import { HoldoutSetup } from './HoldoutSetup';
import { HoldoutDashboard } from './HoldoutDashboard';

export function OfferSetDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const offerSet = offerSets.find((s) => s.id === id);

  if (!offerSet) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <p className="text-muted-foreground">Offer set not found.</p>
        <Button variant="outline" className="mt-4" onClick={() => navigate('/offers')}>
          Back to Offers
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Breadcrumb — matches Figma: Home icon › Offers › item name */}
      <nav className="flex items-center gap-1 text-sm text-muted-foreground">
        <button
          onClick={() => navigate('/offers')}
          className="hover:text-foreground transition-colors cursor-pointer"
        >
          <Home className="size-3.5" />
        </button>
        <ChevronRight className="size-3.5" />
        <button
          onClick={() => navigate('/offers')}
          className="hover:text-foreground transition-colors cursor-pointer"
        >
          Offers
        </button>
        <ChevronRight className="size-3.5" />
        <span className="text-foreground">{offerSet.name}</span>
      </nav>

      {/* Page header — Figma pattern: title+badge LEFT, actions RIGHT */}
      <div className="flex items-center gap-3">
        {/* Left: title + status badge */}
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight truncate">{offerSet.name}</h1>
          {offerSet.status === 'active' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium shrink-0"
              style={{ background: 'rgba(37, 184, 157, 0.2)', color: '#25b89d' }}>
              <Play className="size-2.5 fill-current" />
              Active
            </span>
          )}
          {offerSet.status === 'paused' && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium shrink-0 bg-yellow/20 text-yellow-700">
              <Pause className="size-2.5" />
              Paused
            </span>
          )}
        </div>

        {/* Right: action buttons — Figma order: Duplicate, More actions, Save */}
        <div className="flex items-center gap-2 shrink-0">
          <Button variant="secondary" size="sm" className="gap-1.5">
            <Copy className="size-3.5" />
            Duplicate
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="secondary" size="sm" className="gap-1.5">
                More actions
                <ChevronDown className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem>Pause test</DropdownMenuItem>
              <DropdownMenuItem>Export report</DropdownMenuItem>
              <DropdownMenuItem className="text-destructive">Archive offer set</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button size="sm">Save</Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="results">
        <TabsList className="mb-6">
          <TabsTrigger value="results">Results</TabsTrigger>
          <TabsTrigger value="configuration">Configuration</TabsTrigger>
        </TabsList>

        <TabsContent value="results">
          <HoldoutDashboard offerSet={offerSet} />
        </TabsContent>

        <TabsContent value="configuration">
          <HoldoutSetup offerSet={offerSet} />
        </TabsContent>
      </Tabs>
    </div>
  );
}
