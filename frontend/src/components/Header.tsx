import { useAppSelector } from '@/store/hooks';
import { selectCurrentUser } from '@/store/slices/usersSlice';
import { CheckSquare } from 'lucide-react';

export function Header() {
  const currentUser = useAppSelector(selectCurrentUser);

  return (
    <header className="sticky top-0 z-50 border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-6">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-3">
            <CheckSquare className="h-6 w-6 text-accent" strokeWidth={2} />
            <h1 className="text-xl font-semibold tracking-tight">Task Tracker</h1>
          </div>
          
          {currentUser && (
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-medium">{currentUser.name}</p>
                <p className="text-xs text-muted-foreground">{currentUser.email}</p>
              </div>
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent/10 text-sm font-medium text-accent">
                {currentUser.name.charAt(0).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
