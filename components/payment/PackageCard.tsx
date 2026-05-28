
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/Card';
import { Button } from '../ui/Button';
import { TopUpPackage } from '../../types';
import { cn } from '../../lib/utils';
import { formatCurrency } from '../../lib/utils';
import { Zap } from 'lucide-react';

interface PackageCardProps {
  pkg: TopUpPackage;
  onSelect: (pkg: TopUpPackage) => void;
  loadingPackage: string | null;
}

const PackageCard: React.FC<PackageCardProps> = ({ pkg, onSelect, loadingPackage }) => {
  const isPopular = pkg.popular;
  
  return (
    <Card className={cn(
      "flex flex-col h-full transition-all duration-200 border-2",
      isPopular ? "border-[#ff7722] ring-4 ring-[#ff7722]/10 scale-105 z-10" : "border-slate-200"
    )}>
      {isPopular && (
        <div className="bg-[#ff7722] text-white text-xs font-bold text-center py-2 uppercase tracking-wider rounded-t-lg">
          Best Value
        </div>
      )}
      <CardHeader>
        <CardTitle className="text-xl text-slate-800">{pkg.name}</CardTitle>
        <CardDescription className="font-medium min-h-[40px]">{pkg.description}</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow text-center py-4">
        <div className="text-4xl font-extrabold text-slate-800 mb-2">
          {pkg.credits} <span className="text-lg font-bold text-slate-500">Licenses</span>
        </div>
        <div className="text-2xl font-bold text-[#003888]">
            {formatCurrency(pkg.price)}
        </div>
      </CardContent>
      <CardFooter className="pt-2">
        <Button 
          className="w-full font-bold h-12" 
          variant={isPopular ? "secondary" : "default"}
          onClick={() => onSelect(pkg)} 
          disabled={loadingPackage === pkg.id}
        >
            {loadingPackage === pkg.id ? 'Processing...' : (
                <span className="flex items-center justify-center">
                    <Zap className="w-4 h-4 mr-2" /> Purchase Now
                </span>
            )}
        </Button>
      </CardFooter>
    </Card>
  );
};

export default PackageCard;
