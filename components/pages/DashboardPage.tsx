
import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { DashboardStats, License } from '../../types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { formatDate } from '../../lib/utils';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { buttonVariants, Button } from '../ui/Button';
import { Plus, FolderKanban, Key, ShieldCheck, AlertCircle, RefreshCw } from 'lucide-react';
import QuotaGauge from '../dashboard/QuotaGauge';
import TopUpDialog from '../payment/TopUpDialog';
import { cn } from '../../lib/utils';

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  currentValue?: number;
  maxValue?: number;
  colorClass?: string;
  footerText?: string;
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, currentValue, maxValue, colorClass = 'bg-blue-500', footerText }) => {
  const percentage = (maxValue && currentValue) ? (currentValue / maxValue) * 100 : 0;

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-bold uppercase text-slate-500">{title}</CardTitle>
        <Icon className="h-5 w-5 text-slate-400" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-800">{value}</div>
        {footerText && <p className="text-xs text-slate-500 font-medium">{footerText}</p>}
        {maxValue != null && (
          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-4">
            <div 
              className={cn("rounded-full h-1.5", colorClass)}
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recentLicenses, setRecentLicenses] = useState<License[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await apiService.getDashboardStats();
      setStats(data.stats);
      setRecentLicenses(data.recentLicenses);
    } catch (error) {
      console.error("Failed to fetch dashboard data", error);
      setError("Failed to load dashboard data. Please check your connection or database configuration.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const isSuperAdmin = user?.is_super_admin;

  if (error) {
    return (
        <div className="flex flex-col items-center justify-center h-96 p-6 text-center">
            <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
            <h2 className="text-xl font-bold text-slate-800 mb-2">Something went wrong</h2>
            <p className="text-slate-500 mb-6 max-w-md">{error}</p>
            <Button onClick={fetchData} variant="outline" className="flex items-center">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry
            </Button>
        </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Welcome, {user?.full_name || user?.email}</h1>
            <p className="text-slate-500 font-medium">Here's a summary of your CanvasLock account.</p>
        </div>
        <div className="flex items-center gap-3">
            {!isSuperAdmin && <TopUpDialog />}
            <Link 
              to="/projects/new" 
              className={cn(buttonVariants({ variant: 'default' }), "flex-shrink-0 flex items-center whitespace-nowrap")}
            >
              <Plus className="w-4 h-4 mr-2" />
              New Project
            </Link>
        </div>
      </div>
      
       <div className={cn("grid gap-6 md:grid-cols-2", isSuperAdmin ? "lg:grid-cols-3" : "lg:grid-cols-4")}>
        {loading || !stats || !user ? (
            [...Array(4)].map((_, i) => (
                <Card key={i}><CardContent className="p-6"><div className="h-28 bg-slate-200 rounded-lg animate-pulse"></div></CardContent></Card>
            ))
        ) : (
            <>
                <StatCard 
                    title="Projects" 
                    value={stats.totalProjects} 
                    icon={FolderKanban}
                    currentValue={stats.totalProjects}
                    maxValue={isSuperAdmin ? undefined : user.project_limit}
                    colorClass="bg-[#003888]"
                    footerText={isSuperAdmin ? 'Unlimited Projects' : `${stats.totalProjects} of ${user.project_limit} projects used`}
                />
                <StatCard 
                    title="Licenses" 
                    value={stats.totalLicenses} 
                    icon={Key}
                    currentValue={stats.totalLicenses}
                    maxValue={isSuperAdmin ? undefined : stats.quotaLimit}
                    colorClass="bg-[#0056d2]"
                    footerText="Across all projects"
                />
                <StatCard 
                    title="Active" 
                    value={stats.activeLicenses} 
                    icon={ShieldCheck} 
                    currentValue={stats.activeLicenses}
                    maxValue={stats.totalLicenses > 0 ? stats.totalLicenses : 1}
                    colorClass="bg-emerald-500"
                    footerText={`${stats.activeLicenses} of ${stats.totalLicenses} licenses are active`}
                />
                {!isSuperAdmin && <QuotaGauge isStatCard={true} />}
            </>
        )}
      </div>
      
      <Card>
          <CardHeader>
              <CardTitle>Recent Licenses</CardTitle>
              <CardDescription>A quick look at the most recently generated licenses.</CardDescription>
          </CardHeader>
          <CardContent>
              <RecentLicensesTable licenses={recentLicenses} />
          </CardContent>
      </Card>
    </div>
  );
};

const RecentLicensesTable: React.FC<{ licenses: License[] | null }> = ({ licenses }) => {
    if (!licenses) {
        return <div className="h-40 bg-slate-200 rounded-lg animate-pulse"></div>;
    }
    if (licenses.length === 0) {
        return <p className="text-slate-500 text-center py-10 font-medium">No recent licenses found.</p>;
    }
    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead>License Key</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Created</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {licenses.map(license => (
                    <TableRow key={license.id}>
                        <TableCell className="font-mono text-sm text-slate-700">{license.license_key}</TableCell>
                        <TableCell className="text-slate-700 font-medium">{license.client_name || '-'}</TableCell>
                        <TableCell className="text-slate-500">{formatDate(license.created_at)}</TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
}

export default DashboardPage;
