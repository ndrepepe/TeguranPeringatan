"use client";

import { BrowserRouter as Router, Route, Routes, Link } from "react-router-dom";
import Index from "./pages/Index";
import About from "./pages/About";
import Settings from "./pages/Settings";
import ManageLetters from "./pages/ManageLetters"; // Import the new page
import { Toaster } from "@/components/ui/sonner";
import { Layout, LayoutHeader, LayoutMain, LayoutFooter } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Home, Settings as SettingsIcon, FileText, Info } from "lucide-react"; // Import FileText icon

function App() {
  return (
    <Router>
      <Layout>
        <LayoutHeader>
          <nav className="flex items-center space-x-4 lg:space-x-6">
            <Link to="/">
              <Button variant="ghost">
                <Home className="h-4 w-4 mr-2" />
                Beranda
              </Button>
            </Link>
            <Link to="/manage-letters"> {/* New link for ManageLetters */}
              <Button variant="ghost">
                <FileText className="h-4 w-4 mr-2" />
                Kelola Surat
              </Button>
            </Link>
            <Link to="/settings">
              <Button variant="ghost">
                <SettingsIcon className="h-4 w-4 mr-2" />
                Pengaturan
              </Button>
            </Link>
            <Link to="/about">
              <Button variant="ghost">
                <Info className="h-4 w-4 mr-2" />
                Tentang
              </Button>
            </Link>
          </nav>
        </LayoutHeader>
        <LayoutMain>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/manage-letters" element={<ManageLetters />} /> {/* New route */}
          </Routes>
        </LayoutMain>
        <LayoutFooter>
          <p>&copy; 2023 Aplikasi Manajemen Surat. Hak Cipta Dilindungi.</p>
        </LayoutFooter>
      </Layout>
      <Toaster />
    </Router>
  );
}

export default App;