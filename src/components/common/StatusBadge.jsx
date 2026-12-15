import React from 'react';
export default function StatusBadge({ status }) {
  if (status === 'picked') {
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 whitespace-nowrap">รับเสื้อแล้ว</span>;
  }
  if (status === 'backorder_pending') {
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-100 text-purple-800 border border-purple-200 whitespace-nowrap">รออนุมัติเก็บตก</span>;
  }
  if (status === 'backorder') {
    return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-orange-100 text-orange-800 border border-orange-200 whitespace-nowrap">อนุมัติเก็บตก</span>;
  }
  return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200 whitespace-nowrap">ยังไม่รับเสื้อ</span>;
}