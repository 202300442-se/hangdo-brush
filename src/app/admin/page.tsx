import type { Metadata } from "next";
import { AdminApp } from "@/features/admin/AdminApp";
import "@/styles/admin.css";
import "@/styles/finder.css";

// 관리자 화면: 검색 노출 금지. 실제 보호는 DB(RLS) + 2단계 인증.
export const metadata: Metadata = {
  title: "관리자",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminPage() {
  return <AdminApp />;
}
