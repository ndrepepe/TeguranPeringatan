"use client";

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
import { generateLetterContent } from "@/utils/letterContentGenerator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Badge } from "./ui/badge";

interface LetterTableProps {
  letters: Letter[];
  onDeleteLetter: (id: string) => void;
  onGeneratePdf: (letter: Letter) => void;
}

export function LetterTable({ letters, onDeleteLetter, onGeneratePdf }: LetterTableProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Nama Karyawan</TableHead>
            <TableHead>Jenis Surat</TableHead>
            <TableHead>Tingkatan</TableHead>
            <TableHead>Tanggal Dikeluarkan</TableHead>
            <TableHead className="text-right">Aksi</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {letters.map((letter) => (
            <TableRow key={letter.id}>
              <TableCell className="font-medium">{letter.employeeName}</TableCell>
              <TableCell>
                <Badge variant={letter.letterType === "Peringatan" ? "destructive" : "secondary"}>
                  {letter.letterType}
                </Badge>
              </TableCell>
              <TableCell>{letter.level}</TableCell>
              <TableCell>{letter.dateIssued}</TableCell>
              <TableCell className="text-right space-x-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm">
                      Pratinjau
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[600px]">
                    <DialogHeader>
                      <DialogTitle>Pratinjau Surat</DialogTitle>
                      <DialogDescription>
                        Ini adalah pratinjau teks dari surat yang akan dibuat.
                      </DialogDescription>
                    </DialogHeader>
                    <pre className="mt-4 whitespace-pre-wrap text-sm bg-gray-100 p-4 rounded-md">
                      {generateLetterContent(letter)}
                    </pre>
                  </DialogContent>
                </Dialog>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onGeneratePdf(letter)}
                >
                  PDF
                </Button>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      Hapus
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Konfirmasi Penghapusan</DialogTitle>
                      <DialogDescription>
                        Apakah Anda yakin ingin menghapus surat untuk {letter.employeeName}? Tindakan ini tidak dapat dibatalkan.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <DialogClose asChild>
                        <Button variant="outline">Batal</Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button
                          variant="destructive"
                          onClick={() => onDeleteLetter(letter.id)}
                        >
                          Hapus
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}