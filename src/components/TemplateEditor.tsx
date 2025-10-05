"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { LetterType } from "@/types/letter"; // Import LetterType enum
import RichTextEditor from "./RichTextEditor";

interface TemplateEditorProps {
  templateId?: string;
  initialLetterType?: LetterType;
  initialTemplateHtml?: string;
  onSave?: () => void;
}

export const TemplateEditor = ({
  templateId,
  initialLetterType,
  initialTemplateHtml,
  onSave,
}: TemplateEditorProps) => {
  const [letterType, setLetterType] = useState<LetterType>(initialLetterType || LetterType.Warning);
  const [templateHtml, setTemplateHtml] = useState(initialTemplateHtml || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (templateId) {
      // In a real app, you might fetch the template by ID here
      setLetterType(initialLetterType || LetterType.Warning);
      setTemplateHtml(initialTemplateHtml || "");
    }
  }, [templateId, initialLetterType, initialTemplateHtml]);

  const handleSaveTemplate = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("letter_templates")
      .upsert(
        {
          letter_type: letterType,
          template_html: templateHtml,
        },
        { onConflict: "letter_type" }
      )
      .select();

    if (error) {
      toast.error(`Gagal menyimpan template: ${error.message}`);
    } else {
      toast.success("Template berhasil disimpan!");
      onSave?.();
    }
    setLoading(false);
  };

  return (
    <div className="space-y-4">
      <div>
        <Label htmlFor="letterType">Jenis Surat</Label>
        <Select value={letterType} onValueChange={(value: LetterType) => setLetterType(value)}>
          <SelectTrigger id="letterType">
            <SelectValue placeholder="Pilih jenis surat" />
          </SelectTrigger>
          <SelectContent>
            {Object.values(LetterType).map((type) => (
              <SelectItem key={type} value={type}>
                {type}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label htmlFor="templateHtml">Konten Template (HTML)</Label>
        <RichTextEditor value={templateHtml} onChange={setTemplateHtml} />
      </div>
      <Button onClick={handleSaveTemplate} disabled={loading}>
        {loading ? "Menyimpan..." : "Simpan Template"}
      </Button>
    </div>
  );
};