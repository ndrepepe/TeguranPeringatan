export enum LetterType {
  REPRIMAND = "Peringatan",
  WARNING = "Teguran",
}

export enum LetterLevel {
  WARNING_1 = "Teguran 1",
  WARNING_2 = "Teguran 2",
  REPRIMAND_1 = "Peringatan 1",
  REPRIMAND_2 = "Peringatan 2",
  REPRIMAND_3 = "Peringatan 3",
}

export enum ValidityPeriod {
  ONE_MONTH = "1 Bulan",
  THREE_MONTHS = "3 Bulan",
  SIX_MONTHS = "6 Bulan",
  ONE_YEAR = "1 Tahun",
}

export enum Department {
  PRODUCTION = "Produksi",
  FINANCE = "Keuangan",
  PUBLISHING = "Penerbitan",
  HR_GENERAL = "Personalia dan Umum",
  MARKETING = "Pemasaran",
}

export interface Letter {
  id: string;
  letterNumber: string; // Nomer Surat
  employeeName: string;
  employeeId: string;
  position: string; // Jabatan
  department: Department; // Departemen
  letterType: LetterType;
  level: LetterLevel; // Tingkatan Surat
  reason: string;
  dateIssued: string; // Format YYYY-MM-DD
  validityPeriod: ValidityPeriod; // Masa Berlaku Surat
  endDate: string; // Tanggal Selesai (dihitung otomatis)
}