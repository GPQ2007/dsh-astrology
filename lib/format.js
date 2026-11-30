/** 把排盘结果渲染成紧凑、可读的中文文本。 */

const fmtDeg = (d) => {
  const deg = Math.floor(d);
  const min = Math.round((d - deg) * 60);
  return min === 60 ? `${deg + 1}°00′` : `${deg}°${String(min).padStart(2, '0')}′`;
};

export const fmtSign = (s) => `${s.glyph}${s.zh}${fmtDeg(s.degree)}`;
const fmtPos = (p) => fmtSign(p.sign);

const HOUSE_ORDINAL = ['一', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二'];

export function renderChartText(chart, options = {}) {
  const { compact = false } = options;
  const lines = [];
  const m = chart.meta;

  lines.push(`【命盘】${m.localInput}｜${Math.abs(m.lat).toFixed(2)}°${m.lat >= 0 ? 'N' : 'S'} `
    + `${Math.abs(m.lon).toFixed(2)}°${m.lon >= 0 ? 'E' : 'W'}｜宫位 ${m.houseSystem}`);
  lines.push(`UTC ${m.utc}｜恒星时 ${fmtDeg(m.siderealTimeDeg / 15 * 15)}｜黄赤交角 ${m.obliquity}°`);
  lines.push('');

  lines.push('【四轴】');
  for (const a of chart.angles) lines.push(`  ${a.zh} ${fmtPos(a)}`);
  lines.push('');

  lines.push('【行星】');
  for (const p of chart.planets) {
    const r = p.retrograde ? ' ℞' : '';
    const dig = p.dignity.length ? ` 〔${p.dignity.join('·')}〕` : '';
    lines.push(`  ${p.glyph} ${p.zh}${r} ${fmtPos(p)} 第${HOUSE_ORDINAL[p.house - 1]}宫${dig}`);
  }
  for (const n of chart.nodes) {
    lines.push(`  ${n.glyph} ${n.zh} ${fmtPos(n)} 第${HOUSE_ORDINAL[n.house - 1]}宫`);
  }
  lines.push('');

  if (!compact) {
    lines.push('【宫头】');
    const chunks = chart.houses.cusps.map((c) => `第${HOUSE_ORDINAL[c.house - 1]}宫 ${fmtSign(c.sign)}`);
    for (let i = 0; i < chunks.length; i += 3) lines.push(`  ${chunks.slice(i, i + 3).join('　')}`);
    lines.push('');
  }

  lines.push('【相位】');
  const asp = chart.aspects;
  if (!asp.length) lines.push('  （无）');
  for (const a of asp) {
    const tag = a.exact ? ' 精准' : '';
    lines.push(`  ${a.aZh} ${a.glyph} ${a.bZh}  ${a.aspectZh} 容许度 ${a.orb}°${tag}`);
  }
  lines.push('');

  const b = chart.balance;
  const el = Object.entries(b.elements).map(([k, v]) => `${k}${v}`).join(' ');
  const mo = Object.entries(b.modalities).map(([k, v]) => `${k}${v}`).join(' ');
  lines.push(`【平衡】元素 ${el}｜模式 ${mo}｜${Object.entries(b.polarity).map(([k, v]) => `${k}${v}`).join(' ')}`);

  return lines.join('\n');
}

export function renderTransitText(transit, natal, hits) {
  const lines = [`【行运】${transit.meta.localInput} → 本命盘（${natal.meta.localInput}）`, ''];
  lines.push('行运行星位置：');
  for (const p of transit.planets) {
    lines.push(`  ${p.glyph} ${p.zh}${p.retrograde ? ' ℞' : ''} ${fmtPos(p)}`);
  }
  lines.push('');
  lines.push('对本命的相位（按容许度，取最紧密 20 条）：');
  if (!hits.length) lines.push('  （无主要相位）');
  for (const h of hits.slice(0, 20)) {
    lines.push(`  行运${h.aZh} ${h.glyph} 本命${h.bZh}  ${h.aspectZh} 容许度 ${h.orb}°`);
  }
  return lines.join('\n');
}

export function renderSynastryText(a, b, cross) {
  const lines = [`【合盘】A: ${a.meta.localInput}　B: ${b.meta.localInput}`, ''];
  lines.push('跨盘相位（按容许度，取最紧密 25 条）：');
  if (!cross.length) lines.push('  （无主要相位）');
  for (const h of cross.slice(0, 25)) {
    lines.push(`  A.${h.aZh} ${h.glyph} B.${h.bZh}  ${h.aspectZh} 容许度 ${h.orb}°`);
  }
  return lines.join('\n');
}

export const format = { fmtDeg, fmtPos, renderChartText, renderTransitText, renderSynastryText };
export { fmtDeg, fmtPos };
