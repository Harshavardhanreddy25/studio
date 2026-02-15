import { config } from 'dotenv';
config();

import '@/ai/flows/identify-material-from-camera-feed.ts';
import '@/ai/flows/illuminate-image-for-better-identification.ts';
import '@/ai/flows/send-arduino-command.ts';
