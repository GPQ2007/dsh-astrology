/**
 * 占星排盘引擎（纯 JS）。
 *
 * 行星位置来自内联的 astronomy-engine（VSOP87/ELP2000 截断），与 Swiss Ephemeris
 * 交叉校验最大偏差 13 角秒。宫位系统自行实现：Placidus 按「半弧三等分」
 * 定义做数值求根，并与 swisseph 校准。
 */

import * as A from './vendor/astronomy-engine.js';

export const DEG = Math.PI / 180;
export const RAD = 180 / Math.PI;

export const SIGN_ZH = [
  '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座',
  '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座',
];
export const SIGN_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];
export const SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

export const PLANETS = [
  { key: 'Sun', zh: '太阳', en: 'Sun', glyph: '☉' },
  { key: 'Moon', zh: '月亮', en: 'Moon', glyph: '☽' },
  { key: 'Mercury', zh: '水星', en: 'Mercury', glyph: '☿' },
  { key: 'Venus', zh: '金星', en: 'Venus', glyph: '♀' },
  { key: 'Mars', zh: '火星', en: 'Mars', glyph: '♂' },
  { key: 'Jupiter', zh: '木星', en: 'Jupiter', glyph: '♃' },
  { key: 'Saturn', zh: '土星', en: 'Saturn', glyph: '♄' },
  { key: 'Uranus', zh: '天王星', en: 'Uranus', glyph: '♅' },
  { key: 'Neptune', zh: '海王星', en: 'Neptune', glyph: '♆' },
  { key: 'Pluto', zh: '冥王星', en: 'Pluto', glyph: '♇' },
];

const norm = (x) => ((x % 360) + 360) % 360;
const norm180 = (x) => {
  const v = norm(x);
  return v > 180 ? v - 360 : v;
};
const round = (x, n = 4) => Math.round(x * 10 ** n) / 10 ** n;

/* ------------------------------------------------------------------ 时间 */

export function zoneOffsetMs(ts, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = {};
  for (const p of dtf.formatToParts(new Date(ts))) parts[p.type] = p.value;
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour) % 24, Number(parts.minute), Number(parts.second),
  );
  return asUtc - Math.floor(ts / 1000) * 1000;
}

/** 某瞬间在指定时区的本地钟表时间分量。 */
export function localParts(date, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
  const p = {};
  for (const x of dtf.formatToParts(date)) p[x.type] = x.value;
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour) % 24,
    minute: Number(p.minute),
  };
}

/** IANA 时区下的本地钟表时间 -> UTC 瞬间（迭代处理历史夏令时）。 */
export function localToUtc(y, mo, d, h, mi, tz) {
  const wall = Date.UTC(y, mo - 1, d, h, mi, 0);
  if (!tz || tz === 'UTC') return new Date(wall);
  let ts = wall;
  for (let i = 0; i < 5; i += 1) {
    const next = wall - zoneOffsetMs(ts, tz);
    if (next === ts) break;
    ts = next;
  }
  return new Date(ts);
}

/* ------------------------------------------------------------ 天文基础量 */

function eclipticVec(bodyKey, date) {
  const time = new A.AstroTime(date);
  const vec = A.GeoVector(A.Body[bodyKey], time, true);
  const rot = A.Rotation_EQJ_ECT(time);
  return A.RotateVector(rot, vec);
}

function eclipticCoords(bodyKey, date) {
  const sph = A.SphereFromVector(eclipticVec(bodyKey, date));
  return { lon: norm(sph.lon), lat: sph.lat };
}

function obliquity(date) {
  const m = A.Rotation_EQJ_ECT(new A.AstroTime(date)).rot;
  return Math.acos(Math.min(1, Math.abs(m[1][1]))) * RAD;
}

function localSiderealTime(date, lonEast) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T - (T * T * T) / 38710000;
  return norm(norm(gmst) + lonEast);
}

