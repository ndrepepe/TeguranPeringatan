"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { Letter, LetterType, LetterLevel, Department, ValidityPeriod } from '@/types/letter';
import { excelLetterSchema, mapExcelRowToLetter } from '@/utils/letterUtils';
import { supabase } from "@/integrations/supabase/client";
import { z } from "zod"; // Menambahkan impor z

interface ImportExportProps {
  onImportSuccess: () => void;
}

export const ImportExport = ({ onImportSuccess }: ImportExportProps) => {
  const [importLoading, setImportLoading] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  const handleImport = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast.error("Tidak ada file yang dipilih.");
      return;
    }

    setImportLoading(true);
    const reader = new FileReader();

    reader.onload = async (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: { [key: string]: unknown }[] = XLSX.utils.sheet_to_json(worksheet);

        const lettersToInsert: any[] = [];
        for (const row of json) {
          try {
            // Validate row against schema
            const validatedRow = excelLetterSchema.parse(row);
            // Map validated row to Letter interface (camelCase)
            const letter = mapExcelRowToLetter(validatedRow);
            // Convert back to snake_case for Supabase insertion
            lettersToInsert.push({
              letter_number: letter.letterNumber,
              employee_name: letter.employeeName,
              employee_id: letter.employeeId,
              position: letter.position,
              department: letter.department,
              letter_type: letter.letterType,
              level: letter.level,
              reason: letter.reason,
              date_issued: letter.dateIssued,
              validity_period: letter.validityPeriod,
              end_date: letter.endDate,
              basis: letter.basis,
              considerations: letter.considerations,
              superior_name: letter.superiorName,
              superior_position: letter.superiorPosition,
              location: letter.location,
            });
          } catch (validationError) {
            console.error("Validasi baris gagal:", validationError);
            toast.error(`Validasi data Excel gagal untuk baris: ${JSON.stringify(row)}. ${validationError instanceof z.ZodError ? validationError.errors.map(e => e.message).join(', ') : validationError}`);
            setImportLoading(false);
            return;
          }
        }

        if (lettersToInsert.length > 0) {
          const { error } = await supabase.from('letters').insert(lettersToInsert);
          if (error) {
            throw new Error(error.message);
          }
          toast.success(`${lettersToInsert.length} surat berhasil diimpor!`);
          onImportSuccess();
        } else {
          toast.info("Tidak ada data surat yang valid untuk diimpor.");
        }

      } catch (error: any) {
        console.error("Error importing Excel:", error);
        toast.error(`Gagal mengimpor file Excel: ${error.message}`);
      } finally {
        setImportLoading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleExport = async () => {
    setExportLoading(true);
    try {
      const { data, error } = await supabase.from('letters').select('*');

      if (error) {
        throw new Error(error.message);
      }

      if (data && data.length > 0) {
        // Convert snake_case back to human-readable column names for Excel
        const exportData = data.map((letter: any) => ({
          "ID": letter.id,
          "Nomer Surat": letter.letter_number,
          "Nama Karyawan": letter.employee_name,
          "ID Karyawan": letter.employee_id,
          "Jabatan": letter.position,
          "Departemen": letter.department,
          "Jenis Surat": letter.letter_type,
          "Tingkatan": letter.level,
          "Alasan": letter.reason,
          "Tanggal Dikeluarkan": letter.date_issued,
          "Masa Berlaku": letter.validity_period,
          "Tanggal Berakhir": letter.end_date,
          "Dasar": letter.basis,
          "Menimbang dan Mengingat": letter.considerations,
          "Nama Atasan": letter.superior_name,
          "Jabatan Atasan": letter.superior_position,
          "Lokasi Dibuat": letter.location,
          "Dibuat Pada": letter.created_at,
        }));

        const worksheet = XLSX.utils.json_to_sheet(exportData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Surat");
        XLSX.writeFile(workbook, "Daftar_Surat.xlsx");
        toast.success("Data berhasil diekspor ke Excel!");
      } else {
        toast.info("Tidak ada data untuk diekspor.");
      }
    } catch (error: any) {
      console.error("Error exporting Excel:", error);
      toast.error(`Gagal mengekspor file Excel: ${error.message}`);
    } finally {
      setExportLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row gap-4">
      <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label htmlFor="excel-import">Impor dari Excel</Label>
        <Input id="excel-import" type="file" accept=".xlsx, .xls" onChange={handleImport} disabled={importLoading} />
        {importLoading && <p className="text-sm text-muted-foreground">Mengimpor...</p>}
      </div>
      <div className="grid w-full max-w-sm items-center gap-1.5">
        <Label htmlFor="excel-export">Ekspor ke Excel</Label>
        <Button onClick={handleExport} disabled={exportLoading}>
          {exportLoading ? "Mengekspor..." : "Ekspor Data"}
        </Button>
      </div>
    </div>
  );
};