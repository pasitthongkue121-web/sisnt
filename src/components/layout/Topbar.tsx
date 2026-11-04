'use client';

import React from 'react';
import { Menu, LogOut, User as UserIcon } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { NotificationBell } from './NotificationBell';

interface TopbarProps {
  user: {
    name: string;
    email: string;
    role: string;
  };
  onMenuClick: () => void;
}

export function Topbar({ user, onMenuClick }: TopbarProps) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white border-b border-[#DCE3ED] shadow-xs flex items-center justify-between px-4 sm:px-6">
      {/* Left: Mobile Toggle & Welcome */}
      <div className="flex items-center space-x-3">
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-600 hover:text-[#163B70] hover:bg-slate-100 rounded-lg lg:hidden"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div>
          <h2 className="text-sm font-semibold text-[#102746] hidden sm:block">
            ระบบสารสนเทศนิเทศนักศึกษาในสถานประกอบการ
          </h2>
          <span className="text-xs text-slate-500 hidden sm:block">
            Student Internship Supervision & Tracking System (SISNT)
          </span>
        </div>
      </div>

      {/* Right: Actions, Notifications, User Profile & Logout */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {/* Notification Bell */}
        <NotificationBell />

        {/* Divider */}
        <div className="h-6 w-px bg-slate-200" />

        {/* User Card */}
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-full bg-[#EAF2FC] border border-[#285EA8]/20 flex items-center justify-center text-[#163B70] font-bold text-sm shrink-0">
            {user.name ? user.name.charAt(0) : <UserIcon className="w-4 h-4" />}
          </div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-slate-800 truncate max-w-[150px]">
              {user.name}
            </p>
            <p className="text-[11px] text-slate-500 truncate max-w-[150px]">
              {user.email}
            </p>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors flex items-center text-xs font-medium"
          title="ออกจากระบบ"
        >
          <LogOut className="w-4 h-4 sm:mr-1.5" />
          <span className="hidden sm:inline">ออกจากระบบ</span>
        </button>
      </div>
    </header>
  );
}
