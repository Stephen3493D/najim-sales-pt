'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { ChevronLeft, ChevronRight, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';

export interface Column<T> {
  key: string;
  header: string;
  className?: string;
  cellClassName?: string;
  render: (row: T, idx: number) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyState?: React.ReactNode;
  pageSize?: number;
  /** Show pagination controls */
  paginate?: boolean;
  className?: string;
  maxHeight?: string;
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  emptyState,
  pageSize = 10,
  paginate = true,
  className,
  maxHeight,
}: DataTableProps<T>) {
  const [page, setPage] = useState(0);
  const total = data.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  // Clamp current page so we never render an out-of-range slice (e.g. after filtering).
  const currentPage = Math.min(page, totalPages - 1);
  const start = currentPage * pageSize;
  const end = Math.min(start + pageSize, total);
  const slice = paginate ? data.slice(start, end) : data;

  if (total === 0) {
    return (
      <div className={cn('rounded-xl border border-slate-200 bg-white', className)}>
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex size-12 items-center justify-center rounded-full bg-slate-100">
            <Inbox className="size-6 text-slate-400" />
          </div>
          <p className="mt-3 text-sm font-medium text-slate-700">No records found</p>
          <p className="text-xs text-slate-500">Try adjusting your filters or search.</p>
          {emptyState}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('rounded-xl border border-slate-200 bg-white overflow-hidden', className)}>
      <div className={cn('overflow-x-auto dashboard-content-scroll', maxHeight)} style={maxHeight ? { maxHeight } : undefined}>
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 hover:bg-slate-50/70 border-b border-slate-200">
              {columns.map((c) => (
                <TableHead
                  key={c.key}
                  className={cn(
                    'h-11 px-4 text-[12px] font-semibold uppercase tracking-wide text-slate-500',
                    c.className
                  )}
                >
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {slice.map((row, idx) => (
              <TableRow
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'border-b border-slate-100 last:border-0 transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-slate-50'
                )}
              >
                {columns.map((c) => (
                  <TableCell
                    key={c.key}
                    className={cn('px-4 py-3 text-sm text-slate-700', c.cellClassName)}
                  >
                    {c.render(row, start + idx)}
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {paginate && total > pageSize && (
        <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
          <p className="text-xs text-slate-500">
            Showing <span className="font-medium text-slate-700">{start + 1}</span>–
            <span className="font-medium text-slate-700">{end}</span> of{' '}
            <span className="font-medium text-slate-700">{total}</span>
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 0}
              onClick={() => setPage(Math.max(0, currentPage - 1))}
              className="h-8 gap-1 px-2.5"
            >
              <ChevronLeft className="size-4" />
              Prev
            </Button>
            <span className="text-xs text-slate-500">
              Page {currentPage + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage(Math.min(totalPages - 1, currentPage + 1))}
              className="h-8 gap-1 px-2.5"
            >
              Next
              <ChevronRight className="size-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

export default DataTable;
