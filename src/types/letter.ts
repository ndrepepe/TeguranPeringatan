export enum Department {
  HR = "HR",
  Finance = "Finance",
  IT = "IT",
  Marketing = "Marketing",
  Operations = "Operations",
  Production = "Production", // Ditambahkan
  Publishing = "Publishing", // Ditambahkan
  HRGeneral = "Personalia dan Umum", // Ditambahkan
}

export enum LetterType {
  Warning = "Surat Peringatan",
  Reprimand = "Surat Teguran", // Ditambahkan
  Promotion = "Surat Promosi",
  Termination = "Surat Pemutusan Hubungan Kerja",
  // Tambahkan jenis surat lain sesuai kebutuhan
}

export enum LetterLevel {
  Level1 = "Level 1",
  Level2 = "Level 2",
  Level3 = "Level 3",
  Reprimand1 = "Teguran I", // Ditambahkan
  Reprimand2 = "Teguran II", // Ditambahkan
  Warning1 = "Peringatan I", // Ditambahkan
  Warning2 = "Peringatan II", // Ditambahkan
  Warning3 = "Peringatan III", // Ditambahkan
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
  department: string;
  letterType: string;
  level: string;
  reason: string;
  dateIssued: string;
  validityPeriod: string;
  endDate: string;
  createdAt: string;
  basis?: string;
  considerations?: string;
  superiorName?: string;
  superiorPosition?: string;
  location?: string;
}