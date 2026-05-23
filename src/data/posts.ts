export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  date: string;
  author: string;
  category: string;
  image: string;
  slug: string;
}

export const posts: BlogPost[] = [
  {
    id: '1',
    title: 'Top 10 AI Tools for Students in 2026',
    excerpt: 'Discover the best AI tools that will help you study smarter, not harder. From research assistants to writing aids.',
    date: 'Feb 25, 2026',
    author: 'Admin',
    category: 'Education',
    image: 'https://picsum.photos/seed/students/800/450',
    slug: 'top-10-ai-tools-for-students'
  },
  {
    id: '2',
    title: 'How to Make Money with ChatGPT: A Complete Guide',
    excerpt: 'Learn the proven strategies to monetize your AI skills and build a sustainable income stream using ChatGPT.',
    date: 'Feb 20, 2026',
    author: 'Admin',
    category: 'Business',
    image: 'https://picsum.photos/seed/money/800/450',
    slug: 'make-money-with-chatgpt'
  },
  {
    id: '3',
    title: 'Best AI Video Editors 2026: Which One Should You Choose?',
    excerpt: 'We compare the top AI video editing platforms to help you find the perfect tool for your content creation needs.',
    date: 'Feb 15, 2026',
    author: 'Admin',
    category: 'Video',
    image: 'https://picsum.photos/seed/video/800/450',
    slug: 'best-ai-video-editors-2026'
  },
  {
    id: '4',
    title: 'The Ethics of AI: Navigating the Moral Landscape',
    excerpt: 'As AI becomes more integrated into our lives, we must address the ethical implications of its development and use.',
    date: 'Mar 01, 2026',
    author: 'Admin',
    category: 'AI Ethics',
    image: 'https://picsum.photos/seed/ethics/800/450',
    slug: 'ethics-of-ai'
  },
  {
    id: '5',
    title: 'Future of AI: What to Expect in the Next Decade',
    excerpt: 'From AGI to humanoid robots, explore the exciting and sometimes terrifying possibilities of AI in the future.',
    date: 'Mar 02, 2026',
    author: 'Admin',
    category: 'Future of AI',
    image: 'https://picsum.photos/seed/future/800/450',
    slug: 'future-of-ai'
  },
  {
    id: '6',
    title: 'AI in Business: Transforming Industries and Operations',
    excerpt: 'Discover how businesses are leveraging AI to optimize workflows, enhance customer experiences, and drive growth.',
    date: 'Mar 03, 2026',
    author: 'Admin',
    category: 'AI in Business',
    image: 'https://picsum.photos/seed/business/800/450',
    slug: 'ai-in-business'
  },
  {
    id: '7',
    title: 'How-To: Master Midjourney v6 for Photorealistic Art',
    excerpt: 'A step-by-step guide on using advanced prompts and parameters to create stunningly realistic AI images.',
    date: 'Mar 10, 2026',
    author: 'Admin',
    category: 'Designers',
    image: 'https://picsum.photos/seed/midjourney-guide/800/450',
    slug: 'master-midjourney-v6'
  },
  {
    id: '8',
    title: 'How-To: Build a Full-Stack App with Cursor and v0',
    excerpt: 'Learn how to leverage AI-first coding tools to go from idea to production-ready application in record time.',
    date: 'Mar 12, 2026',
    author: 'Admin',
    category: 'Developers',
    image: 'https://picsum.photos/seed/dev-guide/800/450',
    slug: 'build-app-with-cursor'
  },
  {
    id: '9',
    title: 'How-To: Automate Your Content Calendar with HeyGen',
    excerpt: 'Streamline your social media presence by using AI avatars to generate high-quality video content at scale.',
    date: 'Mar 14, 2026',
    author: 'Admin',
    category: 'Marketing',
    image: 'https://picsum.photos/seed/marketing-guide/800/450',
    slug: 'automate-content-heygen'
  },
  {
    id: '10',
    title: 'How-To: Scale Your Support with Zendesk AI',
    excerpt: 'A comprehensive guide to setting up AI agents that handle 70% of common customer queries automatically.',
    date: 'April 12, 2026',
    author: 'Admin',
    category: 'AI in Business',
    image: 'https://picsum.photos/seed/support-guide/800/450',
    slug: 'scale-support-zendesk'
  }
];
