
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { apiService } from '../../services/apiService';
import { ProfileWithStats, SuperAdminUserStats } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import { useToast } from '../ui/use-toast';
import { Input } from '../ui/Input';
import { Search, Users, FolderKanban, Key, ShieldCheck, Mail } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
import UserManagementTable from '../superadmin/UserManagementTable';
import EditUserDialog from '../superadmin/EditUserDialog';
import { Pagination } from '../shared/Pagination';
import { cn } from '../../lib/utils';

const StatCard: React.FC<{ title: string; value: string; description: string; icon: React.ElementType; progress?: number; }> = ({ title, value, description, icon: Icon, progress }) => {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-bold uppercase text-slate-500">{title}</CardTitle>
        <Icon className="h-5 w-5 text-slate-400" />
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold text-slate-800">{value}</div>
        <p className="text-xs text-slate-500 font-medium">{description}</p>
        {progress !== undefined && (
          <div className="w-full bg-slate-200 rounded-full h-1.5 mt-4">
            <div className="bg-[#003888] rounded-full h-1.5" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const SuperAdminUsersPage: React.FC = () => {
  const [stats, setStats] = useState<SuperAdminUserStats | null>(null);
  const [users, setUsers] = useState<ProfileWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditUserDialogOpen, setEditUserDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<ProfileWithStats | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const { toast } = useToast();

  const fetchData = useCallback(async (page = 1, search = '') => {
    try {
      setLoading(true);
      const [statsData, usersResponse] = await Promise.all([
        apiService.getSuperAdminUserStats(),
        apiService.getAllUsersWithStats({ page, limit: 10, searchTerm: search })
      ]);
      setStats(statsData);
      setUsers(usersResponse.data);
      setTotalPages(usersResponse.totalPages);
      setCurrentPage(usersResponse.currentPage);
    } catch (error) {
      console.error("Failed to fetch admin data", error);
      toast({ 
        title: "Error Fetching Data", 
        description: error instanceof Error ? error.message : "An unknown error occurred.", 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchData(1, searchTerm);
  }, [fetchData, searchTerm]);

  const handlePageChange = (page: number) => {
    fetchData(page, searchTerm);
  };

  const handleEditUser = (user: ProfileWithStats) => {
    setSelectedUser(user);
    setEditUserDialogOpen(true);
  };
  
  const handleSendResetLink = async (userId: string) => {
      try {
          const { email } = await apiService.sendPasswordResetLink(userId);
          toast({ title: "Reset Link Sent", description: `A password reset link has been sent to ${email}.` });
      } catch (error) {
          toast({ title: "Error", description: "Failed to send reset link.", variant: "destructive" });
      }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm('Are you sure you want to delete this user? This will also delete all of their projects and licenses permanently.')) {
      try {
        await apiService.deleteUserByAdmin(userId);
        toast({ title: "User Deleted" });
        fetchData(currentPage, searchTerm);
      } catch (error) {
        toast({ title: "Error", description: "Failed to delete user.", variant: "destructive" });
      }
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-slate-800">User Management</h1>
        <p className="text-slate-500 font-medium">Platform-wide user overview and management tools.</p>
      </div>

      {loading && !stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => ( <Card key={i}><CardContent className="p-6"><div className="h-24 bg-slate-200 rounded-lg animate-pulse"></div></CardContent></Card> ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Projects" value={`${stats.totalProjects.count}`} description={`from ${stats.totalProjects.userCount} users`} icon={FolderKanban} />
          <StatCard title="Licenses Generated" value={`${stats.licensesGenerated.count}`} description={`of ${stats.licensesGenerated.quotaPurchased} purchased`} icon={Key} progress={stats.licensesGenerated.quotaPurchased > 0 ? (stats.licensesGenerated.count / stats.licensesGenerated.quotaPurchased) * 100 : 0} />
          <StatCard title="Active Licenses" value={`${stats.activeLicenses.count}`} description={`of ${stats.activeLicenses.totalGenerated} generated`} icon={ShieldCheck} progress={stats.activeLicenses.totalGenerated > 0 ? (stats.activeLicenses.count / stats.activeLicenses.totalGenerated) * 100 : 0}/>
          <StatCard title="Total Quota Purchased" value={`${stats.totalQuotaPurchased.credits}`} description={`across ${stats.totalQuotaPurchased.userCount} users`} icon={Users} />
        </div>
      )}

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <CardTitle>All Users</CardTitle>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search by name or email..."
                className="pl-9"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex justify-center items-center py-20"> <LoadingSpinner className="h-8 w-8 text-slate-500" /> </div>
          ) : (
            <UserManagementTable 
              users={users}
              onEditUser={handleEditUser}
              onDeleteUser={handleDeleteUser}
              onSendResetLink={handleSendResetLink}
            />
          )}
        </CardContent>
         <CardContent className={cn(totalPages <=1 && "hidden")}>
          <Pagination
            totalPages={totalPages}
            currentPage={currentPage}
            onPageChange={handlePageChange}
          />
        </CardContent>
      </Card>
      
      <EditUserDialog
        user={selectedUser}
        open={isEditUserDialogOpen}
        onOpenChange={setEditUserDialogOpen}
        onSuccess={() => fetchData(currentPage, searchTerm)}
      />
    </div>
  );
};

export default SuperAdminUsersPage;
