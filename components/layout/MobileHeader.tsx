
import React from 'react';
import { Menu } from 'lucide-react';

interface MobileHeaderProps {
    onMenuClick: () => void;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({ onMenuClick }) => {
    return (
        <header className="md:hidden sticky top-0 bg-[#003888] text-white shadow-md z-20 flex items-center justify-between p-4 h-[72px]">
            <button onClick={onMenuClick} className="p-0 border-0 bg-transparent focus:outline-none">
                <div className="bg-[#ff7722] text-white text-xs font-bold px-3 py-1.5 rounded-lg flex items-center gap-1">
                    <Menu className="w-4 h-4" />
                    MENU
                </div>
            </button>
            <div className="flex items-center gap-3">
                 <img src="https://solusimarketing.xyz/wp-content/uploads/2025/12/favicon-smxyz.png" className="w-8 h-8 rounded object-contain p-0.5" />
                 <h1 className="text-lg font-bold leading-none tracking-tight">CanvasLock <sup className="text-[0.6rem] font-medium text-[#ff7722]">v2.0</sup></h1>
            </div>
        </header>
    );
};

export default MobileHeader;
