"use client";

import { useMemo } from "react";
import Papa from "papaparse";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileSpreadsheet, AlertCircle } from "lucide-react";

interface CSVPreviewProps {
  content: string;
  filename: string;
}

const MAX_ROWS = 100;

export const CSVPreview = ({ content, filename }: CSVPreviewProps) => {
  const { data, headers, errors } = useMemo(() => {
    const results = Papa.parse(content.trim(), {
      header: true,
      skipEmptyLines: 'greedy', // Better at ignoring trailing "ghost" rows
      dynamicTyping: true,
      // This cleans the header names as they are parsed
      transformHeader: (header) => header.trim(), 
    });

    // Filter out "junk" headers (like _1_2_3... or empty strings)
    const allHeaders = results.data.length > 0 ? Object.keys(results.data[0] as object) : [];
    
    const validHeaders = allHeaders.filter(header => {
      const isJunk = header.startsWith('_') || header === "" || !header;
      return !isJunk;
    });

    return {
      data: results.data,
      errors: results.errors,
      headers: validHeaders
    };
  }, [content]);

  if (errors.length > 0 && data.length === 0) {
    return (
      <div className="p-4 border border-red-900/50 bg-red-900/10 text-red-400 rounded-lg">
        Failed to parse CSV data. It might be corrupted or incorrectly formatted.
      </div>
    );
  }

  const totalRows = data.length;
  const displayData = data.slice(0, MAX_ROWS);
  const hasMoreRows = totalRows > MAX_ROWS;

  return (
    <div className="w-full border border-zinc-800 rounded-xl bg-zinc-950/50 overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/50">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
          <span className="text-sm font-mono text-zinc-300">{filename}</span>
          <span className="text-xs text-zinc-500 ml-2">
            ({totalRows} rows total{hasMoreRows ? `, showing first ${MAX_ROWS}` : ''})
          </span>
        </div>
      </div>

      <div className="overflow-x-auto max-h-[800px] overflow-y-auto custom-scrollbar">
        <Table>
          <TableHeader className="bg-zinc-900/80 sticky top-0 z-10">
            <TableRow className="border-b border-zinc-800 hover:bg-transparent">
              {headers.map((header) => (
                <TableHead 
                  key={header} 
                  className="text-zinc-400 font-bold uppercase text-[10px] tracking-wider whitespace-nowrap"
                >
                  {header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayData.map((row: any, index: number) => (
              <TableRow 
                key={index} 
                className="border-b border-zinc-800/50 hover:bg-zinc-800/30 transition-colors"
              >
                {headers.map((header) => (
                  <TableCell 
                    key={`${index}-${header}`} 
                    className="text-sm text-zinc-300 font-mono py-2 whitespace-nowrap"
                  >
                    {row[header]?.toString() || ""}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      
      {hasMoreRows && (
        <div className="px-4 py-3 bg-zinc-900/30 border-t border-zinc-800 flex items-center justify-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-500" />
          <p className="text-xs font-mono text-zinc-400">
            Showing {MAX_ROWS} of {totalRows} rows. Download to view all data.
          </p>
        </div>
      )}
      
      {data.length === 0 && (
        <div className="py-20 text-center text-zinc-500 text-sm">
          This CSV file appears to be empty.
        </div>
      )}
    </div>
  );
};