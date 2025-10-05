"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";
import { toast } from "sonner";
import { Department, LetterType, LetterLevel, ValidityPeriod } from "@/types/letter"; // Import enums
import { supabase } from "@/integrations/supabase/client";
import { calculateEndDate } from "@/utils/letterUtils";

const formSchema = z.object({
  letterNumber: z.string().min(1, "Nomor Surat wajib diisi"),
  employeeName: z.string().min(1, "Nama Karyawan wajib diisi"),
  employeeId: z.string().min(1, "ID Karyawan wajib diisi"),
  position: z.string().min(1, "Jabatan wajib diisi"),
  department: z.nativeEnum(Department, { message: "Departemen wajib diisi" }),
  letterType: z.nativeEnum(LetterType, { message: "Jenis Surat wajib diisi" }),
  level: z.nativeEnum(LetterLevel, { message: "Tingkatan wajib diisi" }),
  reason: z.string().min(1, "Alasan wajib diisi"),
  dateIssued: z.date({ required_error: "Tanggal Dikeluarkan wajib diisi" }),
  validityPeriod: z.nativeEnum(ValidityPeriod, { message: "Masa Berlaku wajib diisi" }),
  basis: z.string().optional(),
  considerations: z.string().optional(),
  superiorName: z.string().optional(),
  superiorPosition: z.string().optional(),
  location: z.string().optional(),
});

export const AddLetterForm = ({ onSave }: { onSave: () => void }) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      letterNumber: "",
      employeeName: "",
      employeeId: "",
      position: "",
      department: Department.HR, // Default value
      letterType: LetterType.Warning, // Default value
      level: LetterLevel.Level1, // Default value
      reason: "",
      dateIssued: new Date(),
      validityPeriod: ValidityPeriod.OneMonth, // Default value
      basis: "",
      considerations: "",
      superiorName: "",
      superiorPosition: "",
      location: "",
    },
  });

  const [loading, setLoading] = useState(false);

  const onSubmit = async (values: z.infer<typeof formSchema>) => {
    setLoading(true);
    const formattedDateIssued = format(values.dateIssued, "yyyy-MM-dd");
    const endDate = calculateEndDate(formattedDateIssued, values.validityPeriod);

    const { data, error } = await supabase.from("letters").insert([
      {
        letter_number: values.letterNumber,
        employee_name: values.employeeName,
        employee_id: values.employeeId,
        position: values.position,
        department: values.department,
        letter_type: values.letterType,
        level: values.level,
        reason: values.reason,
        date_issued: formattedDateIssued,
        validity_period: values.validityPeriod,
        end_date: endDate,
        basis: values.basis,
        considerations: values.considerations,
        superior_name: values.superiorName,
        superior_position: values.superiorPosition,
        location: values.location,
      },
    ]);

    if (error) {
      toast.error(`Gagal menambahkan surat: ${error.message}`);
    } else {
      toast.success("Surat berhasil ditambahkan!");
      form.reset();
      onSave();
    }
    setLoading(false);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="letterNumber"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nomor Surat</FormLabel>
              <FormControl>
                <Input {...field} />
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
                <Input {...field} />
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
                <Input {...field} />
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
                <Input {...field} />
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
                    <SelectValue placeholder="Pilih Departemen" />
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
                    <SelectValue placeholder="Pilih Jenis Surat" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {Object.values(LetterType).map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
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
          name="level"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Tingkatan</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Tingkatan" />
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
                <Textarea {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="dateIssued"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Tanggal Dikeluarkan</FormLabel>
              <Popover>
                <PopoverTrigger asChild>
                  <FormControl>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-[240px] pl-3 text-left font-normal",
                        !field.value && "text-muted-foreground"
                      )}
                    >
                      {field.value ? format(field.value, "PPP") : <span>Pilih tanggal</span>}
                      <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                    </Button>
                  </FormControl>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={field.value}
                    onSelect={field.onChange}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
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
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih Masa Berlaku" />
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
          name="basis"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Dasar</FormLabel>
              <FormControl>
                <Textarea {...field} />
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
                <Textarea {...field} />
              </FormControl>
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
                <Input {...field} />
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
                <Input {...field} />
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
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" disabled={loading}>
          {loading ? "Menambahkan..." : "Tambah Surat"}
        </Button>
      </form>
    </Form>
  );
};