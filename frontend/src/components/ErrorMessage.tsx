import { AlertCircle } from 'lucide-react';

interface ErrorMessageProps {
  message: string;
}

export function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-destructive/20 bg-destructive/10 px-4 py-3 text-sm">
      <AlertCircle className="h-5 w-5 shrink-0 text-destructive" />
      <p className="text-destructive">{message}</p>
    </div>
  );
}
