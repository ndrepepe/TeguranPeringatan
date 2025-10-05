import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import { SessionContextProvider, useSupabase } from "./integrations/supabase/supabaseContext";
import React, { useEffect } from "react";

const queryClient = new QueryClient();

// Komponen wrapper untuk menangani pengalihan untuk rute yang dilindungi
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { session, supabase } = useSupabase();
  const navigate = useNavigate();
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate('/login', { replace: true }); // Use replace to avoid back button issues
      }
      setLoading(false);
    };
    checkSession();

    const { data: { subscription } = {} } = supabase.auth.onAuthStateChange((_event, currentSession) => {
      if (!currentSession) {
        navigate('/login', { replace: true });
      }
    });

    return () => {
      if (subscription) {
        subscription.unsubscribe();
      }
    };
  }, [navigate, supabase]);

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Memuat...</div>;
  }

  // If not loading and no session, it means a redirect to /login has been initiated.
  // Return a placeholder while the redirect completes.
  if (!session) {
    return <div className="flex items-center justify-center min-h-screen">Mengalihkan...</div>;
  }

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