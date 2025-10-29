"use client";
import dynamic from "next/dynamic";
const ExpenseApp = dynamic(() => import("@/components/ExpenseApp"), { ssr: false });
export default function InsightsPage() { return <ExpenseApp defaultView="insights" />; }
