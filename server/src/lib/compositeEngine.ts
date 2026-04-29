import sharp from 'sharp';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export interface CompositeOptions {
  baseImagePath: string; // fabric/shirt base
  collarImagePath: string; // collar layer PNG (with transparency)
  cuffImagePath: string; // cuff layer PNG (with transparency)
  outputPath: string;
}

export async function buildComposite(opts: CompositeOptions): Promise<void> {
  try {
    await sharp(opts.baseImagePath)
      .composite([
        { input: opts.collarImagePath, blend: 'over' },
        { input: opts.cuffImagePath, blend: 'over' },
      ])
      .png()
      .toFile(opts.outputPath);
  } catch (error) {
    console.error('Error building composite:', error);
    throw error;
  }
}

export function generateCacheKey(
  collarId: string,
  cuffId: string,
  fabricId: string
): string {
  return `${collarId}_${cuffId}_${fabricId}.png`;
}
