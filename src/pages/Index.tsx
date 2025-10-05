"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Letter } from "@/types/letter";
import { snakeToCamelCase } from "@/lib/utils";
import { generatePdfFromTemplate } from "@/utils/pdfGenerator";
import { DataTable } from "@/components/DataTable";
import { getLetterColumns } from "@/components/Columns";

export default function Index() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [globalFilter, setGlobalFilter] = useState("");

  useEffect(() => {
    fetchLetters();
  }, []);

  const fetchLetters = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("letters")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast.error(`Gagal memuat surat: ${error.message}`);
    } else {
      const camelCaseLetters = (data || []).map(item => snakeToCamelCase<Letter>(item));
      setLetters(camelCaseLetters);
    }
    setLoading(false);
  };

  const handleDeleteLetter = async (id: string) => {
    if (!window.confirm("Apakah Anda yakin ingin menghapus surat ini?")) {
      return;
    }
    const { error } = await supabase.from("letters").delete().eq("id", id);
    if (error) {
      toast.error(`Gagal menghapus surat: ${error.message}`);
    } else {
      toast.success("Surat berhasil dihapus!");
      fetchLetters(); // Refresh the list
    }
  };

  const handleGenerateDocument = async (letter: Letter, format: 'word' | 'pdf') => {
    toast.info(`Mulai membuat dokumen ${format.toUpperCase()} untuk surat ${letter.letterNumber}...`);
    try {
      console.log(`Invoking generate-document for letter ID: ${letter.id}, format: ${format}`);
      const response = await supabase.functions.invoke('generate-document', {
        body: { letterId: letter.id, format },
      });

      console.log("Supabase Function Raw Response:", response);

      if (response.error) {
        console.error("Error from Supabase Function invocation (response.error):", response.error);
        throw new Error(response.error.message);
      }

      const { data, error: invokeError } = response;

      if (invokeError) {
        console.error("Error from Supabase Function data (invokeError):", invokeError);
        throw new Error(invokeError.message);
      }

      if (data && data.success && data.processedHtml) {
        toast.success(`Konten dokumen ${format.toUpperCase()} berhasil dibuat!`);
        
        const sanitizedFilename = `${letter.letterType}_${letter.level}_${letter.employeeId}_${letter.employeeName}`
          .replace(/ /g, '_') // Ganti spasi dengan underscore
          .replace(/\//g, '-') // Ganti slash dengan hyphen
          .replace(/[^a-zA-Z0-9_.-]/g, ''); // Hapus karakter khusus lainnya

        if (format === 'pdf') {
          console.log("Generating PDF with processed HTML:", data.processedHtml);
          generatePdfFromTemplate(letter, data.processedHtml);
        } else if (format === 'word') {
          console.log("Generating Word (HTML) with processed HTML:", data.processedHtml);
          const blob = new Blob([data.processedHtml], { type: 'application/msword' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `${sanitizedFilename}.doc`);
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          URL.revokeObjectURL(url);
        }

      } else {
        console.error("Supabase Function returned success: false or missing processedHtml:", data);
        toast.error(`Gagal membuat dokumen ${format.toUpperCase()}: ${data?.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error generating document (catch block):", error);
      let errorMessage = "Terjadi kesalahan yang tidak diketahui saat membuat dokumen.";
      if (error instanceof Error) {
        errorMessage = `Terjadi kesalahan saat membuat dokumen ${format.toUpperCase()}: ${error.message}`;
      } else if (typeof error === 'string') {
        errorMessage = `Terjadi kesalahan saat membuat dokumen ${format.toUpperCase()}: ${error}`;
      } else if (error && typeof error === 'object' && 'message' in error && typeof (error as any).message === 'string') {
        errorMessage = `Terjadi kesalahan saat membuat dokumen ${format.toUpperCase()}: ${(error as any).message}`;
      }
      toast.error(errorMessage);
    }
  };

  const columns = getLetterColumns({
    onDeleteLetter: handleDeleteLetter,
    onGenerateDocument: handleGenerateDocument,
  });

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Daftar Surat</CardTitle>
          <CardDescription>Kelola dan hasilkan dokumen surat.</CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Memuat surat...</p>
          ) : (
            <DataTable
              columns={columns}
              data={letters}
              globalFilter={globalFilter}
              setGlobalFilter={setGlobalFilter}
            />
          )}
        </CardContent>
      </Card>
    </div>
  );
}