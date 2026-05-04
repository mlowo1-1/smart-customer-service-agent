import { v4 as uuidv4 } from 'uuid';
import { UserMessage, AgentResponse, IntentClassification } from '../types';
import { IntentClassificationAgent } from '../agents/IntentClassificationAgent';
import { KnowledgeRetrievalAgent } from '../agents/KnowledgeRetrievalAgent';
import { AnswerGenerationAgent } from '../agents/AnswerGenerationAgent';
import { EmotionAnalysisAgent } from '../agents/EmotionAnalysisAgent';

export class CustomerServiceAgent {
  private intentAgent: IntentClassificationAgent;
  private retrievalAgent: KnowledgeRetrievalAgent;
  private answerAgent: AnswerGenerationAgent;
  private emotionAgent: EmotionAnalysisAgent;
  private conversationHistory: UserMessage[] = [];

  constructor() {
    this.intentAgent = new IntentClassificationAgent();
    this.retrievalAgent = new KnowledgeRetrievalAgent();
    this.answerAgent = new AnswerGenerationAgent();
    this.emotionAgent = new EmotionAnalysisAgent();
  }

  async initializeKnowledgeBase(items: Array<{ content: string; category: string; keywords: string[] }>) {
    for (const item of items) {
      await this.retrievalAgent.addKnowledge(item);
    }
  }

  async processMessage(message: string, userId?: string): Promise<AgentResponse> {
    const userMessage: UserMessage = {
      id: uuidv4(),
      content: message,
      timestamp: Date.now(),
      userId,
    };
    this.conversationHistory.push(userMessage);

    const intent = await this.intentAgent.classify(message);
    
    if (intent.intent === 'greeting') {
      return this.handleGreeting(intent);
    }

    const emotion = await this.emotionAgent.analyze(message);
    
    if (this.needsChainReasoning(message, intent)) {
      return this.processChainReasoning(message, intent, emotion);
    }

    return this.processDirectQuery(message, intent, emotion);
  }

  private needsChainReasoning(message: string, intent: IntentClassification): boolean {
    const complexIndicators = ['how', 'why', 'explain', 'multiple', 'all', 'both', 'and', 'or', 'but'];
    return complexIndicators.some(indicator => 
      message.toLowerCase().includes(indicator)
    ) || intent.confidence < 0.7;
  }

  private async handleGreeting(intent: IntentClassification): Promise<AgentResponse> {
    return {
      content: '您好！很高兴为您服务。请问有什么我可以帮助您的吗？',
      confidence: 1.0,
    };
  }

  private async processDirectQuery(
    message: string,
    intent: IntentClassification,
    emotion: 'happy' | 'neutral' | 'frustrated' | 'angry'
  ): Promise<AgentResponse> {
    const knowledgeItems = await this.retrievalAgent.retrieve(message, 5);
    
    if (knowledgeItems.length === 0) {
      return {
        content: '抱歉，我暂时无法回答这个问题。我会将您的问题转交给专业人员处理。',
        confidence: 0.3,
        emotion,
      };
    }

    let response = await this.answerAgent.generateAnswer(message, knowledgeItems, intent);
    response = await this.emotionAgent.adjustTone(response, emotion);
    
    return response;
  }

  private async processChainReasoning(
    message: string,
    intent: IntentClassification,
    emotion: 'happy' | 'neutral' | 'frustrated' | 'angry'
  ): Promise<AgentResponse> {
    const subQuestions = await this.decomposeQuestion(message);
    const subAnswers: string[] = [];

    for (const subQ of subQuestions) {
      const knowledgeItems = await this.retrievalAgent.retrieve(subQ, 3);
      if (knowledgeItems.length > 0) {
        const subResponse = await this.answerAgent.generateAnswer(subQ, knowledgeItems, intent);
        subAnswers.push(subResponse.content);
      } else {
        subAnswers.push('No information available');
      }
    }

    let response = await this.answerAgent.generateChainReasoningAnswer(message, subQuestions, subAnswers);
    response = await this.emotionAgent.adjustTone(response, emotion);
    
    return response;
  }

  private async decomposeQuestion(question: string): Promise<string[]> {
    const prompt = `
      Break down the following question into 2-4 simpler sub-questions:
      
      Question: "${question}"
      
      Return a JSON array of strings, each being a sub-question.
    `;

    const { OpenAI } = await import('openai');
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
    });

    try {
      return JSON.parse(response.choices[0].message.content || '[]');
    } catch {
      return [question];
    }
  }

  getConversationHistory(): UserMessage[] {
    return this.conversationHistory;
  }

  getKnowledgeStats(): { totalItems: number; categories: string[] } {
    const knowledge = this.retrievalAgent.getKnowledgeBase();
    const categories = [...new Set(knowledge.map(item => item.category))];
    return { totalItems: knowledge.length, categories };
  }
}
