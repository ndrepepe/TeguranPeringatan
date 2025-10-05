"use client";

import React from "react";
import { Letter } from "@/types/letter";
import { LetterForm } from "@/components/LetterForm";
import { LetterTable } from "@/components/LetterTable";
import { DownloadTemplateButton } from "@/components/DownloadTemplateButton";
import { BulkUploadForm } from "@/components/BulkUploadForm";
import { toast } from "sonner";
import { useSupabase } from "@/integrations/supabase/supabaseContext";
import { camelToSnakeCase, snakeToCamelCase } from "@/lib/utils";
import { LetterPreviewDialog } from "@/components/LetterPreviewDialog"; // Import the new dialog component

export default function IndexPage() {
  const { supabase } = useSupabase();
  const [letters, setLetters] = React.useState<Letter[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isPreviewDialogOpen, setIsPreviewDialogOpen] = React.useState(false);
  const [selectedLetterForPreview, setSelectedLetterForPreview] = React.useState<Letter | null>(null);

  React.useEffect(() => {
    fetchLetters();
  }, []);

  const fetchLetters = async () => {
    setLoading(true);
    const { data, error } = await supabase.from("letters").select("*");
    if (error) {
      console.error("Error fetching letters:", error);
      toast.error("Gagal memuat surat dari database.");
    } else {
      const camelCaseData = (data || []).map(item => snakeToCamelCase<Letter>(item));
      setLetters(camelCaseData);
    }
    setLoading(false);
  };

  const handleAddLetter = async (newLetter: Letter) => {
    const snakeCaseLetter = camelToSnakeCase(newLetter);
    const { data, error } = await supabase.from("letters").insert([snakeCaseLetter]).select();
    if (error) {
      console.error("Error adding letter:", error);
      toast.error("Gagal menambahkan surat ke database.");
    } else if (data && data.length > 0) {
      setLetters((prevLetters) => [...prevLetters, snakeToCamelCase<Letter>(data[0])]);
      toast.success("Surat berhasil ditambahkan!");
    }
  };

  const handleAddLetters = async (newLetters: Letter[]) => {
    const snakeCaseLetters = newLetters.map(letter => camelToSnakeCase(letter));
    const { data, error } = await supabase.from("letters").insert(snakeCaseLetters).select();
    if (error) {
      console.error("Error adding bulk letters:", error);
      toast.error("Gagal menambahkan beberapa surat ke database.");
    } else if (data && data.length > 0) {
      const camelCaseAddedLetters = data.map(item => snakeToCamelCase<Letter>(item));
      setLetters((prevLetters) => [...prevLetters, ...camelCaseAddedLetters]);
      toast.success(`${data.length} surat berhasil ditambahkan dari Excel.`);
    }
  };

  const handleGeneratePdf = (letter: Letter) => {
    setSelectedLetterForPreview(letter);
    setIsPreviewDialogOpen(true);
  };

  const handleClosePreviewDialog = () => {
    setIsPreviewDialogOpen(false);
    setSelectedLetterForPreview(null);
  };

  // Placeholder for actual PDF download logic
  const handleDownloadPdf = (letter: Letter) => {
    console.log("Downloading PDF for:", letter);
    // In a real application, you would generate and download the PDF here.
    // This might involve a server-side function or a client-side library like jsPDF.
    toast.info(`Membangkitkan PDF untuk surat Nomer: ${letter.letterNumber}`);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-center mb-8">
        Aplikasi Pencatatan Surat Karyawan
      </h1>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-2xl font-semibold mb-4">Tambah Surat Baru</h2>
        <LetterForm onAddLetter={handleAddLetter} />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4 mb-8">
        <h2 className="text-2xl font-semibold mb-4">Unggah Surat Massal</h2>
        <DownloadTemplateButton />
        <BulkUploadForm onAddLetters={handleAddLetters} />
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Daftar Surat</h2>
        {loading ? (
          <p className="text-center">Memuat surat...</p>
        ) : (
          <LetterTable letters={letters} onGeneratePdf={handleGeneratePdf} />
        )}
      </div>

      <LetterPreviewDialog
        letter={selectedLetterForPreview}
        isOpen={isPreviewDialogOpen}
        onClose={handleClosePreviewDialog}
        onDownloadPdf={handleDownloadPdf}
      />
    </div>
  );
}