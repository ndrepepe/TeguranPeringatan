import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import { SessionContextProvider, useSupabase } from "./integrations/supabase/supabaseContext";
import React from "react";

const queryClient = new QueryClient();

// Komponen App utama
const App = () => (
  <>
    <Toaster />
    <Sonner />
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <SessionContextProvider>
            <AuthRoutes /> {/* Memisahkan logika rute yang membutuhkan auth */}
          </SessionContextProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </>
);

// Komponen baru untuk menangani rute yang membutuhkan autentikasi
const AuthRoutes = () => {
  const { session, loading } = useSupabase();

  // Jika masih memuat, tampilkan loading. SessionContextProvider sudah menangani ini,
  // tapi ini sebagai fallback atau indikator tambahan jika diperlukan.
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat rute...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Rute utama yang dilindungi */}
      <Route
        path="/"
        element={session ? <Index /> : <Navigate to="/login" replace />}
      />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;