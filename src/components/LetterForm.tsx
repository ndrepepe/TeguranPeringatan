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
import { Letter, LetterType } from "@/types/letter";
import { toast } from "sonner";

const formSchema = z.object({
  employeeName: z.string().min(2, {
    message: "Nama karyawan harus minimal 2 karakter.",
  }),
  employeeId: z.string().min(1, {
    message: "ID karyawan tidak boleh kosong.",
  }),
  letterType: z.nativeEnum(LetterType, {
    message: "Pilih jenis surat.",
  }),
  reason: z.string().min(10, {
    message: "Alasan harus minimal 10 karakter.",
  }),
  dateIssued: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, {
    message: "Format tanggal harus YYYY-MM-DD.",
  }),
});

interface LetterFormProps {
  onAddLetter: (letter: Letter) => void;
}

export function LetterForm({ onAddLetter }: LetterFormProps) {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      employeeName: "",
      employeeId: "",
      letterType: LetterType.WARNING,
      reason: "",
      dateIssued: new Date().toISOString().split("T")[0], // Default to current date
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const newLetter: Letter = {
      id: crypto.randomUUID(), // Generate a unique ID
      ...values,
    };
    onAddLetter(newLetter);
    form.reset();
    toast.success("Surat berhasil ditambahkan!");
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
                  <SelectItem value={LetterType.WARNING}>
                    {LetterType.WARNING}
                  </SelectItem>
                  <SelectItem value={LetterType.REPRIMAND}>
                    {LetterType.REPRIMAND}
                  </SelectItem>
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
        <Button type="submit" className="w-full">
          Tambahkan Surat
        </Button>
      </form>
    </Form>
  );
}