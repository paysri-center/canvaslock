
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/Card';
import { useAuth } from '../../context/AuthContext';
import TopUpDialog from '../payment/TopUpDialog';
import { Database } from 'lucide-react';

interface QuotaGaugeProps {
  isStatCard?: boolean;
}

const QuotaGauge: React.FC<QuotaGaugeProps> = ({ isStatCard = false }) => {
  const { user } = useAuth();
  
  if (!user || user.is_super_admin) {
    return null;
  }
  
  const { quota_used, quota_limit } = user;
  const quotaAvailable = quota_limit - quota_used;
  const percentage = quota_limit > 0 ? (quota_used / quota_limit) * 100 : 0;
  const availablePercentage = quota_limit > 0 ? (quotaAvailable / quota_limit) * 100 : 0;

  if (isStatCard) {
    return (
      <Card className="bg-gradient-to-br from-[#ff7722] to-[#ff914d] border-none shadow-md text-white">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-bold uppercase text-white/90">Quota Available</CardTitle>
          <Database className="h-5 w-5 text-white/80" />
        </CardHeader>
        <CardContent>
            <div className="text-3xl font-bold">{quotaAvailable}</div>
            <p className="text-xs text-white/80 font-medium">
                {quota_used} of {quota_limit} licenses used
            </p>
             <div className="w-full bg-white/30 rounded-full h-1.5 mt-4">
              <div 
                className="bg-white rounded-full h-1.5" 
                style={{ width: `${availablePercentage}%` }}
              ></div>
            </div>
        </CardContent>
      </Card>
    );
  }


  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>License Quota</CardTitle>
        <CardDescription>You've used {quota_used} of your {quota_limit} available licenses.</CardDescription>
      </CardHeader>
      <CardContent className="flex-grow flex flex-col justify-center items-center">
        <div className="relative w-40 h-40">
          <svg className="w-full h-full" viewBox="0 0 36 36">
            <path
              className="text-slate-200"
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
            />
            <path
              className="text-[#003888]"
              strokeDasharray={`${percentage}, 100`}
              d="M18 2.0845
                a 15.9155 15.9155 0 0 1 0 31.831
                a 15.9155 15.9155 0 0 1 0 -31.831"
              fill="none"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              transform="rotate(90 18 18)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-3xl font-bold text-slate-800">{quota_used}</span>
            <span className="text-sm text-slate-500 font-medium">/ {quota_limit}</span>
          </div>
        </div>
        <div className="mt-4 text-center">
          <p className="text-lg font-bold text-slate-700">{quota_limit - quota_used}</p>
          <p className="text-sm text-slate-500 font-medium">Licenses Available</p>
        </div>
        <div className="mt-4">
          <TopUpDialog />
        </div>
      </CardContent>
    </Card>
  );
};

export default QuotaGauge;
