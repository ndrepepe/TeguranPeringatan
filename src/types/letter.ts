export enum Department {
  PRODUCTION = "Produksi",
  FINANCE = "Keuangan",
  PUBLISHING = "Penerbitan",
  HR_GENERAL = "Personalia dan Umum",
  MARKETING = "Pemasaran",
}

export enum LetterType {
  WARNING = "Peringatan",
  REPRIMAND = "Teguran",
}

export enum LetterLevel {
  REPRIMAND_1 = "Teguran I",
  REPRIMAND_2 = "Teguran II",
  WARNING_1 = "Peringatan I",
  WARNING_2 = "Peringatan II",
  WARNING_3 = "Peringatan III",
}

export enum ValidityPeriod {
  ONE_MONTH = "1 Bulan",
  THREE_MONTHS = "3 Bulan",
  SIX_MONTHS = "6 Bulan",
  ONE_YEAR = "1 Tahun",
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
  createdAt?: string;
  basis?: string;
  considerations?: string;
  superiorName?: string;
  superiorPosition?: string;
  location?: string;
}