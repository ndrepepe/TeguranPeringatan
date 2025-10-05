"use client";

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSupabase } from '@/integrations/supabase/supabaseContext';
import Index from '@/pages/Index'; // Halaman yang dilindungi

const ProtectedContentWrapper = () => {
  const { session, loading } = useSupabase();

  if (loading) {
    // Tampilkan indikator loading saat sesi Supabase sedang dimuat
    return <div className="flex items-center justify-center min-h-screen">Memuat konten...</div>;
  }

  if (!session) {
    // Jika tidak ada sesi setelah loading selesai, alihkan ke halaman login
    return <Navigate to="/login" replace />;
  }

  // Jika sesi ada dan loading selesai, render halaman Index
  return <Index />;
};

export default ProtectedContentWrapper;