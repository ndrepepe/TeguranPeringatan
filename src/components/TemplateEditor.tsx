"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { LetterType } from "@/types/letter";
import RichTextEditor from "./RichTextEditor";
import { supabase } from "@/integrations/supabase/client";

interface TemplateEditorProps {
  templateId?: string;
  initialLetterType?: LetterType;
  initialTemplateHtml?: string;
  onSave?: () => void;
}

export function TemplateEditor({
  templateId,
  initialLetterType,
  initialTemplateHtml,
  onSave,
}: TemplateEditorProps) {
  const [letterType, setLetterType] = useState<LetterType>(initialLetterType || LetterType.Keterangan);
  const [templateHtml, setTemplateHtml] = useState(initialTemplateHtml || "");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (templateId) {
      const fetchTemplate = async () => {
        setLoading(true);
        const { data, error } = await supabase
          .from("letter_templates")
          .select("*")
          .eq("letter_type", initialLetterType)
          .single();

        if (error) {
          toast.error(`Gagal memuat template: ${error.message}`);
        } else if (data) {
          setLetterType(data.letter_type);
          setTemplateHtml(data.template_html);
        }
        setLoading(false);
      };
      fetchTemplate();
    }
  }, [templateId, initialLetterType]);

  const handleSaveTemplate = async () => {
    setLoading(true);
    const { error } = await supabase
      .from("letter_templates")
      .upsert(
        {
          letter_type: letterType,
          template_html: templateHtml,
        },
        { onConflict: "letter_type" }
      );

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
}