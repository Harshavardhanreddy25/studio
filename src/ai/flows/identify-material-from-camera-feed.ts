'use server';
/**
 * @fileOverview Identifies the material (copper or aluminum) from a camera feed using AI.
 *
 * - identifyMaterial - A function that handles the material identification process.
 * - IdentifyMaterialInput - The input type for the identifyMaterial function.
 * - IdentifyMaterialOutput - The return type for the identifyMaterial function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IdentifyMaterialInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the material, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IdentifyMaterialInput = z.infer<typeof IdentifyMaterialInputSchema>;

const IdentifyMaterialOutputSchema = z.object({
  material: z.enum(['copper', 'aluminum', 'unknown']).describe('The identified material.'),
  confidence: z.number().describe('The confidence score of the identification (0-1).'),
  isImageClear: z.boolean().describe('Whether the image is clear enough for identification.'),
});
export type IdentifyMaterialOutput = z.infer<typeof IdentifyMaterialOutputSchema>;

export async function identifyMaterial(input: IdentifyMaterialInput): Promise<IdentifyMaterialOutput> {
  return identifyMaterialFlow(input);
}

const analyzeMaterialPrompt = ai.definePrompt({
  name: 'analyzeMaterialPrompt',
  input: {schema: IdentifyMaterialInputSchema},
  output: {schema: IdentifyMaterialOutputSchema},
  prompt: `You are an expert in material science, able to identify materials from images.

  Analyze the image provided to determine if the material is copper or aluminum.

  Respond with the identified material (copper, aluminum, or unknown) and a confidence score (0-1).

  Also, determine if the image is clear enough to make a confident identification. If the image is blurry or poorly lit, set isImageClear to false.

  Here is the image:
  {{media url=photoDataUri}}
  `,
});

const identifyMaterialFlow = ai.defineFlow(
  {
    name: 'identifyMaterialFlow',
    inputSchema: IdentifyMaterialInputSchema,
    outputSchema: IdentifyMaterialOutputSchema,
  },
  async input => {
    const {output} = await analyzeMaterialPrompt(input);
    return output!;
  }
);
