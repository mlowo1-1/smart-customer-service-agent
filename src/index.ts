import * as dotenv from 'dotenv';
import { CustomerServiceAgent } from './services/CustomerServiceAgent';

dotenv.config();

async function main() {
  console.log('=== 智能客服知识库 Agent 系统 ===\n');

  const customerServiceAgent = new CustomerServiceAgent();

  await customerServiceAgent.initializeKnowledgeBase([
    {
      content: '退款政策：订单发货后7天内可申请退款，退款将在3-5个工作日内原路返回。',
      category: 'refund',
      keywords: ['退款', '退货', '退换货', '退款政策'],
    },
    {
      content: '发货时间：工作日16:00前下单当天发货，周末及节假日下单顺延至工作日发货。',
      category: 'shipping',
      keywords: ['发货', '配送', '物流', '到货时间'],
    },
    {
      content: '保修服务：产品享受12个月质保，质保期内可免费维修或更换。',
      category: 'warranty',
      keywords: ['保修', '质保', '维修', '售后服务'],
    },
    {
      content: '会员权益：VIP会员享受9折优惠、免费配送、专属客服等特权。',
      category: 'membership',
      keywords: ['会员', 'VIP', '优惠', '折扣'],
    },
    {
      content: '常见问题：如何修改收货地址？在订单详情页点击"修改地址"按钮即可。',
      category: 'faq',
      keywords: ['地址', '修改', '订单', '详情'],
    },
  ]);

  const stats = customerServiceAgent.getKnowledgeStats();
  console.log(`知识库已初始化：${stats.totalItems} 条知识，涵盖 ${stats.categories.join('、')} 等分类\n`);

  const testMessages = [
    '您好',
    '请问怎么申请退款？',
    '我买的产品坏了，可以保修吗？保修多久？',
    '订单什么时候发货？如果我是VIP会员有什么优惠吗？',
    '这个产品质量太差了，我非常不满意！',
  ];

  for (const message of testMessages) {
    console.log(`用户：${message}`);
    const response = await customerServiceAgent.processMessage(message);
    console.log(`客服：${response.content}`);
    console.log(`置信度：${(response.confidence * 100).toFixed(0)}%`);
    if (response.emotion) {
      console.log(`用户情绪：${response.emotion}`);
    }
    console.log('---');
  }

  console.log('\n=== 系统运行完毕 ===');
}

main().catch(console.error);
