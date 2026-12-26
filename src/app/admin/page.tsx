import { pageMeta } from '@/lib/seo';
import { AdminClient } from './ui';

export const metadata = pageMeta({ title: 'Owner dashboard', description: 'For LetsVibeAI organizers.', path: '/admin', noIndex: true });

export default function AdminPage() {
  return <AdminClient />;
}
