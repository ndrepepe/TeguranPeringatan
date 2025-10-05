"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Letter, LetterType } from "@/types/letter";
import { LetterForm } from "@/components/LetterForm";
import { LetterTable } from "@/components/LetterTable";
import { ImportExport } from "@/components/ImportExport";
import { toast } from "sonner";
import { generatePdfFromTemplate } from "@/utils/pdfGenerator";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export interface LetterTemplates {
  [LetterType.WARNING]: string;
  [LetterType.REPRIMAND]: string;
}

export default function Index() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [templates, setTemplates] = useState<LetterTemplates | null>(null);

  useEffect(() => {
    fetchLetters();
    fetchTemplates();
  }, []);

  const fetchLetters = async () => {
    const { data, error } = await supabase.from("letters").select("*").order("created_at", { ascending: false });
    if (error) {
      toast.error("Gagal memuat data surat: " + error.message);
    } else {
      setLetters(data as Letter[]);
    }
  };

  const fetchTemplates = async () => {
    const { data, error } = await supabase.from("letter_templates").select("*");
    if (error) {
      toast.error("Gagal memuat template surat: " + error.message);
    } else {
      const loadedTemplates = data.reduce((acc, template) => {
        acc[template.letter_type] = template.template_html;
        return acc;
      }, {} as LetterTemplates);
      setTemplates(loadedTemplates);
    }
  };

  const handleAddLetter = async (letter: Letter) => {
    const { data, error } = await supabase.from("letters").insert([letter]).select();
    if (error) {
      toast.error("Gagal menambahkan surat: " + error.message);
    } else if (data) {
      setLetters([data[0] as Letter, ...letters]);
      toast.success("Surat berhasil ditambahkan!");
    }
  };

  const handleDeleteLetter = async (id: string) => {
    const { error } = await supabase.from("letters").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus surat: " + error.message);
    } else {
      setLetters(letters.filter((l) => l.id !== id));
      toast.success("Surat berhasil dihapus.");
    }
  };

  const handleGeneratePdf = (letter: Letter) => {
    if (!templates) {
      toast.error("Template belum dimuat. Silakan coba lagi.");
      return;
    }
    const templateHtml = templates[letter.letterType];
    if (!templateHtml) {
      toast.error(`Template untuk ${letter.letterType} tidak ditemukan.`);
      return;
    }
    generatePdfFromTemplate(letter, templateHtml);
  };

  return (
    <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <LetterForm onAddLetter={handleAddLetter} />
        </div>
        <div className="lg:col-span-1">
          <ImportExport onLettersImported={fetchLetters} />
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Daftar Surat</CardTitle>
        </CardHeader>
        <CardContent>
          <LetterTable
            letters={letters}
            onDeleteLetter={handleDeleteLetter}
            onGeneratePdf={handleGeneratePdf}
          />
        </CardContent>
      </Card>
    </main>
  );
}