import * as React from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../../lib/utils';
import { Button } from './button';
import { Popover, PopoverContent, PopoverTrigger } from './popover';

interface CalendarProps {
  value?: string; // YYYY-MM-DD
  onChange: (dateStr: string) => void;
  className?: string;
}

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

function parseDate(str?: string): Date {
  if (!str) return new Date(2026, 10, 27);
  const parts = str.split('-').map(Number);
  if (parts.length === 3 && !isNaN(parts[0]) && !isNaN(parts[1]) && !isNaN(parts[2])) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  return new Date(2026, 10, 27);
}

function formatYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function Calendar({ value, onChange, className }: CalendarProps) {
  const selected = parseDate(value);
  const [viewDate, setViewDate] = React.useState<Date>(
    new Date(selected.getFullYear(), selected.getMonth(), 1)
  );

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const monthLabel = viewDate.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const cells: (number | null)[] = [
    ...Array(firstDayOfWeek).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const selectedYMD = value ?? '';

  return (
    <div className={cn('w-64 select-none', className)}>
      <div className="flex items-center justify-between mb-3">
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month - 1, 1))}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
          aria-label="Previous month"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>
        <span className="text-xs font-semibold text-slate-900">{monthLabel}</span>
        <button
          type="button"
          onClick={() => setViewDate(new Date(year, month + 1, 1))}
          className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
          aria-label="Next month"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {WEEKDAYS.map((d) => (
          <div key={d} className="text-center text-[11px] font-medium text-slate-400 py-1">
            {d}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((dayNum, idx) => {
          if (dayNum === null) return <div key={`empty-${idx}`} />;
          const ymd = formatYMD(new Date(year, month, dayNum));
          const isSelected = ymd === selectedYMD;
          const isToday = ymd === '2026-11-27';

          return (
            <button
              key={ymd}
              type="button"
              onClick={() => onChange(ymd)}
              className={cn(
                'h-8 w-8 rounded-lg text-xs font-medium flex items-center justify-center transition cursor-pointer',
                isSelected
                  ? 'bg-blue-600 text-white shadow-xs font-semibold'
                  : isToday
                  ? 'bg-blue-50 text-blue-700 font-semibold'
                  : 'text-slate-700 hover:bg-slate-100'
              )}
            >
              {dayNum}
            </button>
          );
        })}
      </div>

      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            setViewDate(new Date(2026, 10, 1));
            onChange('2026-11-27');
          }}
          className="text-[11px] font-semibold text-blue-600 hover:text-blue-700 cursor-pointer"
        >
          Today
        </button>
        <span className="text-[11px] text-slate-400">{selectedYMD || 'Select date'}</span>
      </div>
    </div>
  );
}

interface DatePickerProps {
  value: string;
  onChange: (value: string) => void;
  className?: string;
}

export function DatePicker({ value, onChange, className }: DatePickerProps) {
  const [open, setOpen] = React.useState(false);

  const formatted = React.useMemo(() => {
    if (!value) return 'Pick a date';
    const d = parseDate(value);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }, [value]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn('w-full justify-start text-left font-normal h-9 px-3', className)}
        >
          <CalendarIcon className="w-3.5 h-3.5 text-slate-400 mr-1.5 flex-shrink-0" />
          <span className="text-xs font-medium text-slate-700">{formatted}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start">
        <Calendar
          value={value}
          onChange={(val) => {
            onChange(val);
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
