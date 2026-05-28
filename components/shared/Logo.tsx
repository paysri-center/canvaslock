
import React from 'react';
import { cn } from '../../lib/utils';

const BrandLogo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
       <img src="https://solusimarketing.xyz/wp-content/uploads/2025/12/favicon-smxyz.png" className="w-10 h-10 rounded-xl p-1 shadow-md" />
       <div>
          <h2 className="text-lg font-bold leading-none tracking-tight text-white">
            CanvasLock <sup className="text-xs font-normal text-[#ff7722]">v2.0</sup>
          </h2>
       </div>
    </div>
  );
};

export default BrandLogo;
