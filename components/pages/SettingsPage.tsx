
import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/Card';
import { useAuth } from '../../context/AuthContext';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import PwaInstallButton from '../shared/PwaInstallButton';

const SettingsPage: React.FC = () => {
  const { user } = useAuth();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-slate-500">Manage your account settings and preferences.</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>This is your account information.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-bold text-slate-600 block mb-2">Full Name</label>
              <Input defaultValue={user?.full_name || ''} />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-600 block mb-2">Email</label>
              <Input defaultValue={user?.email || ''} disabled />
            </div>
            <div className="flex justify-end pt-2">
              <Button>Save Changes</Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>Update your password for better security.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-bold text-slate-600 block mb-2">Current Password</label>
              <Input type="password" />
            </div>
            <div>
              <label className="text-sm font-bold text-slate-600 block mb-2">New Password</label>
              <Input type="password" />
            </div>
            <div className="flex justify-end pt-2">
              <Button>Update Password</Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
            <CardTitle>Application</CardTitle>
            <CardDescription>Install CanvasLock on your device for a native app experience.</CardDescription>
        </CardHeader>
        <CardContent>
            <PwaInstallButton />
        </CardContent>
      </Card>
    </div>
  );
};

export default SettingsPage;
