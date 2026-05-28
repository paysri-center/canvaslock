
import React from 'react';
import { TransactionWithUser } from '../../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';
import { Edit } from 'lucide-react';
import { cn } from '../../lib/utils';
import { formatCurrency, formatDate } from '../../lib/utils';

interface PlatformTransactionTableProps {
  transactions: TransactionWithUser[];
  onEditTransaction: (transaction: TransactionWithUser) => void;
}

const PlatformTransactionTable: React.FC<PlatformTransactionTableProps> = ({ transactions, onEditTransaction }) => {
  if (transactions.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
        <p className="text-slate-500">No transactions found for the current filter.</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Package</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {transactions.map((tx) => (
            <TableRow key={tx.id}>
              <TableCell>
                <div className="font-medium text-slate-800">{tx.user_full_name}</div>
                <div className="text-xs text-slate-500">{tx.user_email}</div>
              </TableCell>
              <TableCell className="font-medium text-slate-700">{tx.package_name}</TableCell>
              <TableCell className="font-medium text-slate-700">{formatCurrency(tx.amount)}</TableCell>
              <TableCell className="text-slate-500">{formatDate(tx.created_at)}</TableCell>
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
              <TableCell className="text-right">
                <Button variant="default" size="sm" title="Edit Transaction" onClick={() => onEditTransaction(tx)}>
                    <Edit className="h-4 w-4" />
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

export default PlatformTransactionTable;
