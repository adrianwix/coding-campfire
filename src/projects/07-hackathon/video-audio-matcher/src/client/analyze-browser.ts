import type { AnalyzeResponse } from '../shared/types';

/**
 * Analyses frames with the visitor's own Anthropic API key, straight from the browser.
 * The key is only ever a function argument: it is not stored anywhere and never logged, and the SDK sends
 * it to api.anthropic.com only. The SDK and its helpers are loaded on demand.
 */
export async function analyzeWithKey(apiKey: string, frames: string[]): Promise<AnalyzeResponse> {
  const [{ default: Anthropic }, { analyzeFramesWith }] = await Promise.all([
    import('@anthropic-ai/sdk'),
    import('../server/analyze'),
  ]);
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  return analyzeFramesWith(client, frames);
}
