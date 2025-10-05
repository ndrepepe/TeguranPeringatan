import { saveAs } from 'file-saver';
import { LetterType, LetterLevel, Department, ValidityPeriod } from '@/types/letter';
import { toast } from 'sonner';
import * as XLSX from 'xlsx';
import { Button } from '@/components/ui/button';

export function DownloadTemplateButton() {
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
}