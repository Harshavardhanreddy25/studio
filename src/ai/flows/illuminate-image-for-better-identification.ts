'use server';

/**
 * @fileOverview AI-powered image illumination and suggestion flow.
 *
 * - illuminateImageForBetterIdentification - A function that enhances image lighting or suggests improvements using AI.
 * - IlluminateImageInput - The input type for the illuminateImageForBetterIdentification function.
 * - IlluminateImageOutput - The return type for the illuminateImageForBetterIdentification function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const IlluminateImageInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the material, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type IlluminateImageInput = z.infer<typeof IlluminateImageInputSchema>;

const IlluminateImageOutputSchema = z.object({
  enhancedPhotoDataUri: z
    .string()
    .optional()
    .describe(
      'An enhanced photo of the material with improved lighting, as a data URI. Only populated if enhancement was possible.'
    ),
  suggestion: z
    .string()
    .optional()
    .describe(
      'A suggestion for the user to improve the image quality, if enhancement was not possible.'
    ),
});
export type IlluminateImageOutput = z.infer<typeof IlluminateImageOutputSchema>;

export async function illuminateImageForBetterIdentification(
  input: IlluminateImageInput
): Promise<IlluminateImageOutput> {
  return illuminateImageFlow(input);
}

const prompt = ai.definePrompt({
  name: 'illuminateImagePrompt',
  input: {schema: IlluminateImageInputSchema},
  output: {schema: IlluminateImageOutputSchema},
  prompt: `You are an AI assistant that helps users improve the quality of their images for material identification.

  The user has provided the following image:
  {{media url=photoDataUri}}

  If the image is too dark or has poor lighting, attempt to enhance the image and return the enhanced image as a data URI in the enhancedPhotoDataUri field. Focus on improving visibility of the material surface.

  If the image cannot be enhanced, provide a suggestion to the user on how to improve the image quality in the suggestion field. Be specific, e.g., suggest adding more light, cleaning the camera lens, etc. Only provide suggestions if enhancement is not possible.

  Only populate one of enhancedPhotoDataUri or suggestion - never both.
  `,
});

const illuminateImageFlow = ai.defineFlow(
  {
    name: 'illuminateImageFlow',
    inputSchema: IlluminateImageInputSchema,
    outputSchema: IlluminateImageOutputSchema,
  },
  async input => {
    try {
      const {output} = await prompt(input);
      return output!;
    } catch (error) {
      console.error('Error during image illumination:', error);
      // If image enhancement fails, provide a default suggestion.
      return {
        suggestion: 'Ensure the material is well-lit and the camera lens is clean.',
      };
    }
  }
);
