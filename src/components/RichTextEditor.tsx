"use client";

import React, { forwardRef } from 'react';
import ReactQuill, { Quill } from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import QuillBetterTable from 'quill-better-table';
import 'quill-better-table/dist/quill-better-table.css'; // Import CSS untuk tabel

// Daftarkan modul tabel ke Quill
Quill.register({
  'modules/better-table': QuillBetterTable
}, true);

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
}

const RichTextEditor = forwardRef<ReactQuill, RichTextEditorProps>(
  ({ value, onChange }, ref) => {
    const modules = {
      toolbar: [
        [{ 'header': [1, 2, false] }],
        ['bold', 'italic', 'underline', 'strike', 'blockquote'],
        [{ 'list': 'ordered' }, { 'list': 'bullet' }],
        [{ 'indent': '-1' }, { 'indent': '+1' }],
        ['link', 'image'],
        ['table'], // Menambahkan tombol tabel ke toolbar
        ['clean']
      ],
      // Menghapus 'table: true' untuk menghindari konflik dengan 'better-table'
      'better-table': {
        operationMenu: {
          items: {
            unmergeCells: {
              text: 'Pisahkan Sel',
            },
            mergeCells: {
              text: 'Gabungkan Sel',
            },
            addRowBelow: {
              text: 'Tambah Baris Bawah',
            },
            addRowAbove: {
              text: 'Tambah Baris Atas',
            },
            addColumnRight: {
              text: 'Tambah Kolom Kanan',
            },
            addColumnLeft: {
              text: 'Tambah Kolom Kiri',
            },
            deleteRow: {
              text: 'Hapus Baris',
            },
            deleteColumn: {
              text: 'Hapus Kolom',
            },
            deleteTable: {
              text: 'Hapus Tabel',
            },
          },
        },
      },
      keyboard: {
        bindings: QuillBetterTable.keyboardBindings
      }
    };

    const formats = [
      'header',
      'bold', 'italic', 'underline', 'strike', 'blockquote',
      'list', 'bullet', 'indent',
      'link', 'image',
      'table', 'table-row', 'table-cell', 'table-col' // Menambahkan format tabel
    ];

    return (
      <div className="bg-background text-foreground">
        <ReactQuill
          ref={ref}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={formats}
        />
      </div>
    );
  }
);

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;