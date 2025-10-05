import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Letter, LetterType, LetterLevel, ValidityPeriod, Department } from "@/types/letter";
import { toast } from "sonner";
import { addMonths, parseISO, format } from "date-fns";

const formSchema = z.object({
  letterNumber: z.string().min(1, {
    message: "Nomer surat tidak boleh kosong.",
  }),
  employeeName: z.string().min(2, {
    message: "Nama karyawan harus minimal 2 karakter.",
  }),
  employeeId: z.string().min(1, {
    message: "ID karyawan tidak boleh kosong.",
  }),
  position: z.string().min(2, {
    message: "Jabatan harus minimal 2 karakter.",
  }),
  department: z.nativeEnum(Department, {
    message: "Pilih departemen.",
  }),
  letterType: z.nativeEnum(LetterType, {
    message: "Pilih jenis surat.",
  }),
  level: z.nativeEnum(LetterLevel, {
    message: "Pilih tingkatan surat.",
  }),
  reason: z.string().min(10, {
    message: "Alasan harus minimal 10 karakter.",
  }),
  dateIssued: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Format tanggal harus YYYY-MM-DD.",
  }),
  validityPeriod: z.nativeEnum(ValidityPeriod, {
    message: "Pilih masa berlaku surat.",
  }),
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
      dateIssued: new Date().toISOString().split("T")[0],
      validityPeriod: ValidityPeriod.THREE_MONTHS,
    },
  });

  const letterType = form.watch("letterType");
  const validityPeriod = form.watch("validityPeriod");

  React.useEffect(() => {
    if (letterType === LetterType.WARNING) {
      const currentLevel = form.getValues("level");
      if (currentLevel !== LetterLevel.WARNING_1 && currentLevel !== LetterLevel.WARNING_2) {
        form.setValue("level", LetterLevel.WARNING_1);
      }
      if (validityPeriod !== ValidityPeriod.THREE_MONTHS) {
        form.setValue("validityPeriod", ValidityPeriod.THREE_MONTHS);
      }
    } else if (letterType === LetterType.REPRIMAND) {
      const currentLevel = form.getValues("level");
      if (currentLevel !== LetterLevel.REPRIMAND_1 && currentLevel !== LetterLevel.REPRIMAND_2 && currentLevel !== LetterLevel.REPRIMAND_3) {
        form.setValue("level", LetterLevel.REPRIMAND_1);
      }
      if (validityPeriod !== ValidityPeriod.SIX_MONTHS) {
        form.setValue("validityPeriod", ValidityPeriod.SIX_MONTHS);
      }
    }
  }, [letterType, form, validityPeriod]);

  const getLevelOptions = () => {
    if (letterType === LetterType.WARNING) {
      return [LetterLevel.WARNING_1, LetterLevel.WARNING_2];
    } else if (letterType === LetterType.REPRIMAND) {
      return [LetterLevel.REPRIMAND_1, LetterLevel.REPRIMAND_2, LetterLevel.REPRIMAND_3];
    }
    return [];
  };

  const calculateEndDate = (dateIssued: string, period: ValidityPeriod): string => {
    const startDate = parseISO(dateIssued);
    let monthsToAdd = 0;
    switch (period) {
      case ValidityPeriod.ONE_MONTH:
        monthsToAdd = 1;
        break;
      case ValidityPeriod.THREE_MONTHS:
        monthsToAdd = 3;
        break;
      case ValidityPeriod.SIX_MONTHS:
        monthsToAdd = 6;
        break;
      case ValidityPeriod.ONE_YEAR:
        monthsToAdd = 12;
        break;
      default:
        monthsToAdd = 0;
    }
    const endDate = addMonths(startDate, monthsToAdd);
    return format(endDate, 'yyyy-MM-dd');
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    const calculatedEndDate = calculateEndDate(values.dateIssued, values.validityPeriod);

    const newLetter: Letter = {
      id: crypto.randomUUID(),
      letterNumber: values.letterNumber,
      employeeName: values.employeeName,
      employeeId: values.employeeId,
      position: values.position,
      department: values.department,
      letterType: values.letterType,
      level: values.level,
      reason: values.reason,
      dateIssued: values.dateIssued,
      validityPeriod: values.validityPeriod,
      endDate: calculatedEndDate,
    };
    onAddLetter(newLetter);
    form.reset({
      ...form.getValues(),
      letterNumber: "",
      employeeName: "",
      employeeId: "",
      position: "",
      reason: "",
      dateIssued: new Date().toISOString().split("T")[0],
    });
    toast.success("Surat berhasil ditambahkan!");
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
                <Input placeholder="Masukkan nomer surat" {...field} />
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
                <Input placeholder="Masukkan nama karyawan" {...field} />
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
                <Input placeholder="Masukkan ID karyawan" {...field} />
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
                <Input placeholder="Masukkan jabatan karyawan" {...field} />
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
              <FormLabel>Tingkatan Surat</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih tingkatan surat" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {getLevelOptions().map((level) => (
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
                <Textarea
                  placeholder="Jelaskan alasan teguran/peringatan"
                  className="resize-y"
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
              <FormLabel>Masa Berlaku Surat</FormLabel>
              <Select onValueChange={field.onChange} value={field.value} disabled>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih masa berlaku surat" />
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
        <Button type="submit" className="w-full">
          Tambahkan Surat
        </Button>
      </form>
    </Form>
  );
}