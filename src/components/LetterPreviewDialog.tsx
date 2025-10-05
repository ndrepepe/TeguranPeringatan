"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Letter } from "@/types/letter";
import { generateLetterContent } from "@/utils/letterContentGenerator";
import { FileDown } from "lucide-react";
import { toast } from "sonner";

interface LetterPreviewDialogProps {
  letter: Letter | null;
  isOpen: boolean;
  onClose: () => void;
  onDownloadPdf: (letter: Letter) => void;
}

export function LetterPreviewDialog({
  letter,
  isOpen,
  onClose,
  onDownloadPdf,
}: LetterPreviewDialogProps) {
  if (!letter) {
    return null;
  }

  const letterContent = generateLetterContent(letter);

  const handleDownload = () => {
    onDownloadPdf(letter);
    toast.info("Fungsi unduh PDF akan segera hadir!");
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[800px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Pratinjau Surat: {letter.letterNumber}</DialogTitle>
          <DialogDescription>
            Berikut adalah pratinjau konten surat yang akan dihasilkan.
          </DialogDescription>
        </DialogHeader>
        <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap p-4 border rounded-md bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
          {letterContent}
        </div>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" onClick={onClose}>
            Tutup
          </Button>
          <Button onClick={handleDownload}>
            <FileDown className="mr-2 h-4 w-4" />
            Unduh PDF
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}