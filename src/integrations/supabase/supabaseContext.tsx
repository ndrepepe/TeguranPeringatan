"use client";

import React, { createContext, useContext, useState, useEffect } from 'react';
import { Session, SupabaseClient } from '@supabase/supabase-js';
import { supabase } from './client';

interface SupabaseContextType {
  supabase: SupabaseClient;
  session: Session | null;
  loading: boolean;
}

const SupabaseContext = createContext<SupabaseContextType | undefined>(undefined);

export const SessionContextProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setLoading(false); // Set loading ke false setelah status auth diketahui
    });

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false); // Set loading ke false setelah sesi awal diambil
    });

    return () => subscription.unsubscribe();
  }, []);

  // Jika masih memuat, jangan render children. Ini akan mencegah Routes dirender
  // sebelum status autentikasi diketahui, yang bisa menyebabkan masalah.
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat sesi...</div>;
  }

  return (
    <SupabaseContext.Provider value={{ supabase, session, loading }}>
      {/* Menerapkan saran Anda: membungkus children dalam fragment */}
      <>{children}</>
    </SupabaseContext.Provider>
  );
};

export const useSupabase = () => {
  const context = useContext(SupabaseContext);
  if (context === undefined) {
    throw new Error('useSupabase must be used within a SessionContextProvider');
  }
  return context;
};