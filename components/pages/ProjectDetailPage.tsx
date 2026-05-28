
import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiService } from '../../services/apiService';
import { ProjectWithLicenses, License, LicenseStatus } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Button } from '../ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { ArrowLeft, Plus, Edit, Download, Copy, Check, Webhook } from 'lucide-react';
import LicenseTable from '../licenses/LicenseTable';
import GenerateLicenseDialog from '../licenses/GenerateLicenseDialog';
import { useToast } from '../ui/use-toast';
import { useAuth } from '../../context/AuthContext';
import LoaderCustomizer from '../licenses/LoaderCustomizer';
import { formatDate, exportToCsv } from '../../lib/utils';
import EditProjectDialog from '../projects/EditProjectDialog';
import EditLicenseDialog from '../licenses/EditLicenseDialog';
import ManageDevicesDialog from '../licenses/ManageDevicesDialog';


const ProjectDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [project, setProject] = useState<ProjectWithLicenses | null>(null);
  const [loading, setLoading] = useState(true);
  const [isGenerateDialogOpen, setGenerateDialogOpen] = useState(false);
  const [isEditProjectDialogOpen, setEditProjectDialogOpen] = useState(false);
  const [isEditLicenseDialogOpen, setEditLicenseDialogOpen] = useState(false);
  const [isDevicesDialogOpen, setDevicesDialogOpen] = useState(false);
  const [selectedLicense, setSelectedLicense] = useState<License | null>(null);
  const [isLinkCopied, setIsLinkCopied] = useState(false);
  const [isWebhookCopied, setIsWebhookCopied] = useState(false);
  const { toast } = useToast();
  const { user, refreshUser } = useAuth();
  
  const fetchProject = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      const data = await apiService.getProjectById(id);
      setProject(data);
    } catch (error) {
      console.error("Failed to fetch project", error);
      // Optional: Redirect or show error component
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  const handleDeleteLicense = async (licenseId: string) => {
    if (window.confirm('Are you sure you want to delete this license? This action cannot be undone and will refund 1 quota credit for non-admin users.')) {
      try {
        await apiService.deleteLicense(licenseId);
        toast({ title: "License Deleted", description: "The license has been successfully deleted." });
        if (!user?.is_super_admin) {
            await refreshUser();
        }
        fetchProject();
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
          fetchProject();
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
    if (project && project.licenses.length > 0) {
        const dataToExport = project.licenses.map(({ id, project_id, ...rest }) => rest);
        exportToCsv(`${project.name}-licenses.csv`, dataToExport);
    } else {
        toast({ title: "No licenses to export", variant: "destructive" });
    }
  };

  const copyToClipboard = (text: string, type: 'App Link' | 'Webhook URL') => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    if (type === 'App Link') {
        setIsLinkCopied(true);
        setTimeout(() => setIsLinkCopied(false), 2000);
    } else {
        setIsWebhookCopied(true);
        setTimeout(() => setIsWebhookCopied(false), 2000);
    }
    toast({ title: `${type} Copied!` });
  };


  if (loading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner className="h-8 w-8 text-slate-500" /></div>;
  }

  if (!project) {
    return <div>Project not found or you don't have permission to view it.</div>;
  }
  
  const canManage = user?.is_super_admin || user?.id === project.owner_id;

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center text-sm font-medium text-slate-500 hover:text-[#003888] transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" />
        Back to Projects
      </Link>

      <div>
          <h1 className="text-3xl font-bold">{project.name}</h1>
          <p className="text-slate-500">{project.description}</p>
      </div>

      <Card>
        <CardHeader className="flex flex-row justify-between items-start">
            <div>
                <CardTitle>Project Details</CardTitle>
            </div>
            {canManage && (
                <Button variant="default" size="sm" onClick={() => setEditProjectDialogOpen(true)}>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Project
                </Button>
            )}
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
                <p className="text-slate-400 font-bold text-xs uppercase">Project ID</p>
                <p className="font-mono text-slate-700">{project.id}</p>
            </div>
            <div>
                <p className="text-slate-400 font-bold text-xs uppercase">App Link</p>
                <div className="flex items-center gap-2">
                    <a href={project.app_link || '#'} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline truncate">{project.app_link || 'Not set'}</a>
                    {project.app_link && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={() => copyToClipboard(project.app_link!, 'App Link')}>
                            {isLinkCopied ? <Check className="w-4 h-4 text-green-600"/> : <Copy className="w-4 h-4" />}
                        </Button>
                    )}
                </div>
            </div>
             <div>
                <p className="text-slate-400 font-bold text-xs uppercase">Created At</p>
                <p className="text-slate-700">{formatDate(project.created_at)}</p>
            </div>
             <div>
                <p className="text-slate-400 font-bold text-xs uppercase">Webhook URL</p>
                <div className="flex items-center gap-2">
                    <Webhook className="w-4 h-4 text-slate-500"/>
                    <span className="truncate text-slate-700 font-medium">{project.webhook_url || 'Not configured'}</span>
                     {project.webhook_url && (
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" onClick={() => copyToClipboard(project.webhook_url!, 'Webhook URL')}>
                            {isWebhookCopied ? <Check className="w-4 h-4 text-green-600"/> : <Copy className="w-4 h-4" />}
                        </Button>
                    )}
                </div>
            </div>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader className="flex flex-row justify-between items-center">
          <div>
            <CardTitle>Licenses</CardTitle>
            <CardDescription>Manage all licenses associated with this project.</CardDescription>
          </div>
          {canManage && (
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={handleExport}>
                  <Download className="w-4 h-4 mr-2" />
                  Export CSV
              </Button>
              <Button size="sm" onClick={() => setGenerateDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" /> Generate License
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent>
          <LicenseTable 
            licenses={project.licenses} 
            onDelete={handleDeleteLicense} 
            onToggleStatus={handleToggleLicenseStatus}
            onEdit={handleEditLicense}
            onManageDevices={handleManageDevices}
          />
        </CardContent>
      </Card>
      
      {canManage && project.licenses.length > 0 && (
         <LoaderCustomizer />
      )}

      {canManage && (
        <GenerateLicenseDialog
            projectId={project.id}
            open={isGenerateDialogOpen}
            onOpenChange={setGenerateDialogOpen}
            onSuccess={fetchProject}
        />
      )}
      
      {canManage && (
        <EditProjectDialog
            project={project}
            open={isEditProjectDialogOpen}
            onOpenChange={setEditProjectDialogOpen}
            onSuccess={fetchProject}
        />
      )}
      
      {selectedLicense && (
        <>
            <EditLicenseDialog
                license={selectedLicense}
                open={isEditLicenseDialogOpen}
                onOpenChange={setEditLicenseDialogOpen}
                onSuccess={fetchProject}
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

export default ProjectDetailPage;
