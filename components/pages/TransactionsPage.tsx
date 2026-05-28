
import React, { useEffect, useState } from 'react';
import { apiService } from '../../services/apiService';
import { Transaction } from '../../types';
import LoadingSpinner from '../shared/LoadingSpinner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { formatCurrency, formatDate } from '../../lib/utils';
import { cn } from '../../lib/utils';
import TopUpDialog from '../payment/TopUpDialog';
import { useAuth } from '../../context/AuthContext';
import { Shield } from 'lucide-react';

const TransactionsPage: React.FC = () => {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.is_super_admin) {
        const fetchTransactions = async () => {
        try {
            setLoading(true);
            const data = await apiService.getTransactions();
            setTransactions(data);
        } catch (error) {
            console.error("Failed to fetch transactions", error);
        } finally {
            setLoading(false);
        }
        };
        fetchTransactions();
    } else {
        setLoading(false);
    }
  }, [user]);

  if (user?.is_super_admin) {
    return (
        <div className="space-y-6">
            <h1 className="text-3xl font-bold text-slate-800">Billing & Transactions</h1>
            <Card className="text-center py-12 border-2 border-dashed border-slate-300">
                <CardContent className="flex flex-col items-center gap-4">
                    <Shield className="w-12 h-12 text-emerald-500"/>
                    <h2 className="text-xl font-bold text-slate-700">Super Admin Account</h2>
                    <p className="text-slate-500">You have unlimited license and project quota. No billing is required.</p>
                </CardContent>
            </Card>
        </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Billing & Transactions</h1>
          <p className="text-slate-500 font-medium">Review your payment history and manage your quota.</p>
        </div>
        <TopUpDialog />
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center items-center py-10">
              <LoadingSpinner className="h-8 w-8 text-slate-500" />
            </div>
          ) : transactions.length === 0 ? (
            <p className="text-center py-10 text-slate-500">No transactions found.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Package</TableHead>
                  <TableHead>Licenses Added</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell className="text-slate-700 font-medium">{formatDate(tx.paid_at)}</TableCell>
                    <TableCell className="text-slate-700 font-medium">{tx.package_name}</TableCell>
                    <TableCell className="text-slate-700 font-bold">+{tx.licenses_added}</TableCell>
                    <TableCell className="text-slate-700 font-medium">{formatCurrency(tx.amount)}</TableCell>
                    <TableCell>
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold",
                        tx.status === 'success' ? 'bg-green-100 text-green-800' : 
                        tx.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      )}>
                        {tx.status.charAt(0).toUpperCase() + tx.status.slice(1)}
                      </span>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default TransactionsPage;
