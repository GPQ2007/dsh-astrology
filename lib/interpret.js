/**
 * 解读编排：把命盘整理成「可判读的结构事实」，再挂上课程规则。
 *
 * 这里只做结构化归纳与排序，不生成自由散文——措辞交给模型，
 * 免得插件在缺乏依据时编造。
 */

import { matchRules, loadKb, conceptMap } from './kb.js';
import { SIGN_ZH } from './engine.js';

const MODERN_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const TRAD_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];

const PLANET_ZH = {
  Sun: '太阳', Moon: '月亮', Mercury: '水星', Venus: '金星', Mars: '火星',
  Jupiter: '木星', Saturn: '土星', Uranus: '天王星', Neptune: '海王星', Pluto: '冥王星',
};

/** 由命盘导出结构化判读上下文。 */
export function buildContext(chart) {
  const ascSign = chart.angles.find((a) => a.key === 'ASC').sign.index;

  const houseRuler = {};
  const houseRulersTrad = {};
  for (let h = 1; h <= 12; h += 1) {
    const cusp = chart.houses.cusps[h - 1];
    houseRuler[h] = MODERN_RULER[cusp.sign.index];
    houseRulersTrad[h] = TRAD_RULER[cusp.sign.index];
  }

  const chartRulerKey = MODERN_RULER[ascSign];
  const chartRuler = chart.planets.find((p) => p.key === chartRulerKey) ?? null;

  return {
    planets: chart.planets,
    angles: chart.angles,
    aspects: chart.aspects,
    nodes: chart.nodes,
    houses: chart.houses,
    balance: chart.balance,
    houseRuler,
    houseRulersTrad,
    ascSign,
    chartRuler,
    meta: chart.meta,
  };
}

const FOCUS_HOUSES = {
  personality: [1, 5, 9],
  love: [5, 7, 8],
  career: [2, 6, 10],
  wealth: [2, 8, 11],
  health: [1, 6, 12],
  family: [4, 10],
  study: [3, 9],
  spiritual: [9, 12],
};

const FOCUS_PLANETS = {
  personality: ['Sun', 'Moon', 'ASC'],
  love: ['Venus', 'Moon', 'Mars'],
  career: ['Sun', 'Saturn', 'MC'],
  wealth: ['Venus', 'Jupiter', 'Saturn'],
  health: ['Sun', 'Moon', 'Mars', 'Saturn'],
  family: ['Moon', 'Saturn'],
  study: ['Mercury', 'Jupiter'],
  spiritual: ['Neptune', 'Pluto', 'Jupiter'],
};

export const FOCUS_AREAS = Object.keys(FOCUS_HOUSES);

function focusBoost(hit, focus) {
  if (!focus || !FOCUS_AREAS.includes(focus)) return 0;
  const houses = FOCUS_HOUSES[focus];
  const planets = FOCUS_PLANETS[focus];
  let boost = 0;
  const m = hit.match ?? {};
  if (m.house && houses.includes(m.house)) boost += 25;
  if (m.inHouse && houses.includes(m.inHouse)) boost += 20;
  if (m.planet && planets.includes(m.planet)) boost += 15;
  if (m.a && planets.includes(m.a)) boost += 8;
  if (m.b && planets.includes(m.b)) boost += 8;
  return boost;
}

/** 结构性事实：不依赖知识库也能给出的判读骨架。 */
export function structuralFacts(ctx) {
  const facts = [];
  const asc = ctx.angles.find((a) => a.key === 'ASC');
  const mc = ctx.angles.find((a) => a.key === 'MC');

  facts.push(`上升${asc.sign.zh}，命主星为${PLANET_ZH[ctx.chartRuler?.key] ?? '未知'}`);

  if (ctx.chartRuler) {
    const r = ctx.chartRuler;
    facts.push(`命主星${r.zh}落${r.sign.zh}第${r.house}宫${r.retrograde ? '（逆行）' : ''}`
      + (r.dignity.length ? `，${r.dignity.join('·')}` : ''));
  }
  facts.push(`天顶${mc.sign.zh}，太阳落第${ctx.planets.find((p) => p.key === 'Sun').house}宫，`
    + `月亮落${ctx.planets.find((p) => p.key === 'Moon').sign.zh}第${ctx.planets.find((p) => p.key === 'Moon').house}宫`);

  const el = ctx.balance.elements;
  const topEl = Object.entries(el).sort((a, b) => b[1] - a[1])[0];
  const lowEl = Object.entries(el).sort((a, b) => a[1] - b[1])[0];
  if (topEl[1] - lowEl[1] >= 2) {
    facts.push(`元素偏${topEl[0]}（${el[topEl[0]]}颗），${lowEl[0]}元素最弱（${lowEl[1]}颗）`);
  }

  const mo = ctx.balance.modalities;
  const topMo = Object.entries(mo).sort((a, b) => b[1] - a[1])[0];
  facts.push(`模式以${topMo[0]}为主（${topMo[1]}颗）`);

  const stellium = [];
  for (let h = 1; h <= 12; h += 1) {
    const inHouse = ctx.planets.filter((p) => p.house === h);
    if (inHouse.length >= 3) stellium.push(`第${h}宫聚集${inHouse.map((p) => p.zh).join('、')}`);
  }
  facts.push(...stellium);

  const tight = ctx.aspects.filter((a) => a.orb <= 3).slice(0, 6);
  if (tight.length) {
    facts.push('紧密相位：' + tight.map((a) => `${a.aZh}${a.aspectZh}${a.bZh}(${a.orb}°)`).join('，'));
  }
  return facts;
}

/**
 * 组装解读素材。
 * @returns {{facts: string[], rules: Array, groups: Record<string, Array>}}
 */