function eclToEq(lon, eps) {
  const ra = norm(Math.atan2(Math.sin(lon * DEG) * Math.cos(eps * DEG), Math.cos(lon * DEG)) * RAD);
  const dec = Math.asin(Math.sin(eps * DEG) * Math.sin(lon * DEG)) * RAD;
  return { ra, dec };
}

function raToEcl(ra, eps) {
  return norm(Math.atan2(Math.sin(ra * DEG), Math.cos(ra * DEG) * Math.cos(eps * DEG)) * RAD);
}

/* ------------------------------------------------------------------ 宫位 */

function semiArcs(lon, eps, phiLat) {
  const { dec } = eclToEq(lon, eps);
  const t = Math.tan(phiLat * DEG) * Math.tan(dec * DEG);
  const ad = Math.abs(t) <= 1 ? Math.asin(t) * RAD : Math.sign(t) * 90;
  return { dsa: 90 + ad, nsa: 90 - ad };
}

/**
 * 求满足 ra - ramc - offset(dsa,nsa) = 0 (mod 360) 的黄道点。
 *
 * 约定 HA = RAMC - RA（即 LST - RA）。上升点 HA = -dsa，
 * 故 ra - ramc = +dsa。各宫：
 *   cusp11 -> offset = dsa/3, cusp12 -> 2dsa/3, ASC -> dsa,
 *   cusp2  -> dsa + nsa/3, cusp3 -> dsa + 2nsa/3
 */
function solveCusp(ramc, eps, phiLat, offsetFn) {
  const g = (lon) => {
    const { ra } = eclToEq(lon, eps);
    const { dsa, nsa } = semiArcs(lon, eps, phiLat);
    return norm180(ra - ramc - offsetFn(dsa, nsa));
  };
  const step = 0.25;
  let prevLon = 0;
  let prev = g(0);
  for (let lon = step; lon <= 360; lon += step) {
    const cur = g(lon);
    if (Math.abs(prev) < 45 && Math.abs(cur) < 45 && prev <= 0 && cur > 0) {
      let lo = prevLon;
      let hi = lon;
      for (let i = 0; i < 60; i += 1) {
        const mid = (lo + hi) / 2;
        if (g(mid) <= 0) lo = mid;
        else hi = mid;
      }
      return norm((lo + hi) / 2);
    }
    prevLon = lon;
    prev = cur;
  }
  throw new Error('宫位求解失败：该纬度下 Placidus 无解');
}

export const HOUSE_SYSTEMS = ['placidus', 'whole', 'equal', 'porphyry'];

