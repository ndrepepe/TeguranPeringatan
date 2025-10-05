"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Letter, LetterType, LetterLevel, Department, ValidityPeriod } from '@/types/letter';
import { excelLetterSchema, mapExcelRowToLetter } from '@/utils/letterUtils';
import { z } from 'zod';
import { saveAs } from 'file-saver';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { camelToSnakeCase } from '@/lib/utils';

interface ImportExportProps {
  onLettersImported: () => void;
}

// --- Komponen internal untuk logika unggah ---
const BulkUpload = ({ onAddLetters }: { onAddLetters: (letters: Letter[]) => void }) => {
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      toast.error("Tidak ada file yang dipilih.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json: any[] = XLSX.utils.sheet_to_json(worksheet);

        const newLetters: Letter[] = [];
        const errors: string[] = [];

        json.forEach((row, index) => {
          try {
            const validatedRow = excelLetterSchema.parse(row);
            const letter = mapExcelRowToLetter(validatedRow);
            newLetters.push(letter);
          } catch (validationError) {
            if (validationError instanceof z.ZodError) {
              validationError.errors.forEach(err => {
                errors.push(`Baris ${index + 2} (Kolom '${err.path.join(" -> ")}'): ${err.message}`);
              });
            } else {
              errors.push(`Baris ${index + 2}: ${String(validationError)}`);
            }
          }
        });

        if (errors.length > 0) {
          toast.error(`Gagal mengunggah beberapa surat. ${errors.length} kesalahan ditemukan.`);
          errors.slice(0, 5).forEach(error => toast.error(error));
          if (errors.length > 5) {
            toast.error(`Dan ${errors.length - 5} kesalahan lainnya.`);
          }
        }

        if (newLetters.length > 0) {
          onAddLetters(newLetters);
        } else if (errors.length === 0) {
          toast.info("File Excel kosong atau tidak ada data yang valid.");
        }

      } catch (error) {
        console.error("Error reading Excel file:", error);
        toast.error("Gagal membaca file Excel. Pastikan formatnya benar.");
      }
    };
    reader.readAsArrayBuffer(file);
  };

  return (
    <div className="grid w-full items-center gap-1.5">
      <Label htmlFor="excel-upload">Unggah File Excel</Label>
      <div className="flex items-center space-x-2">
        <Input id="excel-upload" type="file" accept=".xlsx, .xls" onChange={handleFileUpload} />
      </div>
      <p className="text-sm text-muted-foreground">
        Unggah file Excel untuk menambahkan surat secara massal.
      </p>
    </div>
  );
};

// --- Komponen internal untuk logika unduh ---
const DownloadTemplate = () => {
  const handleDownload = () => {
    const templateData = [
      {
        "Nomer Surat": "001/SP/HRD-GA/I/2024",
        "Nama Karyawan": "Ruth Eliana",
        "ID Karyawan": "2023080",
        "Jabatan": "Staf Marketing",
        "Departemen": Department.MARKETING,
        "Jenis Surat": LetterType.WARNING,
        "Tingkatan": LetterLevel.WARNING_1,
        "Alasan": "Tidak masuk kerja tanpa keterangan pada tanggal 15 Januari 2024.",
        "Tanggal Dikeluarkan": "2024-01-16",
        "Masa Berlaku": ValidityPeriod.SIX_MONTHS,
        "Tanggal Selesai": "2024-07-16",
        "Dasar": "Peraturan Perusahaan Pasal 10 Ayat 2 mengenai Kewajiban dan Tata Tertib Karyawan.",
        "Menimbang dan Mengingat": "",
        "Nama Atasan": "Nama Manager",
        "Jabatan Atasan": "Manager HRD & GA",
        "Lokasi Dibuat": "Jakarta",
      },
      {
        "Nomer Surat": "ST/MKT/002/2023",
        "Nama Karyawan": "Siti Aminah",
        "ID Karyawan": "EMP002",
        "Jabatan": "Marketing Executive",
        "Departemen": Department.MARKETING,
        "Jenis Surat": LetterType.REPRIMAND,
        "Tingkatan": LetterLevel.REPRIMAND_1,
        "Alasan": "Tidak mencapai target penjualan selama dua kuartal berturut-turut.",
        "Tanggal Dikeluarkan": "2023-11-15",
        "Masa Berlaku": ValidityPeriod.ONE_MONTH,
        "Tanggal Selesai": "2023-12-15",
        "Dasar": "",
        "Menimbang dan Mengingat": "",
        "Nama Atasan": "",
        "Jabatan Atasan": "",
        "Lokasi Dibuat": "",
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Template Surat");

    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(data, 'template_surat_karyawan.xlsx');
    toast.success("Template Excel berhasil diunduh!");
  };

  return (
    <Button onClick={handleDownload} variant="outline" className="w-full">
      Unduh Template Excel
    </Button>
  );
};

// --- Komponen utama ImportExport ---
export function ImportExport({ onLettersImported }: ImportExportProps) {
  const handleAddLetters = async (letters: Letter[]) => {
    const lettersToInsert = letters.map(letter => {
      const { id, createdAt, ...rest } = letter;
      return camelToSnakeCase(rest);
    });

    const { error } = await supabase.from('letters').insert(lettersToInsert);

    if (error) {
      toast.error(`Gagal mengunggah surat: ${error.message}`);
    } else {
      toast.success(`${letters.length} surat berhasil diimpor!`);
      onLettersImported();
    }
  };

  return (
    <Card className="mt-4">
      <CardHeader>
        <CardTitle>Impor & Ekspor</CardTitle>
        <CardDescription>
          Unggah surat secara massal atau unduh template Excel.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <BulkUpload onAddLetters={handleAddLetters} />
        <DownloadTemplate />
      </CardContent>
    </Card>
  );
}