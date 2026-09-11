import { useState } from 'react';
import { Globe } from 'lucide-react';
export default function FlagImage({ iso2, size = 28, radius = 4 }) {
  const [err, setErr] = useState(false);
  const code = iso2?.toLowerCase();
  if (!code || err) return (<div style={{ width: size * 1.4, height: size, borderRadius: radius, background: 'rgba(15,23,42,0.06)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Globe size={size * 0.55} style={{ color: '#0f172a' }} /></div>);
  return (<img src={'https://flagcdn.com/w80/' + code + '.png'} alt={iso2} style={{ width: size * 1.4, height: size, objectFit: 'cover', borderRadius: radius, display: 'block', flexShrink: 0 }} onError={() => setErr(true)} />);
}
