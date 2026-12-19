import { colors, fonts } from '../../theme';
import { writingDirection } from '../../lib/i18n';

/**
 * A real browser drop-down for the desktop website (only rendered on web).
 * Shows a small label above the chosen value, like the search bar in the design.
 */
export function Select<V extends string | number>({
  label,
  value,
  options,
  onChange,
  minWidth = 140,
}: {
  label: string;
  value: V;
  options: { value: V; label: string }[];
  onChange: (v: V) => void;
  minWidth?: number;
}) {
  return (
    <label
      style={{
        flex: `${minWidth} 1 0px`,
        minWidth: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        padding: '8px 14px',
        borderRadius: 14,
        background: colors.surfaceAlt,
        color: colors.textMuted,
        fontFamily: fonts.regular,
        fontSize: 12.5,
        direction: writingDirection(),
        cursor: 'pointer',
      }}
    >
      {label}
      <select
        value={String(value)}
        onChange={(e) => {
          const raw = e.target.value;
          const hit = options.find((o) => String(o.value) === raw);
          if (hit) onChange(hit.value);
        }}
        style={{ border: 0, background: 'transparent', fontFamily: fonts.semibold, fontSize: 15, color: colors.text, padding: 0, outline: 'none', cursor: 'pointer' }}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}
