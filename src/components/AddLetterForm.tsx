"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Department, LetterType, LetterLevel, ValidityPeriod } from "@/types/letter";
import { supabase } from "@/integrations/supabase/client";
import { calculateEndDate } from "@/utils/letterUtils";

interface AddLetterFormProps {
  onLetterAdded?: () => void;
}

export function AddLetterForm({ onLetterAdded }: AddLetterFormProps) {
  const [formData, setFormData] = useState({
    letterNumber: "",
    employeeName: "",
    employeeId: "",
    position: "",
    department: Department.HR,
    letterType: LetterType.Keterangan,
    level: LetterLevel.Normal,
    reason: "",
    dateIssued: new Date(),
    validityPeriod: ValidityPeriod.Unlimited,
    endDate: "",
    basis: "",
    considerations: "",
    superiorName: "",
    superiorPosition: "",
    location: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({ ...prev, [id]: value }));
  };

  const handleSelectChange = (id: string, value: string) => {
    setFormData((prev) => {
      const newState = { ...prev, [id]: value };
      if (id === "dateIssued" || id === "validityPeriod") {
        const issuedDate = id === "dateIssued" ? value : format(prev.dateIssued, "yyyy-MM-dd");
        const period = id === "validityPeriod" ? value : prev.validityPeriod;
        newState.endDate = calculateEndDate(issuedDate, period);
      }
      return newState;
    });
  };

  const handleDateChange = (date: Date | undefined) => {
    if (date) {
      setFormData((prev) => {
        const formattedDate = format(date, "yyyy-MM-dd");
        const newEndDate = calculateEndDate(formattedDate, prev.validityPeriod);
        return { ...prev, dateIssued: date, endDate: newEndDate };
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { dateIssued, ...rest } = formData;
    const formattedDateIssued = format(dateIssued, "yyyy-MM-dd");

    const { error } = await supabase.from("letters").insert({
      ...rest,
      dateIssued: formattedDateIssued,
      created_at: new Date().toISOString(), // Ensure created_at is set
    });

    if (error) {
      toast.error(`Gagal menambahkan surat: ${error.message}`);
    } else {
      toast.success("Surat berhasil ditambahkan!");
      setFormData({
        letterNumber: "",
        employeeName: "",
        employeeId: "",
        position: "",
        department: Department.HR,
        letterType: LetterType.Keterangan,
        level: LetterLevel.Normal,
        reason: "",
        dateIssued: new Date(),
        validityPeriod: ValidityPeriod.Unlimited,
        endDate: "",
        basis: "",
        considerations: "",
        superiorName: "",
        superiorPosition: "",
        location: "",
      });
      onLetterAdded?.();
    }
    setLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="letterNumber">Nomor Surat</Label>
          <Input id="letterNumber" value={formData.letterNumber} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="employeeName">Nama Karyawan</Label>
          <Input id="employeeName" value={formData.employeeName} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="employeeId">ID Karyawan</Label>
          <Input id="employeeId" value={formData.employeeId} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="position">Jabatan</Label>
          <Input id="position" value={formData.position} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="department">Departemen</Label>
          <Select
            value={formData.department}
            onValueChange={(value: Department) => handleSelectChange("department", value)}
          >
            <SelectTrigger id="department">
              <SelectValue placeholder="Pilih departemen" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(Department).map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="letterType">Jenis Surat</Label>
          <Select
            value={formData.letterType}
            onValueChange={(value: LetterType) => handleSelectChange("letterType", value)}
          >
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
          <Label htmlFor="level">Tingkatan</Label>
          <Select
            value={formData.level}
            onValueChange={(value: LetterLevel) => handleSelectChange("level", value)}
          >
            <SelectTrigger id="level">
              <SelectValue placeholder="Pilih tingkatan" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(LetterLevel).map((level) => (
                <SelectItem key={level} value={level}>
                  {level}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="reason">Alasan</Label>
          <Input id="reason" value={formData.reason} onChange={handleChange} required />
        </div>
        <div>
          <Label htmlFor="dateIssued">Tanggal Dikeluarkan</Label>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                variant={"outline"}
                className={cn(
                  "w-full justify-start text-left font-normal",
                  !formData.dateIssued && "text-muted-foreground"
                )}
              >
                <CalendarIcon className="mr-2 h-4 w-4" />
                {formData.dateIssued ? format(formData.dateIssued, "PPP") : <span>Pilih tanggal</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0">
              <Calendar
                mode="single"
                selected={formData.dateIssued}
                onSelect={handleDateChange}
                initialFocus
              />
            </PopoverContent>
          </Popover>
        </div>
        <div>
          <Label htmlFor="validityPeriod">Masa Berlaku</Label>
          <Select
            value={formData.validityPeriod}
            onValueChange={(value: ValidityPeriod) => handleSelectChange("validityPeriod", value)}
          >
            <SelectTrigger id="validityPeriod">
              <SelectValue placeholder="Pilih masa berlaku" />
            </SelectTrigger>
            <SelectContent>
              {Object.values(ValidityPeriod).map((period) => (
                <SelectItem key={period} value={period}>
                  {period}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="endDate">Tanggal Berakhir</Label>
          <Input id="endDate" value={formData.endDate} readOnly disabled />
        </div>
        <div>
          <Label htmlFor="basis">Dasar</Label>
          <Textarea id="basis" value={formData.basis} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="considerations">Menimbang dan Mengingat</Label>
          <Textarea id="considerations" value={formData.considerations} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="superiorName">Nama Atasan</Label>
          <Input id="superiorName" value={formData.superiorName} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="superiorPosition">Jabatan Atasan</Label>
          <Input id="superiorPosition" value={formData.superiorPosition} onChange={handleChange} />
        </div>
        <div>
          <Label htmlFor="location">Lokasi Dibuat</Label>
          <Input id="location" value={formData.location} onChange={handleChange} />
        </div>
      </div>
      <Button type="submit" disabled={loading}>
        {loading ? "Menambahkan..." : "Tambah Surat"}
      </Button>
    </form>
  );
}