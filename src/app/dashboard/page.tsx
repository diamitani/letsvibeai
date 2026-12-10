import { catalog, slimCourse } from '@/lib/catalog';
import { pageMeta } from '@/lib/seo';
import { DashboardClient } from './ui';

export const metadata = pageMeta({
  title: 'Dashboard',
  description: 'Pick up where you left off: your next lesson, course progress and missions.',
  path: '/dashboard',
  noIndex: true,
});

export default function DashboardPage() {
  return <DashboardClient courses={catalog.map(slimCourse)} />;
}
