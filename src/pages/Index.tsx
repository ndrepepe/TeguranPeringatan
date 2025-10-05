"use client";

import { useEffect, useState, useMemo } from "react";
import { useSupabase } from "@/integrations/supabase/supabaseContext";
import { Letter, Department, LetterType } from "@/types/letter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DataTable } from "@/components/DataTable";
import { columns } from "@/components/Columns";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Download } from "lucide-react";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import { toast } from "sonner";
import { snakeToCamelCase } from "@/lib/utils";

export default function IndexPage() {
  const { supabase } = useSupabase();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState<string>("all");
  const [letterTypeFilter, setLetterTypeFilter] = useState<string>("all");

  useEffect(() => {
    fetchLetters();
  }, []);

  const fetchLetters = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("letters")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching letters:", error);
      toast.error("Gagal memuat data surat.");
    } else if (data) {
      const camelCaseData = data.map((letter) => snakeToCamelCase<Letter>(letter));
      setLetters(camelCaseData);
    }
    setLoading(false);
  };

  const filteredLetters = useMemo(() => {
    return letters.filter((letter) => {
      const matchesSearch =
        (letter.employeeName || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (letter.letterNumber || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchesDept =
        departmentFilter === "all" || letter.department === departmentFilter;
      const matchesType =
        letterTypeFilter === "all" || letter.letterType === letterTypeFilter;
      return matchesSearch && matchesDept && matchesType;
    });
  }, [letters, searchTerm, departmentFilter, letterTypeFilter]);

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from("letters").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus surat.");
      console.error("Error deleting letter:", error);
    } else {
      toast.success("Surat berhasil dihapus.");
      fetchLetters(); // Refresh the list
    }
  };

  const handleDownloadExcel = () => {
    if (filteredLetters.length === 0) {
      toast.info("Tidak ada data untuk diunduh.");
      return;
    }

    const dataForExcel = filteredLetters.map((letter) => ({
      "Nomor Surat": letter.letterNumber,
      "Nama Karyawan": letter.employeeName,
      "ID Karyawan": letter.employeeId,
      Jabatan: letter.position,
      Departemen: letter.department,
      "Jenis Surat": letter.letterType,
      Tingkatan: letter.level,
      Alasan: letter.reason,
      "Tanggal Dikeluarkan": letter.dateIssued,
      "Masa Berlaku": letter.validityPeriod,
      "Tanggal Selesai": letter.endDate,
      "Dibuat Pada": letter.createdAt ? new Date(letter.createdAt).toLocaleDateString("id-ID") : "",
      Dasar: letter.basis || "",
      Pertimbangan: letter.considerations || "",
      "Nama Atasan": letter.superiorName || "",
      "Jabatan Atasan": letter.superiorPosition || "",
      Lokasi: letter.location || "",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataForExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Daftar Surat");

    const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });
    const data = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8",
    });

    const fileName = `Daftar_Surat_${new Date().toISOString().split("T")[0]}.xlsx`;
    saveAs(data, fileName);
    toast.success("File Excel berhasil diunduh!");
  };

  const memoizedColumns = useMemo(() => columns(handleDelete), []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div>Memuat data...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Sistem Manajemen Surat</h1>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Daftar Surat</CardTitle>
          <Button onClick={handleDownloadExcel} variant="outline" size="sm">
            <Download className="mr-2 h-4 w-4" />
            Unduh Excel
          </Button>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <Input
              placeholder="Cari berdasarkan nama atau nomor surat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-sm"
            />
            <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter Departemen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Departemen</SelectItem>
                {Object.values(Department).map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={letterTypeFilter} onValueChange={setLetterTypeFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter Jenis Surat" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Jenis</SelectItem>
                {Object.values(LetterType).map((type) => (
                  <SelectItem key={type} value={type}>
                    {type}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DataTable columns={memoizedColumns} data={filteredLetters} />
        </CardContent>
      </Card>
    </div>
  );
}