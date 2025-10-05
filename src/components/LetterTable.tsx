import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Letter } from "@/types/letter";
import { Trash2, FileDown } from "lucide-react";

interface LetterTableProps {
  letters: Letter[];
  onDeleteLetter: (id: string) => void;
  onGeneratePdf: (letter: Letter) => void;
}

const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const year = date.getFullYear();
    return `${day}-${month}-${year}`;
  } catch (error) {
    return dateString; // Return original string if formatting fails
  }
};

export const LetterTable = ({
  letters,
  onDeleteLetter,
  onGeneratePdf,
}: LetterTableProps) => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Nomor Surat</TableHead>
          <TableHead>Nama Karyawan</TableHead>
          <TableHead>Jabatan</TableHead>
          <TableHead>Departemen</TableHead>
          <TableHead>Jenis Surat</TableHead>
          <TableHead>Tingkat</TableHead>
          <TableHead>Tanggal Dikeluarkan</TableHead>
          <TableHead>Tanggal Selesai</TableHead>
          <TableHead>Aksi</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {letters.map((letter) => (
          <TableRow key={letter.id}>
            <TableCell>{letter.letterNumber}</TableCell>
            <TableCell>{letter.employeeName}</TableCell>
            <TableCell>{letter.position}</TableCell>
            <TableCell>{letter.department}</TableCell>
            <TableCell>{letter.letterType}</TableCell>
            <TableCell>{letter.level}</TableCell>
            <TableCell>{formatDate(letter.dateIssued)}</TableCell>
            <TableCell>{formatDate(letter.endDate)}</TableCell>
            <TableCell>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => onGeneratePdf(letter)}
                >
                  <FileDown className="h-4 w-4" />
                </Button>
                <Button
                  variant="destructive"
                  size="icon"
                  onClick={() => onDeleteLetter(letter.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};