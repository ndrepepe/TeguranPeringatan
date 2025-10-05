"use client";

import { AddLetterForm } from "@/components/AddLetterForm";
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
      <div className="grid lg:grid-cols-3 gap-8 items-start">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Tambah Surat Baru</CardTitle>
            <CardDescription>
              Isi formulir di bawah ini untuk menambahkan surat baru secara manual.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AddLetterForm onLetterAdded={handleSuccess} />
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