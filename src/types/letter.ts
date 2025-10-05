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

export enum LetterType {
  Keterangan = "Surat Keterangan",
  Peringatan = "Surat Peringatan",
  Tugas = "Surat Tugas",
  Keputusan = "Surat Keputusan",
  Pemberitahuan = "Surat Pemberitahuan",
  Lainnya = "Lainnya",
}

export enum LetterLevel {
  Normal = "Normal",
  Penting = "Penting",
  Rahasia = "Rahasia",
}

export enum ValidityPeriod {
  OneMonth = "1 Bulan",
  ThreeMonths = "3 Bulan",
  SixMonths = "6 Bulan",
  OneYear = "1 Tahun",
  Unlimited = "Tidak Terbatas",
}

export enum Department {
  HR = "HR",
  IT = "IT",
  Finance = "Finance",
  Marketing = "Marketing",
  Operations = "Operations",
  Sales = "Sales",
  Other = "Lainnya",
}