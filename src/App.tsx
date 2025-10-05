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
import ProtectedContentWrapper from "./components/ProtectedContentWrapper"; // Import komponen baru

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

// Komponen untuk menangani rute yang membutuhkan autentikasi
const AuthRoutes = () => {
  const { loading } = useSupabase(); // Hanya perlu loading di sini, logika sesi ada di wrapper

  // SessionContextProvider sudah menangani loading awal, jadi AuthRoutes hanya akan dirender
  // setelah loading selesai. Namun, tetap ada pemeriksaan di sini untuk kejelasan.
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat rute...</div>;
  }

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      {/* Rute utama yang dilindungi menggunakan wrapper baru */}
      <Route path="/" element={<ProtectedContentWrapper />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;