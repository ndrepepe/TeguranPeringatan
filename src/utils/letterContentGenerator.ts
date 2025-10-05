import { Letter, LetterType } from "@/types/letter";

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
    considerations,
    superiorName,
  } = letter;

  const header = `
Nomor: ${letterNumber}
Tanggal: ${dateIssued}

Kepada Yth.
Sdr/i ${employeeName}
ID Karyawan: ${employeeId}
Jabatan: ${position}
Departemen: ${department}

Dengan hormat,
`;

  let body = "";
  if (letterType === LetterType.WARNING) {
    body = `
${basis ? `Dasar:\n${basis}\n\n` : ''}
${considerations ? `Menimbang dan Mengingat:\n${considerations}\n\n` : ''}
Berdasarkan evaluasi kinerja dan catatan kehadiran/perilaku perusahaan, dengan ini kami menyampaikan Surat Peringatan ${level.replace('Peringatan ', '')} kepada Saudara/i ${employeeName} atas ${reason}.

Masa berlaku surat peringatan ini adalah ${validityPeriod} terhitung sejak tanggal dikeluarkan, yaitu sampai dengan tanggal ${endDate}.
`;
  } else if (letterType === LetterType.REPRIMAND) {
    body = `
Berdasarkan evaluasi kinerja dan catatan kehadiran/perilaku perusahaan, dengan ini kami menyampaikan Surat Teguran ${level.replace('Teguran ', '')} kepada Saudara/i ${employeeName} atas ${reason}.

Masa berlaku surat teguran ini adalah ${validityPeriod} terhitung sejak tanggal dikeluarkan, yaitu sampai dengan tanggal ${endDate}.
`;
  }

  const footer = `
Kami berharap Saudara/i dapat memperbaiki kinerja/perilaku dan mematuhi peraturan perusahaan. Apabila tidak ada perbaikan, perusahaan akan mengambil tindakan lebih lanjut sesuai dengan peraturan yang berlaku.

Demikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.

Hormat kami,
${superiorName ? superiorName : '[Nama Perusahaan/HRD]'}
`;

  return `${header}\n${body}\n${footer}`;
};