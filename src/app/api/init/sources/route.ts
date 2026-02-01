import { NextResponse } from 'next/server';
import { getDb } from 'coze-coding-dev-sdk';
import { rssSources, users } from '@/storage/database/shared/schema';
import { sql } from 'drizzle-orm';

/**
 * 初始化推荐 RSS 源到数据库
 * POST /api/init/sources
 */
export async function POST() {
  try {
    const db = await getDb();

    // 检查是否已经初始化
    const existingSources = await db.select().from(rssSources).limit(1);

    if (existingSources.length > 0) {
      return NextResponse.json({
        success: true,
        message: '数据库已初始化',
        data: { count: existingSources.length },
      });
    }

    // 为演示目的，使用一个固定的用户ID（在实际应用中应该从认证获取）
    const demoUserId = 'demo-user-001';

    // 检查并创建演示用户
    const existingUser = await db.select().from(users).where(sql`id = ${demoUserId}`);
    if (!existingUser || existingUser.length === 0) {
      await db.insert(users).values({
        id: demoUserId,
        email: 'demo@example.com',
        name: '演示用户',
        password: 'demo123', // 实际应用中应该使用 bcrypt 加密
      });
    }

    // 推荐的 RSS 源列表（约 70 个）
    const recommendedSources = [
      // === 模型分类（AI 大模型相关）===
      { name: 'OpenAI Blog', url: 'https://openai.com/blog/rss.xml', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Google AI Blog', url: 'https://ai.googleblog.com/feeds/posts/default', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Google DeepMind', url: 'https://deepmind.google/discover/blog/', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Anthropic Blog', url: 'https://www.anthropic.com/feed', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Meta AI Blog', url: 'https://ai.meta.com/blog/', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Microsoft AI Blog', url: 'https://blogs.microsoft.com/ai/', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Microsoft Research', url: 'https://www.microsoft.com/en-us/research/blog/feed/', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Hugging Face Blog', url: 'https://huggingface.co/blog/feed.xml', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Stability AI Blog', url: 'https://stability.ai/blog/feed', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Cohere Blog', url: 'https://cohere.com/blog/rss.xml', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'MosaicML Blog', url: 'https://www.mosaicml.com/blog/feed.xml', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'EleutherAI Blog', url: 'https://blog.eleuther.ai/rss.xml', category: '模型', updateFrequency: '每月', isRecommended: true },
      { name: 'Allen Institute for AI', url: 'https://allenai.org/blog/feed.xml', category: '模型', updateFrequency: '每月', isRecommended: true },
      { name: 'Zhipu AI Blog (智谱AI)', url: 'https://www.zhipuai.cn/blog/', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Baichuan AI Blog (百川智能)', url: 'https://www.baichuan-ai.com/blog', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Alibaba DAMO Academy (阿里巴巴达摩院)', url: 'https://damo.alibaba.com/blog', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Tencent AI Lab (腾讯AI Lab)', url: 'https://ai.tencent.com/ailab/blog', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'Baidu Research (百度研究院)', url: 'https://research.baidu.com/blog', category: '模型', updateFrequency: '每周', isRecommended: true },

      // === 硬件分类（AI 硬件相关）===
      { name: 'NVIDIA Blog', url: 'https://blogs.nvidia.com/feed/', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'NVIDIA AI', url: 'https://www.nvidia.com/en-us/ai-data-science/feed/', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'AMD Blog', url: 'https://www.amd.com/en-us/corporate/blog/rss', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'Intel AI', url: 'https://www.intel.com/content/www/us/en/artificial-intelligence/rss.html', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'Google TPU', url: 'https://cloud.google.com/tpu/blog/feed', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'Qualcomm AI', url: 'https://www.qualcomm.com/news/rss', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'Apple Machine Learning Research', url: 'https://machinelearning.apple.com/blog', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'IBM Research', url: 'https://research.ibm.com/blog/rss.xml', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'Groq Blog', url: 'https://groq.com/blog/', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'SambaNova Blog', url: 'https://sambanova.ai/blog/', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'Cerebras Systems', url: 'https://www.cerebras.net/blog', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'Huawei Ascend (华为昇腾)', url: 'https://www.huawei.com/en/news/rss-feeds', category: '硬件', updateFrequency: '每周', isRecommended: true },
      { name: 'HiSilicon (海思半导体)', url: 'https://www.hisilicon.com/', category: '硬件', updateFrequency: '每月', isRecommended: true },
      { name: 'Cambricon (寒武纪)', url: 'https://www.cambricon.com/', category: '硬件', updateFrequency: '每月', isRecommended: true },

      // === 产品分类（AI 产品和应用）===
      { name: 'Product Hunt', url: 'https://www.producthunt.com/feed', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'Adobe Blog', url: 'https://www.adobe.com/blog/rss.xml', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Adobe Firefly', url: 'https://www.adobe.com/sensei/generative-ai/firefly.html', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Notion Blog', url: 'https://www.notion.so/blog/rss.xml', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Notion AI', url: 'https://www.notion.so/product/ai', category: '产品', updateFrequency: '每月', isRecommended: true },
      { name: 'GitHub Blog', url: 'https://github.blog/feed/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'GitHub Copilot', url: 'https://github.com/features/copilot', category: '产品', updateFrequency: '每月', isRecommended: true },
      { name: 'Canva Blog', url: 'https://www.canva.com/blog/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Canva AI', url: 'https://www.canva.com/magic-design', category: '产品', updateFrequency: '每月', isRecommended: true },
      { name: 'Figma Blog', url: 'https://www.figma.com/blog/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Jasper Blog', url: 'https://www.jasper.ai/blog', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Copy.ai Blog', url: 'https://www.copy.ai/blog', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Midjourney Blog', url: 'https://www.midjourney.com/blog', category: '产品', updateFrequency: '每月', isRecommended: true },
      { name: 'RunwayML Blog', url: 'https://runwayml.com/blog/feed.xml', category: '产品', updateFrequency: '每月', isRecommended: true },
      { name: 'Stable Diffusion', url: 'https://stability.ai/blog', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Wenxin Yiyan (百度文心一言)', url: 'https://yiyan.baidu.com/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Tongyi Qianwen (阿里通义千问)', url: 'https://tongyi.aliyun.com/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Hunyuan (腾讯混元)', url: 'https://hunyuan.tencent.com/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Doubao (字节豆包)', url: 'https://www.doubao.com/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Kimi (月之暗面)', url: 'https://kimi.moonshot.cn/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Zhipu Chat (智谱清言)', url: 'https://chatglm.cn/', category: '产品', updateFrequency: '每周', isRecommended: true },

      // === 大厂分类（互联网和 AI 大厂动向）===
      { name: 'Google Blog', url: 'https://blog.google/rss/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Google Cloud', url: 'https://cloud.google.com/blog/rss', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Microsoft Blog', url: 'https://blogs.microsoft.com/feed/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Azure Blog', url: 'https://azure.microsoft.com/en-us/blog/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Meta Blog', url: 'https://about.fb.com/news/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Meta Engineering', url: 'https://engineering.fb.com/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Amazon Web Services Blog', url: 'https://aws.amazon.com/blogs/aws/feed/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Amazon Science', url: 'https://www.amazon.science/blog/feed', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Apple Newsroom', url: 'https://www.apple.com/newsroom/rss-feed.rss', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'IBM Blog', url: 'https://www.ibm.com/blog/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Salesforce Blog', url: 'https://www.salesforce.com/blog/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Oracle Blog', url: 'https://blogs.oracle.com/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'SAP Blog', url: 'https://blogs.sap.com/feed/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Alibaba Cloud (阿里云开发者社区)', url: 'https://developer.aliyun.com/rss', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Tencent Technology (腾讯科技)', url: 'https://new.qq.com/rss/tech.xml', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Tencent Developer (腾讯开发者)', url: 'https://cloud.tencent.com/developer/rss', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Baidu AI (百度AI)', url: 'https://ai.baidu.com/rss', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'ByteDance Tech (字节跳动技术博客)', url: 'https://techblog.toutiao.com/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Huawei Developer (华为开发者社区)', url: 'https://developer.huawei.com/consumer/cn/rss', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'Xiaomi Technology (小米技术博客)', url: 'https://dev.mi.com/', category: '大厂', updateFrequency: '每周', isRecommended: true },
      { name: 'JD Tech (京东技术)', url: 'https://tech.jd.com/', category: '大厂', updateFrequency: '每周', isRecommended: true },

      // 综合/资讯
      { name: 'VentureBeat AI', url: 'https://venturebeat.com/ai/feed/', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'TechCrunch AI', url: 'https://techcrunch.com/category/artificial-intelligence/feed/', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'MIT Technology Review', url: 'https://www.technologyreview.com/feed/', category: '大厂', updateFrequency: '每日', isRecommended: true },
      { name: 'Wired Science', url: 'https://www.wired.com/feed/science/rss.xml', category: '模型', updateFrequency: '每日', isRecommended: true },

      // === 科技博客（新增30个）===
      { name: '36氪', url: 'https://36kr.com/feed', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: '虎嗅网', url: 'https://www.huxiu.com/rss/0.xml', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: '极客公园', url: 'https://www.geekpark.net/rss', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'InfoQ', url: 'https://www.infoq.cn/feed', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: '阮一峰的网络日志', url: 'https://www.ruanyifeng.com/blog/atom.xml', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Matrix67', url: 'https://www.matrix67.com/blog/feed', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: '机器之心', url: 'https://www.jiqizhixin.com/rss', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: '量子位', url: 'https://www.qbitai.com/feed', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: '新智元', url: 'https://mp.weixin.qq.com/mp/homepage?__biz=MzI3MTA0MTk1MA==&hid=1&sn=5c30a5a5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b5b', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'AI科技大本营', url: 'https://blog.csdn.net/dQCFKyQDXYm3F8rB0/rss/list', category: '模型', updateFrequency: '每周', isRecommended: true },
      { name: 'CSDN博客', url: 'https://blog.csdn.net/rss/list', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: '掘金技术社区', url: 'https://juejin.cn/rss/backend', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'SegmentFault', url: 'https://segmentfault.com/feeds/blogs', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'V2EX', url: 'https://www.v2ex.com/index.xml', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'Open Source', url: 'https://opensource.com/feed', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'The Verge', url: 'https://www.theverge.com/rss/index.xml', category: '硬件', updateFrequency: '每日', isRecommended: true },
      { name: 'Ars Technica', url: 'https://feeds.arstechnica.com/arstechnica/index', category: '硬件', updateFrequency: '每日', isRecommended: true },
      { name: 'Engadget', url: 'https://www.engadget.com/rss.xml', category: '硬件', updateFrequency: '每日', isRecommended: true },
      { name: 'Gizmodo', url: 'https://gizmodo.com/rss', category: '硬件', updateFrequency: '每日', isRecommended: true },
      { name: 'Slashdot', url: 'http://rss.slashdot.org/Slashdot/slashdotMain', category: '硬件', updateFrequency: '每日', isRecommended: true },
      { name: 'Hacker News', url: 'https://news.ycombinator.com/rss', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'A List Apart', url: 'https://alistapart.com/main/feed/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Smashing Magazine', url: 'https://www.smashingmagazine.com/feed/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'CSS-Tricks', url: 'https://css-tricks.com/feed/', category: '产品', updateFrequency: '每周', isRecommended: true },
      { name: 'Dev.to', url: 'https://dev.to/feed', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'Medium Technology', url: 'https://medium.com/tag/technology/feed', category: '产品', updateFrequency: '每日', isRecommended: true },
      { name: 'Medium AI', url: 'https://medium.com/tag/artificial-intelligence/feed', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'Towards Data Science', url: 'https://towardsdatascience.com/feed', category: '模型', updateFrequency: '每日', isRecommended: true },
      { name: 'KDnuggets', url: 'https://www.kdnuggets.com/feed', category: '模型', updateFrequency: '每日', isRecommended: true },
    ];

    // 插入推荐源
    const insertedSources = await db
      .insert(rssSources)
      .values(
        recommendedSources.map((source) => ({
          userId: demoUserId,
          ...source,
          status: 'healthy',
        }))
      )
      .returning();

    return NextResponse.json({
      success: true,
      message: `成功初始化 ${insertedSources.length} 个推荐源`,
      data: {
        count: insertedSources.length,
        sources: insertedSources,
      },
    });
  } catch (error) {
    console.error('Init sources error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : '初始化失败' },
      { status: 500 }
    );
  }
}

/**
 * 获取数据库中的 RSS 源
 * GET /api/init/sources
 */
export async function GET() {
  try {
    const db = await getDb();

    const sources = await db.select().from(rssSources);

    return NextResponse.json({
      success: true,
      data: sources,
    });
  } catch (error) {
    return NextResponse.json(
      { error: '获取源列表失败' },
      { status: 500 }
    );
  }
}
