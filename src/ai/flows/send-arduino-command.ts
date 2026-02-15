'use server';
/**
 * @fileOverview Sends a command to an Arduino to control a servo motor.
 *
 * - sendArduinoCommand - A function that sends a command to the Arduino.
 * - ArduinoCommandInput - The input type for the sendArduinoCommand function.
 * - ArduinoCommandOutput - The output type for the sendArduinoCommand function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

// Although we can't use it in this environment, this is the library you would
// use for serial communication in a Node.js environment with hardware access.
// import { SerialPort } from 'serialport';

const ArduinoCommandInputSchema = z.object({
  material: z.enum(['copper', 'aluminum', 'unknown']).describe('The material to signal.'),
});
export type ArduinoCommandInput = z.infer<typeof ArduinoCommandInputSchema>;

const ArduinoCommandOutputSchema = z.object({
    success: z.boolean(),
    message: z.string(),
});
export type ArduinoCommandOutput = z.infer<typeof ArduinoCommandOutputSchema>;

export async function sendArduinoCommand(input: ArduinoCommandInput): Promise<ArduinoCommandOutput> {
  return sendArduinoCommandFlow(input);
}

const sendArduinoCommandFlow = ai.defineFlow(
  {
    name: 'sendArduinoCommandFlow',
    inputSchema: ArduinoCommandInputSchema,
    outputSchema: ArduinoCommandOutputSchema,
  },
  async (input) => {
    console.log(`Received command to send to Arduino: ${input.material}`);

    // In a real-world scenario with a Node.js backend connected to an Arduino,
    // you would use a library like 'serialport' to send the command.
    //
    // Example:
    //
    // const port = new SerialPort({ path: '/dev/tty-arduino', baudRate: 9600 });
    //
    // let commandToSend: string;
    // if (input.material === 'copper') {
    //   commandToSend = 'C\n'; // Command for copper
    // } else if (input.material === 'aluminum') {
    //   commandToSend = 'A\n'; // Command for aluminum
    // } else {
    //   return { success: false, message: 'Unknown material, no command sent.' };
    // }
    //
    // port.write(commandToSend, (err) => {
    //   if (err) {
    //     console.error('Error writing to port: ', err.message);
    //     // The flow would return an error here.
    //   }
    //   console.log('Message sent to Arduino');
    // });

    // Since we cannot connect to hardware in this environment, we will simulate success.
    if (input.material === 'unknown') {
        return { success: false, message: 'Unknown material, no command sent to Arduino.' };
    }

    const message = `Simulated sending command for '${input.material}' to Arduino to trigger servo.`;
    console.log(message);
    return { success: true, message };
  }
);
