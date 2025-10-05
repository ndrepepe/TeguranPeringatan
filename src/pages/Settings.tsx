"use client";

import { TemplateEditor } from "@/components/TemplateEditor";
import { LetterType } from "@/types/letter";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function Settings() {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Pengaturan Template Surat</CardTitle>
          <CardDescription>Kelola template HTML untuk berbagai jenis surat.</CardDescription>
        </CardHeader>
        <CardContent>
          <TemplateEditor />
        </CardContent>
      </Card>
    </div>
  );
}