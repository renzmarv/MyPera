"use client";
import dynamic from "next/dynamic";
import ProtectedRoute from "@/components/ProtectedRoute";
const ExpenseApp = dynamic(() => import("@/components/ExpenseApp"), { ssr: false });

export default function Page() {
  return (
    <ProtectedRoute>
      <ExpenseApp defaultView="overview" />
    </ProtectedRoute>
  );
}
