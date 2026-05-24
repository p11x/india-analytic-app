import { useEffect, useState, useRef } from 'react';

interface Props {
  value: number;
  label: string;
  prefix?: string;
  suffix?: string;
  color: string;
  decimals?: number;
  duration?: number;
  subtitle?: string;
}

export const AnimatedCounterCard = (props: Props) => {
  const {
    value,
    label,
    prefix = '',
    suffix = '',
    color,
    decimals = 1,
    duration = 1500,
    subtitle,
  } = props;
  const [display, setDisplay] = useState(0);
  const ref = useRef<number>(0);

  useEffect(() => {
    const start = Date.now();
    const tick = () => {
      const t = Math.min((Date.now() - start) / duration, 1);
      const ease = 1 - Math.pow(1 - t, 4);
      ref.current = value * ease;
      setDisplay(ref.current);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [value, duration]);

  return (
    <div
      style={{
        background: '#0f1629',
        border: '1px solid #1e2d4a',
        borderTop: `3px solid ${color}`,
        borderRadius: 12,
        padding: '16px 20px',
        textAlign: 'center',
      }}
    >
      <div
        style={{
          fontSize: 10,
          color: '#64748b',
          letterSpacing: '0.1em',
          textTransform: 'uppercase',
          marginBottom: 8,
        }}
      >
        {label}
      </div>
      <div
        style={{
          fontSize: 28,
          fontWeight: 900,
          color,
          fontVariantNumeric: 'tabular-nums',
          lineHeight: 1,
        }}
      >
        {prefix}
        {display.toFixed(decimals)}
        {suffix}
      </div>
      {subtitle && (
        <div style={{ fontSize: 11, color: '#475569', marginTop: 6 }}>
          {subtitle}
        </div>
      )}
    </div>
  );
};
