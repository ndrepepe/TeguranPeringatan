"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { Letter, LetterType, LetterLevel, Department, ValidityPeriod } from '@/types/letter';
import { excelLetterSchema, mapExcelRowToLetter } from '@/utils/letterUtils';
import { supabase } from '@/integrations/supabase/client';
import { z } from 'zod';

interface ImportExportProps {
  onLettersImported?: () => void; // Changed from onImportSuccess to onLettersImported
}

export function ImportExport({ onLettersImported }: ImportExportProps) {
  const [importFile, setImportFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setImportFile(event.target.files[0]);
    } else {
      setImportFile(null);
    }
  };

  const handleImport = async () => {
    if (!importFile) {
      toast.error("Pilih file Excel untuk diimpor.");
      return;
    }

    setLoading(true);
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = e.target?.result;
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: Record<string, unknown>[] = XLSX.utils.sheet_to_json(worksheet);

        const lettersToInsert: Letter[] = [];
        const errors: string[] = [];

        for (const row of json) {
          try {
            // Validate row against schema
            excelLetterSchema.parse(row);
            // Map and transform row to Letter object
            lettersToInsert.push(mapExcelRowToLetter(row));
          } catch (validationError) {
            if (validationError instanceof z.ZodError) {
              errors.push(`Baris ${json.indexOf(row) + 2}: ${validationError.errors.map(err => err.message).join(', ')}`);
            } else {
              errors.push(`Baris ${json.indexOf(row) + 2}: Kesalahan tidak dikenal saat memvalidasi data.`);
            }
          }
        }

        if (errors.length > 0) {
          toast.error(`Gagal mengimpor beberapa baris karena kesalahan validasi. Lihat konsol untuk detail.`);
          console.error("Import Validation Errors:", errors);
          setLoading(false);
          return;
        }

        if (lettersToInsert.length > 0) {
          const { error } = await supabase.from('letters').insert(lettersToInsert);

          if (error) {
            toast.error(`Gagal menyimpan surat ke database: ${error.message}`);
          } else {
            toast.success(`${lettersToInsert.length} surat berhasil diimpor!`);
            onLettersImported?.(); // Call the new prop
            setImportFile(null);
          }
        } else {
          toast.info("Tidak ada surat yang valid untuk diimpor.");
        }
      } catch (error) {
        console.error("Error importing Excel:", error);
        toast.error(`Terjadi kesalahan saat mengimpor file: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        setLoading(false);
      }
    };

    reader.readAsArrayBuffer(importFile);
  };

  const handleExport = async () => {
    setLoading(true);
    const { data, error } = await supabase.from('letters').select('*');

    if (error) {
      toast.error(`Gagal mengambil data untuk ekspor: ${error.message}`);
      setLoading(false);
      return;
    }

    if (!data || data.length === 0) {
      toast.info("Tidak ada data surat untuk diekspor.");
      setLoading(false);
      return;
    }

    // Transform data back to snake_case for Excel export if needed, or use camelCase
    const exportData = data.map((letter: Letter) => ({
      "ID": letter.id,
      "Nomer Surat": letter.letterNumber,
      "Nama Karyawan": letter.employeeName,
      "ID Karyawan": letter.employeeId,
      "Jabatan": letter.position,
      "Departemen": letter.department,
      "Jenis Surat": letter.letterType,
      "Tingkatan": letter.level,
      "Alasan": letter.reason,
      "Tanggal Dikeluarkan": letter.dateIssued,
      "Masa Berlaku": letter.validityPeriod,
      "Tanggal Berakhir": letter.endDate,
      "Dasar": letter.basis,
      "Menimbang dan Mengingat": letter.considerations,
      "Nama Atasan": letter.superiorName,
      "Jabatan Atasan": letter.superiorPosition,
      "Lokasi Dibuat": letter.location,
      "Dibuat Pada": letter.createdAt,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Surat");
    XLSX.writeFile(workbook, "data_surat.xlsx");

    toast.success("Data surat berhasil diekspor!");
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="import-file">Impor Surat dari Excel</Label>
          <Input id="import-file" type="file" accept=".xlsx, .xls" onChange={handleFileChange} />
          <Button onClick={handleImport} disabled={loading || !importFile}>
            {loading ? "Mengimpor..." : "Impor"}
          </Button>
        </div>
        <div className="space-y-2">
          <Label>Ekspor Surat ke Excel</Label>
          <Button onClick={handleExport} disabled={loading}>
            {loading ? "Mengekspor..." : "Ekspor"}
          </Button>
        </div>
      </div>
    </div>
  );
}