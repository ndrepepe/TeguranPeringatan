import { Letter, LetterType } from "@/types/letter";
import { format, parseISO } from "date-fns";
import { id } from "date-fns/locale";

const formatDate = (dateString: string) => {
  if (!dateString) return "";
  try {
    return format(parseISO(dateString), "d MMMM yyyy", { locale: id });
  } catch (error) {
    console.error("Invalid date format:", dateString);
    return dateString; // fallback to original string if parsing fails
  }
};

export const generateLetterContent = (letter: Letter): string => {
  const {
    letterNumber,
    dateIssued,
    employeeName,
    employeeId,
    position,
    department,
    letterType,
    level,
    reason,
    validityPeriod,
    endDate,
    basis,
    superiorName,
    superiorPosition,
    location,
  } = letter;

  const formattedDateIssued = formatDate(dateIssued);

  if (letterType === LetterType.WARNING) {
    const levelNumber = level.replace('Peringatan ', '');
    const companyHeader = `
PT. PENERBIT ERLANGGA
Jl. H. Baping Raya No. 100, Ciracas, Jakarta 13740
Telp: (021) 871 7006 | Fax: (021) 871 7011
Email: support@erlangga.co.id | Website: www.erlangga.co.id
_________________________________________________________________________________
`;

    const title = `
                  SURAT PERINGATAN ${level.replace('Peringatan', 'PERTAMA')} (SP-${levelNumber})
                  Nomor : ${letterNumber}
`;

    const recipientInfo = `
Diberikan kepada:
Nama\t\t: ${employeeName}
NIK\t\t: ${employeeId}
Jabatan\t\t: ${position}
Departemen\t: ${department}
`;

    const body = `
Dengan ini, Perusahaan memberikan Surat Peringatan ${level.replace('Peringatan', 'PERTAMA')} (SP-${levelNumber}) kepada Saudara/i karena telah melakukan pelanggaran berupa: ${reason}.

${basis ? `Tindakan tersebut merupakan pelanggaran terhadap ${basis}.` : ''}

Surat Peringatan ini berlaku selama ${validityPeriod} sejak tanggal diterbitkan. Apabila dalam kurun waktu tersebut Saudara/i kembali melakukan pelanggaran, maka Perusahaan akan memberikan sanksi yang lebih tegas sesuai dengan peraturan yang berlaku.

Demikian Surat Peringatan ini dibuat agar dapat menjadi perhatian dan bahan perbaikan bagi Saudara/i di kemudian hari.
`;

    const signature = `
Dibuat di\t: ${location || 'Jakarta'}
Tanggal\t\t: ${formattedDateIssued}

PT. PENERBIT ERLANGGA,



${superiorName || '[Nama Atasan]'}
${superiorPosition || '[Jabatan Atasan]'}

Tembusan:
- Arsip
`;

    return `${companyHeader}\n${title}\n${recipientInfo}\n${body}\n${signature}`;
  }

  // Format lama untuk Surat Teguran
  const header = `
Nomor: ${letterNumber}
Tanggal: ${formattedDateIssued}

Kepada Yth.
Sdr/i ${employeeName}
ID Karyawan: ${employeeId}
Jabatan: ${position}
Departemen: ${department}

Dengan hormat,
`;

  let body = `
Berdasarkan evaluasi kinerja dan catatan kehadiran/perilaku perusahaan, dengan ini kami menyampaikan Surat Teguran ${level.replace('Teguran ', '')} kepada Saudara/i ${employeeName} atas ${reason}.

Masa berlaku surat teguran ini adalah ${validityPeriod} terhitung sejak tanggal dikeluarkan, yaitu sampai dengan tanggal ${endDate}.
`;

  const footer = `
Kami berharap Saudara/i dapat memperbaiki kinerja/perilaku dan mematuhi peraturan perusahaan. Apabila tidak ada perbaikan, perusahaan akan mengambil tindakan lebih lanjut sesuai dengan peraturan yang berlaku.

Demikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.

Hormat kami,
${superiorName ? superiorName : '[Nama Perusahaan/HRD]'}
`;

  return `${header}\n${body}\n${footer}`;
};