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
import { FileText } from "lucide-react";

interface LetterTableProps {
  letters: Letter[];
  onGeneratePdf: (letter: Letter) => void;
}

export function LetterTable({ letters, onGeneratePdf }: LetterTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nomer Surat</TableHead>
            <TableHead>Nama Karyawan</TableHead>
            <TableHead>ID Karyawan</TableHead>
            <TableHead>Jabatan</TableHead>
            <TableHead>Departemen</TableHead>
            <TableHead>Jenis Surat</TableHead>
            <TableHead>Tingkatan</TableHead>
            <TableHead>Alasan</TableHead>
            <TableHead>Tanggal Dikeluarkan</TableHead>
            <TableHead>Masa Berlaku</TableHead>
            <TableHead>Tanggal Selesai</TableHead> {/* New column */}
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {letters.length === 0 ? (
            <TableRow>
              <TableCell colSpan={12} className="h-24 text-center"> {/* Updated colspan */}
                Belum ada surat yang dicatat.
              </TableCell>
            </TableRow>
          ) : (
            letters.map((letter) => (
              <TableRow key={letter.id}>
                <TableCell>{letter.letterNumber}</TableCell>
                <TableCell className="font-medium">
                  {letter.employeeName}
                </TableCell>
                <TableCell>{letter.employeeId}</TableCell>
                <TableCell>{letter.position}</TableCell>
                <TableCell>{letter.department}</TableCell>
                <TableCell>{letter.letterType}</TableCell>
                <TableCell>{letter.level}</TableCell>
                <TableCell className="max-w-xs truncate">
                  {letter.reason}
                </TableCell>
                <TableCell>{letter.dateIssued}</TableCell>
                <TableCell>{letter.validityPeriod}</TableCell>
                <TableCell>{letter.endDate}</TableCell> {/* Display end date */}
                <TableCell className="text-right">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onGeneratePdf(letter)}
                  >
                    <FileText className="mr-2 h-4 w-4" />
                    PDF
                  </Button>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}