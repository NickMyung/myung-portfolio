import { PortfolioPage } from '@/components/PortfolioPage';
import { PersonalProjects } from '@/components/PersonalProjects';

export const metadata = { title: 'Personal projects | Nick Soto Conde', description: 'Independent explorations through data, research and software.' };

export default function Page() {
  return <PortfolioPage><PersonalProjects /></PortfolioPage>;
}
