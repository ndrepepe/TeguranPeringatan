import { useEffect, useState } from "react";
import { useSupabase } from "@/integrations/supabase/supabaseContext";
import { Letter } from "@/types/letter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LetterTable } from "@/components/LetterTable";
import { toast } from "sonner";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar as CalendarIcon } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { generatePdfFromTemplate } from "@/utils/pdfGenerator";

const Index = () => {
  const { supabase } = useSupabase();
  const [letters, setLetters] = useState<Letter[]>([]);
  const [filteredLetters, setFilteredLetters] = useState<Letter[]>([]);
  const [filters, setFilters] = useState({
    department: "",
    letterType: "",
    dateIssuedStart: undefined as Date | undefined,
    dateIssuedEnd: undefined as Date | undefined,
    endDateStart: undefined as Date | undefined,
    endDateEnd: undefined as Date | undefined,
  });

  const [departments, setDepartments] = useState<string[]>([]);
  const [letterTypes, setLetterTypes] = useState<string[]>([]);

  const fetchLetters = async () => {
    const { data, error } = await supabase.from("letters").select("*").order("created_at", { ascending: false });
    if (error) {
      toast.error("Gagal mengambil data surat");
      console.error(error);
    } else {
      setLetters(data as Letter[]);
    }
  };

  useEffect(() => {
    fetchLetters();
  }, []);

  useEffect(() => {
    if (letters.length > 0) {
      const uniqueDepartments = [...new Set(letters.map((l) => l.department).filter(Boolean))];
      const uniqueLetterTypes = [...new Set(letters.map((l) => l.letterType).filter(Boolean))];
      setDepartments(uniqueDepartments);
      setLetterTypes(uniqueLetterTypes);
    }
  }, [letters]);

  useEffect(() => {
    let tempLetters = [...letters];

    if (filters.department) {
      tempLetters = tempLetters.filter((l) => l.department === filters.department);
    }
    if (filters.letterType) {
      tempLetters = tempLetters.filter((l) => l.letterType === filters.letterType);
    }
    if (filters.dateIssuedStart) {
      tempLetters = tempLetters.filter((l) => l.dateIssued && new Date(l.dateIssued) >= filters.dateIssuedStart!);
    }
    if (filters.dateIssuedEnd) {
      const endDate = new Date(filters.dateIssuedEnd);
      endDate.setHours(23, 59, 59, 999);
      tempLetters = tempLetters.filter((l) => l.dateIssued && new Date(l.dateIssued) <= endDate);
    }
    if (filters.endDateStart) {
      tempLetters = tempLetters.filter((l) => l.endDate && new Date(l.endDate) >= filters.endDateStart!);
    }
    if (filters.endDateEnd) {
      const endDate = new Date(filters.endDateEnd);
      endDate.setHours(23, 59, 59, 999);
      tempLetters = tempLetters.filter((l) => l.endDate && new Date(l.endDate) <= endDate);
    }

    setFilteredLetters(tempLetters);
  }, [filters, letters]);

  const handleDeleteLetter = async (id: string) => {
    const { error } = await supabase.from("letters").delete().eq("id", id);
    if (error) {
      toast.error("Gagal menghapus surat");
    } else {
      toast.success("Surat berhasil dihapus");
      fetchLetters();
    }
  };

  const handleGeneratePdf = async (letter: Letter) => {
    const { data: templateData, error: templateError } = await supabase
      .from("letter_templates")
      .select("template_html")
      .eq("letter_type", letter.letterType)
      .single();

    if (templateError || !templateData) {
      toast.error(`Gagal menemukan template untuk ${letter.letterType}.`);
      console.error("Template error:", templateError);
      return;
    }

    generatePdfFromTemplate(letter, templateData.template_html);
  };

  const handleFilterChange = (filterName: string, value: any) => {
    setFilters((prev) => ({ ...prev, [filterName]: value }));
  };

  const resetFilters = () => {
    setFilters({
      department: "",
      letterType: "",
      dateIssuedStart: undefined,
      dateIssuedEnd: undefined,
      endDateStart: undefined,
      endDateEnd: undefined,
    });
  };

  return (
    <div className="space-y-4 p-4">
      <Card>
        <CardHeader>
          <CardTitle>Filter Surat</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="department">Departemen</Label>
              <Select
                value={filters.department}
                onValueChange={(value) => handleFilterChange("department", value === "all" ? "" : value)}
              >
                <SelectTrigger id="department">
                  <SelectValue placeholder="Pilih Departemen" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Departemen</SelectItem>
                  {departments.map((dept) => (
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
                value={filters.letterType}
                onValueChange={(value) => handleFilterChange("letterType", value === "all" ? "" : value)}
              >
                <SelectTrigger id="letterType">
                  <SelectValue placeholder="Pilih Jenis Surat" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Semua Jenis</SelectItem>
                  {letterTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Tanggal Dikeluarkan</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.dateIssuedStart && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateIssuedStart ? format(filters.dateIssuedStart, "dd-MM-yyyy") : <span>Dari</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateIssuedStart}
                      onSelect={(date) => handleFilterChange("dateIssuedStart", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.dateIssuedEnd && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateIssuedEnd ? format(filters.dateIssuedEnd, "dd-MM-yyyy") : <span>Sampai</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.dateIssuedEnd}
                      onSelect={(date) => handleFilterChange("dateIssuedEnd", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Tanggal Selesai</Label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.endDateStart && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.endDateStart ? format(filters.endDateStart, "dd-MM-yyyy") : <span>Dari</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.endDateStart}
                      onSelect={(date) => handleFilterChange("endDateStart", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !filters.endDateEnd && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.endDateEnd ? format(filters.endDateEnd, "dd-MM-yyyy") : <span>Sampai</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0">
                    <Calendar
                      mode="single"
                      selected={filters.endDateEnd}
                      onSelect={(date) => handleFilterChange("endDateEnd", date)}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <Button onClick={resetFilters} variant="outline">
              Reset Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Daftar Surat</CardTitle>
        </CardHeader>
        <CardContent>
          <LetterTable
            letters={filteredLetters}
            onDeleteLetter={handleDeleteLetter}
            onGeneratePdf={handleGeneratePdf}
          />
        </CardContent>
      </Card>
    </div>
  );
};

export default Index;