export function computeHouses(date, lat, lonEast, system = 'placidus') {
  if (!HOUSE_SYSTEMS.includes(system)) {
    throw new Error(`不支持的宫位系统: ${system}（可选 ${HOUSE_SYSTEMS.join(', ')}）`);
  }
  const eps = obliquity(date);
  const ramc = localSiderealTime(date, lonEast);
  const mc = raToEcl(ramc, eps);
  const asc = solveCusp(ramc, eps, lat, (dsa) => dsa);

  if (system === 'whole') {
    const start = Math.floor(asc / 30) * 30;
    const cusps = Array.from({ length: 12 }, (_, i) => norm(start + i * 30));
    return { system, eps, ramc, mc, asc: cusps[0], cusps };
  }
  if (system === 'equal') {
    const cusps = Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
    return { system, eps, ramc, mc, asc, cusps };
  }
  if (system === 'porphyry') {
    // 三分 MC→ASC 与 ASC→IC 两段弧，对宫由 5/6/8/9 反推
    const arc1 = norm(asc - mc) / 3;
    const arc2 = norm(mc + 180 - asc) / 3;
    const cusps = new Array(12);
    cusps[9] = mc;                     // 10
    cusps[10] = norm(mc + arc1);       // 11
    cusps[11] = norm(mc + 2 * arc1);   // 12
    cusps[0] = asc;                    // 1
    cusps[1] = norm(asc + arc2);       // 2
    cusps[2] = norm(asc + 2 * arc2);   // 3
    cusps[3] = norm(mc + 180);         // 4
    cusps[4] = norm(cusps[10] + 180);  // 5
    cusps[5] = norm(cusps[11] + 180);  // 6
    cusps[6] = norm(cusps[0] + 180);   // 7
    cusps[7] = norm(cusps[1] + 180);   // 8
    cusps[8] = norm(cusps[2] + 180);   // 9
    return { system, eps, ramc, mc, asc, cusps };
  }

  const c11 = solveCusp(ramc, eps, lat, (dsa) => dsa / 3);
  const c12 = solveCusp(ramc, eps, lat, (dsa) => (2 * dsa) / 3);
  const c2 = solveCusp(ramc, eps, lat, (dsa, nsa) => dsa + nsa / 3);
  const c3 = solveCusp(ramc, eps, lat, (dsa, nsa) => dsa + (2 * nsa) / 3);

  const cusps = new Array(12);
  cusps[0] = asc;                     // 1
  cusps[1] = c2;                      // 2
  cusps[2] = c3;                      // 3
  cusps[3] = norm(mc + 180);          // 4
  cusps[10] = c11;                    // 11
  cusps[11] = c12;                    // 12
  cusps[4] = norm(c11 + 180);         // 5
  cusps[5] = norm(c12 + 180);         // 6
  cusps[6] = norm(asc + 180);         // 7
  cusps[7] = norm(c2 + 180);          // 8
  cusps[8] = norm(c3 + 180);          // 9
  cusps[9] = mc;                      // 10
  return { system, eps, ramc, mc, asc, cusps };
}

export function houseOf(lon, cusps) {
  const L = norm(lon);
  for (let i = 0; i < 12; i += 1) {
    const span = norm(cusps[(i + 1) % 12] - cusps[i]);
    if (norm(L - cusps[i]) < span) return i + 1;
  }
  return 12;
}

/* ------------------------------------------------------------------ 相位 */

export const ASPECTS = [
  { key: 'conjunction', zh: '合相', glyph: '☌', angle: 0 },
  { key: 'opposition', zh: '对分相', glyph: '☍', angle: 180 },
  { key: 'trine', zh: '三分相', glyph: '△', angle: 120 },
  { key: 'square', zh: '四分相', glyph: '□', angle: 90 },
  { key: 'sextile', zh: '六分相', glyph: '⚹', angle: 60 },
  { key: 'quincunx', zh: '梅花相位', glyph: '⚻', angle: 150 },
  { key: 'semisquare', zh: '半四分相', glyph: '∠', angle: 45 },
  { key: 'sesquiquadrate', zh: '补半四分相', glyph: '⚼', angle: 135 },
  { key: 'semisextile', zh: '半六分相', glyph: '⚺', angle: 30 },
];

/** 基础容许度；日月参与时放宽 2°。 */
const BASE_ORB = {
  conjunction: 8, opposition: 8, trine: 7, square: 7,
  sextile: 5, quincunx: 3, semisquare: 2, sesquiquadrate: 2, semisextile: 2,
};
const HARD = new Set(['opposition', 'square', 'quincunx', 'semisquare', 'sesquiquadrate']);
const LUMINARIES = new Set(['Sun', 'Moon']);

export function findAspects(pointsA, pointsB = null) {
  const same = pointsB === null;
  const other = pointsB ?? pointsA;
  const list = [];
  for (let i = 0; i < pointsA.length; i += 1) {
    for (let j = same ? i + 1 : 0; j < other.length; j += 1) {
      const a = pointsA[i];
      const b = other[j];
      if (same && a.key === b.key) continue;
      const sep = Math.abs(norm180(b.lon - a.lon));
      for (const asp of ASPECTS) {
        let orb = BASE_ORB[asp.key];
        if (LUMINARIES.has(a.key) || LUMINARIES.has(b.key)) orb += 2;
        const diff = Math.abs(sep - asp.angle);
        if (diff <= orb) {
          list.push({
            a: a.key, b: b.key, aZh: a.zh, bZh: b.zh,
            aspect: asp.key, aspectZh: asp.zh, glyph: asp.glyph,
            angle: asp.angle,
            orb: round(diff, 2),
            hard: HARD.has(asp.key),
            exact: diff < 1,
          });
          break;
        }
      }
    }
  }
  return list.sort((x, y) => x.orb - y.orb);
}

