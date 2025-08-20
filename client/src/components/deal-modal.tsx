import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Clock, Percent, ExternalLink, Bookmark, Share2, X } from "lucide-react";
import { SiHumblebundle } from "react-icons/si";
import { type Deal } from "@shared/schema";
import { cn } from "@/lib/utils";

interface DealModalProps {
  deal: Deal | null;
  open: boolean;
  onClose: () => void;
}

export function DealModal({ deal, open, onClose }: DealModalProps) {
  if (!deal) return null;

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
      return <SiHumblebundle className="text-orange-600 text-lg" />;
    }
    return <div className="w-6 h-6 bg-red-600 rounded text-white text-xs flex items-center justify-center font-bold">F</div>;
  };

  const getPlatformColor = () => {
    return deal.platform === 'humble' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700';
  };

  const handleExternalLink = () => {
    window.open(deal.url, '_blank');
  };

  const formatExpiryDate = (expiryDate: string | null) => {
    if (!expiryDate) return "No expiry date";
    return new Date(expiryDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <DialogHeader>
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-slate-100 rounded-lg flex items-center justify-center">
              {getPlatformIcon()}
            </div>
            <div className="flex-1">
              <DialogTitle className="text-2xl font-bold text-slate-900">{deal.name}</DialogTitle>
              <div className="flex items-center space-x-2 mt-1">
                <Badge className={cn("text-xs", getPlatformColor())}>
                  {deal.platform === 'humble' ? 'Humble Bundle' : 'Fanatical'}
                </Badge>
                <span className="text-sm text-slate-500 capitalize">{deal.bundleType}</span>
              </div>
            </div>
          </div>
        </DialogHeader>

        {/* Price and Timer */}
        <Card className="bg-slate-50">
          <CardContent className="p-4">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-3xl font-bold text-slate-900">{formatPrice(deal.price)}</div>
                <div className="text-sm text-slate-500">
                  {deal.originalPrice && (
                    <>
                      Regular price: <span className="line-through">{formatPrice(deal.originalPrice)}</span>
                      {deal.discount && (
                        <span className="ml-2 text-emerald-600 font-medium">{deal.discount}</span>
                      )}
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-semibold text-amber-600">{formatTimeLeft(deal.expiryDate?.toString() || null)}</div>
                <div className="text-sm text-slate-500">{formatExpiryDate(deal.expiryDate?.toString() || null)}</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Description */}
        {deal.description && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-2">Description</h3>
            <p className="text-slate-600">{deal.description}</p>
          </div>
        )}

        {/* Games List */}
        {deal.gamesIncluded && deal.gamesIncluded.length > 0 && (
          <div className="mb-6">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">
              Included Games ({deal.gamesIncluded.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {deal.gamesIncluded.map((game, index) => (
                <div key={index} className="flex items-center space-x-3 p-3 border border-slate-200 rounded-lg">
                  <div className="w-12 h-12 bg-slate-200 rounded-lg flex items-center justify-center">
                    <span className="text-xs font-medium text-slate-600">#{index + 1}</span>
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-slate-900">{game}</div>
                    <div className="text-sm text-slate-500">PC Game</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Features */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-3">Features</h3>
          <div className="flex flex-wrap gap-2">
            {deal.steamDeckCompatible && (
              <Badge variant="secondary">Steam Deck Compatible</Badge>
            )}
            <Badge variant="secondary">Digital Download</Badge>
            <Badge variant="secondary">DRM-Free Available</Badge>
          </div>
        </div>

        {/* Deal Actions */}
        <div className="flex space-x-3 pt-4 border-t">
          <Button className="flex-1" onClick={handleExternalLink}>
            <ExternalLink className="w-4 h-4 mr-2" />
            Get This Deal
          </Button>
          <Button variant="outline">
            <Bookmark className="w-4 h-4 mr-2" />
            Save for Later
          </Button>
          <Button variant="outline">
            <Share2 className="w-4 h-4 mr-2" />
            Share Deal
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
