import { OpenAI } from 'openai';
import { AgentResponse } from '../types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export class EmotionAnalysisAgent {
  async analyze(text: string): Promise<'happy' | 'neutral' | 'frustrated' | 'angry'> {
    const prompt = `
      Analyze the user's emotional state from their message.
      
      User message: "${text}"
      
      Classify the emotion into one of: happy, neutral, frustrated, angry
      
      Return ONLY the emotion word.
    `;

    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0,
    });

    const emotion = response.choices[0].message.content?.trim().toLowerCase();
    const validEmotions: ('happy' | 'neutral' | 'frustrated' | 'angry')[] = [
      'happy', 'neutral', 'frustrated', 'angry'
    ];
    
    return validEmotions.includes(emotion as any) 
      ? (emotion as any) 
      : 'neutral';
  }

  async adjustTone(response: AgentResponse, emotion: 'happy' | 'neutral' | 'frustrated' | 'angry'): Promise<AgentResponse> {
    if (emotion === 'neutral') return response;

    const toneMap = {
      happy: 'friendly and enthusiastic',
      frustrated: 'empathetic and reassuring',
      angry: 'apologetic and calming'
    };

    const prompt = `
      Adjust the tone of this response to be ${toneMap[emotion]}:
      
      Original response: "${response.content}"
      
      Return only the adjusted response text.
    `;

    const result = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.3,
    });

    return {
      ...response,
      content: result.choices[0].message.content || response.content,
      emotion,
    };
  }
}
