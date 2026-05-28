
import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { apiService } from '../../services/apiService';
import { TransactionWithUser, SuperAdminBillingStats, TransactionStatus } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import { useToast } from '../ui/use-toast';
import { Input } from '../ui/Input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { Search, DollarSign, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import PlatformTransactionTable from '../superadmin/PlatformTransactionTable';
import EditTransactionDialog from '../superadmin/EditTransactionDialog';
import { Pagination } from '../shared/Pagination';
import { Select } from '../ui/Select';
import { formatCurrency } from '../../lib/utils';

type DateRangeOption = 'this_month' | 'last_month' | 'lifetime';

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
            <div className="bg-emerald-500 rounded-full h-1.5" style={{ width: `${progress}%` }}></div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

const SuperAdminBillingPage: React.FC = () => {
  const [stats, setStats] = useState<SuperAdminBillingStats | null>(null);
  const [transactions, setTransactions] = useState<TransactionWithUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [dateRangeOption, setDateRangeOption] = useState<DateRangeOption>('this_month');
  const [isEditTxDialogOpen, setEditTxDialogOpen] = useState(false);
  const [selectedTx, setSelectedTx] = useState<TransactionWithUser | null>(null);
  const { toast } = useToast();

  const getDateRange = (option: DateRangeOption) => {
    const now = new Date();
    if (option === 'this_month') {
        const start = new Date(now.getFullYear(), now.getMonth(), 1);
        return { start, end: now };
    }
    if (option === 'last_month') {
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        return { start, end };
    }
    return { start: new Date(0), end: now }; // Lifetime
  };

  const fetchData = useCallback(async (page = 1, search = '', dateRangeOpt = dateRangeOption) => {
    try {
      setLoading(true);
      const dateRange = getDateRange(dateRangeOpt);
      const [statsData, txResponse] = await Promise.all([
          apiService.getSuperAdminBillingStats(dateRange),
          apiService.getAllTransactionsWithUsers({ page, limit: 10, searchTerm: search })
      ]);
      setStats(statsData);
      setTransactions(txResponse.data);
      setTotalPages(txResponse.totalPages);
      setCurrentPage(txResponse.currentPage);
    } catch (error) {
      console.error("Failed to fetch billing data", error);
      toast({ 
        title: "Error Fetching Billing Data", 
        description: error instanceof Error ? error.message : "An unknown error occurred.", 
        variant: "destructive" 
      });
    } finally {
      setLoading(false);
    }
  }, [toast, dateRangeOption]);

  useEffect(() => {
    fetchData(1, searchTerm, dateRangeOption);
  }, [fetchData, searchTerm, dateRangeOption]);
  
  const handlePageChange = (page: number) => {
      fetchData(page, searchTerm);
  };
  
  const handleEditTx = (tx: TransactionWithUser) => {
      setSelectedTx(tx);
      setEditTxDialogOpen(true);
  };
  
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
            <h1 className="text-3xl font-bold text-slate-800">Platform Billing</h1>
            <p className="text-slate-500 font-medium">Platform-wide financial analytics and transaction management.</p>
        </div>
        <Select value={dateRangeOption} onChange={(e) => setDateRangeOption(e.target.value as DateRangeOption)} className="w-full md:w-48">
            <option value="this_month">This Month</option>
            <option value="last_month">Last Month</option>
            <option value="lifetime">Lifetime</option>
        </Select>
      </div>

       {loading && !stats ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => ( <Card key={i}><CardContent className="p-6"><div className="h-24 bg-slate-200 rounded-lg animate-pulse"></div></CardContent></Card> ))}
        </div>
      ) : stats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard title="Total Revenue" value={formatCurrency(stats.totalRevenue.revenue)} description={`${stats.totalRevenue.successCount} of ${stats.totalRevenue.totalCount} orders`} icon={DollarSign} progress={stats.totalRevenue.totalCount > 0 ? (stats.totalRevenue.successCount / stats.totalRevenue.totalCount) * 100 : 0}/>
          <StatCard title="Starter Pack" value={formatCurrency(stats.starterPack.revenue)} description={`${stats.starterPack.successCount} of ${stats.starterPack.totalCount} orders`} icon={Package} progress={stats.starterPack.totalCount > 0 ? (stats.starterPack.successCount / stats.starterPack.totalCount) * 100 : 0}/>
          <StatCard title="Growth Plan" value={formatCurrency(stats.growthPlan.revenue)} description={`${stats.growthPlan.successCount} of ${stats.growthPlan.totalCount} orders`} icon={ShoppingCart} progress={stats.growthPlan.totalCount > 0 ? (stats.growthPlan.successCount / stats.growthPlan.totalCount) * 100 : 0}/>
          <StatCard title="Pro Tier" value={formatCurrency(stats.proTier.revenue)} description={`${stats.proTier.successCount} of ${stats.proTier.totalCount} orders`} icon={TrendingUp} progress={stats.proTier.totalCount > 0 ? (stats.proTier.successCount / stats.proTier.totalCount) * 100 : 0}/>
        </div>
      )}

      <Card>
        <CardHeader>
           <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <CardTitle>All Transactions</CardTitle>
              <CardDescription>A complete log of all purchases on the platform.</CardDescription>
            </div>
            <div className="relative w-full md:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <Input 
                placeholder="Search by user or package..."
                className="pl-9"
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
             <div className="flex justify-center items-center py-20"><LoadingSpinner className="h-8 w-8 text-slate-500" /></div>
          ) : (
             <PlatformTransactionTable transactions={transactions} onEditTransaction={handleEditTx} />
          )}
        </CardContent>
        {totalPages > 1 && (
            <CardContent>
                <Pagination
                    totalPages={totalPages}
                    currentPage={currentPage}
                    onPageChange={handlePageChange}
                />
            </CardContent>
        )}
      </Card>
      
      <EditTransactionDialog
        transaction={selectedTx}
        open={isEditTxDialogOpen}
        onOpenChange={setEditTxDialogOpen}
        onSuccess={() => fetchData(currentPage, searchTerm)}
      />
    </div>
  );
};

export default SuperAdminBillingPage;
