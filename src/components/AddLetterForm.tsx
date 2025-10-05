"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { LetterType, LetterLevel, Department, ValidityPeriod } from "@/types/letter";
import { letterSchema, calculateEndDate } from "@/utils/letterUtils";
import { useEffect } from "react";
import { useSupabase } from "@/integrations/supabase/supabaseContext";
import { toast } from "sonner";
import { camelToSnakeCase } from "@/lib/utils";

interface AddLetterFormProps {
  onLetterAdded: () => void;
}

export function AddLetterForm({ onLetterAdded }: AddLetterFormProps) {
  const { supabase } = useSupabase();
  const form = useForm<z.infer<typeof letterSchema>>({
    resolver: zodResolver(letterSchema),
    defaultValues: {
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
    },
  });

  const selectedLetterType = form.watch("letterType");
  const dateIssued = form.watch("dateIssued");

  // Reset 'Tingkatan' saat 'Jenis Surat' berubah
  useEffect(() => {
    form.resetField("level");
  }, [selectedLetterType, form]);

  // Atur 'Masa Berlaku' dan 'Tanggal Selesai' secara otomatis
  useEffect(() => {
    let newValidityPeriod: ValidityPeriod | null = null;

    if (selectedLetterType === LetterType.REPRIMAND) {
      newValidityPeriod = ValidityPeriod.THREE_MONTHS;
    } else if (selectedLetterType === LetterType.WARNING) {
      newValidityPeriod = ValidityPeriod.SIX_MONTHS;
    }

    if (newValidityPeriod) {
      form.setValue("validityPeriod", newValidityPeriod);
      if (dateIssued) {
        const newEndDate = calculateEndDate(dateIssued, newValidityPeriod);
        form.setValue("endDate", newEndDate);
      } else {
        form.setValue("endDate", ""); // Kosongkan jika tanggal dikeluarkan tidak ada
      }
    } else {
      // Reset jika jenis surat tidak cocok
      form.setValue("validityPeriod", undefined);
      form.setValue("endDate", "");
    }
  }, [selectedLetterType, dateIssued, form]);

  const getFilteredLevels = () => {
    if (selectedLetterType === LetterType.WARNING) {
      return [LetterLevel.WARNING_1, LetterLevel.WARNING_2, LetterLevel.WARNING_3];
    }
    if (selectedLetterType === LetterType.REPRIMAND) {
      return [LetterLevel.REPRIMAND_1, LetterLevel.REPRIMAND_2, LetterLevel.REPRIMAND_3];
    }
    return [];
  };

  const filteredLevels = getFilteredLevels();

  async function onSubmit(values: z.infer<typeof letterSchema>) {
    const letterData = camelToSnakeCase(values);
    const { error } = await supabase.from("letters").insert([letterData]);

    if (error) {
      toast.error("Gagal menambahkan surat: " + error.message);
    } else {
      toast.success("Surat berhasil ditambahkan");
      form.reset();
      onLetterAdded();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="letterNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nomer Surat</FormLabel>
              <FormControl>
                <Input placeholder="Contoh: 001/SP/HRD-GA/I/2024" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="employeeName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Karyawan</FormLabel>
              <FormControl>
                <Input placeholder="Nama lengkap karyawan" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="employeeId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>ID Karyawan (NIK)</FormLabel>
              <FormControl>
                <Input placeholder="ID Karyawan / NIK" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="position"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Jabatan</FormLabel>
              <FormControl>
                <Input placeholder="Jabatan karyawan" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="department"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Departemen</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih departemen karyawan" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(Department).map((dept) => (
                    <SelectItem key={dept} value={dept}>
                      {dept}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="letterType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Jenis Surat</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih jenis surat" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value={LetterType.WARNING}>Surat Peringatan</SelectItem>
                  <SelectItem value={LetterType.REPRIMAND}>Surat Teguran</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {selectedLetterType === LetterType.WARNING && (
          <>
            <FormField
              control={form.control}
              name="basis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dasar Pelanggaran</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Contoh: Peraturan Perusahaan Pasal 10 Ayat 2..." {...field} value={field.value || ''} />
                  </FormControl>
                  <FormDescription>Dasar hukum atau peraturan yang dilanggar.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="superiorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Atasan</FormLabel>
                  <FormControl>
                    <Input placeholder="Masukkan nama atasan yang menandatangani" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="superiorPosition"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jabatan Atasan</FormLabel>
                  <FormControl>
                    <Input placeholder="Masukkan jabatan atasan" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Lokasi Dibuat</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: Jakarta" {...field} value={field.value || ''} />
                  </FormControl>
                  <FormDescription>Kota tempat surat ini diterbitkan.</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </>
        )}

        <FormField
          control={form.control}
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tingkatan</FormLabel>
              <Select onValueChange={field.onChange} value={field.value || ""}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tingkatan surat" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {filteredLevels.map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="reason"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Alasan</FormLabel>
              <FormControl>
                <Textarea placeholder="Alasan dikeluarkannya surat" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateIssued"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Dikeluarkan</FormLabel>
              <FormControl>
                <Input type="date" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="validityPeriod"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Masa Berlaku</FormLabel>
              <FormControl>
                <Input {...field} value={field.value || ''} disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="endDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Selesai</FormLabel>
              <FormControl>
                <Input type="date" {...field} disabled />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="w-full">
          Tambahkan Surat
        </Button>
      </form>
    </Form>
  );
}