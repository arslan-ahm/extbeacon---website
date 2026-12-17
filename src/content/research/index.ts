import type { StageName } from '~/three/voxels/targets';

export interface ResearchChapter {
  id: string;
  meta: string;
  title: string;
  body: string;
  stage: Exclude<StageName, 'pillars'>;
}

// COPY: owner to review. Describes how we work, not results we have not measured.
// Used until the database is connected; after that the admin's topics are shown.
export const researchPage = {
  title: 'How we research before we build.',
  subtitle:
    'Every project starts with three questions: who will use it, what the business needs, and how success will be measured. These are the methods we use to answer them.',
  chapters: [
    {
      id: 'research-users',
      meta: 'Users',
      title: 'Who will use it',
      body: 'We talk to the people who will use the product, watch how they work today, and turn what we learn into clear user journeys before any screen is designed.',
      stage: 'laptop',
    },
    {
      id: 'research-performance',
      meta: 'Performance',
      title: 'How it performs',
      body: 'We measure page speed, accessibility and search visibility on every build, so decisions rest on numbers as well as opinions.',
      stage: 'phone',
    },
    {
      id: 'research-market',
      meta: 'Market',
      title: 'What already exists',
      body: 'We study comparable products to see what people already expect, what works, and where a new approach can stand out.',
      stage: 'tablet',
    },
  ] satisfies ResearchChapter[],
};
