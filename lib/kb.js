/**
 * 课程知识库：加载蒸馏后的规则、概念与原文检索。
 *
 * 规则文件缺失时降级为空集合，插件仍可只用排盘功能。
 */

import { readFileSync, existsSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const KB_DIR = join(HERE, '..', 'kb');

let cache = null;
let cacheStamp = '';

/** 知识库文件的修改时间戳：变了就重新加载，方便重建后免重启生效。 */
function stamp() {
  const parts = [];
  for (const f of ['rules.json', 'concepts.json', 'meta.json', 'corpus.jsonl']) {
    const p = join(KB_DIR, f);
    parts.push(existsSync(p) ? `${f}:${statSync(p).mtimeMs}:${statSync(p).size}` : `${f}:-`);
  }
  return parts.join('|');
}

function readJson(name, fallback) {
  const p = join(KB_DIR, name);
  if (!existsSync(p)) return fallback;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return fallback;
  }
}

export function loadKb() {
  const now = stamp();
  if (cache && now === cacheStamp) return cache;
  cacheStamp = now;
  const rules = readJson('rules.json', []);
  const concepts = readJson('concepts.json', []);
  const meta = readJson('meta.json', {});
  let corpus = [];
  const corpusPath = join(KB_DIR, 'corpus.jsonl');
  if (existsSync(corpusPath)) {
    corpus = readFileSync(corpusPath, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        try { return JSON.parse(line); } catch { return null; }
      })
      .filter(Boolean);
  }
  cache = { rules, concepts, corpus, meta };
  return cache;
}

export function kbStats() {
  const { rules, concepts, corpus, meta } = loadKb();
  return {
    rules: rules.length,
    concepts: concepts.length,
    corpusSegments: corpus.length,
    course: meta.title ?? null,
    hours: meta.hours ?? null,
    builtAt: meta.builtAt ?? null,
  };
}

/* --------------------------------------------------------------- 规则匹配 */

/** 概念表：term -> concept 记录。 */
export function conceptMap() {
  const { concepts } = loadKb();
  const map = new Map();
  for (const c of concepts) map.set(c.term, c);
  return map;
}

const norm = (s) => String(s ?? '').trim();

function ruleMatches(rule, ctx) {
  const m = rule.match;
  if (!m) return false;
  if (m.planet && !ctx.planets.some((p) => p.key === m.planet)) return false;

  switch (rule.kind) {
    case 'planet_in_sign':
      return ctx.planets.some((p) => p.key === m.planet && p.sign.zh === m.sign);
    case 'planet_in_house':
      return ctx.planets.some((p) => p.key === m.planet && p.house === m.house);
    case 'planet_retrograde':
      return ctx.planets.some((p) => p.key === m.planet && p.retrograde === true);
    case 'planet_dignity':
      return ctx.planets.some((p) => p.key === m.planet && p.dignity.includes(m.dignity));
    case 'angle_in_sign':
      return ctx.angles.some((a) => a.key === m.angle && a.sign.zh === m.sign);
    case 'aspect': {
      const has = (a, b) => ctx.aspects.some(
        (x) => (x.a === a && x.b === b) || (x.a === b && x.b === a),
      );
      if (m.aspect) {
        return ctx.aspects.some(
          (x) => x.aspect === m.aspect
            && ((x.a === m.a && x.b === m.b) || (x.a === m.b && x.b === m.a)),
        );
      }
      return has(m.a, m.b);
    }
    case 'house_ruler': {
      // 某宫的宫主星落在某星座或某宫
      const ruler = ctx.houseRuler?.[m.house];
      if (!ruler) return false;
      const p = ctx.planets.find((x) => x.key === ruler);
      if (!p) return false;
      if (m.sign) return p.sign.zh === m.sign;
      if (m.inHouse) return p.house === m.inHouse;
      return false;
    }
    case 'element_emphasis':
      return (ctx.balance.elements[m.element] ?? 0) >= m.min;
    case 'modality_emphasis':
      return (ctx.balance.modalities[m.modality] ?? 0) >= m.min;
    case 'house_emphasis': {
      const count = ctx.planets.filter((p) => p.house === m.house).length;
      return count >= (m.min ?? 3);
    }
    default:
      return false;
  }
}

const KIND_WEIGHT = {
  angle_in_sign: 100,
  planet_in_house: 70,
  aspect: 60,
  planet_in_sign: 55,
  house_ruler: 50,
  planet_dignity: 40,
  planet_retrograde: 30,
  house_emphasis: 45,
  element_emphasis: 35,
  modality_emphasis: 35,
};

/** 找出命盘命中的课程规则，按重要性排序。 */
export function matchRules(ctx, options = {}) {
  const { limit = 40, kinds } = options;
  const { rules } = loadKb();
  const hits = [];
  for (const rule of rules) {
    if (kinds && !kinds.includes(rule.kind)) continue;
    if (!ruleMatches(rule, ctx)) continue;
    hits.push({
      id: rule.id,
      kind: rule.kind,
      weight: (KIND_WEIGHT[rule.kind] ?? 10) + (rule.weight ?? 0),
      text: rule.text,
      source: rule.source ?? null,
    });
  }
  hits.sort((a, b) => b.weight - a.weight);
  return hits.slice(0, limit);
}

/* ------------------------------------------------------------------ 检索 */

function tokenize(q) {
  return String(q).toLowerCase().split(/[\s,，。、;；:：!！?？()（）"“”]+/).filter(Boolean);
}

/** 在规则、概念与原文三层里做朴素检索。 */
export function search(q, limit = 10) {
  const { rules, concepts, corpus } = loadKb();
  const terms = tokenize(q);
  if (!terms.length) return [];
  const results = [];

  const score = (text) => {
    const t = text.toLowerCase();
    return terms.reduce((acc, term) => (t.includes(term) ? acc + 1 : acc), 0);
  };

  for (const c of concepts) {
    const meaning = c.meaning ?? c.definition ?? '';
    const blob = [c.term, meaning, c.usage, ...(c.keywords ?? []), ...(c.aliases ?? [])].join(' ');
    const s = score(blob);
    if (s) {
      results.push({
        type: 'concept',
        score: s * 2,
        term: c.term,
        text: `${c.term}：${meaning}`,
        source: c.source,
      });
    }
  }
  for (const r of rules) {
    const s = score(r.text);
    if (s) results.push({ type: 'rule', score: s, kind: r.kind, text: r.text, source: r.source });
  }
  for (const seg of corpus) {
    const s = score(seg.text);
    if (s) results.push({ type: 'transcript', score: s, text: seg.text, source: { page: seg.page, part: seg.part, t: seg.t } });
  }

  results.sort((a, b) => b.score - a.score);
  return results.slice(0, limit);
}
