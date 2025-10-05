export type Department = "IT" | "HR" | "Finance" | "Marketing" | "Operations";
export type LetterType = "SP1" | "SP2" | "SP3" | "SK1" | "SK2" | "SK3" | "Promosi" | "Demosi" | "Mutasi";
export type LetterLevel = "Staff" | "Supervisor" | "Manager" | "Director";
export type ValidityPeriod = "1 Bulan" | "3 Bulan" | "6 Bulan" | "1 Tahun";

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
  created_at: string;
  basis?: string;
  considerations?: string;
  superiorName?: string;
  superiorPosition?: string;
  location?: string;
}