import { pageMeta } from '@/lib/seo';
import { StudioProject } from '../workspace';

export const metadata = pageMeta({ title: 'Studio project', description: 'Your app in LetsVibeAI Studio.', path: '/studio', noIndex: true });

export default async function StudioProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return <StudioProject id={(await params).id} />;
}
