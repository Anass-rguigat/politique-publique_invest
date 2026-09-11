import { useState } from 'react';
import { CSS, WHITE } from './components/EServicesStyles';
import HeroSection from './components/HeroSection';
import CatalogSection from './components/CatalogSection';

/**
 * E-services page: sections as components in features/e-services/components/.
 */
export default function EServicesPage() {
  const [activeCategory, setActiveCategory] = useState('all');

  return (
    <>
      <style>{CSS}</style>
      <div style={{ background: WHITE, minHeight: '100vh' }}>
        <HeroSection />
        <CatalogSection activeCategory={activeCategory} setActiveCategory={setActiveCategory} />
      </div>
    </>
  );
}
