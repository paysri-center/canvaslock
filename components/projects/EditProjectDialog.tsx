import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useToast } from '../ui/use-toast';
import { apiService } from '../../services/apiService';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Project } from '../../types';

interface EditProjectDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

export default function EditProjectDialog({ project, open, onOpenChange, onSuccess }: EditProjectDialogProps) {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [appLink, setAppLink] = useState('');
  const [webhookUrl, setWebhookUrl] = useState('');
  const [maxDevices, setMaxDevices] = useState(5);
  const [sourceCode, setSourceCode] = useState('');

  useEffect(() => {
    if (project && open) {
      setName(project.name);
      setDescription(project.description || '');
      setAppLink(project.app_link || '');
      setWebhookUrl(project.webhook_url || '');
      setMaxDevices(project.max_devices || 5);
      try {
        // Perbaikan: Gunakan TextDecoder modern untuk dekripsi Base64 ke UTF-8 yang robust.
        const binaryString = atob(project.encrypted_source_code);
        const bytes = Uint8Array.from(binaryString, (m) => m.charCodeAt(0));
        setSourceCode(new TextDecoder().decode(bytes));
      } catch (e) {
        console.error("Failed to decode source code:", e);
        setSourceCode("Error decoding source code. It might be corrupted.");
      }
    }
  }, [project, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Perbaikan: Gunakan TextEncoder modern untuk enkripsi UTF-8 ke Base64 yang robust.
      const utf8Bytes = new TextEncoder().encode(sourceCode);
      const encrypted_source_code = btoa(String.fromCharCode.apply(null, Array.from(utf8Bytes)));
      
      await apiService.updateProject(project.id, { 
          name, 
          description, 
          app_link: appLink,
          webhook_url: webhookUrl,
          max_devices: maxDevices,
          encrypted_source_code 
      });
      toast({
        title: 'Success!',
        description: 'Project details have been updated.',
      });
      onSuccess();
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Could not save changes. Please try again.';
      toast({
        title: 'Error Updating Project',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-[90vw] md:max-w-4xl lg:max-w-5xl">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Project</DialogTitle>
          <DialogDescription>
            Update the details and source code for your project.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 py-4">
            {/* Left Column */}
            <div className="space-y-4">
              <div>
                  <label className="text-sm font-bold text-slate-500 block mb-2">Project Name</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
              <div>
                  <label className="text-sm font-bold text-slate-500 block mb-2">Description (Optional)</label>
                  <Input value={description} onChange={(e) => setDescription(e.target.value)} />
              </div>
              <div>
                  <label className="text-sm font-bold text-slate-500 block mb-2">App Link (Optional)</label>
                  <Input value={appLink} onChange={(e) => setAppLink(e.target.value)} />
              </div>
              <div>
                  <label className="text-sm font-bold text-slate-500 block mb-2">Webhook URL (Optional)</label>
                  <Input value={webhookUrl} onChange={(e) => setWebhookUrl(e.target.value)} placeholder="https://yourservice.com/webhook" />
              </div>
              <div>
                <label htmlFor="maxDevices" className="text-sm font-bold text-slate-600 block mb-2">Max Devices per License</label>
                <Input 
                    id="maxDevices" 
                    type="number"
                    value={maxDevices} 
                    onChange={(e) => setMaxDevices(Math.max(1, parseInt(e.target.value) || 1))} 
                    min="1"
                    required 
                />
              </div>
            </div>
            {/* Right Column */}
            <div className="space-y-2">
                <label htmlFor="sourceCode" className="text-sm font-bold text-slate-500 block">Source Code (Bundled HTML/JS)</label>
                <textarea
                    id="sourceCode"
                    value={sourceCode}
                    onChange={(e) => setSourceCode(e.target.value)}
                    required
                    placeholder="Paste your application's single-file source code here."
                    className="w-full h-96 p-3 rounded-xl border-2 border-slate-200 bg-white text-sm font-mono focus-visible:outline-none focus-visible:border-[#003888] focus-visible:ring-4 focus-visible:ring-[#003888]/10"
                />
            </div>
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
