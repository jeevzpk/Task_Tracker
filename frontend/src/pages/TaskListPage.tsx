import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchTasks, selectAllTasks, selectTasksLoading, selectTasksError, selectTasksByAssignee, selectCompletedTasks } from '@/store/slices/tasksSlice';
import { selectCurrentUser } from '@/store/slices/usersSlice';
import { TaskCard } from '@/components/TaskCard';
import { TaskFilters, type FilterType } from '@/components/TaskFilters';
import { EmptyState } from '@/components/EmptyState';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { ErrorMessage } from '@/components/ErrorMessage';
import { Button } from '@/components/ui/button';

export function TaskListPage() {
  const dispatch = useAppDispatch();
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');
  
  const allTasks = useAppSelector(selectAllTasks);
  const currentUser = useAppSelector(selectCurrentUser);
  const assignedTasks = useAppSelector(selectTasksByAssignee(currentUser?._id || ''));
  const completedTasks = useAppSelector(selectCompletedTasks);
  const loading = useAppSelector(selectTasksLoading);
  const error = useAppSelector(selectTasksError);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const filteredTasks = useMemo(() => {
    switch (activeFilter) {
      case 'assigned':
        return assignedTasks;
      case 'completed':
        return completedTasks;
      default:
        return allTasks;
    }
  }, [activeFilter, allTasks, assignedTasks, completedTasks]);

  return (
    <div className="container mx-auto max-w-6xl space-y-8 px-6 py-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Tasks</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Manage and track your team's tasks
          </p>
        </div>
        
        <Link to="/tasks/new">
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            New Task
          </Button>
        </Link>
      </div>

      <TaskFilters
        activeFilter={activeFilter}
        onFilterChange={setActiveFilter}
        assignedCount={assignedTasks.length}
        completedCount={completedTasks.length}
        totalCount={allTasks.length}
      />

      {error && <ErrorMessage message={error} />}

      {loading ? (
        <LoadingSpinner />
      ) : filteredTasks.length === 0 ? (
        <EmptyState
          title={
            activeFilter === 'all'
              ? 'No tasks yet'
              : activeFilter === 'assigned'
              ? 'No tasks assigned to you'
              : 'No completed tasks'
          }
          description={
            activeFilter === 'all'
              ? 'Get started by creating your first task'
              : activeFilter === 'assigned'
              ? 'Tasks assigned to you will appear here'
              : 'Completed tasks will appear here'
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredTasks.map((task) => (
            <TaskCard key={task._id} task={task} />
          ))}
        </div>
      )}
    </div>
  );
}
