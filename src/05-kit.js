/* ------------------------------------------------------------------ *
 * Design tokens: only host --dsw-alias-* tokens, so both themes work.
 * ------------------------------------------------------------------ */
const TOK = {
  text: 'var(--dsw-alias-label-primary)',
  sub: 'var(--dsw-alias-label-secondary)',
  dim: 'var(--dsw-alias-label-tertiary)',
  line: 'var(--dsw-alias-border-l2)',
  lineSoft: 'var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, rgba(127,127,127,0.18)))',
  card: 'var(--dsw-alias-card-fill)',
  layer: 'var(--dsw-alias-bg-layer-2)',
  layer3: 'var(--dsw-alias-bg-layer-3)',
  accent: 'var(--dsw-alias-brand-primary)',
  ok: 'var(--dsw-alias-state-success-primary)',
  bad: 'var(--dsw-alias-state-error-primary)',
  warn: 'var(--dsw-alias-state-warn-primary)',
  mono: 'var(--dsw-font-mono, var(--ds-font-family-code, ui-monospace, Consolas, monospace))',
  radius: 'var(--dsw-radius-md)',
  radiusSm: 'var(--dsw-radius-sm)',
};

const S = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
    color: TOK.text, fontSize: 13, lineHeight: 1.55, background: TOK.layer,
  },
  tabs: {
    display: 'flex', flexWrap: 'wrap', gap: 4, padding: '8px 10px',
    borderBottom: `1px solid ${TOK.lineSoft}`, flex: '0 0 auto',
  },
  body: { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '10px 12px 28px' },
  card: {
    background: TOK.card, border: `1px solid ${TOK.line}`,
    borderRadius: TOK.radius, padding: '10px 12px', marginBottom: 10,
  },
  h: { fontSize: 13, fontWeight: 600, margin: '0 0 4px' },
  hint: { color: TOK.sub, fontSize: 12, margin: '0 0 8px' },
  row: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' },
  field: { display: 'flex', flexDirection: 'column', gap: 3, minWidth: 76 },
  label: { color: TOK.sub, fontSize: 11 },
  input: {
    fontFamily: 'inherit', fontSize: 12.5, color: TOK.text,
    background: TOK.layer3, border: `1px solid ${TOK.line}`,
    borderRadius: TOK.radiusSm, padding: '5px 8px', outline: 'none', minWidth: 0,
  },
  mono: { fontFamily: TOK.mono, fontSize: 12.5 },
  scrollX: { overflowX: 'auto' },
};

/** Tab chip. */
function TabBtn({ active, children, onClick }) {
  return h('button', {
    type: 'button', onClick, 'aria-pressed': active,
    style: {
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '5px 10px', fontSize: 12.5, cursor: 'pointer',
      color: active ? TOK.text : TOK.sub,
      background: active ? TOK.card : 'transparent',
      border: `1px solid ${active ? TOK.line : 'transparent'}`,
      borderRadius: 999, fontWeight: active ? 600 : 400, fontFamily: 'inherit',
    },
  }, children);
}

/** Small action button. */
function Btn({ children, onClick, tone, size }) {
  const bg = tone === 'primary' ? TOK.accent : 'transparent';
  const fg = tone === 'primary' ? 'var(--dsw-alias-label-on-primary, #fff)' : TOK.text;
  return h('button', {
    type: 'button', onClick,
    style: {
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'xs' ? '3px 8px' : '5px 11px',
      fontSize: size === 'xs' ? 11.5 : 12.5, fontFamily: 'inherit', cursor: 'pointer',
      color: fg, background: bg,
      border: `1px solid ${tone === 'primary' ? 'transparent' : TOK.line}`,
      borderRadius: TOK.radiusSm, whiteSpace: 'nowrap',
    },
  }, children);
}

/** Labelled text/number input. */
function Field({ label, value, onChange, type, step, width, placeholder }) {
  return h('label', { style: { ...S.field, width } },
    h('span', { style: S.label }, label),
    h('input', {
      type: type ?? 'number', value, step, placeholder,
      onChange: (e) => onChange(e.target.value),
      style: S.input,
    }));
}

/** Labelled select. */
function Pick({ label, value, onChange, options, width }) {
  return h('label', { style: { ...S.field, width } },
    h('span', { style: S.label }, label),
    h('select', {
      value, onChange: (e) => onChange(e.target.value), style: S.input,
    }, options.map((o) => h('option', { key: o.value, value: o.value }, o.label))));
}

/** A subtle inline note. */
function Note({ children, tone }) {
  const color = tone === 'bad' ? TOK.bad : tone === 'warn' ? TOK.warn : TOK.sub;
  return h('div', { style: { color, fontSize: 11.5, marginTop: 6 } }, children);
}
