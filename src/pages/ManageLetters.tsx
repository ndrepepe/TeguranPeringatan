"use client";

import { AddLetterDialog } from "@/components/AddLetterDialog";
import { ImportExport } from "@/components/ImportExport";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

export default function ManageLettersPage() {
  const navigate = useNavigate();

  const handleSuccess = () => {
    // Kembali ke halaman utama setelah berhasil menambahkan atau mengimpor
    navigate("/");
  };

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-4">Tambah dan Impor Surat</h1>
      <p className="mb-6 text-muted-foreground">
        Gunakan opsi di bawah ini untuk menambahkan satu surat baru atau mengimpor beberapa surat sekaligus dari file Excel.
      </p>
      <div className="grid md:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Tambah Surat Baru</CardTitle>
            <CardDescription>
              Klik tombol di bawah untuk membuka formulir dan menambahkan satu surat secara manual.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddLetterDialog onLetterAdded={handleSuccess} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Impor dari Excel</CardTitle>
            <CardDescription>
              Gunakan fitur ini untuk mengunggah dan menambahkan beberapa surat sekaligus dari file Excel.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ImportExport onLettersImported={handleSuccess} />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}