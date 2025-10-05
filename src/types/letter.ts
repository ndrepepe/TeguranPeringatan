export enum LetterType {
  REPRIMAND = "Peringatan",
  WARNING = "Teguran",
}

export interface Letter {
  id: string;
  employeeName: string;
  employeeId: string;
  letterType: LetterType;
  reason: string;
  dateIssued: string; // Format YYYY-MM-DD
}