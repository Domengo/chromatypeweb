import { GoogleGenAI } from '@google/genai';

/**
 * Checks whether the optional AI palette generator is enabled in this deployment.
 * Deployments can turn AI off by setting ENABLE_AI_GENERATOR=false or omitting GEMINI_API_KEY.
 */
export function isAiGeneratorEnabled(): boolean {
  const flag = process.env.ENABLE_AI_GENERATOR?.trim().toLowerCase();
  if (flag === 'false' || flag === '0' || flag === 'off') {
    return false;
  }
  const key = process.env.GEMINI_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GEMINI_API_KEY');
}

export function createGeminiClient(): GoogleGenAI {
  return new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}
