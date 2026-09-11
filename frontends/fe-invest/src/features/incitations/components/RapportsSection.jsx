import Heading from './Heading';
import Section from './Section';
import RapportsCarousel from './RapportsCarousel';

export default function RapportsSection({ sectionRef, inV }) {
  return (
    <Section id="rapports">
      <div ref={sectionRef}>
        <Heading kicker="Documentation officielle" title="Rapports &" green="publications" inV={inV} />
        <RapportsCarousel />
      </div>
    </Section>
  );
}
