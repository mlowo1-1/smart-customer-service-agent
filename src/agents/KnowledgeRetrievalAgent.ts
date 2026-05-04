import { KnowledgeItem } from '../types';
import { generateEmbedding, cosineSimilarity } from '../utils/embedding';

export class KnowledgeRetrievalAgent {
  private knowledgeBase: KnowledgeItem[] = [];

  async addKnowledge(item: Omit<KnowledgeItem, 'id' | 'embedding'>): Promise<KnowledgeItem> {
    const embedding = await generateEmbedding(item.content);
    const newItem: KnowledgeItem = {
      ...item,
      id: `knowledge_${Date.now()}`,
      embedding,
    };
    this.knowledgeBase.push(newItem);
    return newItem;
  }

  async retrieve(query: string, topK: number = 3): Promise<KnowledgeItem[]> {
    const queryEmbedding = await generateEmbedding(query);
    
    const scoredItems = this.knowledgeBase.map(item => ({
      ...item,
      score: item.embedding ? cosineSimilarity(queryEmbedding, item.embedding) : 0,
    }));

    return scoredItems
      .sort((a, b) => (b as any).score - (a as any).score)
      .slice(0, topK);
  }

  async retrieveByCategory(query: string, category: string, topK: number = 3): Promise<KnowledgeItem[]> {
    const filtered = this.knowledgeBase.filter(item => item.category === category);
    const queryEmbedding = await generateEmbedding(query);
    
    const scoredItems = filtered.map(item => ({
      ...item,
      score: item.embedding ? cosineSimilarity(queryEmbedding, item.embedding) : 0,
    }));

    return scoredItems
      .sort((a, b) => (b as any).score - (a as any).score)
      .slice(0, topK);
  }

  getKnowledgeBase(): KnowledgeItem[] {
    return this.knowledgeBase;
  }
}
