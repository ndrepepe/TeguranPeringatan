"use client";

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function About() {
  return (
    <div className="container mx-auto p-4">
      <Card>
        <CardHeader>
          <CardTitle>Tentang Aplikasi Manajemen Surat</CardTitle>
          <CardDescription>Informasi mengenai aplikasi ini.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-lg mb-4">
            Aplikasi ini dirancang untuk membantu Anda mengelola dan menghasilkan berbagai jenis surat dengan mudah.
            Anda dapat menambahkan detail surat, mengimpor dari Excel, mengekspor data, dan mengelola template surat.
          </p>
          <p className="text-md text-muted-foreground">
            Dibuat dengan React, TypeScript, Tailwind CSS, dan Supabase.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}