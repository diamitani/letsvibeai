import { pageMeta } from '@/lib/seo';
import { EntriesClient } from './ui';

export const metadata = pageMeta({ title: 'Entries', description: 'What visitors sent through your app.', path: '/studio', noIndex: true });

export default async function EntriesPage({ params }: { params: Promise<{ id: string }> }) {
  return <EntriesClient id={(await params).id} />;
}
