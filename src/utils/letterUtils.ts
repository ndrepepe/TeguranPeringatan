import { addMonths, parseISO, format } from "date-fns";
import { LetterType, LetterLevel, ValidityPeriod, Department, Letter } from "@/types/letter";
import { z } from "zod";

export function calculateEndDate(dateIssued: string, validityPeriod: ValidityPeriod): string {
  const issuedDate = parseISO(dateIssued);
  let monthsToAdd = 0;
  switch (validityPeriod) {
    case ValidityPeriod.ONE_MONTH:
      monthsToAdd = 1;
      break;
    case ValidityPeriod.THREE_MONTHS:
      monthsToAdd = 3;
      break;
    case ValidityPeriod.SIX_MONTHS:
      monthsToAdd = 6;
      break;
    case ValidityPeriod.ONE_YEAR:
      monthsToAdd = 12;
      break;
    default:
      monthsToAdd = 0;
  }
  const endDate = addMonths(issuedDate, monthsToAdd);
  return format(endDate, "yyyy-MM-dd");
}

export function toLetterType(str: string): LetterType | undefined {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "peringatan") return LetterType.WARNING;
  if (normalizedStr === "teguran") return LetterType.REPRIMAND;
  return undefined;
}

export function toLetterLevel(str: string): LetterLevel | undefined {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "teguran i") return LetterLevel.REPRIMAND_1;
  if (normalizedStr === "teguran ii") return LetterLevel.REPRIMAND_2;
  if (normalizedStr === "peringatan i") return LetterLevel.WARNING_1;
  if (normalizedStr === "peringatan ii") return LetterLevel.WARNING_2;
  if (normalizedStr === "peringatan iii") return LetterLevel.WARNING_3;
  return undefined;
}

export function toValidityPeriod(str: string): ValidityPeriod | undefined {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "1 bulan") return ValidityPeriod.ONE_MONTH;
  if (normalizedStr === "3 bulan") return ValidityPeriod.THREE_MONTHS;
  if (normalizedStr === "6 bulan") return ValidityPeriod.SIX_MONTHS;
  if (normalizedStr === "1 tahun") return ValidityPeriod.ONE_YEAR;
  return undefined;
}

export function toDepartment(str: string): Department | undefined {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "produksi") return Department.PRODUCTION;
  if (normalizedStr === "keuangan") return Department.FINANCE;
  if (normalizedStr === "penerbitan") return Department.PUBLISHING;
  if (normalizedStr === "personalia dan umum") return Department.HR_GENERAL;
  if (normalizedStr === "pemasaran") return Department.MARKETING;
  return undefined;
}

// Schema untuk validasi data dari Excel
export const excelLetterSchema = z.object({
  "Nomer Surat": z.string().min(1, "Nomer Surat wajib diisi"),
  "Nama Karyawan": z.string().min(1, "Nama Karyawan wajib diisi"),
  "ID Karyawan": z.string().min(1, "ID Karyawan wajib diisi"),
  "Jabatan": z.string().min(1, "Jabatan wajib diisi"),
  "Departemen": z.string().transform((val, ctx) => {
    const dept = toDepartment(val);
    if (!dept) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Departemen tidak valid: ${val}`,
      });
      return z.NEVER;
    }
    return dept;
  }),
  "Jenis Surat": z.string().transform((val, ctx) => {
    const type = toLetterType(val);
    if (!type) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Jenis Surat tidak valid: ${val}`,
      });
      return z.NEVER;
    }
    return type;
  }),
  "Tingkatan": z.string().transform((val, ctx) => {
    const level = toLetterLevel(val);
    if (!level) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Tingkatan tidak valid: ${val}`,
      });
      return z.NEVER;
    }
    return level;
  }),
  "Alasan": z.string().min(1, "Alasan wajib diisi"),
  "Tanggal Dikeluarkan": z.string().min(1, "Tanggal Dikeluarkan wajib diisi"),
  "Masa Berlaku": z.string().transform((val, ctx) => {
    const period = toValidityPeriod(val);
    if (!period) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Masa Berlaku tidak valid: ${val}`,
      });
      return z.NEVER;
    }
    return period;
  }),
  "Tanggal Selesai": z.string().min(1, "Tanggal Selesai wajib diisi"),
  "Dasar": z.string().optional(),
  "Menimbang dan Mengingat": z.string().optional(),
  "Nama Atasan": z.string().optional(),
  "Jabatan Atasan": z.string().optional(),
  "Lokasi Dibuat": z.string().optional(),
});

// Fungsi untuk memetakan baris Excel ke objek Letter
export function mapExcelRowToLetter(row: z.infer<typeof excelLetterSchema>): Letter {
  const dateIssued = row["Tanggal Dikeluarkan"];
  const validityPeriod = row["Masa Berlaku"];
  const endDate = calculateEndDate(dateIssued, validityPeriod); // Hitung endDate

  return {
    id: crypto.randomUUID(), // Generate a new UUID for each letter
    letterNumber: row["Nomer Surat"],
    employeeName: row["Nama Karyawan"],
    employeeId: row["ID Karyawan"],
    position: row["Jabatan"],
    department: row["Departemen"],
    letterType: row["Jenis Surat"],
    level: row["Tingkatan"],
    reason: row["Alasan"],
    dateIssued: dateIssued,
    validityPeriod: validityPeriod,
    endDate: endDate,
    basis: row["Dasar"],
    considerations: row["Menimbang dan Mengingat"],
    superiorName: row["Nama Atasan"],
    superiorPosition: row["Jabatan Atasan"],
    location: row["Lokasi Dibuat"],
  };
}

export const letterSchema = z.object({
  letterNumber: z.string().min(1, "Nomer Surat wajib diisi"),
  employeeName: z.string().min(1, "Nama Karyawan wajib diisi"),
  employeeId: z.string().min(1, "ID Karyawan wajib diisi"),
  position: z.string().min(1, "Jabatan wajib diisi"),
  department: z.nativeEnum(Department, {
    message: "Departemen wajib diisi",
  }),
  letterType: z.nativeEnum(LetterType, {
    message: "Jenis Surat wajib diisi",
  }),
  level: z.nativeEnum(LetterLevel, {
    message: "Tingkatan wajib diisi",
  }),
  reason: z.string().min(1, "Alasan wajib diisi"),
  dateIssued: z.string().min(1, "Tanggal Dikeluarkan wajib diisi"),
  validityPeriod: z.nativeEnum(ValidityPeriod, {
    message: "Masa Berlaku wajib diisi",
  }),
  endDate: z.string().min(1, "Tanggal Selesai wajib diisi"),
  basis: z.string().optional(),
  considerations: z.string().optional(),
  superiorName: z.string().optional(),
  superiorPosition: z.string().optional(),
  location: z.string().optional(),
});