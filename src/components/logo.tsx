import { Cpu } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-3 text-primary">
      <Cpu className="h-10 w-10" />
      <h1 className="text-3xl font-headline font-bold tracking-tight">
        Metal Detective
      </h1>
    </div>
  );
}
