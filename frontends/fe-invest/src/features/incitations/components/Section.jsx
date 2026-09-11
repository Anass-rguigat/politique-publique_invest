import { RULE } from './IncitationsStyles';

export default function Section({ id, children, tint }) {
  return (
    <section id={id}
      style={{
        padding: 'clamp(4rem,6.5vw,6rem) 0',
        borderTop: `1px solid ${RULE}`,
        scrollMarginTop: 32,
        background: tint ? 'linear-gradient(180deg,rgba(0,98,51,0.018) 0%,#fff 100%)' : '#fff',
      }}
    >
      {children}
    </section>
  );
}
