import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Calendar, User } from 'lucide-react';
import type { Task } from '@/types/task';
import { cn } from '@/lib/utils';

interface TaskCardProps {
  task: Task;
}

const statusConfig = {
  'todo': { label: 'To Do', className: 'bg-secondary/50 text-secondary-foreground' },
  'in-progress': { label: 'In Progress', className: 'bg-accent/10 text-accent' },
  'completed': { label: 'Completed', className: 'bg-green-500/10 text-green-400' },
};

export function TaskCard({ task }: TaskCardProps) {
  const status = statusConfig[task.status];
  const isPastDue = new Date(task.dueDate) < new Date() && task.status !== 'completed';

  return (
    <Link to={`/tasks/${task._id}`}>
      <div className="group relative rounded-lg border border-border/60 bg-card p-5 transition-all duration-200 hover:border-border hover:shadow-lg hover:shadow-black/5">
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base font-semibold leading-tight transition-colors group-hover:text-accent">
              {task.title}
            </h3>
            <span className={cn(
              "shrink-0 rounded-md px-2.5 py-1 text-xs font-medium",
              status.className
            )}>
              {status.label}
            </span>
          </div>

          {task.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">
              {task.description}
            </p>
          )}

          <div className="flex items-center gap-4 pt-2 text-xs text-muted-foreground">
            {task.assignee && typeof task.assignee === 'object' && (
              <div className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5" />
                <span>{task.assignee.name}</span>
              </div>
            )}
            
            <div className={cn(
              "flex items-center gap-1.5",
              isPastDue && "text-yellow-500"
            )}>
              <Calendar className="h-3.5 w-3.5" />
              <span>{format(new Date(task.dueDate), 'MMM d, yyyy')}</span>
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
