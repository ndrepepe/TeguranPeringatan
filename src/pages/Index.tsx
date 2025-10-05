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
      // Transform snake_case data from Supabase to camelCase for the Letter interface
      const transformedData: Letter[] = (data || []).map((item: any) => ({
        id: item.id,
        letterNumber: item.letter_number,
        employeeName: item.employee_name,
        employeeId: item.employee_id,
        position: item.position,
        department: item.department,
        letterType: item.letter_type,
        level: item.level,
        reason: item.reason,
        dateIssued: item.date_issued,
        validityPeriod: item.validity_period,
        endDate: item.end_date,
        createdAt: item.created_at,
        basis: item.basis,
        considerations: item.considerations,
        superiorName: item.superior_name,
        superiorPosition: item.superior_position,
        location: item.location,
      }));
      setLetters(transformedData);
    }
    setLoading(false);
  };

  const handleGenerateDocument = async (letterId: string, format: 'word' | 'pdf', letterNumber: string) => {
    toast.info(`Mulai membuat dokumen ${format.toUpperCase()} untuk surat ${letterNumber}...`);
    try {
      const response = await supabase.functions.invoke('generate-document', {
        body: { letterId, format },
      });

      if (response.error) {
        throw new Error(response.error.message);
      }

      const { data, error: invokeError } = response;

      if (invokeError) {
        throw new Error(invokeError.message);
      }

      if (data && data.success) {
        toast.success(`Dokumen ${format.toUpperCase()} berhasil dibuat!`);
        
        // Trigger download
        const link = document.createElement('a');
        link.href = data.fileUrl;
        link.setAttribute('download', `${letterNumber}.${format}`); // Suggest filename
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

      } else {
        toast.error(`Gagal membuat dokumen ${format.toUpperCase()}: ${data?.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error generating document:", error);
      toast.error(`Terjadi kesalahan saat membuat dokumen ${format.toUpperCase()}.`);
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
                          onClick={() => handleGenerateDocument(letter.id, 'word', letter.letterNumber)}
                        >
                          Download Word
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleGenerateDocument(letter.id, 'pdf', letter.letterNumber)}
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