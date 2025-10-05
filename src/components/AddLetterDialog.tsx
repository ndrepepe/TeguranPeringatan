"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { LetterForm } from "./LetterForm";
import { Letter } from "@/types/letter";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { camelToSnakeCase } from "@/lib/utils";

interface AddLetterDialogProps {
  onLetterAdded: () => void;
}

export function AddLetterDialog({ onLetterAdded }: AddLetterDialogProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleAddLetter = async (letter: Letter) => {
    const { id, createdAt, ...rest } = letter;
    const letterToInsert = camelToSnakeCase(rest);

    const { error } = await supabase.from("letters").insert([letterToInsert]);

    if (error) {
      toast.error(`Gagal menambahkan surat: ${error.message}`);
    } else {
      toast.success("Surat berhasil ditambahkan!");
      onLetterAdded();
      setIsOpen(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>Tambah Surat Baru</Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Tambah Surat Karyawan Baru</DialogTitle>
          <DialogDescription>
            Isi formulir di bawah ini untuk membuat surat peringatan atau teguran baru.
          </DialogDescription>
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto p-1">
          <LetterForm onAddLetter={handleAddLetter} />
        </div>
      </DialogContent>
    </Dialog>
  );
}