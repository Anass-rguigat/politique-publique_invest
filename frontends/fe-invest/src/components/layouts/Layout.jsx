import Navbar from '../common/Navbar';
import FooterSection from '../common/FooterSection';
import ChatbotWidget from '../common/ChatbotWidget';
import BackToTop from '../common/BackToTop';
import heroVideoUrl from '../../data/constants/heroVideoUrl';

// Logo: add src/assets/logo.png and use: import logoImg from '../../assets/logo.png'; or put logo in public/ and use '/logo.png'
const logoImg = '/vite.svg';

/** Hidden video that preloads the hero asset so it's cached when user clicks logo to go home. */
function HeroVideoPreload() {
  return (
    <video
      src={heroVideoUrl}
      preload="auto"
      style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
      aria-hidden="true"
    />
  );
}

export default function Layout({ children }) {
  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased ">
      <HeroVideoPreload />
      <Navbar logoUrl={logoImg} />
      {children}
      <FooterSection />
      <ChatbotWidget />
      <BackToTop />
    </div>
  );
}
