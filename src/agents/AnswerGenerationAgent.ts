import { OpenAI } from 'openai';
import { KnowledgeItem, AgentResponse, IntentClassification } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class AnswerGenerationAgent {
  async generateAnswer(
    query: string,
    knowledgeItems: KnowledgeItem[],
    intent: IntentClassification
  ): Promise<AgentResponse> {
    const context = knowledgeItems.map(item => item.content).join('\n\n');
    
    const prompt = `
      You are a helpful customer service assistant.
      
      User's intent: ${intent.intent}
      Extracted entities: ${JSON.stringify(intent.entities)}
      
      Use the following knowledge to answer the user's question:
      
      ${context}
      
      User question: "${query}"
      
      Rules:
      1. Answer based only on the provided knowledge
      2. If knowledge is insufficient, say "I need to check with an expert"
      3. Keep the answer friendly and natural
      4. Use markdown format for better readability
      
      Return JSON with:
      - content: string (the answer)
      - confidence: number (0-1 based on knowledge match)
      - source: string (reference to knowledge used)
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return {
      content: result.content || 'I need to check with an expert',
      confidence: result.confidence || 0.5,
      source: result.source,
    };
  }

  async generateChainReasoningAnswer(
    query: string,
    subQuestions: string[],
    subAnswers: string[]
  ): Promise<AgentResponse> {
    const reasoningContext = subQuestions.map((q, i) => 
      `Q: ${q}\nA: ${subAnswers[i]}`
    ).join('\n\n');

    const prompt = `
      You are an expert at synthesizing information.
      
      Here are sub-questions and their answers from a complex query:
      
      ${reasoningContext}
      
      Original question: "${query}"
      
      Synthesize a comprehensive answer from the sub-answers.
      If the sub-answers are inconsistent or insufficient, clearly state this.
      
      Return JSON with:
      - content: string (the synthesized answer)
      - confidence: number (0-1)
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    const result = JSON.parse(response.choices[0].message.content || '{}');
    return {
      content: result.content || 'I need to check with an expert',
      confidence: result.confidence || 0.5,
    };
  }
}
