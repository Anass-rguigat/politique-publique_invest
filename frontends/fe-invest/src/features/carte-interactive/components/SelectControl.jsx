import { ChevronDown } from 'lucide-react';
import { GREEN, DARK } from './Constants';

export default function SelectControl({ label, value, onChange, options, icon: Icon }) {
  return (
    /* flex: 1 with a min-width keeps two selects side-by-side on desktop;
       the parent's flex-wrap + the CSS class turns them full-width on mobile */
    <div style={{ flex: 1, minWidth: 160, width: '100%' }}>
      <label style={{ display: 'block', fontFamily: "'DM Sans',sans-serif", fontSize: 10, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: DARK, marginBottom: 6 }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        {Icon && (
          <Icon
            size={13}
            style={{ position: 'absolute', left: 13, top: '50%', transform: 'translateY(-50%)', color: GREEN, pointerEvents: 'none', zIndex: 2 }}
          />
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="ci2-select"
          style={{ paddingLeft: Icon ? '36px' : '14px' }}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
        <ChevronDown size={13} style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', color: DARK, pointerEvents: 'none' }} />
      </div>
    </div>
  );
}