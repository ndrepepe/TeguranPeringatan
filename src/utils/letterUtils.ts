import { addMonths, parseISO, format } from "date-fns";
import { LetterType, LetterLevel, ValidityPeriod, Department, Letter } from "@/types/letter";
import { z } from "zod";

// Schema untuk validasi data dari Excel
export const excelLetterSchema = z.object({
  "Nomer Surat": z.string(),
  "Nama Karyawan": z.string(),
  "ID Karyawan": z.string(),
  Jabatan: z.string(),
  Departemen: z.nativeEnum(Department),
  "Jenis Surat": z.nativeEnum(LetterType),
  Tingkatan: z.nativeEnum(LetterLevel),
  Alasan: z.string(),
  "Tanggal Dikeluarkan": z.string(),
  "Masa Berlaku": z.nativeEnum(ValidityPeriod),
  Dasar: z.string().optional(),
  "Menimbang dan Mengingat": z.string().optional(),
  "Nama Atasan": z.string().optional(),
  "Jabatan Atasan": z.string().optional(),
  "Lokasi Dibuat": z.string().optional(),
});

export const calculateEndDate = (dateIssued: string, validityPeriod: ValidityPeriod): string => {
  if (validityPeriod === ValidityPeriod.Permanent) {
    return "N/A"; // Atau indikator lain untuk permanen
  }

  const startDate = parseISO(dateIssued);
  let endDate: Date;

  switch (validityPeriod) {
    case ValidityPeriod.OneMonth:
      endDate = addMonths(startDate, 1);
      break;
    case ValidityPeriod.ThreeMonths:
      endDate = addMonths(startDate, 3);
      break;
    case ValidityPeriod.SixMonths:
      endDate = addMonths(startDate, 6);
      break;
    case ValidityPeriod.OneYear:
      endDate = addMonths(startDate, 12);
      break;
    default:
      endDate = startDate; // Default ke tanggal mulai jika masa berlaku tidak dikenal
  }
  return format(endDate, "yyyy-MM-dd");
};

export const mapExcelRowToLetter = (row: { [key: string]: unknown }): Letter => {
  // Pastikan semua nilai dikonversi ke string dan ditangani jika undefined/null
  const dateIssued = String(row["Tanggal Dikeluarkan"] || "");
  const validityPeriod = String(row["Masa Berlaku"] || "") as ValidityPeriod;
  const endDate = calculateEndDate(dateIssued, validityPeriod); // Hitung endDate

  return {
    id: crypto.randomUUID(), // Generate a new UUID for each letter
    letterNumber: String(row["Nomer Surat"] || ""),
    employeeName: String(row["Nama Karyawan"] || ""),
    employeeId: String(row["ID Karyawan"] || ""),
    position: String(row["Jabatan"] || ""),
    department: String(row["Departemen"] || "") as Department,
    letterType: String(row["Jenis Surat"] || "") as LetterType,
    level: String(row["Tingkatan"] || "") as LetterLevel,
    reason: String(row["Alasan"] || ""),
    dateIssued: dateIssued,
    validityPeriod: validityPeriod,
    endDate: endDate,
    createdAt: new Date().toISOString(), // Menambahkan properti createdAt
    basis: String(row["Dasar"] || ""),
    considerations: String(row["Menimbang dan Mengingat"] || ""),
    superiorName: String(row["Nama Atasan"] || ""),
    superiorPosition: String(row["Jabatan Atasan"] || ""),
    location: String(row["Lokasi Dibuat"] || ""),
  };
};