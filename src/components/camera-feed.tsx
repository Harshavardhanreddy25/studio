'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Camera, LoaderCircle, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface CameraFeedProps {
  onCapture: (dataUri: string) => void;
  isLoading: boolean;
}

export function CameraFeed({ onCapture, isLoading }: CameraFeedProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const setupCamera = useCallback(async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment' },
        });
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            setIsCameraReady(true);
          };
        }
      } else {
        setError('Camera access is not supported by your browser.');
      }
    } catch (err) {
      console.error(err);
      if(err instanceof Error && err.name === 'NotAllowedError') {
        setError('Camera access was denied. Please enable it in your browser settings.');
      } else {
        setError('Could not access the camera. Please ensure it is not being used by another application.');
      }
    }
  }, []);

  useEffect(() => {
    setupCamera();

    return () => {
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [setupCamera]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUri = canvas.toDataURL('image/jpeg');
        onCapture(dataUri);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-lg border bg-card p-4 shadow-md w-full max-w-2xl mx-auto">
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-md bg-muted flex items-center justify-center">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover transition-opacity duration-300 ${isCameraReady ? 'opacity-100' : 'opacity-0'}`}
        />
        {!isCameraReady && !error && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
            <LoaderCircle className="animate-spin h-8 w-8" />
            <p>Starting camera...</p>
          </div>
        )}
        {error && (
          <div className="absolute inset-0 flex items-center justify-center p-4">
             <Alert variant="destructive">
                <Camera className="h-4 w-4" />
                <AlertTitle>Camera Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
          </div>
        )}
        {isCameraReady && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <ScanLine className="h-2/3 w-2/3 text-primary/30 animate-pulse" />
          </div>
        )}
         {isLoading && (
          <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center gap-4">
            <LoaderCircle className="animate-spin h-12 w-12 text-primary" />
            <p className="text-foreground">Analyzing...</p>
          </div>
        )}
      </div>
      <Button onClick={handleCapture} disabled={!isCameraReady || isLoading} size="lg" className="w-full font-bold text-lg bg-accent hover:bg-accent/90 text-accent-foreground">
        <Camera className="mr-2 h-6 w-6" />
        Scan Material
      </Button>
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
}
