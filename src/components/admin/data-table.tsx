"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type ColumnDef, type SortingState } from "@tanstack/react-table";
import { ArrowUpDown, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { Column } from "@/lib/resources";
import { cn, formatDate, humanise } from "@/lib/utils";
import { selectClass, StatusBadge } from "./bits";

export type TableRowData = { id: string; href?: string } & Record<string, unknown>;

export function DataTable({
  columns,
  rows,
  filters = [],
  onMove,
  actions,
  empty = "Nothing here yet.",
}: {
  columns: Column[];
  rows: TableRowData[];
  filters?: { key: string; label: string; options: [string, string][] }[];
  onMove?: (id: string, direction: -1 | 1) => void;
  actions?: (row: TableRowData) => React.ReactNode;
  empty?: string;
}) {
  const [search, setSearch] = useState("");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const [sorting, setSorting] = useState<SortingState>([]);
  const data = useMemo(() => rows.filter((row) => Object.entries(chosen).every(([key, value]) => !value || String(row[key] ?? "") === value)), [rows, chosen]);
  const titleKey = columns.find((c) => c.kind !== "image")?.name;

  const defs = useMemo<ColumnDef<TableRowData>[]>(
    () =>
      columns.map((column) => ({
        id: column.name,
        accessorFn: (row) => row[column.name] ?? "",
        header: column.label,
        enableSorting: column.kind !== "image",
        cell: ({ row, getValue }) => {
          const value = getValue() as string;
          if (column.kind === "image") {
            return value ? (
              <span className="relative block size-11 overflow-hidden rounded-md bg-secondary">
                <Image src={value} alt="" fill sizes="44px" className="object-contain" />
              </span>
            ) : (
              <span aria-hidden className="block size-11 rounded-md bg-secondary" />
            );
          }
          let content: React.ReactNode = value || "—";
          if (column.kind === "status") content = <StatusBadge value={value} />;
          else if (column.kind === "date") content = value ? formatDate(value) : "—";
          else if (column.kind === "boolean") content = value ? "Yes" : "No";
          else if (column.kind === "enum") content = value ? humanise(value) : "—";
          return column.name === titleKey && row.original.href ? (
            <Link href={row.original.href} className="font-bold hover:underline">
              {content}
            </Link>
          ) : (
            content
          );
        },
      })),
    [columns, titleKey],
  );

  // eslint-disable-next-line react-hooks/incompatible-library -- TanStack Table manages its own memoisation.
  const table = useReactTable({
    data,
    columns: defs,
    state: { sorting, globalFilter: search },
    onSortingChange: setSorting,
    onGlobalFilterChange: setSearch,
    getColumnCanGlobalFilter: () => true,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize: 25 } },
    globalFilterFn: "includesString",
  });

  // Reordering only makes sense when the whole list is visible in its saved order.
  const canMove = onMove && !search && !sorting.length && Object.values(chosen).every((v) => !v);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        <Input type="search" aria-label="Search" placeholder="Search…" value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-xs bg-background" />
        {filters.map((filter) => (
          <select key={filter.key} aria-label={filter.label} className={cn(selectClass, "w-auto")} value={chosen[filter.key] ?? ""} onChange={(e) => setChosen({ ...chosen, [filter.key]: e.target.value })}>
            <option value="">{filter.label}: all</option>
            {filter.options.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border border-border bg-background">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                {group.headers.map((header) => (
                  <TableHead key={header.id}>
                    {header.column.getCanSort() ? (
                      <button type="button" className="inline-flex items-center gap-1" onClick={header.column.getToggleSortingHandler()}>
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        <ArrowUpDown aria-hidden className="size-3 opacity-50" />
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </TableHead>
                ))}
                {(actions || onMove) && <TableHead className="text-right">Actions</TableHead>}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getVisibleCells().map((cell) => (
                  <TableCell key={cell.id} className="max-w-md whitespace-normal">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </TableCell>
                ))}
                {(actions || onMove) && (
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      {canMove && (
                        <>
                          <Button variant="ghost" size="icon" onClick={() => onMove(row.original.id, -1)}>
                            <ChevronUp aria-hidden />
                            <span className="sr-only">Move up</span>
                          </Button>
                          <Button variant="ghost" size="icon" onClick={() => onMove(row.original.id, 1)}>
                            <ChevronDown aria-hidden />
                            <span className="sr-only">Move down</span>
                          </Button>
                        </>
                      )}
                      {actions?.(row.original)}
                    </div>
                  </TableCell>
                )}
              </TableRow>
            ))}
            {!table.getRowModel().rows.length && (
              <TableRow>
                <TableCell colSpan={columns.length + 1} className="py-10 text-center text-muted-foreground">
                  {rows.length ? "No matches." : empty}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      {table.getPageCount() > 1 && (
        <div className="mt-3 flex items-center justify-end gap-3 text-sm">
          <span className="text-muted-foreground">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
          </span>
          <Button variant="outline" size="sm" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}>
            Previous
          </Button>
          <Button variant="outline" size="sm" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
