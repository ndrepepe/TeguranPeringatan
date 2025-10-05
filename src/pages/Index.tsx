"use client";

import React from "react";
import { Letter } from "@/types/letter";
import { LetterForm } from "@/components/LetterForm";
import { LetterTable } from "@/components/LetterTable";
import { DownloadTemplateButton } from "@/components/DownloadTemplateButton";
import { BulkUploadForm } from "@/components/BulkUploadForm";
import { toast } from "sonner";

export default function IndexPage() {
  const [letters, setLetters] = React.useState<Letter[]>([]);

  const handleAddLetter = (newLetter: Letter) => {
    setLetters((prevLetters) => [...prevLetters, newLetter]);
  };

  const handleAddLetters = (newLetters: Letter[]) => {
    setLetters((prevLetters) => [...prevLetters, ...newLetters]);
  };

  const handleGeneratePdf = (letter: Letter) => {
    // Placeholder for PDF generation logic
    toast.info(`Membangkitkan PDF untuk surat Nomer: ${letter.letterNumber}`);
    console.log("Generate PDF for:", letter);
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-3xl font-bold text-center mb-8">
        Aplikasi Pencatatan Surat Karyawan
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Tambah Surat Baru</h2>
          <LetterForm onAddLetter={handleAddLetter} />
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md space-y-4">
          <h2 className="text-2xl font-semibold mb-4">Unggah Surat Massal</h2>
          <DownloadTemplateButton />
          <BulkUploadForm onAddLetters={handleAddLetters} />
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold mb-4">Daftar Surat</h2>
        <LetterTable letters={letters} onGeneratePdf={handleGeneratePdf} />
      </div>
    </div>
  );
}