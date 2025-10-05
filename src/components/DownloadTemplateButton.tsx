import React from 'react';
import { Button } from '@/components/ui/button';
import { Download } from 'lucide-react';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import { LetterType, LetterLevel, Department } from '@/types/letter';
import { toast } from 'sonner';

export function DownloadTemplateButton() {
  const handleDownload = () => {
    try {
      const headers = [
        "Nomer Surat",
        "Nama Karyawan",
        "ID Karyawan",
        "Jabatan",
        "Departemen",
        "Jenis Surat",
        "Tingkatan Surat",
        "Alasan",
        "Tanggal Dikeluarkan",
      ];

      const exampleData = [
        {
          "Nomer Surat": "SRT/TEG/001/2023",
          "Nama Karyawan": "Budi Santoso",
          "ID Karyawan": "EMP001",
          "Jabatan": "Staff Produksi",
          "Departemen": Department.PRODUCTION,
          "Jenis Surat": LetterType.WARNING,
          "Tingkatan Surat": LetterLevel.WARNING_1,
          "Alasan": "Keterlambatan masuk kerja sebanyak 3 kali dalam sebulan.",
          "Tanggal Dikeluarkan": "2023-10-26",
        },
        {
          "Nomer Surat": "SRT/PER/002/2023",
          "Nama Karyawan": "Siti Aminah",
          "ID Karyawan": "EMP002",
          "Jabatan": "Manajer Pemasaran",
          "Departemen": Department.MARKETING,
          "Jenis Surat": LetterType.REPRIMAND,
          "Tingkatan Surat": LetterLevel.REPRIMAND_1,
          "Alasan": "Tidak mencapai target penjualan selama dua kuartal berturut-turut.",
          "Tanggal Dikeluarkan": "2023-11-15",
        },
      ];

      const ws = XLSX.utils.json_to_sheet(exampleData, { header: headers });
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Surat Karyawan");

      const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
      const data = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
      saveAs(data, 'template_surat_karyawan.xlsx');
      toast.success("Template Excel berhasil diunduh!");
    } catch (error) {
      console.error("Gagal mengunduh template Excel:", error);
      toast.error("Gagal mengunduh template Excel.");
    }
  };

  return (
    <Button onClick={handleDownload} variant="outline" className="w-full">
      <Download className="mr-2 h-4 w-4" />
      Unduh Template Excel
    </Button>
  );
}