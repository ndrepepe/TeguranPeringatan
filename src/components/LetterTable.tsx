import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Trash2, FileDown } from "lucide-react";
import { Letter } from "@/types/letter";

interface LetterTableProps {
  letters: Letter[];
  onDeleteLetter: (id: string) => void;
  onGeneratePdf: (letter: Letter) => void;
}

export function LetterTable({
  letters,
  onDeleteLetter,
  onGeneratePdf,
}: LetterTableProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>No. Surat</TableHead>
            <TableHead>Nama Karyawan</TableHead>
            <TableHead>Jabatan</TableHead>
            <TableHead>Jenis Surat</TableHead>
            <TableHead>Tanggal Dikeluarkan</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {letters.length === 0 ? (
            <TableRow>
              <TableCell colSpan={6} className="text-center">
                Tidak ada data surat.
              </TableCell>
            </TableRow>
          ) : (
            letters.map((letter) => (
              <TableRow key={letter.id}>
                <TableCell className="font-medium">{letter.letterNumber}</TableCell>
                <TableCell>{letter.employeeName}</TableCell>
                <TableCell>{letter.position}</TableCell>
                <TableCell>{letter.letterType}</TableCell>
                <TableCell>{letter.dateIssued}</TableCell>
                <TableCell className="text-right">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onGeneratePdf(letter)}
                    aria-label="Unduh PDF"
                  >
                    <FileDown className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDeleteLetter(letter.id)}
                    aria-label="Hapus"
                  >
                    <Trash2 className="h-4 w-4" />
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