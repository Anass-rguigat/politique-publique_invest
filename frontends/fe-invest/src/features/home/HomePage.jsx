import HeroSection from './components/HeroSection';
import SectorsSection from './components/SectorsSection';
import MoroccoRegionsSection from './components/MoroccoRegionsSection';
import FeaturedOpportunitiesSection from './components/FeaturedOpportunitiesSection';
import Successstoriessection from './components/SuccessStoriesSection';
import NewsInsightsSection from './components/NewsInsightsSection';
/**
 * Home page: full landing with all sections as components in pages/home/components/.
 */
export default function HomePage() {
  return (
    <main>
      <HeroSection />
      <SectorsSection />
      <MoroccoRegionsSection />
      <FeaturedOpportunitiesSection />
      <Successstoriessection />
      <NewsInsightsSection />
    </main>
  );
}
