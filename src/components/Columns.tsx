"use client";

import { ColumnDef } from "@tanstack/react-table";
import { Letter } from "@/types/letter";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreHorizontal } from "lucide-react";
import { format, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const formatDate = (dateString: string) => {
  if (!dateString) return "-";
  try {
    return format(parseISO(dateString), "dd MMMM yyyy", { locale: idLocale });
  } catch (error) {
    return dateString;
  }
};

interface LetterActions {
  onDeleteLetter: (id: string) => void;
  onGenerateDocument: (letter: Letter, format: 'word' | 'pdf') => void;
}

export const getLetterColumns = ({ onDeleteLetter, onGenerateDocument }: LetterActions): ColumnDef<Letter>[] => [
  {
    accessorKey: "letterNumber",
    header: "Nomor Surat",
  },
  {
    accessorKey: "employeeName",
    header: "Nama Karyawan",
  },
  {
    accessorKey: "employeeId",
    header: "ID Karyawan",
  },
  {
    accessorKey: "position",
    header: "Jabatan",
  },
  {
    accessorKey: "department",
    header: "Departemen",
  },
  {
    accessorKey: "letterType",
    header: "Jenis Surat",
  },
  {
    accessorKey: "level",
    header: "Tingkatan",
  },
  {
    accessorKey: "reason",
    header: "Alasan",
  },
  {
    accessorKey: "dateIssued",
    header: "Tanggal Dikeluarkan",
    cell: ({ row }) => formatDate(row.original.dateIssued),
  },
  {
    accessorKey: "validityPeriod",
    header: "Masa Berlaku",
  },
  {
    accessorKey: "endDate",
    header: "Tanggal Selesai",
    cell: ({ row }) => formatDate(row.original.endDate),
  },
  {
    accessorKey: "basis",
    header: "Dasar",
    cell: ({ row }) => row.original.basis || "-",
  },
  {
    accessorKey: "considerations",
    header: "Menimbang & Mengingat",
    cell: ({ row }) => row.original.considerations || "-",
  },
  {
    accessorKey: "superiorName",
    header: "Nama Atasan",
    cell: ({ row }) => row.original.superiorName || "-",
  },
  {
    accessorKey: "superiorPosition",
    header: "Jabatan Atasan",
    cell: ({ row }) => row.original.superiorPosition || "-",
  },
  {
    accessorKey: "location",
    header: "Lokasi Dibuat",
    cell: ({ row }) => row.original.location || "-",
  },
  {
    id: "actions",
    cell: ({ row }) => {
      const letter = row.original;

      return (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="h-8 w-8 p-0">
              <span className="sr-only">Buka menu</span>
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Aksi</DropdownMenuLabel>
            <DropdownMenuItem
              onClick={() => navigator.clipboard.writeText(letter.id)}
            >
              Salin ID Surat
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => onGenerateDocument(letter, 'word')}>
              Unduh Word
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => onGenerateDocument(letter, 'pdf')}>
              Unduh PDF
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => onDeleteLetter(letter.id)}
            >
              Hapus
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];