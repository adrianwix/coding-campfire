import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod';
import GenreToDescriptive from '../shared/genre-to-descriptive';
import type { AnalyzeResponse } from '../shared/types';

export const MODEL = 'claude-haiku-5-5';
export const MAX_FRAMES = 8;

/** What went wrong, so a client can say how to fix it: a bad key, a rate limit, no connection, or anything else. */
export type AnalyzeErrorCode = 'input' | 'auth' | 'rate_limit' | 'network' | 'api';

export class AnalyzeError extends Error {
  constructor(
    message: string,
    public status: number,
    public code: AnalyzeErrorCode = 'api',
  ) {
    super(message);
  }
}

const ConceptsSchema = z.object({
  frames: z.array(z.object({ concepts: z.array(z.string()) })),
});

const SYSTEM = `You are an image-recognition model that replaces a general concept tagger. \
You receive several frames sampled from one video, in order. For each frame, return the visual concepts it shows \
(objects, scenery, setting, activities, mood, weather, time of day) as lowercase single English words, most prominent first, about 10-15 per frame. \
Use plain common words such as "desert", "tree", "traffic", "snow", "city", "sunset", "no person". \
When a frame clearly shows something that one of these reference terms describes, use that exact term: ${GenreToDescriptive.map((g) => g.descriptive).join(' ').split(/\s+/).join(' ')}. \
Only use a reference term when it is true of the frame: for example "no person" only when no people are visible, "many" only for crowds or many objects. \
Return exactly one entry per frame, in the same order.`;

const PEOPLE = new Set(['person', 'people', 'man', 'woman', 'men', 'women', 'child', 'children', 'adult', 'boy', 'girl', 'crowd']);

/** The model sometimes tags "no person" next to a person; the genre matcher relies on that term being true. */
function dropContradictions(concepts: string[]): string[] {
  return concepts.some((c) => PEOPLE.has(c)) ? concepts.filter((c) => c !== 'no person') : concepts;
}

let client: Anthropic | undefined;
function getClient(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new AnalyzeError(
      'ANTHROPIC_API_KEY is not set on the server. Add it to .env (see .env.example) and restart the server.',
      503,
    );
  }
  client ??= new Anthropic({ apiKey });
  return client;
}

function stripDataUrl(frame: string): string {
  return frame.replace(/^data:image\/jpe?g;base64,/, '');
}

/** Node server: the key comes from ANTHROPIC_API_KEY. */
export async function analyzeFrames(rawFrames: unknown): Promise<AnalyzeResponse> {
  // Check the key first so the missing-key error is always the clear one.
  return analyzeFramesWith(getClient(), rawFrames);
}

/** Runs the analysis with any Anthropic client: the server's, or the visitor's own key in the browser. */
export async function analyzeFramesWith(anthropic: Anthropic, rawFrames: unknown): Promise<AnalyzeResponse> {

  if (!Array.isArray(rawFrames) || rawFrames.length === 0 || !rawFrames.every((f) => typeof f === 'string')) {
    throw new AnalyzeError('Body must be {"frames": [<base64 JPEG>, ...]} with at least one frame.', 400, 'input');
  }
  if (rawFrames.length > MAX_FRAMES) {
    throw new AnalyzeError(`At most ${MAX_FRAMES} frames are accepted.`, 400, 'input');
  }
  const frames = (rawFrames as string[]).map(stripDataUrl);
  // "/9j/" is the base64 prefix of every JPEG (FF D8 FF).
  if (!frames.every((f) => f.startsWith('/9j/'))) {
    throw new AnalyzeError('Every frame must be a base64-encoded JPEG.', 400, 'input');
  }

  try {
    const response = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: 4096,
      system: SYSTEM,
      output_config: { effort: 'low', format: zodOutputFormat(ConceptsSchema) },
      messages: [
        {
          role: 'user',
          content: [
            ...frames.flatMap((data, i): Anthropic.ContentBlockParam[] => [
              { type: 'text', text: `Frame ${i + 1}:` },
              { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data } },
            ]),
            { type: 'text', text: `Return the concepts for all ${frames.length} frames.` },
          ],
        },
      ],
    });

    if (response.stop_reason === 'refusal') {
      throw new AnalyzeError('Claude declined to analyze these frames.', 422);
    }
    if (!response.parsed_output) {
      throw new AnalyzeError('Claude returned no parsable result (response was cut off or malformed).', 502);
    }
    return {
      frames: response.parsed_output.frames.map((f) => ({
        concepts: dropContradictions(
          f.concepts.map((c) => c.trim().toLowerCase()).filter((c) => c.length >= 3),
        ),
      })),
    };
  } catch (err) {
    if (err instanceof AnalyzeError) throw err;
    if (err instanceof Anthropic.AuthenticationError) {
      throw new AnalyzeError('The Anthropic API rejected the API key (invalid key).', 502, 'auth');
    }
    if (err instanceof Anthropic.RateLimitError) {
      throw new AnalyzeError('Anthropic API rate limit reached; try again shortly.', 429, 'rate_limit');
    }
    // Checked before APIError, which it extends: the request never got an answer.
    if (err instanceof Anthropic.APIConnectionError) {
      throw new AnalyzeError('Could not reach the Anthropic API.', 502, 'network');
    }
    if (err instanceof Anthropic.APIError) {
      throw new AnalyzeError(`Anthropic API error ${err.status ?? ''}: ${err.message}`, 502);
    }
    throw err;
  }
}