/* ----------------------------------------------------------- 星座与平衡 */

export function signOf(lon) {
  const L = norm(lon);
  const idx = Math.min(11, Math.floor(L / 30));
  return {
    index: idx,
    zh: SIGN_ZH[idx],
    en: SIGN_EN[idx],
    glyph: SIGN_GLYPH[idx],
    degree: round(L % 30, 2),
  };
}

const ELEMENTS = ['火', '土', '风', '水'];
const MODALITIES = ['基本', '固定', '变动'];

export function balance(planets) {
  const elements = { 火: 0, 土: 0, 风: 0, 水: 0 };
  const modalities = { 基本: 0, 固定: 0, 变动: 0 };
  const polarity = { 阳性: 0, 阴性: 0 };
  for (const p of planets) {
    elements[ELEMENTS[p.sign.index % 4]] += 1;
    modalities[MODALITIES[p.sign.index % 3]] += 1;
    polarity[p.sign.index % 2 === 0 ? '阳性' : '阴性'] += 1;
  }
  return { elements, modalities, polarity };
}

/* -------------------------------------------------------------- 尊贵表 */

const MODERN_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const TRAD_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const EXALT = { 0: 'Sun', 1: 'Moon', 3: 'Jupiter', 5: 'Mercury', 6: 'Saturn', 9: 'Mars', 11: 'Venus' };

const RULED_BY = (planet, table) => table
  .map((p, sign) => (p === planet ? sign : -1))
  .filter((s) => s >= 0);
const EXALTED_AT = (planet) => Object.entries(EXALT)
  .filter(([, p]) => p === planet)
  .map(([s]) => Number(s));

export function dignityOf(planetKey, signIndex) {
  const out = [];
  const ruled = RULED_BY(planetKey, MODERN_RULER);
  const ruledTrad = RULED_BY(planetKey, TRAD_RULER);
  if (ruled.includes(signIndex)) out.push('入庙');
  else if (ruledTrad.includes(signIndex)) out.push('入庙(传统)');

  if ((EXALTED_AT(planetKey) ?? []).includes(signIndex)) out.push('旺相');

  const detriment = [...ruled, ...ruledTrad].map((s) => (s + 6) % 12);
  if (detriment.includes(signIndex) && !ruled.includes(signIndex)) out.push('落陷');

  const fall = EXALTED_AT(planetKey).map((s) => (s + 6) % 12);
  if (fall.includes(signIndex)) out.push('弱势');
  return out;
}

/* ------------------------------------------------------------ 月亮交点 */

/**
 * 真交点：由月球瞬时位置与速度求轨道面法线，再取与黄道的交线。
 * 速度用 ±30 分钟的差分估计。
 */
function trueNode(date) {
  const dt = 30 * 60 * 1000;
  const p0 = eclipticVec('Moon', new Date(date.getTime() - dt));
  const p1 = eclipticVec('Moon', new Date(date.getTime() + dt));
  const r = { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z };
  const m = eclipticVec('Moon', date);
  // 轨道面法线 h = m × r
  const h = {
    x: m.y * r.z - m.z * r.y,
    y: m.z * r.x - m.x * r.z,
    z: m.x * r.y - m.y * r.x,
  };
  // 交线方向 = ẑ × h  = (-h.y, h.x, 0)
  let lon = Math.atan2(h.x, -h.y) * RAD;
  return norm(lon);
}

/* ------------------------------------------------------------ 主计算入口 */

