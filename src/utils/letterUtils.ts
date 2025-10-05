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
  if (normalizedStr === "teguran iii") return LetterLevel.REPRIMAND_3;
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
  if (normalizedStr === "hrd") return Department.HRD;
  if (normalizedStr === "keuangan") return Department.FINANCE;
  if (normalizedStr === "it") return Department.IT;
  if (normalizedStr === "pemasaran") return Department.MARKETING;
  if (normalizedStr === "operasional") return Department.OPERATIONS;
  if (normalizedStr === "produksi") return Department.PRODUCTION;
  if (normalizedStr === "penerbitan") return Department.PUBLISHING;
  if (normalizedStr === "personalia dan umum") return Department.HR_GENERAL;
  return undefined;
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
});