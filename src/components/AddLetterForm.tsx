"use client";

import { useState } from "react";
import { useSupabase } from "@/integrations/supabase/supabaseContext";
import { Letter, Department, LetterType, LetterLevel, ValidityPeriod } from "@/types/letter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface AddLetterFormProps {
  onLetterAdded: () => void;
}

const initialFormState: Partial<Letter> = {
  letterNumber: "",
  employeeName: "",
  employeeId: "",
  position: "",
  department: undefined,
  letterType: undefined,
  level: undefined,
  reason: "",
  dateIssued: "",
  validityPeriod: undefined,
  endDate: "",
  basis: "",
  considerations: "",
  superiorName: "",
  superiorPosition: "",
  location: "",
};

const departmentOptions: Department[] = ["IT", "HR", "Finance", "Marketing", "Operations"];
const letterTypeOptions: LetterType[] = ["SP1", "SP2", "SP3", "SK1", "SK2", "SK3", "Promosi", "Demosi", "Mutasi"];
const letterLevelOptions: LetterLevel[] = ["Staff", "Supervisor", "Manager", "Director"];
const validityPeriodOptions: ValidityPeriod[] = ["1 Bulan", "3 Bulan", "6 Bulan", "1 Tahun"];

export const AddLetterForm = ({ onLetterAdded }: AddLetterFormProps) => {
  const { supabase } = useSupabase();
  const [letter, setLetter] = useState<Partial<Letter>>(initialFormState);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setLetter((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name: keyof Letter, value: string) => {
    setLetter((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from("letters").insert([letter]);

    if (error) {
      toast.error("Gagal menambahkan surat: " + error.message);
    } else {
      toast.success("Surat berhasil ditambahkan");
      setLetter(initialFormState); // Reset form after successful submission
      onLetterAdded();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label htmlFor="letterNumber">Nomor Surat</Label>
          <Input id="letterNumber" name="letterNumber" value={letter.letterNumber || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="employeeName">Nama Karyawan</Label>
          <Input id="employeeName" name="employeeName" value={letter.employeeName || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="employeeId">ID Karyawan</Label>
          <Input id="employeeId" name="employeeId" value={letter.employeeId || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="position">Jabatan</Label>
          <Input id="position" name="position" value={letter.position || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="department">Departemen</Label>
          <Select
            name="department"
            onValueChange={(value) => handleSelectChange("department", value as Department)}
            value={letter.department}
            required
          >
            <SelectTrigger id="department">
              <SelectValue placeholder="Pilih Departemen" />
            </SelectTrigger>
            <SelectContent>
              {departmentOptions.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="letterType">Jenis Surat</Label>
          <Select
            name="letterType"
            onValueChange={(value) => handleSelectChange("letterType", value as LetterType)}
            value={letter.letterType}
            required
          >
            <SelectTrigger id="letterType">
              <SelectValue placeholder="Pilih Jenis Surat" />
            </SelectTrigger>
            <SelectContent>
              {letterTypeOptions.map((type) => (
                <SelectItem key={type} value={type}>
                  {type}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="level">Level</Label>
          <Select
            name="level"
            onValueChange={(value) => handleSelectChange("level", value as LetterLevel)}
            value={letter.level}
            required
          >
            <SelectTrigger id="level">
              <SelectValue placeholder="Pilih Level" />
            </SelectTrigger>
            <SelectContent>
              {letterLevelOptions.map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="reason">Alasan</Label>
          <Input id="reason" name="reason" value={letter.reason || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="dateIssued">Tanggal Dikeluarkan</Label>
          <Input id="dateIssued" name="dateIssued" type="date" value={letter.dateIssued || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="validityPeriod">Masa Berlaku</Label>
          <Select
            name="validityPeriod"
            onValueChange={(value) => handleSelectChange("validityPeriod", value as ValidityPeriod)}
            value={letter.validityPeriod}
            required
          >
            <SelectTrigger id="validityPeriod">
              <SelectValue placeholder="Pilih Masa Berlaku" />
            </SelectTrigger>
            <SelectContent>
              {validityPeriodOptions.map((period) => (
                <SelectItem key={period} value={period}>
                  {period}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate">Tanggal Selesai</Label>
          <Input id="endDate" name="endDate" type="date" value={letter.endDate || ""} onChange={handleChange} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="basis">Dasar</Label>
          <Input id="basis" name="basis" value={letter.basis || ""} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="considerations">Pertimbangan</Label>
          <Input id="considerations" name="considerations" value={letter.considerations || ""} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="superiorName">Nama Atasan</Label>
          <Input id="superiorName" name="superiorName" value={letter.superiorName || ""} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="superiorPosition">Jabatan Atasan</Label>
          <Input id="superiorPosition" name="superiorPosition" value={letter.superiorPosition || ""} onChange={handleChange} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="location">Lokasi</Label>
          <Input id="location" name="location" value={letter.location || ""} onChange={handleChange} />
        </div>
      </div>
      <Button type="submit" className="w-full md:w-auto">
        Simpan Surat
      </Button>
    </form>
  );
};