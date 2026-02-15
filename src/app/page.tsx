'use client';

import { useState, useEffect } from 'react';
import type { IdentifyMaterialOutput } from '@/ai/flows/identify-material-from-camera-feed';
import { identifyMaterial } from '@/ai/flows/identify-material-from-camera-feed';
import { illuminateImageForBetterIdentification } from '@/ai/flows/illuminate-image-for-better-identification';
import { sendArduinoCommand } from '@/ai/flows/send-arduino-command';
import type { ScanResult } from '@/lib/types';
import { CameraFeed } from '@/components/camera-feed';
import { IdentificationResult } from '@/components/identification-result';
import { ScanHistory } from '@/components/scan-history';
import { Logo } from '@/components/logo';
import Loading from './loading';

export default function MetalDetectorPage() {
  const [isClient, setIsClient] = useState(false);
  const [history, setHistory] = useState<ScanResult[]>([]);
  const [currentResult, setCurrentResult] = useState<ScanResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [arduinoMessage, setArduinoMessage] = useState<string | null>(null);
  const [cameraKey, setCameraKey] = useState(Date.now()); // To re-mount camera on error

  useEffect(() => {
    setIsClient(true);
    try {
      const storedHistory = localStorage.getItem('scanHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (e) {
      console.error("Failed to parse history from localStorage", e);
      localStorage.removeItem('scanHistory');
    }
  }, []);

  useEffect(() => {
    if (isClient) {
      localStorage.setItem('scanHistory', JSON.stringify(history));
    }
  }, [history, isClient]);

  const processResult = async (result: IdentifyMaterialOutput, imageUrl: string) => {
    const newScan: ScanResult = {
      id: new Date().toISOString() + Math.random(),
      material: result.material,
      confidence: result.confidence,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      imageUrl: imageUrl,
    };
    
    setCurrentResult(newScan);
    setHistory(prevHistory => [newScan, ...prevHistory].slice(0, 50)); // Limit history
    setSuggestion(null);

    if (result.material !== 'unknown') {
      try {
        const arduinoResponse = await sendArduinoCommand({ material: result.material });
        if (arduinoResponse.success) {
          setArduinoMessage(arduinoResponse.message);
        } else {
          setArduinoMessage(`Arduino command failed: ${arduinoResponse.message}`);
        }
      } catch (e) {
        console.error("Failed to send command to Arduino", e);
        setArduinoMessage("Error: Could not send command to Arduino.");
      }
    } else {
        setArduinoMessage(null);
    }
  };

  const handleCapture = async (photoDataUri: string) => {
    setIsLoading(true);
    setError(null);
    setSuggestion(null);
    setCurrentResult(null);
    setArduinoMessage(null);

    try {
      const idResult = await identifyMaterial({ photoDataUri });

      if (!idResult.isImageClear) {
        setSuggestion("Image quality is low. Attempting to enhance...");
        const enhancementResult = await illuminateImageForBetterIdentification({ photoDataUri });
        
        if (enhancementResult.suggestion) {
          setSuggestion(enhancementResult.suggestion + " Please try again.");
        } else if (enhancementResult.enhancedPhotoDataUri) {
          setSuggestion("Image enhanced. Re-scanning...");
          const newIdResult = await identifyMaterial({ photoDataUri: enhancementResult.enhancedPhotoDataUri });
          await processResult(newIdResult, enhancementResult.enhancedPhotoDataUri);
        } else {
            setSuggestion("Could not improve image. Please try again in better lighting.");
        }
      } else {
        await processResult(idResult, photoDataUri);
      }
    } catch (e) {
      console.error(e);
      setError("An error occurred during identification. Please try again.");
      setCameraKey(Date.now());
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setHistory([]);
  };

  if (!isClient) {
      return <Loading />;
  }

  return (
    <main className="container mx-auto p-4 md:p-8">
      <header className="flex flex-col items-center gap-2 mb-8">
        <Logo />
        <p className="text-muted-foreground text-center max-w-2xl">
          Use your device's camera to identify copper or aluminum. For best results, ensure the material is well-lit and fills most of the frame.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <CameraFeed key={cameraKey} onCapture={handleCapture} isLoading={isLoading} />
        </div>
        
        <div className="lg:col-span-2 flex flex-col gap-8">
          <IdentificationResult result={currentResult} isLoading={isLoading} error={error} suggestion={suggestion} arduinoMessage={arduinoMessage} />
          <ScanHistory history={history} onClearHistory={handleClearHistory} />
        </div>
      </div>

      <footer className="text-center mt-12 text-sm text-muted-foreground">
        <p>Powered by AI. Results may not always be 100% accurate.</p>
      </footer>
    </main>
  );
}
