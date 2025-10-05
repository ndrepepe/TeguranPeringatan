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
            <TableCell>{letter.dateIssued}</TableCell>
            <TableCell>{letter.endDate}</TableCell>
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