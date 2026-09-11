export default function Eyebrow({ text, center = false }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 13, marginBottom: 14, justifyContent: center ? 'center' : 'flex-start' }}>
      <div style={{ position: 'relative', width: center ? 40 : 46, height: 1, overflow: 'hidden', flexShrink: 0 }}>
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right,transparent,rgba(0,98,51,0.32))' }} />
        <div className="ac-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
      </div>
      <span style={{ fontFamily: "'DM Sans',sans-serif", fontSize: 'clamp(9px,1vw,10px)', fontWeight: 700, letterSpacing: '0.34em', textTransform: 'uppercase', background: 'linear-gradient(135deg,#00a050,#006233 50%,#008844)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text' }}>{text}</span>
      {center && (
        <div style={{ position: 'relative', width: 40, height: 1, overflow: 'hidden', flexShrink: 0 }}>
          <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to left,transparent,rgba(0,98,51,0.32))' }} />
          <div className="ac-scan" style={{ position: 'absolute', left: 0, right: 0, height: '100%', background: 'linear-gradient(to right,transparent,#006233,transparent)' }} />
        </div>
      )}
    </div>
  );
}
