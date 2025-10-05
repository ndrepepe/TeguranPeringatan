import { Toaster } from "@/components/ui/sonner";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Home, Settings, LogOut, FilePlus2 } from "lucide-react";
import { Route, BrowserRouter as Router, Routes, NavLink, Navigate } from "react-router-dom";
import Index from "./pages/Index";
import SettingsPage from "./pages/Settings";
import ManageLettersPage from "./pages/ManageLetters";
import { useSupabase } from "./integrations/supabase/supabaseContext";
import Login from "./pages/Login";

const App = () => {
  const { session, supabase } = useSupabase();

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (!session) {
    return (
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    );
  }

  return (
    <TooltipProvider>
      <Toaster />
      <Router>
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
          <aside className="fixed inset-y-0 left-0 z-10 hidden w-14 flex-col border-r bg-background sm:flex">
            <nav className="flex flex-col items-center gap-4 px-2 sm:py-5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/"
                    end
                    className={({ isActive }) =>
                      `flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8 ${
                        isActive ? "bg-accent text-accent-foreground" : ""
                      }`
                    }
                  >
                    <Home className="h-5 w-5" />
                    <span className="sr-only">Daftar Surat</span>
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right">Daftar Surat</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/manage"
                    className={({ isActive }) =>
                      `flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8 ${
                        isActive ? "bg-accent text-accent-foreground" : ""
                      }`
                    }
                  >
                    <FilePlus2 className="h-5 w-5" />
                    <span className="sr-only">Tambah & Impor</span>
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right">Tambah & Impor</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                      `flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8 ${
                        isActive ? "bg-accent text-accent-foreground" : ""
                      }`
                    }
                  >
                    <Settings className="h-5 w-5" />
                    <span className="sr-only">Pengaturan</span>
                  </NavLink>
                </TooltipTrigger>
                <TooltipContent side="right">Pengaturan</TooltipContent>
              </Tooltip>
            </nav>
            <nav className="mt-auto flex flex-col items-center gap-4 px-2 sm:py-5">
              <Tooltip>
                <TooltipTrigger asChild>
                  <button
                    onClick={handleLogout}
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:text-foreground md:h-8 md:w-8"
                  >
                    <LogOut className="h-5 w-5" />
                    <span className="sr-only">Logout</span>
                  </button>
                </TooltipTrigger>
                <TooltipContent side="right">Logout</TooltipContent>
              </Tooltip>
            </nav>
          </aside>
          <main className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/manage" element={<ManageLettersPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="/login" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </Router>
    </TooltipProvider>
  );
};

export default App;