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

export const columns = (handleDelete: (id: string) => void): ColumnDef<Letter>[] => [
  {
    accessorKey: "letterNumber",
    header: "Nomor Surat",
  },
  {
    accessorKey: "employeeName",
    header: "Nama Karyawan",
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
    accessorKey: "dateIssued",
    header: "Tanggal Dikeluarkan",
  },
  {
    accessorKey: "endDate",
    header: "Tanggal Selesai",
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
            <DropdownMenuItem
              className="text-red-600"
              onClick={() => handleDelete(letter.id)}
            >
              Hapus
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      );
    },
  },
];