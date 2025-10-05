export enum LetterType {
  REPRIMAND = "Peringatan",
  WARNING = "Teguran",
}

export enum LetterLevel {
  LIGHT = "Ringan",
  MEDIUM = "Sedang",
  SEVERE = "Berat",
}

export enum ValidityPeriod {
  ONE_MONTH = "1 Bulan",
  THREE_MONTHS = "3 Bulan",
  SIX_MONTHS = "6 Bulan",
  ONE_YEAR = "1 Tahun",
}

export interface Letter {
  id: string;
  letterNumber: string; // Nomer Surat
  employeeName: string;
  employeeId: string;
  position: string; // Jabatan
  department: string; // Departemen
  letterType: LetterType;
  level: LetterLevel; // Tingkatan Surat
  reason: string;
  dateIssued: string; // Format YYYY-MM-DD
  validityPeriod: ValidityPeriod; // Masa Berlaku Surat
}