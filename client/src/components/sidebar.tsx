import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useStats } from "@/hooks/use-deals";

interface SidebarProps {
  filters: {
    platforms: string[];
    priceRange: string;
    bundleTypes: string[];
  };
  onFiltersChange: (filters: any) => void;
}

export function Sidebar({ filters, onFiltersChange }: SidebarProps) {
  const { data: stats } = useStats();

  const handlePlatformChange = (platform: string, checked: boolean) => {
    const newPlatforms = checked
      ? [...filters.platforms, platform]
      : filters.platforms.filter(p => p !== platform);
    
    onFiltersChange({ ...filters, platforms: newPlatforms });
  };

  const handlePriceRangeChange = (priceRange: string) => {
    onFiltersChange({ ...filters, priceRange });
  };

  const handleBundleTypeChange = (bundleType: string, checked: boolean) => {
    const newBundleTypes = checked
      ? [...filters.bundleTypes, bundleType]
      : filters.bundleTypes.filter(t => t !== bundleType);
    
    onFiltersChange({ ...filters, bundleTypes: newBundleTypes });
  };

  return (
    <aside className="lg:w-80 flex-shrink-0">
      <Card>
        <CardHeader>
          <CardTitle>Filters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Platform Filter */}
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-3">Platform</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="humble"
                    checked={filters.platforms.includes('humble')}
                    onCheckedChange={(checked) => handlePlatformChange('humble', checked as boolean)}
                  />
                  <Label htmlFor="humble" className="text-sm text-slate-600">Humble Bundle</Label>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                  {stats?.humbleBundleCount || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox 
                    id="fanatical"
                    checked={filters.platforms.includes('fanatical')}
                    onCheckedChange={(checked) => handlePlatformChange('fanatical', checked as boolean)}
                  />
                  <Label htmlFor="fanatical" className="text-sm text-slate-600">Fanatical</Label>
                </div>
                <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded">
                  {stats?.fanaticalCount || 0}
                </span>
              </div>
            </div>
          </div>

          {/* Price Range */}
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-3">Price Range</h3>
            <RadioGroup value={filters.priceRange} onValueChange={handlePriceRangeChange}>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="under-5" id="under-5" />
                <Label htmlFor="under-5" className="text-sm text-slate-600">Under $5</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="5-15" id="5-15" />
                <Label htmlFor="5-15" className="text-sm text-slate-600">$5 - $15</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="15-plus" id="15-plus" />
                <Label htmlFor="15-plus" className="text-sm text-slate-600">$15+</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Bundle Type */}
          <div>
            <h3 className="text-sm font-medium text-slate-700 mb-3">Bundle Type</h3>
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="bundle"
                  checked={filters.bundleTypes.includes('bundle')}
                  onCheckedChange={(checked) => handleBundleTypeChange('bundle', checked as boolean)}
                />
                <Label htmlFor="bundle" className="text-sm text-slate-600">Game Bundles</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="byob"
                  checked={filters.bundleTypes.includes('byob')}
                  onCheckedChange={(checked) => handleBundleTypeChange('byob', checked as boolean)}
                />
                <Label htmlFor="byob" className="text-sm text-slate-600">Build Your Own</Label>
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox 
                  id="mystery"
                  checked={filters.bundleTypes.includes('mystery')}
                  onCheckedChange={(checked) => handleBundleTypeChange('mystery', checked as boolean)}
                />
                <Label htmlFor="mystery" className="text-sm text-slate-600">Mystery</Label>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <Card className="bg-slate-50">
            <CardContent className="pt-4">
              <h3 className="text-sm font-medium text-slate-700 mb-3">Today's Stats</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">New Deals</span>
                  <span className="font-medium text-emerald-600">{stats?.newDealsCount || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Expiring Soon</span>
                  <span className="font-medium text-amber-600">{stats?.expiringSoonCount || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Total Savings</span>
                  <span className="font-medium text-blue-600">${stats?.totalSavings || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </CardContent>
      </Card>
    </aside>
  );
}
