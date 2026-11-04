import React from 'react';
import { APPLICATION_STATUS } from '@/lib/constants';
import {
  FileText,
  Clock,
  Search,
  AlertTriangle,
  Send,
  CheckCircle2,
  XCircle,
  UserCheck,
  Briefcase,
  Calendar,
  GraduationCap,
  Ban,
} from 'lucide-react';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md' | 'lg';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
  const conf = APPLICATION_STATUS[status as keyof typeof APPLICATION_STATUS] || {
    labelTh: status,
    color: 'bg-slate-100 text-slate-700 border-slate-300',
  };

  const getIcon = () => {
    switch (status) {
      case 'DRAFT':
        return <FileText className="w-3.5 h-3.5 mr-1" />;
      case 'SUBMITTED':
        return <Clock className="w-3.5 h-3.5 mr-1 text-sky-600" />;
      case 'UNDER_REVIEW':
        return <Search className="w-3.5 h-3.5 mr-1 text-indigo-600" />;
      case 'REVISION_REQUIRED':
        return <AlertTriangle className="w-3.5 h-3.5 mr-1 text-amber-600" />;
      case 'PENDING_COMPANY':
        return <Send className="w-3.5 h-3.5 mr-1 text-blue-600" />;
      case 'COMPANY_ACCEPTED':
      case 'APPROVED':
        return <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-emerald-600" />;
      case 'COMPANY_REJECTED':
      case 'REJECTED':
      case 'CANCELLED':
        return <XCircle className="w-3.5 h-3.5 mr-1 text-rose-600" />;
      case 'ASSIGNED':
        return <UserCheck className="w-3.5 h-3.5 mr-1 text-cyan-600" />;
      case 'IN_PROGRESS':
        return <Briefcase className="w-3.5 h-3.5 mr-1 text-[#163B70]" />;
      case 'SUPERVISION_SCHEDULED':
      case 'SUPERVISION_COMPLETED':
        return <Calendar className="w-3.5 h-3.5 mr-1 text-violet-600" />;
      case 'COMPLETED':
        return <GraduationCap className="w-3.5 h-3.5 mr-1 text-emerald-700" />;
      default:
        return <Ban className="w-3.5 h-3.5 mr-1" />;
    }
  };

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm px-3 py-1.5 font-medium',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border font-medium transition-all ${conf.color} ${sizeClasses[size]}`}
    >
      {getIcon()}
      {conf.labelTh}
    </span>
  );
}
