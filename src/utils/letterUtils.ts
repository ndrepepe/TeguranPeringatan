import { addMonths, parseISO, format } from "date-fns";
import { LetterType, LetterLevel, ValidityPeriod, Department, Letter } from "@/types/letter";
import { z } from "zod";

// Helper function to safely get string values from row
const getStringValue = (row: Record<string, unknown>, key: string): string => {
  const value = row[key];
  return typeof value === 'string' ? value : '';
};

export const calculateEndDate = (dateIssued: string, validityPeriod: string): string => {
  if (!dateIssued || !validityPeriod) {
    return "";
  }

  const parsedDate = parseISO(dateIssued);
  if (isNaN(parsedDate.getTime())) {
    return ""; // Invalid date
  }

  let endDate = parsedDate;
  switch (validityPeriod) {
    case ValidityPeriod.OneMonth:
      endDate = addMonths(parsedDate, 1);
      break;
    case ValidityPeriod.ThreeMonths:
      endDate = addMonths(parsedDate, 3);
      break;
    case ValidityPeriod.SixMonths:
      endDate = addMonths(parsedDate, 6);
      break;
    case ValidityPeriod.OneYear:
      endDate = addMonths(parsedDate, 12);
      break;
    case ValidityPeriod.Unlimited:
      return "Tidak Terbatas"; // Or a specific indicator for unlimited
    default:
      return ""; // Unknown validity period
  }

  return format(endDate, "yyyy-MM-dd");
};

export const mapExcelRowToLetter = (row: Record<string, unknown>): Letter => {
  const dateIssued = getStringValue(row, "Tanggal Dikeluarkan");
  const validityPeriod = getStringValue(row, "Masa Berlaku");
  const endDate = calculateEndDate(dateIssued, validityPeriod); // Hitung endDate

  return {
    id: crypto.randomUUID(), // Generate a new UUID for each letter
    letterNumber: getStringValue(row, "Nomer Surat"),
    employeeName: getStringValue(row, "Nama Karyawan"),
    employeeId: getStringValue(row, "ID Karyawan"),
    position: getStringValue(row, "Jabatan"),
    department: getStringValue(row, "Departemen"),
    letterType: getStringValue(row, "Jenis Surat"),
    level: getStringValue(row, "Tingkatan"),
    reason: getStringValue(row, "Alasan"),
    dateIssued: dateIssued,
    validityPeriod: validityPeriod,
    endDate: endDate,
    basis: getStringValue(row, "Dasar"),
    considerations: getStringValue(row, "Menimbang dan Mengingat"),
    superiorName: getStringValue(row, "Nama Atasan"),
    superiorPosition: getStringValue(row, "Jabatan Atasan"),
    location: getStringValue(row, "Lokasi Dibuat"),
    createdAt: new Date().toISOString(), // Add createdAt as it's a required field in Letter interface
  };
};

export const excelLetterSchema = z.object({
  "Nomer Surat": z.string().min(1, "Nomer Surat wajib diisi"),
  "Nama Karyawan": z.string().min(1, "Nama Karyawan wajib diisi"),
  "ID Karyawan": z.string().min(1, "ID Karyawan wajib diisi"),
  "Jabatan": z.string().min(1, "Jabatan wajib diisi"),
  "Departemen": z.nativeEnum(Department, {
    errorMap: () => ({ message: "Departemen tidak valid" }),
  }),
  "Jenis Surat": z.nativeEnum(LetterType, {
    errorMap: () => ({ message: "Jenis Surat tidak valid" }),
  }),
  "Tingkatan": z.nativeEnum(LetterLevel, {
    errorMap: () => ({ message: "Tingkatan tidak valid" }),
  }),
  "Alasan": z.string().min(1, "Alasan wajib diisi"),
  "Tanggal Dikeluarkan": z.string().min(1, "Tanggal Dikeluarkan wajib diisi"),
  "Masa Berlaku": z.nativeEnum(ValidityPeriod, {
    errorMap: () => ({ message: "Masa Berlaku tidak valid" }),
  }),
  "End Date": z.string().optional(), // This will be calculated
  "Dasar": z.string().optional(),
  "Menimbang dan Mengingat": z.string().optional(),
  "Nama Atasan": z.string().optional(),
  "Jabatan Atasan": z.string().optional(),
  "Lokasi Dibuat": z.string().optional(),
});