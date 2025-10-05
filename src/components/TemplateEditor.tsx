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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LetterType } from "@/types/letter";
import RichTextEditor from "./RichTextEditor";

const placeholders = [
  "letter_number", "employee_name", "employee_id", "position", "department",
  "reason", "date_issued", "validity_period", "end_date", "level",
  "basis", "considerations", "superior_name", "superior_position", "location"
];

export function TemplateEditor() {
  const [selectedType, setSelectedType] = useState<LetterType | "">("");
  const [templateHtml, setTemplateHtml] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const quillRef = useRef<ReactQuill>(null);

  useEffect(() => {
    async function fetchTemplate() {
      if (!selectedType) {
        setTemplateHtml("");
        return;
      }
      setIsLoading(true);
      const { data, error } = await supabase
        .from("letter_templates")
        .select("template_html")
        .eq("letter_type", selectedType)
        .single();

      if (error && error.code !== 'PGRST116') { // PGRST116: no rows found
        toast.error(`Gagal memuat template: ${error.message}`);
      } else {
        setTemplateHtml(data?.template_html || "");
      }
      setIsLoading(false);
    }
    fetchTemplate();
  }, [selectedType]);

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
    if (!selectedType) {
      toast.warning("Pilih jenis surat terlebih dahulu.");
      return;
    }
    setIsLoading(true);
    const { error } = await supabase
      .from("letter_templates")
      .upsert({ letter_type: selectedType, template_html: templateHtml }, { onConflict: 'letter_type' });

    if (error) {
      toast.error(`Gagal menyimpan template: ${error.message}`);
    } else {
      toast.success("Template berhasil disimpan!");
    }
    setIsLoading(false);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Editor Template Surat</CardTitle>
        <CardDescription>
          Pilih jenis surat untuk mengubah template-nya. Gunakan placeholder untuk data dinamis.
        </CardDescription>
        <Select onValueChange={(value) => setSelectedType(value as LetterType)} value={selectedType}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Pilih Jenis Surat" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(LetterType).map((type) => (
              <SelectItem key={type} value={type}>{type}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-2 bg-muted rounded-md flex flex-wrap gap-2">
          {placeholders.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => insertPlaceholder(tag)}
              className="px-2 py-1 bg-secondary text-secondary-foreground rounded-md text-sm hover:bg-secondary/80"
              disabled={!selectedType}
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
        <Button onClick={handleSave} disabled={!selectedType || isLoading}>
          {isLoading ? "Menyimpan..." : "Simpan Template"}
        </Button>
      </CardFooter>
    </Card>
  );
}