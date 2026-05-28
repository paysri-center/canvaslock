
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { TransactionWithUser, TransactionStatus } from '../../types';
import { formatCurrency } from '../../lib/utils';

interface EditTransactionDialogProps {
  transaction: TransactionWithUser | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const transactionStatuses: TransactionStatus[] = ['success', 'pending', 'failed', 'expired'];

export default function EditTransactionDialog({ transaction, open, onOpenChange, onSuccess }: EditTransactionDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<TransactionStatus>('pending');

  useEffect(() => {
    if (transaction && open) {
      setStatus(transaction.status);
    }
  }, [transaction, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transaction) return;
    
    setLoading(true);
    try {
      await apiService.updateTransactionStatusByAdmin(transaction.id, status);
      toast({
        title: 'Success!',
        description: 'Transaction status has been updated.',
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error Updating Transaction',
        description: 'Could not save changes. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!transaction) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Transaction</DialogTitle>
          <DialogDescription>
            Manually update the status for transaction ID: {transaction.id}
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <div className="text-sm p-4 bg-slate-100 rounded-lg border border-slate-200">
                <p><strong>User:</strong> {transaction.user_full_name} ({transaction.user_email})</p>
                <p><strong>Package:</strong> {transaction.package_name}</p>
                <p><strong>Amount:</strong> {formatCurrency(transaction.amount)}</p>
            </div>
             <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-slate-500 block mb-2">Transaction Status</label>
                    <Select value={status} onChange={(e) => setStatus(e.target.value as TransactionStatus)}>
                    {transactionStatuses.map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                    </Select>
                </div>
                <DialogFooter>
                    <Button type="button" variant="outline-destructive" onClick={() => onOpenChange(false)}>Cancel</Button>
                    <Button type="submit" disabled={loading}>
                    {loading ? <LoadingSpinner className="text-white"/> : 'Save Changes'}
                    </Button>
                </DialogFooter>
            </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
