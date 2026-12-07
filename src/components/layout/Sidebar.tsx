'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  FileText,
  Files,
  CalendarDays,
  Users,
  ClipboardCheck,
  UserCheck,
  History,
  ShieldCheck,
  FileSpreadsheet,
  Building,
  GraduationCap,
  Bell,
  User,
  Star,
  Settings,
  Clock,
  Layers,
  BookOpen,
  BookMarked,
} from 'lucide-react';

interface SidebarProps {
  role: string;
  isOpen: boolean;
  onClose?: () => void;
}

export function Sidebar({ role, isOpen, onClose }: SidebarProps) {
  const pathname = usePathname();

  const getMenuItems = () => {
    switch (role) {
      case 'STUDENT':
        return [
          { name: 'แดชบอร์ด', href: '/student/dashboard', icon: LayoutDashboard },
          { name: 'ค้นหาสถานประกอบการ', href: '/student/companies', icon: Building2 },
          { name: 'คำร้องขอฝึกงาน', href: '/student/applications', icon: FileText },
          { name: 'สมุดบันทึกและใบลา', href: '/student/logbook', icon: BookOpen },
          { name: 'เอกสารประกอบ', href: '/student/documents', icon: Files },
          { name: 'ศูนย์แบบฟอร์ม FIET', href: '/forms', icon: BookMarked },
          { name: 'ผลการนิเทศงาน', href: '/student/supervision', icon: CalendarDays },
          { name: 'รายงานและสรุปผล', href: '/student/reports', icon: FileSpreadsheet },
          { name: 'ข้อมูลส่วนตัว', href: '/student/profile', icon: User },
          { name: 'การแจ้งเตือน', href: '/student/notifications', icon: Bell },
        ];
      case 'SUPERVISOR':
        return [
          { name: 'แดชบอร์ด', href: '/supervisor/dashboard', icon: LayoutDashboard },
          { name: 'นักศึกษาในความดูแล', href: '/supervisor/students', icon: Users },
          { name: 'ตรวจสมุดบันทึก/ใบลา', href: '/supervisor/logbook', icon: BookOpen },
          { name: 'ตรวจสอบเอกสาร', href: '/supervisor/documents', icon: Files },
          { name: 'ศูนย์แบบฟอร์ม FIET', href: '/forms', icon: BookMarked },
          { name: 'กำหนดการนิเทศ', href: '/supervisor/schedule', icon: CalendarDays },
          { name: 'บันทึกผลการนิเทศ', href: '/supervisor/supervision', icon: ClipboardCheck },
          { name: 'รายงานการนิเทศ', href: '/supervisor/reports', icon: FileSpreadsheet },
          { name: 'การแจ้งเตือน', href: '/supervisor/notifications', icon: Bell },
        ];
      case 'COMPANY':
        return [
          { name: 'แดชบอร์ด', href: '/company/dashboard', icon: LayoutDashboard },
          { name: 'พิจารณาคำร้อง', href: '/company/applications', icon: FileText },
          { name: 'รายชื่อนักศึกษาฝึกงาน', href: '/company/students', icon: Users },
          { name: 'อาจารย์นิเทศ', href: '/company/supervisors', icon: GraduationCap },
          { name: 'กำหนดการนิเทศ', href: '/company/supervision', icon: CalendarDays },
          { name: 'ประเมินผลการฝึกงาน', href: '/company/evaluations', icon: Star },
          { name: 'ศูนย์แบบฟอร์ม FIET', href: '/forms', icon: BookMarked },
          { name: 'รายงานและส่งออก', href: '/company/reports', icon: FileSpreadsheet },
          { name: 'ข้อมูลสถานประกอบการ', href: '/company/profile', icon: Building },
          { name: 'การแจ้งเตือน', href: '/company/notifications', icon: Bell },
        ];
      case 'FACULTY':
      case 'SUPER_ADMIN':
      default:
        return [
          { name: 'ภาพรวมคณะ', href: '/faculty/dashboard', icon: LayoutDashboard },
          { name: 'ทะเบียนนักศึกษา', href: '/faculty/students', icon: GraduationCap },
          { name: 'คำร้องขอฝึกงาน', href: '/faculty/applications', icon: FileText },
          { name: 'มอบหมายอาจารย์นิเทศ', href: '/faculty/assignments', icon: UserCheck },
          { name: 'กำกับดูแลการนิเทศ', href: '/faculty/supervision', icon: ClipboardCheck },
          { name: 'ตารางการนิเทศ', href: '/faculty/schedule', icon: CalendarDays },
          { name: 'อาจารย์นิเทศ', href: '/faculty/supervisors', icon: Users },
          { name: 'สถานประกอบการ', href: '/faculty/companies', icon: Building2 },
          { name: 'ตรวจสอบเอกสาร', href: '/faculty/documents', icon: Files },
          { name: 'ศูนย์แบบฟอร์ม FIET', href: '/forms', icon: BookMarked },
          { name: 'รายงานและการส่งออก', href: '/faculty/reports', icon: FileSpreadsheet },
          { name: 'จัดการผู้ใช้งาน', href: '/faculty/users', icon: User },
          { name: 'ตั้งค่าระบบ', href: '/faculty/settings', icon: Settings },
          { name: 'บันทึกการทำงาน (Audit)', href: '/faculty/audit-logs', icon: History },
        ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-[#102746] text-white flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center px-6 border-b border-[#163B70] bg-[#0c1f38]">
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#163B70] to-[#285EA8] border border-[#F5C542]/40 flex items-center justify-center text-[#F5C542] shadow-sm font-black text-lg tracking-wider">
              S
            </div>
            <div>
              <div className="flex items-center space-x-1.5">
                <span className="font-extrabold text-xl tracking-tight text-white">SISNT</span>
                <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#F5C542] text-[#102746] rounded">
                  v1.0
                </span>
              </div>
              <p className="text-[10px] text-slate-300 font-medium truncate max-w-[150px]">
                ระบบนิเทศนักศึกษา
              </p>
            </div>
          </Link>
        </div>

        {/* Navigation Items */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            เมนูหลัก ({role})
          </div>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              pathname === item.href ||
              (item.href !== '/faculty/dashboard' &&
                item.href !== '/student/dashboard' &&
                item.href !== '/supervisor/dashboard' &&
                item.href !== '/company/dashboard' &&
                pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={`flex items-center space-x-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#163B70] text-[#F5C542] font-semibold shadow-xs border-l-4 border-[#F5C542]'
                    : 'text-slate-200 hover:bg-[#163B70]/60 hover:text-white'
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${
                    isActive ? 'text-[#F5C542]' : 'text-slate-300'
                  }`}
                />
                <span className="truncate">{item.name}</span>
              </Link>
            );
          })}
        </div>

        {/* Footer Meta */}
        <div className="p-4 border-t border-[#163B70] bg-[#0c1f38] text-[11px] text-slate-400">
          <div className="flex items-center justify-between">
            <span className="flex items-center text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-1.5 animate-pulse" />
              เชื่อมต่อฐานข้อมูล
            </span>
            <Link href="/help" className="text-slate-400 hover:text-white underline">
              คู่มือ
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
