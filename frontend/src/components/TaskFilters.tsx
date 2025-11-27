import { cn } from '@/lib/utils';

export type FilterType = 'all' | 'assigned' | 'completed';

interface TaskFiltersProps {
  activeFilter: FilterType;
  onFilterChange: (filter: FilterType) => void;
  assignedCount: number;
  completedCount: number;
  totalCount: number;
}

export function TaskFilters({
  activeFilter,
  onFilterChange,
  assignedCount,
  completedCount,
  totalCount,
}: TaskFiltersProps) {
  const filters = [
    { type: 'all' as FilterType, label: 'All Tasks', count: totalCount },
    { type: 'assigned' as FilterType, label: 'Assigned to Me', count: assignedCount },
    { type: 'completed' as FilterType, label: 'Completed', count: completedCount },
  ];

  return (
    <div className="flex gap-2">
      {filters.map((filter) => (
        <button
          key={filter.type}
          onClick={() => onFilterChange(filter.type)}
          className={cn(
            "rounded-lg px-4 py-2.5 text-sm font-medium transition-all duration-200",
            activeFilter === filter.type
              ? "bg-accent text-accent-foreground shadow-sm"
              : "bg-card text-muted-foreground hover:bg-card/80 hover:text-foreground"
          )}
        >
          {filter.label}
          <span className={cn(
            "ml-2 rounded-md px-2 py-0.5 text-xs font-semibold",
            activeFilter === filter.type
              ? "bg-accent-foreground/10"
              : "bg-muted"
          )}>
            {filter.count}
          </span>
        </button>
      ))}
    </div>
  );
}
