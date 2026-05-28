
import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/Dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Button } from '../ui/Button';
import { apiService } from '../../services/apiService';
import { License, ActivatedDevice } from '../../types';
import { formatDate } from '../../lib/utils';
import { Trash2 } from 'lucide-react';
import { useToast } from '../ui/use-toast';

interface ManageDevicesDialogProps {
  license: License;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ManageDevicesDialog({ license, open, onOpenChange }: ManageDevicesDialogProps) {
  const [devices, setDevices] = useState<ActivatedDevice[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchDevices = useCallback(async () => {
    if (license) {
      try {
        setLoading(true);
        const data = await apiService.getActivatedDevices(license.id);
        setDevices(data);
      } catch (error) {
        console.error("Failed to fetch activated devices", error);
      } finally {
        setLoading(false);
      }
    }
  }, [license]);

  useEffect(() => {
    if (open) {
      fetchDevices();
    }
  }, [open, fetchDevices]);
  
  const handleDeregister = async (deviceId: string) => {
      if (!window.confirm("Are you sure you want to de-register this device? This will free up one activation slot.")) return;
      try {
          await apiService.deregisterDevice(deviceId);
          toast({ title: "Device De-registered" });
          fetchDevices(); // Refresh the list
      } catch (error) {
          toast({ title: "Error", description: "Failed to de-register device.", variant: "destructive" });
      }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange} className="max-w-4xl">
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Manage Activated Devices</DialogTitle>
          <DialogDescription>
            {devices.length} of {license.max_devices} slots used for license <span className="font-bold font-mono">{license.license_key}</span>.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 max-h-[60vh] overflow-y-auto">
          {loading ? (
            <div className="flex justify-center items-center h-40">
              <LoadingSpinner className="text-slate-500 h-8 w-8" />
            </div>
          ) : devices.length === 0 ? (
             <p className="text-center text-slate-500 py-10">No devices have been activated with this license yet.</p>
          ) : (
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Device Fingerprint</TableHead>
                        <TableHead>Activated On</TableHead>
                        <TableHead className="text-right">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {devices.map(device => (
                        <TableRow key={device.id}>
                            <TableCell className="font-mono text-xs">{device.device_fingerprint}</TableCell>
                            <TableCell>{formatDate(device.activated_at)}</TableCell>
                            <TableCell className="text-right">
                                <Button variant="destructive" size="sm" onClick={() => handleDeregister(device.id)}>
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    De-register
                                </Button>
                            </TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
          )}
        </div>
        <DialogFooter>
             <Button variant="outline" onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
