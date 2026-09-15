import type { DateFilter } from './types'

interface OrderFiltersProps {
  dateFilter: DateFilter
  startDate: string
  endDate: string
  onDateFilterChange: (value: DateFilter) => void
  onStartDateChange: (value: string) => void
  onEndDateChange: (value: string) => void
}

export function OrderFilters({
  dateFilter,
  startDate,
  endDate,
  onDateFilterChange,
  onStartDateChange,
  onEndDateChange
}: OrderFiltersProps): JSX.Element {
  return (
    <div className="flex items-center gap-3">
      <select
        value={dateFilter}
        onChange={(event) =>
          onDateFilterChange(event.target.value as DateFilter)
        }
        className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
      >
        <option value="all">All dates</option>
        <option value="today">Today</option>
        <option value="yesterday">Yesterday</option>
        <option value="7days">Last 7 days</option>
        <option value="30days">Last 30 days</option>
        <option value="month">This month</option>
        <option value="custom">Custom range</option>
      </select>

      {dateFilter === 'custom' && (
        <>
          <input
            type="date"
            value={startDate}
            onChange={(event) => onStartDateChange(event.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          />

          <span className="text-sm text-slate-400">to</span>

          <input
            type="date"
            value={endDate}
            onChange={(event) => onEndDateChange(event.target.value)}
            className="h-10 px-3 rounded-lg border border-slate-300 bg-white text-sm text-slate-700 outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
          />
        </>
      )}
    </div>
  )
}

export default OrderFilters