export function compose(ctx, options = {}) {
  const { focus, limit = 30 } = options;
  const matched = matchRules(ctx, { limit: limit * 3 });

  // matchRules 不回传 match 字段，这里重新按 id 关联以便做侧重排序
  const byId = new Map(loadKb().rules.map((r) => [r.id, r]));
  const scored = matched.map((hit) => ({
    ...hit,
    match: byId.get(hit.id)?.match ?? {},
  }));
  for (const hit of scored) hit.weight += focusBoost(hit, focus);
  scored.sort((a, b) => b.weight - a.weight);

  const groups = {
    核心人格: [],
    情感与关系: [],
    事业与财富: [],
    挑战与课题: [],
    其他: [],
  };
  for (const hit of scored.slice(0, limit)) {
    const m = hit.match ?? {};
    if (m.aspect && (m.a === 'Saturn' || m.b === 'Saturn' || m.a === 'Pluto' || m.b === 'Pluto')) {
      groups['挑战与课题'].push(hit);
    } else if (['Venus', 'Moon', 'Mars'].includes(m.planet) || m.house === 5 || m.house === 7 || m.house === 8) {
      groups['情感与关系'].push(hit);
    } else if (['Sun', 'Saturn', 'Jupiter'].includes(m.planet) || [2, 6, 10].includes(m.house)) {
      groups['事业与财富'].push(hit);
    } else if (['Sun', 'Moon'].includes(m.planet) || m.angle === 'ASC' || [1, 4].includes(m.house)) {
      groups['核心人格'].push(hit);
    } else {
      groups['其他'].push(hit);
    }
  }

  return {
    facts: structuralFacts(ctx),
    rules: scored.slice(0, limit),
    groups,
  };
}

export function renderCompose(result, options = {}) {
  const lines = [];
  lines.push('【结构事实】');
  for (const f of result.facts) lines.push(`  · ${f}`);
  lines.push('');

  const showEmpty = options.showEmpty ?? false;
  for (const [name, hits] of Object.entries(result.groups)) {
    if (!hits.length && !showEmpty) continue;
    lines.push(`【${name}】`);
    if (!hits.length) lines.push('  （课程知识库中无对应判读）');
    for (const h of hits) {
      const src = h.source ? `〔${h.source.part ?? ''}${h.source.t != null ? ` ${Math.floor(h.source.t / 60)}:${String(Math.floor(h.source.t % 60)).padStart(2, '0')}` : ''}〕` : '';
      lines.push(`  · ${h.text}${src}`);
    }
    lines.push('');
  }
  return lines.join('\n').trim();
}

/* --------------------------------------------------------- 组件组合素材 */

const HOUSE_NAMES = ['第一宫', '第二宫', '第三宫', '第四宫', '第五宫', '第六宫',
  '第七宫', '第八宫', '第九宫', '第十宫', '第十一宫', '第十二宫'];

const srcTag = (source) => {
  if (!source || (!source.part && source.t == null)) return '';
  const p = source.part ? `${source.part} ` : '';
  const t = source.t != null
    ? `${Math.floor(source.t / 60)}:${String(Math.floor(source.t % 60)).padStart(2, '0')}`
    : '';
  return `〔${p}${t}〕`;
};

/**
 * 组件素材：每颗行星取「行星取象 × 落座特质 × 落宫领域」，再附相位类型含义。
 * 课程是组件式教学，判读由这些组件组合而成，而不是逐条背配对结论。
 */
export function componentMaterial(ctx, options = {}) {
  const { maxAspects = 6 } = options;
  const map = conceptMap();
  const rows = [];

  for (const p of ctx.planets) {
    const parts = [];
    const planetC = map.get(p.zh);
    const signC = map.get(p.sign.zh);
    const houseC = map.get(HOUSE_NAMES[p.house - 1]);
    if (planetC) parts.push({ ...planetC, role: '行星取象' });
    if (signC) parts.push({ ...signC, role: '落座特质' });
    if (houseC) parts.push({ ...houseC, role: '落宫领域' });
    rows.push({ point: p.zh, glyph: p.glyph, parts });
  }

  const aspectSeen = new Set();
  const aspectConcepts = [];
  for (const a of ctx.aspects) {
    if (aspectConcepts.length >= maxAspects) break;
    const c = map.get(a.aspectZh);
    if (c && !aspectSeen.has(a.aspectZh)) {
      aspectSeen.add(a.aspectZh);
      aspectConcepts.push(c);
    }
  }

  return {
    rows,
    aspectConcepts,
    asc: map.get('上升') ?? null,
    mc: map.get('天顶') ?? null,
  };
}

export function renderComponents(material) {
  const has = material.rows.some((r) => r.parts.length)
    || material.aspectConcepts.length
    || material.asc;
  if (!has) return '';

  const lines = ['【组件素材】'];
  for (const r of material.rows) {
    if (!r.parts.length) continue;
    lines.push(`${r.glyph} ${r.point}`);
    for (const part of r.parts) {
      lines.push(`  · ${part.role}｜${part.term}：${part.meaning}${srcTag(part.source)}`);
    }
  }
  if (material.asc) lines.push(`· 上升：${material.asc.meaning}${srcTag(material.asc.source)}`);
  if (material.mc) lines.push(`· 天顶：${material.mc.meaning}${srcTag(material.mc.source)}`);
  if (material.aspectConcepts.length) {
    lines.push('相位类型：');
    for (const c of material.aspectConcepts) {
      lines.push(`  · ${c.term}：${c.meaning}${srcTag(c.source)}`);
    }
  }
  return lines.join('\n');
}

export { PLANET_ZH, MODERN_RULER, TRAD_RULER, SIGN_ZH, HOUSE_NAMES };
