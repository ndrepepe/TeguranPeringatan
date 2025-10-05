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

// Helper function to convert snake_case from DB to camelCase for UI
const fromSupabase = (letter: any): Letter => ({
  id: letter.id,
  letterNumber: letter.letter_number,
  employeeName: letter.employee_name,
  employeeId: letter.employee_id,
  position: letter.position,
  department: letter.department,
  letterType: letter.letter_type,
  level: letter.level,
  reason: letter.reason,
  dateIssued: letter.date_issued,
  validityPeriod: letter.validity_period,
  endDate: letter.end_date,
  basis: letter.basis,
  considerations: letter.considerations,
  superiorName: letter.superior_name,
  superiorPosition: letter.superior_position,
  location: letter.location,
});

// Helper function to convert camelCase from UI to snake_case for DB
const toSupabase = (letter: Letter) => ({
  letter_number: letter.letterNumber,
  employee_name: letter.employeeName,
  employee_id: letter.employeeId,
  position: letter.position,
  department: letter.department,
  letter_type: letter.letterType,
  level: letter.level,
  reason: letter.reason,
  date_issued: letter.dateIssued,
  validity_period: letter.validityPeriod,
  end_date: letter.endDate,
  basis: letter.basis,
  considerations: letter.considerations,
  superior_name: letter.superiorName,
  superior_position: letter.superiorPosition,
  location: letter.location,
});


export default function Index() {
  const [letters, setLetters] = useState<Letter[]>([]);
  const [templates, setTemplates] = useState<LetterTemplates | null>(null);

  useEffect(() => {
    fetchLetters();
    fetchTemplates();
  }, []);

  const fetchLetters = async () => {
    const { data, error, count } = await supabase
      .from("letters")
      .select("*", { count: 'exact' })
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Gagal memuat data surat: " + error.message);
      setLetters([]);
    } else {
      toast.info(`Database mengembalikan ${count || 0} surat.`);
      setLetters(data ? data.map(fromSupabase) : []);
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
    const { data, error } = await supabase.from("letters").insert([toSupabase(letter)]).select().single();
    if (error) {
      toast.error("Gagal menambahkan surat: " + error.message);
    } else if (data) {
      setLetters([fromSupabase(data), ...letters]);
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
      <LetterForm onAddLetter={handleAddLetter} />
      <ImportExport onLettersImported={fetchLetters} />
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