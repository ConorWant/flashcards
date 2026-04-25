import Anthropic from '@anthropic-ai/sdk';
import { NewCard } from '../db/cards';
import { createClient } from './client';
import { SYSTEM_PROMPT } from './prompts';

export type IngestSource =
  | { kind: 'text'; content: string }
  | { kind: 'pdf'; base64: string }
  | { kind: 'image'; base64: string; mimeType: string }
  | { kind: 'text_extracted'; content: string };

export async function generateCards(source: IngestSource): Promise<NewCard[]> {
  const client = await createClient();

  let userContent: Anthropic.MessageParam['content'];

  if (source.kind === 'text' || source.kind === 'text_extracted') {
    userContent = source.content;
  } else if (source.kind === 'pdf') {
    userContent = [
      {
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data: source.base64 },
      } as any,
      { type: 'text', text: 'Generate flashcards from these revision notes.' },
    ];
  } else {
    userContent = [
      {
        type: 'image',
        source: { type: 'base64', media_type: source.mimeType as any, data: source.base64 },
      },
      { type: 'text', text: 'These are handwritten revision notes. Read them and generate flashcards.' },
    ];
  }

  const response = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userContent }],
  });

  const rawText = response.content[0].type === 'text' ? response.content[0].text : '';

  let parsed: any[];
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error(`Could not parse AI response. Raw output:\n\n${rawText}`);
  }

  if (!Array.isArray(parsed)) {
    throw new Error('AI returned unexpected format (not an array).');
  }

  const cards: NewCard[] = parsed
    .filter(
      (item) =>
        item &&
        (item.type === 'qa' || item.type === 'fitb') &&
        typeof item.front === 'string' &&
        typeof item.back === 'string'
    )
    .map((item) => ({ type: item.type, front: item.front.trim(), back: item.back.trim() }));

  if (cards.length === 0) {
    throw new Error('No valid cards were generated. Try providing more detailed notes.');
  }

  return cards;
}
