export type ScanResult = {
  id: string;
  material: 'copper' | 'aluminum' | 'unknown';
  confidence: number;
  timestamp: string;
  imageUrl: string;
};
