import { CustomerServiceAgent } from '../services/CustomerServiceAgent';

describe('CustomerServiceAgent', () => {
  let agent: CustomerServiceAgent;

  beforeEach(() => {
    agent = new CustomerServiceAgent();
  });

  it('should initialize knowledge base', async () => {
    await agent.initializeKnowledgeBase([
      {
        content: 'Test knowledge',
        category: 'test',
        keywords: ['test'],
      },
    ]);
    
    const stats = agent.getKnowledgeStats();
    expect(stats.totalItems).toBe(1);
    expect(stats.categories).toContain('test');
  });

  it('should process greeting message', async () => {
    const response = await agent.processMessage('您好');
    expect(response.content).toContain('很高兴为您服务');
    expect(response.confidence).toBe(1.0);
  });
});
