import { pageMeta } from '@/lib/seo';
import { realAppsOn } from '@/lib/v0-server';
import { StudioHome } from './home';

export const metadata = pageMeta({
  title: 'Studio: build an app by describing it',
  description: 'Describe an app in plain English, watch it appear, change it by chatting, then publish it to your own portfolio. Free to start.',
  path: '/studio',
});

export default function StudioPage() {
  return <StudioHome full={realAppsOn()} />;
}
