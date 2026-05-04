import { OpenAI } from 'openai';
import { IntentClassification } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const INTENT_TYPES = [
  'greeting',
  'faq',
  'complaint',
  'refund',
  'product_info',
  'technical_support',
  'billing',
  'feedback',
  'other'
];

export class IntentClassificationAgent {
  async classify(message: string): Promise<IntentClassification> {
    const prompt = `
      Classify the user's message into one of these intents: ${INTENT_TYPES.join(', ')}.
      Also extract key entities if present (product_name, order_id, issue_type, etc.).
      
      User message: "${message}"
      
      Return JSON with:
      - intent: string (the classified intent)
      - confidence: number (0-1)
      - entities: object (key-value pairs of extracted entities)
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.1,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return {
      intent: result.intent || 'other',
      confidence: result.confidence || 0.5,
      entities: result.entities || {},
    };
  }
}
