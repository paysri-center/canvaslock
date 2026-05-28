
import React, { useState } from 'react';
import { Dialog, DialogHeader, DialogTitle, DialogDescription } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { PlusCircle } from 'lucide-react';
import { TOP_UP_PACKAGES } from '../../constants';
import PackageCard from './PackageCard';
import { TopUpPackage } from '../../types';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../lib/utils';

const TopUpDialog: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [loadingPackage, setLoadingPackage] = useState<string | null>(null);
  const { toast } = useToast();
  const { refreshUser } = useAuth();


  const handleSelectPackage = async (pkg: TopUpPackage) => {
    setLoadingPackage(pkg.id);
    try {
      await apiService.createTopUp(pkg);
      await refreshUser();
      toast({
        title: "Success!",
        description: `Added ${pkg.credits} licenses for ${formatCurrency(pkg.price)}.`,
      });
      setOpen(false);
    } catch (error) {
       toast({
        title: "Error",
        description: "Failed to process transaction.",
        variant: "destructive"
      });
    } finally {
        setLoadingPackage(null);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} className="flex items-center whitespace-nowrap">
        <PlusCircle className="w-4 h-4 mr-2" />
        Add Quota
      </Button>
      <Dialog 
        open={open} 
        onOpenChange={setOpen} 
        className="max-w-[90vw] md:max-w-4xl lg:max-w-5xl"
      >
          <DialogHeader>
            <DialogTitle className="text-2xl text-slate-800">Purchase More Licenses</DialogTitle>
            <DialogDescription className="font-medium">
              Choose a package below to add more license credits to your account.
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6">
            {TOP_UP_PACKAGES.map(pkg => (
              <PackageCard key={pkg.id} pkg={pkg} onSelect={handleSelectPackage} loadingPackage={loadingPackage} />
            ))}
          </div>
      </Dialog>
    </>
  );
};

export default TopUpDialog;
