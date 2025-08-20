import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Percent, Gamepad2, Bookmark, Share2, ExternalLink } from "lucide-react";
import { SiHumblebundle } from "react-icons/si";
import { type Deal } from "@shared/schema";
import { cn } from "@/lib/utils";

interface DealCardProps {
  deal: Deal;
  onViewDetails: (deal: Deal) => void;
}

export function DealCard({ deal, onViewDetails }: DealCardProps) {
  const formatTimeLeft = (expiryDate: string | null) => {
    if (!expiryDate) return "No expiry";
    
    const now = new Date();
    const expiry = new Date(expiryDate);
    const diffMs = expiry.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return "Expired";
    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "1 day left";
    return `${diffDays} days left`;
  };

  const formatPrice = (price: string) => {
    return `$${parseFloat(price).toFixed(2)}`;
  };

  const getPlatformIcon = () => {
    if (deal.platform === 'humble') {
      return <SiHumblebundle className="text-orange-600 w-5 h-5" />;
    }
    return <div className="w-5 h-5 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">F</div>;
  };

  const getPlatformColor = () => {
    return deal.platform === 'humble' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700';
  };

  const handleExternalLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(deal.url, '_blank');
  };

  return (
    <Card className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => onViewDetails(deal)}>
      <CardContent className="p-6">
        {/* Bundle Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
              {getPlatformIcon()}
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900 truncate">{deal.name}</h3>
              <Badge className={cn("text-xs", getPlatformColor())}>
                {deal.platform === 'humble' ? 'Humble Bundle' : 'Fanatical'}
              </Badge>
            </div>
          </div>
          <div className="text-right flex-shrink-0 ml-4">
            <div className="text-2xl font-bold text-slate-900">{formatPrice(deal.price)}</div>
            {deal.originalPrice && (
              <div className="text-sm text-slate-500 line-through">
                {formatPrice(deal.originalPrice)}
              </div>
            )}
          </div>
        </div>

        {/* Games Preview */}
        {deal.gamesIncluded && deal.gamesIncluded.length > 0 && (
          <div className="mb-4">
            <p className="text-sm text-slate-600 mb-2">
              {deal.gamesIncluded.length} game{deal.gamesIncluded.length !== 1 ? 's' : ''} included:
            </p>
            <div className="flex flex-wrap gap-1">
              {deal.gamesIncluded.slice(0, 3).map((game, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {game}
                </Badge>
              ))}
              {deal.gamesIncluded.length > 3 && (
                <Badge variant="secondary" className="text-xs">
                  +{deal.gamesIncluded.length - 3} more
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Deal Stats */}
        <div className="flex items-center justify-between mb-4 text-sm">
          {deal.discount && (
            <div className="flex items-center text-emerald-600">
              <Percent className="w-4 h-4 mr-1" />
              <span>{deal.discount}</span>
            </div>
          )}
          <div className="flex items-center text-slate-600">
            <Clock className="w-4 h-4 mr-1" />
            <span>{formatTimeLeft(deal.expiryDate?.toString() || null)}</span>
          </div>
          {deal.steamDeckCompatible && (
            <div className="flex items-center text-slate-600">
              <Gamepad2 className="w-4 h-4 mr-1" />
              <span>Steam Deck ✓</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-2">
          <Button className="flex-1" onClick={(e) => { e.stopPropagation(); onViewDetails(deal); }}>
            View Deal
          </Button>
          <Button variant="outline" size="sm" onClick={handleExternalLink}>
            <ExternalLink className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            <Bookmark className="w-4 h-4" />
          </Button>
          <Button variant="outline" size="sm" onClick={(e) => e.stopPropagation()}>
            <Share2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
