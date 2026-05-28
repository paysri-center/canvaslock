
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { apiService } from '../../services/apiService';
import { License, Project, LicenseStatus } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import LicenseTable from '../licenses/LicenseTable';
import { useToast } from '../ui/use-toast';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Search, Download } from 'lucide-react';
import { Button } from '../ui/Button';
import { exportToCsv } from '../../lib/utils';
import EditLicenseDialog from '../licenses/EditLicenseDialog';
import ManageDevicesDialog from '../licenses/ManageDevicesDialog';

const LicensesPage: React.FC = () => {
  const [licenses, setLicenses] = useState<License[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditLicenseDialogOpen, setEditLicenseDialogOpen] = useState(false);
  const [isDevicesDialogOpen, setDevicesDialogOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  
  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [licenseData, projectData] = await Promise.all([
        apiService.getLicenses(),
        apiService.getProjects()
      ]);
      setLicenses(licenseData);
      setProjects(projectData);
    } catch (error) {
      console.error("Failed to fetch data", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredLicenses = useMemo(() => {
    return licenses.filter(license =>
      license.license_key.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (license.client_name && license.client_name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (license.client_email && license.client_email.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [licenses, searchTerm]);

  const handleDeleteLicense = async (licenseId: string) => {
    if (window.confirm('Are you sure you want to delete this license? This will refund 1 quota credit for non-admin users.')) {
      try {
        await apiService.deleteLicense(licenseId);
        toast({ title: "License Deleted" });
        if (!user?.is_super_admin) {
            await refreshUser();
        }
        fetchData();
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete license.", variant: "destructive" });
      }
    }
  };

  const handleToggleLicenseStatus = async (licenseId: string, currentStatus: LicenseStatus) => {
    const newStatus = currentStatus === 'active' ? 'suspended' : 'active';
    try {
      await apiService.updateLicenseStatus(licenseId, newStatus);
      toast({ title: `License ${newStatus}` });
      fetchData();
    } catch (error) {
      toast({ title: "Error", description: "Failed to update license status.", variant: "destructive" });
    }
  };

  const handleEditLicense = (license: License) => {
    setSelectedLicense(license);
    setEditLicenseDialogOpen(true);
  };
  
  const handleManageDevices = (license: License) => {
      setSelectedLicense(license);
      setDevicesDialogOpen(true);
  };
  
  const handleExport = () => {
    if (filteredLicenses.length > 0) {
        const dataToExport = filteredLicenses.map(l => {
            const projectName = projects.find(p => p.id === l.project_id)?.name || 'N/A';
            const { id, project_id, ...rest } = l;
            return { project: projectName, ...rest };
        });
        exportToCsv('all-licenses.csv', dataToExport);
    } else {
        toast({ title: "No licenses to export", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">All Licenses</h1>
          <p className="text-slate-400">View and manage all licenses across your projects.</p>
        </div>
        <div className="flex gap-2">
            <div className="relative w-full md:w-64">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <Input 
                    placeholder="Search license or client..."
                    className="pl-9"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            <Button variant="secondary" onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                Export CSV
            </Button>
        </div>
      </div>
      {loading ? (
        <div className="flex justify-center items-center py-20">
          <LoadingSpinner className="h-8 w-8" />
        </div>
      ) : (
        <LicenseTable 
            licenses={filteredLicenses} 
            onDelete={handleDeleteLicense} 
            onToggleStatus={handleToggleLicenseStatus}
            onEdit={handleEditLicense}
            onManageDevices={handleManageDevices}
            showProjectName 
            projects={projects.map(p => ({id: p.id, name: p.name}))}
        />
      )}
      
      {selectedLicense && (
        <>
            <EditLicenseDialog
                license={selectedLicense}
                open={isEditLicenseDialogOpen}
                onOpenChange={setEditLicenseDialogOpen}
                onSuccess={fetchData}
            />
            <ManageDevicesDialog
                license={selectedLicense}
                open={isDevicesDialogOpen}
                onOpenChange={setDevicesDialogOpen}
            />
        </>
      )}
    </div>
  );
};

export default LicensesPage;
