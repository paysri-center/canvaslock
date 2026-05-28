
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useToast } from '../ui/use-toast';
import { LicenseFormatType } from '../../types';
import { apiService } from '../../services/apiService';
import { LICENSE_FORMATS } from '../../constants';
import LoadingSpinner from '../shared/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';

interface GenerateLicenseDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function GenerateLicenseDialog({ projectId, open, onOpenChange, onSuccess }: GenerateLicenseDialogProps) {
  const { toast } = useToast();
  const { refreshUser, user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formatType, setFormatType] = useState<LicenseFormatType>('STANDARD');
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [quantity, setQuantity] = useState(1);

  const quotaAvailable = user ? user.quota_limit - user.quota_used : 0;

  useEffect(() => {
    if (open) {
      // Reset form when dialog opens
      setFormatType('STANDARD');
      setClientName('');
      setClientEmail('');
      setQuantity(1);
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user?.is_super_admin && quantity > quotaAvailable) {
      toast({
        title: 'Insufficient Quota',
        description: `You only have ${quotaAvailable} credits available.`,
        variant: 'destructive',
      });
      return;
    }

    setLoading(true);
    try {
      await apiService.createLicense({ projectId, formatType, clientName, clientEmail }, quantity);
      if (!user?.is_super_admin) {
        await refreshUser();
      }
      toast({
        title: 'Success!',
        description: `${quantity} new license(s) have been generated.`,
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
      toast({
        title: 'Error Generating License',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Generate New License(s)</DialogTitle>
          <DialogDescription>
            {user?.is_super_admin
              ? 'Generate one or more licenses for this project.'
              : `This will use credits from your available quota (${quotaAvailable} available).`}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <label className="text-sm font-bold text-slate-600 block mb-2">Number of Licenses</label>
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              min="1"
              max={user?.is_super_admin ? undefined : quotaAvailable}
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-600 block mb-2">License Format</label>
            <Select value={formatType} onChange={(e) => setFormatType(e.target.value as LicenseFormatType)}>
              {Object.values(LICENSE_FORMATS).map(format => (
                <option key={format.id} value={format.id}>{format.name}</option>
              ))}
            </Select>
          </div>
          {quantity === 1 && (
            <>
              <div>
                <label className="text-sm font-bold text-slate-600 block mb-2">Client Name (Optional)</label>
                <Input
                  value={clientName}
                  onChange={(e) => setClientName(e.target.value)}
                  placeholder="e.g., PT Maju Mundur"
                />
              </div>
              <div>
                <label className="text-sm font-bold text-slate-600 block mb-2">Client Email (Optional)</label>
                <Input
                  type="email"
                  value={clientEmail}
                  onChange={(e) => setClientEmail(e.target.value)}
                  placeholder="client@example.com"
                />
              </div>
            </>
          )}
          <DialogFooter>
            <Button type="button" variant="outline-destructive" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading || (!user?.is_super_admin && quantity > quotaAvailable)}>
              {loading ? <LoadingSpinner /> : `Generate ${quantity} License(s)`}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
