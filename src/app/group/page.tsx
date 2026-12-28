import { pageMeta } from '@/lib/seo';
import { GroupClient } from './ui';

export const metadata = pageMeta({ title: 'My group', description: 'How your group is getting on in LetsVibeAI Studio.', path: '/group', noIndex: true });
export default function GroupPage() { return <GroupClient />; }
