'use client';

import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import type { ScanResult } from '@/lib/types';
import { Sparkles, Lightbulb, TriangleAlert, CircuitBoard } from 'lucide-react';

interface IdentificationResultProps {
  result: ScanResult | null;
  isLoading: boolean;
  error: string | null;
  suggestion: string | null;
  arduinoMessage: string | null;
}

function getConfidenceColor(confidence: number) {
    if (confidence > 0.85) return 'bg-accent';
    if (confidence > 0.6) return 'bg-primary';
    return 'bg-muted-foreground';
}

export function IdentificationResult({ result, isLoading, error, suggestion, arduinoMessage }: IdentificationResultProps) {
  if (isLoading && !result && !suggestion && !error) {
    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="text-primary" />
                    Analysis
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4 p-8">
                <p className="text-muted-foreground">Analyzing image...</p>
            </CardContent>
        </Card>
    );
  }

  if (error) {
    return (
        <Alert variant="destructive">
            <TriangleAlert className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
    );
  }

  if (suggestion) {
     return (
        <Alert>
            <Lightbulb className="h-4 w-4" />
            <AlertTitle>Suggestion</AlertTitle>
            <AlertDescription>{suggestion}</AlertDescription>
        </Alert>
    );
  }

  if (!result) {
    return (
        <Card className="w-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2">
                    <Sparkles className="text-primary" />
                    Analysis
                </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center justify-center gap-4 p-8 text-center">
                 <p className="text-muted-foreground">Scan a material to see the analysis here.</p>
            </CardContent>
        </Card>
    );
  }
  
  const confidencePercentage = Math.round(result.confidence * 100);

  return (
    <Card className="w-full overflow-hidden">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Sparkles className="text-primary" />
            Analysis Result
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border">
          <Image src={result.imageUrl} alt="Scanned material" fill style={{ objectFit: 'cover' }} />
        </div>
        <div className="space-y-2 text-center">
            <p className="text-sm text-muted-foreground">Identified Material</p>
            <p className="text-4xl font-bold tracking-tighter text-primary">
                {result.material.toUpperCase()}
            </p>
        </div>
        <div className="space-y-2">
            <div className="flex justify-between items-baseline">
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="text-2xl font-bold text-primary">{confidencePercentage}%</p>
            </div>
            <Progress value={confidencePercentage} className="h-3" indicatorClassName={getConfidenceColor(result.confidence)}/>
        </div>
        {arduinoMessage && (
            <Alert>
                <CircuitBoard className="h-4 w-4" />
                <AlertTitle>Arduino Status</AlertTitle>
                <AlertDescription>{arduinoMessage}</AlertDescription>
            </Alert>
        )}
      </CardContent>
    </Card>
  );
}
