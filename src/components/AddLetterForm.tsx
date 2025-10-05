"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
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
import { toast } from "sonner";
import { Department, LetterType, LetterLevel, ValidityPeriod } from "@/types/letter";
import { supabase } from "@/integrations/supabase/client";
import { camelToSnakeCase } from "@/lib/utils";
import { calculateEndDate } from "@/utils/letterUtils";

const formSchema = z.object({
  letterNumber: z.string().min(1, "Nomor surat harus diisi."),
  employeeName: z.string().min(1, "Nama karyawan harus diisi."),
  employeeId: z.string().min(1, "ID karyawan harus diisi."),
  position: z.string().min(1, "Jabatan harus diisi."),
  department: z.nativeEnum(Department),
  letterType: z.nativeEnum(LetterType),
  level: z.nativeEnum(LetterLevel),
  reason: z.string().min(1, "Alasan harus diisi."),
  dateIssued: z.string().min(1, "Tanggal dikeluarkan harus diisi."),
  validityPeriod: z.nativeEnum(ValidityPeriod),
  endDate: z.string().min(1, "Tanggal selesai harus diisi."),
  basis: z.string().optional(),
  considerations: z.string().optional(),
  superiorName: z.string().optional(),
  superiorPosition: z.string().optional(),
  location: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface AddLetterFormProps {
  onLetterAdded: () => void;
}

export function AddLetterForm({ onLetterAdded }: AddLetterFormProps) {
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      letterNumber: "",
      employeeName: "",
      employeeId: "",
      position: "",
      reason: "",
      dateIssued: "",
      endDate: "",
      basis: "",
      considerations: "",
      superiorName: "",
      superiorPosition: "",
      location: "",
    },
  });

  const letterType = form.watch("letterType");
  const dateIssued = form.watch("dateIssued");
  const validityPeriod = form.watch("validityPeriod");

  useEffect(() => {
    form.resetField("level", { defaultValue: undefined });

    if (letterType === LetterType.REPRIMAND) {
      form.setValue("validityPeriod", ValidityPeriod.THREE_MONTHS);
    } else if (letterType === LetterType.WARNING) {
      form.setValue("validityPeriod", ValidityPeriod.SIX_MONTHS);
    } else {
      form.resetField("validityPeriod", { defaultValue: undefined });
    }
  }, [letterType, form]);

  useEffect(() => {
    if (dateIssued && validityPeriod) {
      const endDate = calculateEndDate(dateIssued, validityPeriod);
      form.setValue("endDate", endDate, { shouldValidate: true });
    } else {
      form.setValue("endDate", "", { shouldValidate: true });
    }
  }, [dateIssued, validityPeriod, form]);

  const getLevelOptions = () => {
    if (letterType === LetterType.REPRIMAND) {
      return [LetterLevel.REPRIMAND_1, LetterLevel.REPRIMAND_2];
    }
    if (letterType === LetterType.WARNING) {
      return [LetterLevel.WARNING_1, LetterLevel.WARNING_2, LetterLevel.WARNING_3];
    }
    return [];
  };

  async function onSubmit(values: FormValues) {
    const snakeCaseValues = camelToSnakeCase(values);
    const { error } = await supabase.from("letters").insert([snakeCaseValues]);

    if (error) {
      toast.error(`Gagal menambahkan surat: ${error.message}`);
    } else {
      toast.success("Surat berhasil ditambahkan!");
      form.reset();
      onLetterAdded();
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left Column */}
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="letterNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nomor Surat</FormLabel>
                  <FormControl>
                    <Input placeholder="Contoh: 001/SP/HRD/I/2024" {...field} />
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
                  <FormLabel>ID Karyawan</FormLabel>
                  <FormControl>
                    <Input placeholder="ID atau NIK karyawan" {...field} />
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
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih departemen" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(Department).map((dept) => (
                        <SelectItem key={dept} value={dept}>{dept}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="basis"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Dasar</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Dasar pembuatan surat (opsional)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="considerations"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Menimbang dan Mengingat</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Poin-poin pertimbangan (opsional)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          {/* Right Column */}
          <div className="space-y-4">
            <FormField
              control={form.control}
              name="letterType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Jenis Surat</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih jenis surat" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(LetterType).map((type) => (
                        <SelectItem key={type} value={type}>{type}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="level"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tingkatan</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={!letterType}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder={!letterType ? "Pilih jenis surat dulu" : "Pilih tingkatan"} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {getLevelOptions().map((level) => (
                        <SelectItem key={level} value={level}>{level}</SelectItem>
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
                    <Textarea
                      placeholder="Alasan dikeluarkannya surat"
                      {...field}
                    />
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
                    <Input {...field} disabled placeholder="Otomatis terisi" />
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
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-4 border-t">
           <FormField
              control={form.control}
              name="superiorName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Atasan</FormLabel>
                  <FormControl>
                    <Input placeholder="Nama atasan (opsional)" {...field} />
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
                    <Input placeholder="Jabatan atasan (opsional)" {...field} />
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
                    <Input placeholder="Lokasi pembuatan surat (opsional)" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
        </div>

        <Button type="submit">Simpan Surat</Button>
      </form>
    </Form>
  );
}