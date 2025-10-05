import { Letter } from "@/types/letter";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";
import html2pdf from "html2pdf.js";
import { toast } from "sonner"; // Import toast for error reporting

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  try {
    return format(parseISO(dateString), "d MMMM yyyy", { locale: id });
  } catch (error) {
    return dateString;
  }
};

export const generatePdfFromTemplate = (letter: Letter, templateHtml: string) => {
  try {
    let processedHtml = templateHtml;

    const levelText = letter.level.replace('Peringatan ', '').replace('Teguran ', '');
    const levelNumber = levelText.replace('I', '1').replace('II', '2').replace('III', '3');

    const placeholders = {
      "{{letterNumber}}": letter.letterNumber,
      "{{employeeName}}": letter.employeeName,
      "{{employeeId}}": letter.employeeId,
      "{{position}}": letter.position,
      "{{department}}": letter.department,
      "{{level}}": levelText,
      "{{levelNumber}}": levelNumber,
      "{{reason}}": letter.reason,
      "{{dateIssued}}": formatDate(letter.dateIssued),
      "{{validityPeriod}}": letter.validityPeriod,
      "{{endDate}}": formatDate(letter.endDate),
      "{{basis}}": letter.basis || "",
      "{{considerations}}": letter.considerations || "",
      "{{superiorName}}": letter.superiorName || "",
      "{{superiorPosition}}": letter.superiorPosition || "",
      "{{location}}": letter.location || "",
    };

    for (const [key, value] of Object.entries(placeholders)) {
      processedHtml = processedHtml.replace(new RegExp(key, "g"), value);
    }

    const element = document.createElement("div");
    element.innerHTML = processedHtml;

    const opt = {
      margin: 1,
      filename: `Surat_${letter.letterType}_${letter.employeeName}.pdf`,
      image: { type: "jpeg" as "jpeg", quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: "in", format: "letter", orientation: "portrait" as "portrait" },
    };

    html2pdf().from(element).set(opt).save();
  } catch (error) {
    console.error("Error generating PDF:", error);
    let errorMessage = "Terjadi kesalahan yang tidak diketahui saat membuat PDF.";
    if (error instanceof Error) {
      errorMessage = `Gagal membuat PDF: ${error.message}`;
    } else if (typeof error === 'string') {
      errorMessage = `Gagal membuat PDF: ${error}`;
    } else if (error && typeof error === 'object' && 'message' in error && typeof (error as any).message === 'string') {
      errorMessage = `Gagal membuat PDF: ${(error as any).message}`;
    }
    toast.error(errorMessage);
    throw error; // Re-throw to be caught by handleGenerateDocument
  }
};