export function computeChart(input) {
  const {
    year, month, day, hour = 0, minute = 0,
    tz = 'Asia/Shanghai', lat, lon,
    houseSystem = 'placidus',
  } = input;

  for (const [k, v] of Object.entries({ year, month, day, lat, lon })) {
    if (!Number.isFinite(Number(v))) throw new Error(`缺少或非法的参数: ${k}`);
  }
  const Y = Number(year);
  const M = Number(month);
  const D = Number(day);
  if (!Number.isInteger(Y) || Y < 1 || Y > 9999) throw new Error(`年份超出范围: ${year}`);
  if (!Number.isInteger(M) || M < 1 || M > 12) throw new Error(`月份须在 1-12: ${month}`);
  if (!Number.isInteger(D) || D < 1 || D > 31) throw new Error(`日期须在 1-31: ${day}`);
  // 拒绝 2 月 30 日这类不存在的日期（Date.UTC 会静默滚到下个月）
  const probe = new Date(Date.UTC(Y, M - 1, D));
  if (probe.getUTCMonth() !== M - 1 || probe.getUTCDate() !== D) {
    throw new Error(`该日期不存在: ${Y}-${M}-${D}`);
  }
  if (Math.abs(lat) > 66.5 && houseSystem === 'placidus') {
    throw new Error('Placidus 在 |纬度| > 66.5° 处无定义，请改用 whole 或 equal');
  }

  const date = localToUtc(Number(year), Number(month), Number(day), Number(hour), Number(minute), tz);
  if (Number.isNaN(date.getTime())) throw new Error('本地时间无法解析');

  const houses = computeHouses(date, Number(lat), Number(lon), houseSystem);
  const cusps = houses.cusps;

  const planets = PLANETS.map((p) => {
    const { lon: L, lat: B } = eclipticCoords(p.key, date);
    const later = eclipticCoords(p.key, new Date(date.getTime() + 3600 * 1000));
    const speed = norm180(later.lon - L);
    const sign = signOf(L);
    return {
      key: p.key, zh: p.zh, en: p.en, glyph: p.glyph,
      lon: round(L), lat: round(B),
      sign,
      retrograde: speed < 0,
      speed: round(speed, 3),
      house: houseOf(L, cusps),
      dignity: dignityOf(p.key, sign.index),
    };
  });

  const nn = trueNode(date);
  const nodes = [
    { key: 'NorthNode', zh: '北交点', glyph: '☊', lon: round(nn), sign: signOf(nn), house: houseOf(nn, cusps) },
    { key: 'SouthNode', zh: '南交点', glyph: '☋', lon: round(norm(nn + 180)), sign: signOf(norm(nn + 180)), house: houseOf(norm(nn + 180), cusps) },
  ];

  const angles = [
    { key: 'ASC', zh: '上升', en: 'Ascendant', lon: round(houses.asc), sign: signOf(houses.asc) },
    { key: 'MC', zh: '天顶', en: 'Midheaven', lon: round(houses.mc), sign: signOf(houses.mc) },
    { key: 'DSC', zh: '下降', en: 'Descendant', lon: round(norm(houses.asc + 180)), sign: signOf(norm(houses.asc + 180)) },
    { key: 'IC', zh: '天底', en: 'Imum Coeli', lon: round(norm(houses.mc + 180)), sign: signOf(norm(houses.mc + 180)) },
  ];

  const aspectPoints = [
    ...planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon })),
    { key: 'ASC', zh: '上升', lon: houses.asc },
    { key: 'MC', zh: '天顶', lon: houses.mc },
  ];

  return {
    meta: {
      utc: date.toISOString(),
      localInput: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} `
        + `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${tz}`,
      lat: Number(lat), lon: Number(lon),
      houseSystem,
      obliquity: round(houses.eps, 4),
      siderealTimeDeg: round(houses.ramc, 4),
    },
    planets,
    nodes,
    angles,
    houses: {
      system: houses.system,
      cusps: cusps.map((c, i) => ({ house: i + 1, lon: round(c), sign: signOf(c) })),
    },
    aspects: findAspects(aspectPoints),
    balance: balance(planets),
  };
}

export { norm, norm180 };
