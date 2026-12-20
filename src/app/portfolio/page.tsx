import { pageMeta } from '@/lib/seo';
import { Portfolio } from './ui';
export const metadata = pageMeta({ title:'My portfolio', description:'Reviewed agent builds and challenge evidence.', path:'/portfolio', noIndex:true });
export default function PortfolioPage() { return <Portfolio />; }
