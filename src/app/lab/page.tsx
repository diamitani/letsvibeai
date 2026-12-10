import { pageMeta } from '@/lib/seo';
import { LabClient } from './ui';

export const metadata = pageMeta({
  title: 'My lab',
  description: 'Set up your own agent, then learn by building: guided labs with your work saved to your learner record.',
  path: '/lab',
  noIndex: true,
});

export default function LabPage() {
  return <LabClient />;
}
