
import React from 'react';
import { ProfileWithStats } from '../../types';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/Table';
import { Button } from '../ui/Button';
import { Trash2, Edit, Mail } from 'lucide-react';
import { formatDate } from '../../lib/utils';

interface UserManagementTableProps {
  users: ProfileWithStats[];
  onEditUser: (user: ProfileWithStats) => void;
  onDeleteUser: (userId: string) => Promise<void>;
  onSendResetLink: (userId: string) => Promise<void>;
}

const UserManagementTable: React.FC<UserManagementTableProps> = ({ users, onEditUser, onDeleteUser, onSendResetLink }) => {
  if (users.length === 0) {
    return (
      <div className="text-center py-12 border-2 border-dashed border-slate-300 rounded-lg">
        <p className="text-slate-500">No users found for the current filter.</p>
      </div>
    );
  }

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>User</TableHead>
            <TableHead>Starter Packs</TableHead>
            <TableHead>Growth Plans</TableHead>
            <TableHead>Pro Tiers</TableHead>
            <TableHead>Total Licenses</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.map((user) => (
            <TableRow key={user.id}>
              <TableCell>
                <div className="font-medium text-slate-800">{user.full_name}</div>
                <div className="text-xs text-slate-500">{user.email}</div>
              </TableCell>
              <TableCell className="text-center font-medium">{user.starter_pack_orders}</TableCell>
              <TableCell className="text-center font-medium">{user.growth_plan_orders}</TableCell>
              <TableCell className="text-center font-medium">{user.pro_tier_orders}</TableCell>
              <TableCell className="text-center font-medium">{user.licenseCount}</TableCell>
              <TableCell className="text-right space-x-1">
                 <Button variant="default" size="sm" title="Edit User" onClick={() => onEditUser(user)}>
                    <Edit className="h-4 w-4" />
                </Button>
                <Button variant="secondary" size="sm" title="Send Reset Link" onClick={() => onSendResetLink(user.id)}>
                    <Mail className="h-4 w-4" />
                </Button>
                <Button variant="destructive" size="sm" title="Delete User" onClick={() => onDeleteUser(user.id)}>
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

export default UserManagementTable;
