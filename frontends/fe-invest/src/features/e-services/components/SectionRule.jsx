import { GREEN } from './EServicesStyles';

export default function SectionRule({ center = false }) {
  return (
    <div
      style={{
        height: 1,
        width: 52,
        marginTop: 18,
        background: center
          ? `linear-gradient(to right,transparent,${GREEN},transparent)`
          : `linear-gradient(to right,${GREEN},transparent)`,
        transformOrigin: center ? 'center' : 'left',
        marginLeft: center ? 'auto' : undefined,
        marginRight: center ? 'auto' : undefined,
      }}
    />
  );
}
