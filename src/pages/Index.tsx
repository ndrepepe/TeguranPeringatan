import React from "react";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { LetterForm } from "@/components/LetterForm";
import { LetterTable } from "@/components/LetterTable";
import { Letter } from "@/types/letter";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

const Index = () => {
  const [letters, setLetters] = React.useState<Letter[]>([]);

  const handleAddLetter = (newLetter: Letter) => {
    setLetters((prevLetters) => [...prevLetters, newLetter]);
  };

  const handleGeneratePdf = (letter: Letter) => {
    // Placeholder for PDF generation logic
    toast.info(`Fungsi generate PDF untuk surat ${letter.employeeName} akan segera ditambahkan.`);
    console.log("Generate PDF for:", letter);
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-50">
      <div className="w-full max-w-4xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-2">
            Aplikasi Pencatatan Surat
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400">
            Teguran dan Peringatan Karyawan
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Tambah Surat Baru</h2>
          <LetterForm onAddLetter={handleAddLetter} />
        </div>

        <Separator />

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-semibold mb-4">Daftar Surat</h2>
          <LetterTable letters={letters} onGeneratePdf={handleGeneratePdf} />
        </div>
      </div>
      <MadeWithDyad />
    </div>
  );
};

export default Index;