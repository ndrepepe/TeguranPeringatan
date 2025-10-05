import { addMonths, parseISO, format } from "date-fns";
import { LetterType, LetterLevel, ValidityPeriod, Department, Letter } from "@/types/letter";
import { z } from "zod";

// Helper function to calculate end date
export const calculateEndDate = (dateIssued: string, period: ValidityPeriod): string => {
  const startDate = parseISO(dateIssued);
  let monthsToAdd = 0;
  switch (period) {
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
  const endDate = addMonths(startDate, monthsToAdd);
  return format(endDate, 'yyyy-MM-dd');
};

// Helper functions for enum conversion from string (for Excel import)
export const stringToLetterType = (str: string): LetterType | undefined => {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "peringatan") return LetterType.REPRIMAND;
  if (normalizedStr === "teguran") return LetterType.WARNING;
  return undefined;
};

export const stringToLetterLevel = (str: string): LetterLevel | undefined => {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "teguran 1") return LetterLevel.WARNING_1;
  if (normalizedStr === "teguran 2") return LetterLevel.WARNING_2;
  if (normalizedStr === "peringatan 1") return LetterLevel.REPRIMAND_1;
  if (normalizedStr === "peringatan 2") return LetterLevel.REPRIMAND_2;
  if (normalizedStr === "peringatan 3") return LetterLevel.REPRIMAND_3;
  return undefined;
};

export const stringToValidityPeriod = (str: string): ValidityPeriod | undefined => {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "1 bulan") return ValidityPeriod.ONE_MONTH;
  if (normalizedStr === "3 bulan") return ValidityPeriod.THREE_MONTHS;
  if (normalizedStr === "6 bulan") return ValidityPeriod.SIX_MONTHS;
  if (normalizedStr === "1 tahun") return ValidityPeriod.ONE_YEAR;
  return undefined;
};

export const stringToDepartment = (str: string): Department | undefined => {
  const normalizedStr = str.toLowerCase();
  if (normalizedStr === "produksi") return Department.PRODUCTION;
  if (normalizedStr === "keuangan") return Department.FINANCE;
  if (normalizedStr === "penerbitan") return Department.PUBLISHING;
  if (normalizedStr === "personalia dan umum") return Department.HR_GENERAL;
  if (normalizedStr === "pemasaran") return Department.MARKETING;
  return undefined;
};

// Schema for validating imported Excel data
export const excelLetterSchema = z.object({
  "Nomer Surat": z.string().min(1),
  "Nama Karyawan": z.string().min(2),
  "ID Karyawan": z.string().min(1),
  "Jabatan": z.string().min(2),
  "Departemen": z.string().refine(val => stringToDepartment(val) !== undefined, {
    message: "Departemen tidak valid.",
  }),
  "Jenis Surat": z.string().refine(val => stringToLetterType(val) !== undefined, {
    message: "Jenis Surat tidak valid.",
  }),
  "Tingkatan Surat": z.string().refine(val => stringToLetterLevel(val) !== undefined, {
    message: "Tingkatan Surat tidak valid.",
  }),
  "Alasan": z.string().min(10),
  "Tanggal Dikeluarkan": z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Format tanggal harus YYYY-MM-DD.",
  }),
  // Validity Period is derived from Letter Type, so it's not directly in Excel for manual input
  // but we need to ensure it's handled correctly.
  // For simplicity, we'll assume the template doesn't have this column for direct input
  // and it's calculated based on Letter Type.
});

// Function to map Excel row to Letter object
export const mapExcelRowToLetter = (row: z.infer<typeof excelLetterSchema>): Letter => {
  const letterType = stringToLetterType(row["Jenis Surat"])!;
  const validityPeriod = letterType === LetterType.WARNING ? ValidityPeriod.THREE_MONTHS : ValidityPeriod.SIX_MONTHS;
  const endDate = calculateEndDate(row["Tanggal Dikeluarkan"], validityPeriod);

  return {
    id: crypto.randomUUID(),
    letterNumber: row["Nomer Surat"],
    employeeName: row["Nama Karyawan"],
    employeeId: row["ID Karyawan"],
    position: row["Jabatan"],
    department: stringToDepartment(row["Departemen"])!,
    letterType: letterType,
    level: stringToLetterLevel(row["Tingkatan Surat"])!,
    reason: row["Alasan"],
    dateIssued: row["Tanggal Dikeluarkan"],
    validityPeriod: validityPeriod,
    endDate: endDate,
  };
};