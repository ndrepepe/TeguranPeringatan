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
import { Letter, LetterType, LetterLevel, Department, ValidityPeriod } from "@/types/letter";
import { useEffect } from "react"; // Import useEffect
import { calculateEndDate } from "@/utils/letterUtils"; // Import calculateEndDate

const formSchema = z.object({
  letterNumber: z.string().min(1, "Nomer Surat wajib diisi"),
  employeeName: z.string().min(1, "Nama Karyawan wajib diisi"),
  employeeId: z.string().min(1, "ID Karyawan wajib diisi"),
  position: z.string().min(1, "Jabatan wajib diisi"),
  department: z.nativeEnum(Department, {
    message: "Departemen wajib diisi",
  }),
  letterType: z.nativeEnum(LetterType, {
    message: "Jenis Surat wajib diisi",
  }),
  level: z.nativeEnum(LetterLevel, {
    message: "Tingkatan wajib diisi",
  }),
  reason: z.string().min(1, "Alasan wajib diisi"),
  dateIssued: z.string().min(1, "Tanggal Dikeluarkan wajib diisi"),
  validityPeriod: z.nativeEnum(ValidityPeriod, {
    message: "Masa Berlaku wajib diisi",
  }),
  endDate: z.string().min(1, "Tanggal Selesai wajib diisi"),
  basis: z.string().optional(),
  considerations: z.string().optional(),
  superiorName: z.string().optional(),
});

interface LetterFormProps {
  onAddLetter: (letter: Letter) => void;
}

export function LetterForm({ onAddLetter }: LetterFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      letterNumber: "",
      employeeName: "",
      employeeId: "",
      position: "",
      department: Department.PRODUCTION,
      letterType: LetterType.WARNING,
      level: LetterLevel.WARNING_1,
      reason: "",
      dateIssued: new Date().toISOString().split('T')[0], // Default to current date
      validityPeriod: ValidityPeriod.SIX_MONTHS, // Default for Warning
      endDate: "", // Will be calculated
      basis: "",
      considerations: "",
      superiorName: "",
    },
  });

  const selectedLetterType = form.watch("letterType");
  const dateIssued = form.watch("dateIssued");
  const validityPeriod = form.watch("validityPeriod");

  // Effect to set default validity period based on letter type
  useEffect(() => {
    if (selectedLetterType === LetterType.REPRIMAND) {
      form.setValue("validityPeriod", ValidityPeriod.THREE_MONTHS);
    } else if (selectedLetterType === LetterType.WARNING) {
      form.setValue("validityPeriod", ValidityPeriod.SIX_MONTHS);
    }
  }, [selectedLetterType, form]);

  // Effect to calculate end date automatically
  useEffect(() => {
    if (dateIssued && validityPeriod) {
      const calculatedEndDate = calculateEndDate(dateIssued, validityPeriod);
      form.setValue("endDate", calculatedEndDate);
    }
  }, [dateIssued, validityPeriod, form]);

  function onSubmit(values: z.infer<typeof formSchema>) {
    onAddLetter(values as Letter);
    form.reset({
      ...form.getValues(), // Keep current values for some fields if needed, or reset completely
      letterNumber: "",
      employeeName: "",
      employeeId: "",
      position: "",
      reason: "",
      dateIssued: new Date().toISOString().split('T')[0],
      // validityPeriod and endDate will be set by effects
      basis: "",
      considerations: "",
      superiorName: "",
    });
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
                <Input placeholder="Contoh: SP/HRD/001/2023" {...field} />
              </FormControl>
              <FormDescription>Nomer unik untuk surat ini.</FormDescription>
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
                <Input placeholder="ID Karyawan" {...field} />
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
              <Select onValueChange={field.onChange} defaultValue={field.value}>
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
              <FormDescription>Pilih apakah ini surat peringatan atau teguran.</FormDescription>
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
                  <FormLabel>Dasar</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Masukkan dasar hukum atau peraturan yang melandasi surat peringatan" {...field} />
                  </FormControl>
                  <FormDescription>Dasar hukum atau peraturan yang melandasi surat peringatan.</FormDescription>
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
                    <Textarea placeholder="Masukkan pertimbangan dan hal yang diingat dalam mengeluarkan surat" {...field} />
                  </FormControl>
                  <FormDescription>Pertimbangan dan hal-hal yang diingat dalam mengeluarkan surat.</FormDescription>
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
                    <Input placeholder="Masukkan nama atasan yang mengeluarkan surat" {...field} />
                  </FormControl>
                  <FormDescription>Nama atasan yang bertanggung jawab mengeluarkan surat peringatan.</FormDescription>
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
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tingkatan surat" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(LetterLevel).map((level) => (
                    <SelectItem key={level} value={level}>
                      {level}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormDescription>Tingkatan surat (misal: Peringatan I, Teguran II).</FormDescription>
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
              <Select onValueChange={field.onChange} value={field.value}> {/* Use value instead of defaultValue */}
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih masa berlaku" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(ValidityPeriod).map((period) => (
                    <SelectItem key={period} value={period}>
                      {period}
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
          name="endDate"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tanggal Selesai</FormLabel>
              <FormControl>
                <Input type="date" {...field} disabled /> {/* Make it disabled as it's auto-calculated */}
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