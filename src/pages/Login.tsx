"use client";

import React, { useEffect } from 'react';
import { Auth } from '@supabase/auth-ui-react';
import { ThemeSupa } from '@supabase/auth-ui-shared';
import { useNavigate, Navigate } from 'react-router-dom'; // Import Navigate
import { useSupabase } from '@/integrations/supabase/supabaseContext';

const Login = () => {
  const { supabase, session } = useSupabase();
  // const navigate = useNavigate(); // Tidak lagi diperlukan untuk pengalihan langsung

  // useEffect(() => {
  //   if (session) {
  //     navigate('/'); // Redirect ke home jika sudah login
  //   }
  // }, [session, navigate]);

  if (session) {
    // Jika sesi ada, segera alihkan ke home
    return <Navigate to="/" replace />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 p-8 rounded-lg shadow-md">
        <h2 className="text-2xl font-bold text-center text-gray-900 dark:text-white mb-6">
          Masuk ke Aplikasi
        </h2>
        <Auth
          supabaseClient={supabase}
          providers={[]} // Tidak ada penyedia pihak ketiga kecuali ditentukan
          appearance={{
            theme: ThemeSupa,
            variables: {
              default: {
                colors: {
                  brand: 'hsl(var(--primary))',
                  brandAccent: 'hsl(var(--primary-foreground))',
                },
              },
            },
          }}
          theme="light" // Gunakan tema terang
          redirectTo={window.location.origin + '/'} // Redirect ke home setelah login
        />
      </div>
    </div>
  );
};

export default Login;