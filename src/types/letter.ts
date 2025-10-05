export enum Department {
  HR = "HR",
  Finance = "Finance",
  IT = "IT",
  Marketing = "Marketing",
  Operations = "Operations",
  // Tambahkan departemen lain sesuai kebutuhan
}

export enum LetterType {
  Warning = "Surat Peringatan",
  Promotion = "Surat Promosi",
  Termination = "Surat Pemutusan Hubungan Kerja",
  // Tambahkan jenis surat lain sesuai kebutuhan
}

export enum LetterLevel {
  Level1 = "Level 1",
  Level2 = "Level 2",
  Level3 = "Level 3",
  // Tambahkan tingkatan lain sesuai kebutuhan
}

export enum ValidityPeriod {
  OneMonth = "1 Bulan",
  ThreeMonths = "3 Bulan",
  SixMonths = "6 Bulan",
  OneYear = "1 Tahun",
  Permanent = "Permanen",
  // Tambahkan periode berlaku lain sesuai kebutuhan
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
  createdAt: string;
  basis?: string;
  considerations?: string;
  superiorName?: string;
  superiorPosition?: string;
  location?: string;
}