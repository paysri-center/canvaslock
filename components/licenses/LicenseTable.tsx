
import React from 'react';
import { License, LicenseStatus } from '../../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';
import { Trash2, Copy, ToggleLeft, ToggleRight, Edit, Smartphone } from 'lucide-react';
import { useToast } from '../ui/use-toast';
import { formatDate } from '../../lib/utils';
import { cn } from '../../lib/utils';

interface LicenseTableProps {
  licenses: License[];
  onDelete: (licenseId: string) => Promise<void>;
  onEdit: (license: License) => void;
  onToggleStatus: (licenseId: string, currentStatus: LicenseStatus) => Promise<void>;
  onManageDevices: (license: License) => void;
  showProjectName?: boolean;
  projects?: { id: string; name: string }[];
}

const LicenseTable: React.FC<LicenseTableProps> = ({ licenses, onDelete, onEdit, onToggleStatus, onManageDevices, showProjectName, projects }) => {
  const { toast } = useToast();

  const handleCopy = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${type} Copied!`, description: `The ${type.toLowerCase()} has been copied to your clipboard.` });
  };

  if (licenses.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
        <p className="text-slate-500">No licenses found.</p>
        <p className="text-sm text-slate-400">Generate a license to get started.</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>License Key</TableHead>
            {showProjectName && <TableHead>Project</TableHead>}
            <TableHead>Client</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Created</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {licenses.map((license) => (
            <TableRow key={license.id}>
              <TableCell className="font-mono text-slate-700">
                {license.license_key}
                <Button variant="ghost" size="icon" className="ml-2 h-7 w-7 text-slate-500" onClick={() => handleCopy(license.license_key, 'License Key')}>
                  <Copy className="h-4 w-4" />
                </Button>
              </TableCell>
              {showProjectName && (
                <TableCell>
                  {projects?.find(p => p.id === license.project_id)?.name || 'N/A'}
                </TableCell>
              )}
              <TableCell>
                <div className="font-medium text-slate-700">{license.client_name || '-'}</div>
                <div className="text-xs text-slate-500">{license.client_email || ''}</div>
              </TableCell>
              <TableCell>
                <span className={cn(
                  "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold",
                  license.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                )}>
                  {license.status.charAt(0).toUpperCase() + license.status.slice(1)}
                </span>
              </TableCell>
              <TableCell className="text-slate-500">{formatDate(license.created_at)}</TableCell>
              <TableCell className="text-right space-x-1">
                 <Button variant="outline-primary" size="sm" title="Manage Devices" onClick={() => onManageDevices(license)}>
                    <Smartphone className="h-4 w-4" />
                 </Button>
                 <Button 
                    variant={license.status === 'active' ? 'warning' : 'success'} 
                    size="sm" 
                    title={license.status === 'active' ? 'Suspend' : 'Activate'} 
                    onClick={() => onToggleStatus(license.id, license.status)}
                 >
                    {license.status === 'active' ? <ToggleRight className="h-4 w-4" /> : <ToggleLeft className="h-4 w-4" />}
                 </Button>
                 <Button variant="default" size="sm" title="Edit" onClick={() => onEdit(license)}>
                    <Edit className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="sm" title="Delete" onClick={() => onDelete(license.id)}>
                    <Trash2 className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default LicenseTable;
