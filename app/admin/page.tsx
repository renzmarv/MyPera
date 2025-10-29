"use client";
import dynamic from "next/dynamic";
import { useAuth } from "@/lib/hooks/useAuth";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
const AdminSettings = dynamic(() => import("@/components/AdminSettings"), { ssr: false });

export default function AdminPage() {
  const { user, isAuthenticated, loading, hasRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!isAuthenticated) {
        // Not logged in - redirect to login
        router.push('/login');
      } else if (!hasRole('admin') && !hasRole('moderator')) {
        // Logged in but not authorized - redirect to home
        router.push('/');
      }
    }
  }, [loading, isAuthenticated, user, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bottle-green mx-auto"></div>
          <p className="mt-4 text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show loading while redirecting unauthorized users
  if (!isAuthenticated || (!hasRole('admin') && !hasRole('moderator'))) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-bottle-green mx-auto"></div>
          <p className="mt-4 text-slate-600">Redirecting...</p>
        </div>
      </div>
    );
  }

  return <AdminSettings />;
}
