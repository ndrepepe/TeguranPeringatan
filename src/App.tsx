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
import ProtectedContentWrapper from "./components/ProtectedContentWrapper";

const queryClient = new QueryClient();

// Komponen App utama
const App = () => (
  <div>
    <Toaster />
    <Sonner />
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <SessionContextProvider>
            <AuthRoutes />
          </SessionContextProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </div>
);

// Komponen untuk menangani rute yang membutuhkan autentikasi
const AuthRoutes = () => {
  // Pemeriksaan loading dipindahkan sepenuhnya ke SessionContextProvider dan ProtectedContentWrapper
  // AuthRoutes akan dirender hanya setelah SessionContextProvider selesai memuat.
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<ProtectedContentWrapper />} />
      {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

export default App;