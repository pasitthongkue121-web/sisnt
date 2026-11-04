'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { formatThaiDate } from '@/lib/utils';
import {
  Bell,
  CheckCircle,
  Clock,
  ExternalLink,
  CheckCheck,
  AlertCircle,
  FileText,
  Calendar,
} from 'lucide-react';

interface NotificationItem {
  id: string;
  type: string;
  title: string;
  message: string;
  link?: string | null;
  readAt?: string | null;
  createdAt: string;
}

export function NotificationCenterView() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'ALL' | 'UNREAD'>('ALL');

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await fetch('/api/notifications');
      const data = await res.json();
      if (res.ok) {
        setNotifications(data.notifications || []);
      }
    } catch (err) {
      console.error('Fetch notifications error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const markAsRead = async (id?: string, markAll = false) => {
    try {
      await fetch('/api/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, markAll }),
      });

      if (markAll) {
        setNotifications((prev) =>
          prev.map((n) => ({ ...n, readAt: new Date().toISOString() }))
        );
      } else if (id) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n))
        );
      }
    } catch (err) {
      console.error('Update notification error:', err);
    }
  };

  const filtered = notifications.filter((n) => {
    if (filter === 'UNREAD') return !n.readAt;
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#102746]">
            ศูนย์การแจ้งเตือน (Notifications)
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            ติดตามสถานะคำร้อง เอกสาร กำหนดการ และกิจกรรมทั้งหมดในระบบ
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            onClick={() => markAsRead(undefined, true)}
            className="px-4 py-2 bg-white border border-[#DCE3ED] hover:bg-slate-50 text-slate-700 text-xs sm:text-sm font-semibold rounded-xl shadow-xs transition-all flex items-center self-start sm:self-auto"
          >
            <CheckCheck className="w-4 h-4 mr-1.5 text-emerald-600" />
            ทำเครื่องหมายว่าอ่านแล้วทั้งหมด ({unreadCount})
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setFilter('ALL')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            filter === 'ALL'
              ? 'bg-[#163B70] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          ทั้งหมด ({notifications.length})
        </button>
        <button
          onClick={() => setFilter('UNREAD')}
          className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            filter === 'UNREAD'
              ? 'bg-[#163B70] text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          ยังไม่ได้อ่าน ({unreadCount})
        </button>
      </div>

      {/* List */}
      <div className="bg-white rounded-2xl border border-[#DCE3ED] shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            กำลังโหลดข้อมูลการแจ้งเตือน...
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Bell className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">ไม่มีการแจ้งเตือนในขณะนี้</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((item) => {
              const isUnread = !item.readAt;
              return (
                <div
                  key={item.id}
                  className={`p-4 sm:p-5 flex items-start space-x-4 transition-colors ${
                    isUnread ? 'bg-blue-50/40' : 'hover:bg-slate-50'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      item.type === 'APPLICATION'
                        ? 'bg-blue-100 text-[#163B70]'
                        : item.type === 'SUPERVISION'
                        ? 'bg-amber-100 text-amber-800'
                        : item.type === 'DOCUMENT'
                        ? 'bg-indigo-100 text-indigo-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {item.type === 'APPLICATION' ? (
                      <FileText className="w-4 h-4" />
                    ) : item.type === 'SUPERVISION' ? (
                      <Calendar className="w-4 h-4" />
                    ) : (
                      <Bell className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h4
                        className={`text-xs sm:text-sm font-bold truncate ${
                          isUnread ? 'text-[#102746]' : 'text-slate-800'
                        }`}
                      >
                        {item.title}
                      </h4>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatThaiDate(item.createdAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      {item.message}
                    </p>

                    <div className="mt-2.5 flex items-center space-x-3 text-xs">
                      {item.link && (
                        <Link
                          href={item.link}
                          onClick={() => {
                            if (isUnread) markAsRead(item.id);
                          }}
                          className="font-bold text-[#163B70] hover:underline flex items-center"
                        >
                          ไปยังหน้ารายการ <ExternalLink className="w-3 h-3 ml-1" />
                        </Link>
                      )}

                      {isUnread && (
                        <button
                          onClick={() => markAsRead(item.id)}
                          className="text-slate-500 hover:text-slate-800 underline"
                        >
                          ทำเครื่องหมายว่าอ่านแล้ว
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
