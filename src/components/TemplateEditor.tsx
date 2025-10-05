"use client";

import { useState, useEffect, useRef } from "react";
import ReactQuill from 'react-quill';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LetterType } from "@/types/letter";
import RichTextEditor from "./RichTextEditor";

const placeholders = [
  "letterNumber", "employeeName", "employeeId", "position", "department",
  "reason", "dateIssued", "validityPeriod", "endDate", "level",
  "basis", "considerations", "superiorName", "superiorPosition", "location"
];

interface TemplateEditorProps {
  title: string;
  letterType: LetterType;
  initialTemplateHtml?: string; // Menambahkan prop ini
  onSave?: () => void; // Menambahkan prop ini
}

export function TemplateEditor({ title, letterType, initialTemplateHtml, onSave }: TemplateEditorProps) {
  const [templateHtml, setTemplateHtml] = useState(initialTemplateHtml || "");
  const [isLoading, setIsLoading] = useState(false);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    async function fetchTemplate() {
      if (!letterType) {
        setTemplateHtml("");
        return;
      }
      setIsLoading(true);
      const { data, error } = await supabase
        .from("letter_templates")
        .select("template_html")
        .eq("letter_type", letterType)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116: no rows found
        toast.error(`Gagal memuat template: ${error.message}`);
      } else {
        setTemplateHtml(data?.template_html || "");
      }
      setIsLoading(false);
    }
    fetchTemplate();
  }, [letterType]);

  const insertPlaceholder = (placeholder: string) => {
    const editor = quillRef.current?.getEditor();
    if (editor) {
      const range = editor.getSelection(true);
      editor.insertText(range.index, `{{${placeholder}}}`, 'user');
      editor.setSelection(range.index + placeholder.length + 4, 0, 'user');
      editor.focus();
    }
  };

  const handleSave = async () => {
    if (!letterType) {
      toast.warning("Jenis surat tidak ditentukan.");
      return;
    }
    setIsLoading(true);
    const { error } = await supabase
      .from("letter_templates")
      .upsert({ letter_type: letterType, template_html: templateHtml }, { onConflict: 'letter_type' });

    if (error) {
      toast.error(`Gagal menyimpan template: ${error.message}`);
    } else {
      toast.success("Template berhasil disimpan!");
      onSave?.(); // Memanggil onSave jika disediakan
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>
          Ubah template untuk jenis surat {letterType}. Gunakan placeholder untuk data dinamis.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-2 bg-muted rounded-md flex flex-wrap gap-2">
          {placeholders.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => insertPlaceholder(tag)}
              className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/80"
              disabled={!letterType}
            >
              {`{{${tag}}}`}
            </button>
          ))}
        </div>
        <RichTextEditor
          ref={quillRef}
          value={templateHtml}
          onChange={setTemplateHtml}
        />
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} disabled={!letterType || isLoading}>
          {isLoading ? "Menyimpan..." : "Simpan Template"}
        </Button>
      </CardFooter>
    </Card>
  );
}