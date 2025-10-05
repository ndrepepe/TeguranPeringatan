"use client";

import React from 'react';
import { Navigate } from 'react-router-dom';
import { useSupabase } from '@/integrations/supabase/supabaseContext';
import Index from '@/pages/Index'; // Halaman yang dilindungi

const ProtectedContentWrapper = () => {
  const { session } = useSupabase(); // Logika loading sekarang sepenuhnya ditangani oleh SessionContextProvider

  if (!session) {
    // Jika tidak ada sesi setelah provider selesai memuat, alihkan ke halaman login.
    return <Navigate to="/login" replace />;
  }

  // Jika ada sesi, render konten yang dilindungi.
  return <Index />;
};

export default ProtectedContentWrapper;