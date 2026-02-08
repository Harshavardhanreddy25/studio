'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { History, Trash2 } from 'lucide-react';
import type { ScanResult } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

interface ScanHistoryProps {
  history: ScanResult[];
  onClearHistory: () => void;
}

export function ScanHistory({ history, onClearHistory }: ScanHistoryProps) {
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
            <History className="text-primary" />
            Scan History
        </CardTitle>
        {history.length > 0 && (
            <Button variant="ghost" size="sm" onClick={onClearHistory}>
                <Trash2 className="mr-2 h-4 w-4" />
                Clear
            </Button>
        )}
      </CardHeader>
      <CardContent>
        {history.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-4 p-8 text-center text-muted-foreground">
            <p>Your previous scans will appear here.</p>
          </div>
        ) : (
          <ScrollArea className="h-80">
            <div className="space-y-4 pr-4">
              {history.map((scan) => (
                <div key={scan.id} className="flex items-center gap-4 rounded-lg border p-3">
                  <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-md">
                    <Image src={scan.imageUrl} alt={`Scan of ${scan.material}`} fill style={{ objectFit: 'cover' }} />
                  </div>
                  <div className="flex-grow space-y-1">
                    <p className="font-semibold text-foreground">
                      {scan.material.charAt(0).toUpperCase() + scan.material.slice(1)}
                    </p>
                    <p className="text-xs text-muted-foreground">{scan.timestamp}</p>
                  </div>
                  <Badge variant={scan.confidence > 0.85 ? "default" : "secondary"} className={scan.confidence > 0.85 ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}>
                    {Math.round(scan.confidence * 100)}%
                  </Badge>
                </div>
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
