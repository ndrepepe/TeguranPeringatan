"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { AddLetterForm } from "@/components/AddLetterForm";
import { ImportExport } from "@/components/ImportExport";
import { toast } from "sonner";
import { useRouter } from "next/navigation"; // Menggunakan next/navigation untuk useRouter

export default function ManageLetters() {
  const router = useRouter();

  const handleSuccess = () => {
    toast.success("Operasi berhasil!");
    // Opsional: refresh halaman atau navigasi setelah operasi berhasil
    // router.refresh(); // Untuk Next.js App Router
    // Atau panggil fetchLetters di Index.tsx jika ManageLetters adalah bagian dari halaman Index
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">Kelola Surat</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Surat Baru</CardTitle>
            <CardDescription>Masukkan detail surat secara manual.</CardDescription>
          </CardHeader>
          <CardContent>
            <AddLetterForm onSave={handleSuccess} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Impor/Ekspor Surat</CardTitle>
            <CardDescription>Impor surat dari Excel atau ekspor data yang ada.</CardDescription>
          </CardHeader>
          <CardContent>
            <ImportExport onImportSuccess={handleSuccess} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}