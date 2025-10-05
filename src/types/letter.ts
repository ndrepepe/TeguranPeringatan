export enum LetterType {
  WARNING = "Peringatan", // Surat Peringatan
  REPRIMAND = "Teguran", // Surat Teguran
}

export enum LetterLevel {
  REPRIMAND_1 = "Teguran I",
  REPRIMAND_2 = "Teguran II",
  REPRIMAND_3 = "Teguran III",
  WARNING_1 = "Peringatan I",
  WARNING_2 = "Peringatan II",
  WARNING_3 = "Peringatan III",
  // Tambahkan tingkatan lain jika diperlukan
}

export enum Department {
  HRD = "HRD",
  FINANCE = "Finance",
  IT = "IT",
  MARKETING = "Marketing",
  OPERATIONS = "Operations",
  PRODUCTION = "Produksi",
  PUBLISHING = "Penerbitan",
  HR_GENERAL = "Personalia dan Umum",
  // Tambahkan departemen lain jika diperlukan
}

export enum ValidityPeriod {
  ONE_MONTH = "1 Bulan",
  THREE_MONTHS = "3 Bulan",
  SIX_MONTHS = "6 Bulan",
  ONE_YEAR = "1 Tahun",
  // Tambahkan periode lain jika diperlukan
}

export interface Letter {
  id: string;
  letterNumber: string;
  employeeName: string;
  employeeId: string;
  position: string;
  department: Department;
  letterType: LetterType;
  level: LetterLevel;
  reason: string;
  dateIssued: string;
  validityPeriod: ValidityPeriod;
  endDate: string;
  basis?: string;
  considerations?: string;
  superiorName?: string;
  createdAt?: string;
}