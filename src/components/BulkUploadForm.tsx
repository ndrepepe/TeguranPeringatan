import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Upload } from 'lucide-react';
import * as XLSX from 'xlsx';
import { toast } from 'sonner';
import { Letter } from '@/types/letter';
import { excelLetterSchema, mapExcelRowToLetter } from '@/utils/letterUtils'; // Import yang benar
import { z } from 'zod';

interface BulkUploadFormProps {
  onAddLetters: (letters: Letter[]) => void;
}

export function BulkUploadForm({ onAddLetters }: BulkUploadFormProps) {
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
            // Validate row against schema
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
          errors.slice(0, 5).forEach(error => toast.error(error)); // Show first 5 errors
          if (errors.length > 5) {
            toast.error(`Dan ${errors.length - 5} kesalahan lainnya.`);
          }
        }

        if (newLetters.length > 0) {
          onAddLetters(newLetters);
          toast.success(`${newLetters.length} surat berhasil ditambahkan dari Excel.`);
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
        <Button type="button" variant="outline" size="icon" disabled>
          <Upload className="h-4 w-4" />
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        Unggah file Excel (.xlsx atau .xls) untuk menambahkan surat secara massal.
      </p>
    </div>
  );
}