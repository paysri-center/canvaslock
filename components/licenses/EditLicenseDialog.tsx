
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { License } from '../../types';

interface EditLicenseDialogProps {
  license: License;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function EditLicenseDialog({ license, open, onOpenChange, onSuccess }: EditLicenseDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [clientName, setClientName] = useState(license.client_name || '');
  const [clientEmail, setClientEmail] = useState(license.client_email || '');
  const [licenseKey, setLicenseKey] = useState(license.license_key);

  useEffect(() => {
    if (license && open) {
      setClientName(license.client_name || '');
      setClientEmail(license.client_email || '');
      setLicenseKey(license.license_key);
    }
  }, [license, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await apiService.updateLicense(license.id, { client_name: clientName, client_email: clientEmail, license_key: licenseKey });
      toast({
        title: 'Success!',
        description: 'License details have been updated.',
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error Updating License',
        description: 'Could not save changes. Please try again.',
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
          <DialogTitle>Edit License</DialogTitle>
          <DialogDescription>
            Update details for your license.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">License Key</label>
            <Input
              value={licenseKey}
              onChange={(e) => setLicenseKey(e.target.value)}
              className="font-mono"
              required
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">Client Name (Optional)</label>
            <Input
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="e.g., PT Maju Mundur"
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">Client Email (Optional)</label>
            <Input
              type="email"
              value={clientEmail}
              onChange={(e) => setClientEmail(e.target.value)}
              placeholder="client@example.com"
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline-destructive" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={loading}>
              {loading ? <LoadingSpinner className="text-white"/> : 'Save Changes'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
