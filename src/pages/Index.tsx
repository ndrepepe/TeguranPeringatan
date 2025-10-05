"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Letter } from "@/types/letter";
import { snakeToCamelCase } from "@/lib/utils";
import { generatePdfFromTemplate } from "@/utils/pdfGenerator"; // Import the PDF generator

export default function Index() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);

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
        
        if (format === 'pdf') {
          console.log("Generating PDF with processed HTML:", data.processedHtml);
          generatePdfFromTemplate(letter, data.processedHtml);
        } else if (format === 'word') {
          console.log("Generating Word (HTML) with processed HTML:", data.processedHtml);
          const blob = new Blob([data.processedHtml], { type: 'application/msword' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `Surat_${letter.letterType}_${letter.employeeName}.doc`);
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

  const filteredLetters = letters.filter(
    (letter) =>
      (letter.employeeName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
      (letter.letterNumber || "").toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Daftar Surat</CardTitle>
          <CardDescription>Kelola dan hasilkan dokumen surat.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <Input
              placeholder="Cari berdasarkan nama atau nomor surat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
          </div>
          {loading ? (
            <p>Memuat surat...</p>
          ) : filteredLetters.length === 0 ? (
            <p>Tidak ada surat yang ditemukan.</p>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nomor Surat</TableHead>
                    <TableHead>Nama Karyawan</TableHead>
                    <TableHead>Jenis Surat</TableHead>
                    <TableHead>Tanggal Dikeluarkan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredLetters.map((letter) => (
                    <TableRow key={letter.id}>
                      <TableCell className="font-medium">{letter.letterNumber}</TableCell>
                      <TableCell>{letter.employeeName}</TableCell>
                      <TableCell>{letter.letterType}</TableCell>
                      <TableCell>{new Date(letter.dateIssued).toLocaleDateString()}</TableCell>
                      <TableCell className="text-right space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGenerateDocument(letter, 'word')}
                        >
                          Download Word
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGenerateDocument(letter, 'pdf')}
                        >
                          Download PDF
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}