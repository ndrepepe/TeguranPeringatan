import { saveAs } from 'file-saver';
import { LetterType, LetterLevel, Department, ValidityPeriod } from '@/types/letter';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button'; // Import Button component

export function DownloadTemplateButton() {
  const handleDownload = () => {
    const templateData = [
      {
        "Nomer Surat": "SP/HRD/001/2023",
        "Nama Karyawan": "Budi Santoso",
        "ID Karyawan": "EMP001",
        "Jabatan": "Staff Produksi",
        "Departemen": Department.PRODUCTION,
        "Jenis Surat": LetterType.WARNING,
        "Tingkatan": LetterLevel.WARNING_1,
        "Alasan": "Keterlambatan masuk kerja sebanyak 3 kali dalam sebulan.",
        "Tanggal Dikeluarkan": "2023-10-26",
        "Masa Berlaku": ValidityPeriod.THREE_MONTHS,
        "Tanggal Selesai": "2024-01-26",
        "Dasar": "Peraturan Perusahaan Pasal X Ayat Y",
        "Menimbang dan Mengingat": "Kinerja karyawan yang menurun dan absensi yang tidak teratur.",
        "Nama Atasan": "Manager HRD",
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
}