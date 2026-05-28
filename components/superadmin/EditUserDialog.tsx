
import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { ProfileWithStats } from '../../types';

interface EditUserDialogProps {
  user: ProfileWithStats | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function EditUserDialog({ user, open, onOpenChange, onSuccess }: EditUserDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [fullName, setFullName] = useState('');
  const [quotaLimit, setQuotaLimit] = useState(0);
  const [projectLimit, setProjectLimit] = useState(0);

  useEffect(() => {
    if (user && open) {
      setFullName(user.full_name || '');
      setQuotaLimit(user.quota_limit);
      setProjectLimit(user.project_limit);
    }
  }, [user, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    try {
      await apiService.updateUserByAdmin(user.id, { 
          full_name: fullName,
          quota_limit: Number(quotaLimit), 
          project_limit: Number(projectLimit) 
      });
      toast({
        title: 'Success!',
        description: 'User details have been updated.',
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      toast({
        title: 'Error Updating User',
        description: 'Could not save changes. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit User: {user.full_name}</DialogTitle>
          <DialogDescription>
            Modify user limits and details.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">Full Name</label>
            <Input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>
           <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">Email</label>
            <Input
              value={user.email}
              disabled
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">License Quota Limit</label>
            <Input
              type="number"
              min="0"
              value={quotaLimit}
              onChange={(e) => setQuotaLimit(parseInt(e.target.value) || 0)}
              required
            />
          </div>
          <div>
            <label className="text-sm font-bold text-slate-500 block mb-2">Project Limit</label>
            <Input
              type="number"
              min="0"
              value={projectLimit}
              onChange={(e) => setProjectLimit(parseInt(e.target.value) || 0)}
              required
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
