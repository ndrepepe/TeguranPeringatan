"use client";

import { TemplateEditor } from "@/components/TemplateEditor";
import { LetterType } from "@/types/letter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Settings() {
  const [templates, setTemplates] = useState<{ letter_type: LetterType; template_html: string }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("letter_templates")
      .select("letter_type, template_html");

    if (error) {
      toast.error(`Gagal memuat template: ${error.message}`);
    } else {
      setTemplates(data || []);
    }
    setLoading(false);
  };

  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Pengaturan Template Surat</CardTitle>
          <CardDescription>Kelola template HTML untuk berbagai jenis surat.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {loading ? (
            <p>Memuat template...</p>
          ) : (
            Object.values(LetterType).map((type) => {
              const existingTemplate = templates.find(t => t.letter_type === type);
              return (
                <div key={type} className="border p-4 rounded-md">
                  <h3 className="text-lg font-semibold mb-2">{type}</h3>
                  <TemplateEditor
                    title={type} // Menambahkan prop title
                    letterType={type} // Mengubah initialLetterType menjadi letterType
                    initialTemplateHtml={existingTemplate?.template_html}
                    onSave={fetchTemplates}
                  />
                </div>
              );
            })
          )}
        </CardContent>
      </Card>
    </div>
  );
}