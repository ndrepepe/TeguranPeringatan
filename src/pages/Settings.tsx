"use client";

import { TemplateEditor } from "@/components/TemplateEditor";
import { LetterType } from "@/types/letter";

export default function SettingsPage() {
  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Pengaturan Template Surat</h1>
      <p className="mb-6 text-muted-foreground">
        Ubah template di bawah ini untuk menyesuaikan format PDF yang dihasilkan. Gunakan placeholder yang tersedia untuk memasukkan data dinamis.
      </p>
      <div className="space-y-8">
        <TemplateEditor
          title="Template Surat Peringatan"
          letterType={LetterType.WARNING}
        />
        <TemplateEditor
          title="Template Surat Teguran"
          letterType={LetterType.REPRIMAND}
        />
      </div>
    </div>
  );
}