import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate, Navigate } from "react-router-dom"; // Import Navigate
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import { SessionContextProvider, useSupabase } from "./integrations/supabase/supabaseContext";
import React, { useEffect } from "react";

const queryClient = new QueryClient();

// Komponen wrapper untuk menangani pengalihan untuk rute yang dilindungi
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, loading } = useSupabase(); // Menggunakan status loading dari konteks

  // Tampilkan indikator loading saat sesi Supabase sedang dimuat
  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat autentikasi...</div>;
  }

  // Jika tidak ada sesi setelah loading selesai, alihkan ke halaman login
  if (!session) {
    return <Navigate to="/login" replace />; // Menggunakan Navigate component
  }

  // Jika sesi ada dan loading selesai, render anak-anak
  return <>{children}</>;
};

const App = () => (
  <> {/* Menggunakan React Fragment untuk membungkus beberapa elemen root */}
    <Toaster />
    <Sonner />
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <SessionContextProvider>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/"
                element={
                  <ProtectedRoute>
                    <Index />
                  </ProtectedRoute>
                }
              />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </SessionContextProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </>
);

export default App;