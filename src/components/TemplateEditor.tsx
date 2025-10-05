"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { LetterType } from "@/types/letter";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";

interface TemplateEditorProps {
  title: string;
  letterType: LetterType;
}

const placeholders = [
  "{{letterNumber}}", "{{employeeName}}", "{{employeeId}}", "{{position}}",
  "{{department}}", "{{level}}", "{{levelNumber}}", "{{reason}}", "{{dateIssued}}",
  "{{validityPeriod}}", "{{endDate}}", "{{basis}}", "{{superiorName}}",
  "{{superiorPosition}}", "{{location}}",
];

export function TemplateEditor({ title, letterType }: TemplateEditorProps) {
  const [template, setTemplate] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchTemplate = async () => {
      setIsLoading(true);
      const { data, error } = await supabase
        .from("letter_templates")
        .select("template_html")
        .eq("letter_type", letterType);

      if (error) {
        toast.error(`Gagal memuat template: ${error.message}`);
      } else if (data && data.length > 0) {
        if (data.length > 1) {
          console.warn(`Ditemukan beberapa template untuk tipe: ${letterType}. Menggunakan yang pertama.`);
        }
        setTemplate(data[0].template_html);
      } else {
        setTemplate(""); // Atur ke string kosong jika tidak ada template
      }
      setIsLoading(false);
    };

    fetchTemplate();
  }, [letterType]);

  const handleSave = async () => {
    const { error } = await supabase
      .from("letter_templates")
      .update({ template_html: template, updated_at: new Date().toISOString() })
      .eq("letter_type", letterType);

    if (error) {
      toast.error(`Gagal menyimpan template: ${error.message}`);
    } else {
      toast.success("Template berhasil disimpan!");
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>Klik placeholder di bawah untuk menyalin dan tempel ke dalam editor.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="mb-4 p-2 bg-muted rounded-md flex flex-wrap gap-2">
          {placeholders.map((tag) => (
            <button
              key={tag}
              onClick={() => {
                navigator.clipboard.writeText(tag);
                toast.info(`"${tag}" disalin ke clipboard.`);
              }}
              className="text-xs bg-gray-200 text-gray-800 px-2 py-1 rounded hover:bg-gray-300 transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
        {isLoading ? (
          <p>Memuat editor...</p>
        ) : (
          <ReactQuill theme="snow" value={template} onChange={setTemplate} style={{ height: '400px', backgroundColor: 'white' }} />
        )}
      </CardContent>
      <CardFooter className="mt-12">
        <Button onClick={handleSave}>Simpan Template</Button>
      </CardFooter>
    </Card>
  );
}