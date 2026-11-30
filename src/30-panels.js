/* ================================================================== *
 * 地名检索：中国大陆到县级（内嵌 PLACES），境外常用城市另外补充
 * ================================================================== */
const INTL_CITIES = [
  { name: '香港', lat: 22.32, lon: 114.17, tz: 'Asia/Hong_Kong' },
  { name: '澳门', lat: 22.19, lon: 113.54, tz: 'Asia/Macau' },
  { name: '台北', lat: 25.03, lon: 121.57, tz: 'Asia/Taipei' },
  { name: '新加坡', lat: 1.35, lon: 103.82, tz: 'Asia/Singapore' },
  { name: '吉隆坡', lat: 3.14, lon: 101.69, tz: 'Asia/Kuala_Lumpur' },
  { name: '东京', lat: 35.68, lon: 139.69, tz: 'Asia/Tokyo' },
  { name: '首尔', lat: 37.57, lon: 126.98, tz: 'Asia/Seoul' },
  { name: '纽约', lat: 40.71, lon: -74.01, tz: 'America/New_York' },
  { name: '洛杉矶', lat: 34.05, lon: -118.24, tz: 'America/Los_Angeles' },
  { name: '温哥华', lat: 49.28, lon: -123.12, tz: 'America/Vancouver' },
  { name: '伦敦', lat: 51.51, lon: -0.13, tz: 'Europe/London' },
  { name: '巴黎', lat: 48.86, lon: 2.35, tz: 'Europe/Paris' },
  { name: '柏林', lat: 52.52, lon: 13.40, tz: 'Europe/Berlin' },
  { name: '莫斯科', lat: 55.76, lon: 37.62, tz: 'Europe/Moscow' },
  { name: '悉尼', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
  { name: '墨尔本', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' },
  { name: '奥克兰', lat: -36.85, lon: 174.76, tz: 'Pacific/Auckland' },
];

/** 中国大陆/港澳台地名按前缀推断时区。 */
function tzOfPlace(label) {
  if (label.startsWith('香港')) return 'Asia/Hong_Kong';
  if (label.startsWith('澳门')) return 'Asia/Macau';
  if (label.startsWith('台湾')) return 'Asia/Taipei';
  return 'Asia/Shanghai';
}

/**
 * 地名搜索：支持县/区/市级名称，也支持「省+市」组合词。
 * 返回最多 limit 条，中国大陆地名在前。
 */
function searchPlaces(query, limit) {
  const q = String(query ?? '').trim();
  const max = limit ?? 24;
  if (!q) return [];
  const out = [];
  for (let i = 0; i < PLACES.length && out.length < max * 2; i += 1) {
    const row = PLACES[i];
    if (row[0].indexOf(q) !== -1) out.push({ name: row[0], lat: row[1], lon: row[2], tz: tzOfPlace(row[0]) });
  }
  for (const c of INTL_CITIES) {
    if (c.name.indexOf(q) !== -1 || q.indexOf(c.name) !== -1) {
      out.push({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tz });
    }
  }
  return out.slice(0, max);
}

const HOUSE_OPTIONS = [
  { value: 'placidus', label: 'Placidus（现代常用）' },
  { value: 'whole', label: '整宫' },
  { value: 'equal', label: '等宫' },
  { value: 'porphyry', label: 'Porphyry' },
];

/* ================================================================== *
 * 星盘轮：SVG 手绘，不依赖任何图形库
 * ================================================================== */
function ChartWheel({ chart, size }) {
  const SZ = size ?? 320;
  const cx = SZ / 2;
  const cy = SZ / 2;
  const R = SZ / 2 - 3;
  const rZodOut = R - 9;
  const rZodIn = R - 31;
  const rCusp = R - 33;
  const rPlanet = R - 44;
  const asc = chart.angles[0].lon;

  // 黄经 -> 屏幕坐标：上升点在左（9 点钟），黄经增大逆时针
  const at = (lon, r) => {
    const a = (180 + (lon - asc)) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };

  const line = (lon, r1, r2, key, stroke, width, dash) => {
    const [x1, y1] = at(lon, r1);
    const [x2, y2] = at(lon, r2);
    return h('line', {
      key, x1, y1, x2, y2, stroke, strokeWidth: width,
      strokeDasharray: dash ?? undefined, strokeLinecap: 'round',
    });
  };

  const signTicks = [];
  const signGlyphs = [];
  for (let i = 0; i < 12; i += 1) {
    signTicks.push(line(i * 30, rZodIn, rZodOut, 't' + i, TOK.line, 1));
    const [gx, gy] = at(i * 30 + 15, (rZodIn + rZodOut) / 2);
    signGlyphs.push(h('text', {
      key: 'g' + i, x: gx, y: gy, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 13, fill: TOK.sub,
    }, chart.houses.cusps[0] && ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'][i]));
  }

  // 宫头
  const cuspLines = chart.houses.cusps.map((c) => {
    const major = c.house === 1 || c.house === 4 || c.house === 7 || c.house === 10;
    return line(c.lon, major ? R * 0.18 : rCusp * 0.55, rCusp,
      'c' + c.house, major ? TOK.sub : TOK.lineSoft, major ? 1.4 : 0.8);
  });

  // 宫位序号
  const houseNums = chart.houses.cusps.map((c, i) => {
    const next = chart.houses.cusps[(i + 1) % 12];
    const span = ((next.lon - c.lon) % 360 + 360) % 360;
    const [nx, ny] = at(c.lon + span / 2, rCusp * 0.36);
    return h('text', {
      key: 'hn' + c.house, x: nx, y: ny, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 9, fill: TOK.dim,
    }, String(c.house));
  });

  // 行星：按黄经排序，密集时径向错开
  const sorted = [...chart.planets].sort((a, b) => a.lon - b.lon);
  const placed = [];
  const planetMarks = [];
  for (const p of sorted) {
    let ring = 0;
    for (const q of placed) {
      const d = Math.abs(((p.lon - q.lon + 540) % 360) - 180);
      if (d < 7 && q.ring === ring) ring += 1;
    }
    placed.push({ lon: p.lon, ring });
    const r = rPlanet - ring * 13;
    const [px, py] = at(p.lon, r);
    const [dx, dy] = at(p.lon, rZodIn - 1);
    planetMarks.push(h('g', { key: 'p' + p.key },
      h('line', {
        x1: px, y1: py, x2: dx, y2: dy, stroke: TOK.lineSoft, strokeWidth: 0.7,
      }),
      h('circle', { cx: px, cy: py, r: 8, fill: TOK.layer, stroke: TOK.line, strokeWidth: 0.7 }),
      h('text', {
        x: px, y: py, textAnchor: 'middle', dominantBaseline: 'central',
        fontSize: 10.5, fill: p.retrograde ? TOK.warn : TOK.text,
      }, p.glyph)));
  }

  // 四轴标签
  const axisLabel = (lon, text, r) => {
    const [x, y] = at(lon, r);
    return h('text', {
      x, y, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 9, fill: TOK.dim, fontWeight: 600,
    }, text);
  };

  return h('svg', {
    width: '100%', viewBox: `0 0 ${SZ} ${SZ}`, role: 'img',
    'aria-label': '本命盘星盘图',
    style: { display: 'block', maxWidth: SZ },
  },
    h('circle', { cx, cy, r: R, fill: 'none', stroke: TOK.line, strokeWidth: 1.2 }),
    h('circle', { cx, cy, r: rZodOut, fill: 'none', stroke: TOK.lineSoft, strokeWidth: 0.8 }),
    h('circle', { cx, cy, r: rZodIn, fill: 'none', stroke: TOK.lineSoft, strokeWidth: 0.8 }),
    ...signTicks, ...signGlyphs,
    ...cuspLines, ...houseNums,
    line(chart.angles[0].lon, R * 0.18, R, 'axis-asc', TOK.accent, 1.6),
    line(chart.angles[1].lon, R * 0.18, R, 'axis-mc', TOK.accent, 1.2, '3 3'),
    axisLabel(chart.angles[0].lon, 'ASC', R - 4),
    axisLabel(chart.angles[1].lon, 'MC', R - 4),
    ...planetMarks,
    h('circle', { cx, cy, r: 2.4, fill: TOK.dim }));
}

/* ================================================================== *
 * 行星表 / 平衡 / 相位
 * ================================================================== */
const fmtDeg = (d) => {
  const deg = Math.floor(d);
  const min = Math.round((d - deg) * 60);
  return min === 60 ? `${deg + 1}°00′` : `${deg}°${String(min).padStart(2, '0')}′`;
};

function PlanetsTable({ chart }) {
  const th = (t, w) => h('th', {
    key: t, style: {
      textAlign: 'left', fontWeight: 600, fontSize: 11, color: TOK.sub,
      padding: '3px 6px', borderBottom: `1px solid ${TOK.lineSoft}`, width: w,
    },
  }, t);
  const td = (k, v, style) => h('td', {
    key: k, style: { padding: '3px 6px', borderBottom: `1px solid ${TOK.lineSoft}`, ...style },
  }, v);

  return h('div', { style: S.scrollX },
    h('table', { style: { borderCollapse: 'collapse', width: '100%', fontSize: 12.5 } },
      h('thead', null, h('tr', null,
        th('行星'), th('星座'), th('宫位'), th('尊贵'), th('速度'))),
      h('tbody', null,
        chart.planets.map((p) => h('tr', { key: p.key },
          td('n', h('span', null,
            h('span', { style: { marginRight: 6, fontSize: 14 } }, p.glyph),
            p.zh,
            p.retrograde ? h('span', { style: { color: TOK.warn, marginLeft: 4, fontSize: 11 } }, '℞') : null)),
          td('s', `${p.sign.glyph} ${p.sign.zh} ${fmtDeg(p.sign.degree)}`),
          td('h', `第${p.house}宫`),
          td('d', p.dignity.length
            ? p.dignity.join('·')
            : h('span', { style: { color: TOK.dim } }, '—'),
          p.dignity.length ? { color: TOK.ok } : null),
          td('v', `${p.speed > 0 ? '+' : ''}${p.speed.toFixed(2)}°`,
            { fontFamily: TOK.mono, fontSize: 11.5, color: TOK.dim }))),
        chart.nodes.map((n) => h('tr', { key: n.key },
          td('n', h('span', null,
            h('span', { style: { marginRight: 6, fontSize: 14 } }, n.glyph), n.zh)),
          td('s', `${n.sign.glyph} ${n.sign.zh} ${fmtDeg(n.sign.degree)}`),
          td('h', `第${n.house}宫`),
          td('d', h('span', { style: { color: TOK.dim } }, '—')),
          td('v', h('span', { style: { color: TOK.dim } }, '—')))))));
}

function BalanceBar({ chart }) {
  const { elements, modalities } = chart.balance;
  const maxV = Math.max(1, ...Object.values(elements), ...Object.values(modalities));
  const bar = (label, value, color) => h('div', {
    key: label, style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 },
  },
    h('span', { style: { width: 26, fontSize: 11, color: TOK.sub } }, label),
    h('div', {
      style: { flex: '1 1 auto', height: 6, background: TOK.layer3, borderRadius: 3, overflow: 'hidden' },
    }, h('div', {
      style: { width: `${(value / maxV) * 100}%`, height: '100%', background: color, borderRadius: 3 },
    })),
    h('span', { style: { width: 12, fontSize: 11, color: TOK.dim, textAlign: 'right' } }, String(value)));

  return h('div', null,
    h('div', { style: { fontSize: 11.5, color: TOK.sub, marginBottom: 4 } }, '元素'),
    ...Object.entries(elements).map(([k, v]) => bar(k, v, TOK.accent)),
    h('div', { style: { fontSize: 11.5, color: TOK.sub, margin: '8px 0 4px' } }, '模式'),
    ...Object.entries(modalities).map(([k, v]) => bar(k, v, TOK.ok)));
}

function AspectsList({ chart, majorOnly, onToggleMajor }) {
  const list = majorOnly
    ? chart.aspects.filter((a) => a.angle === 0 || a.angle === 60 || a.angle === 90 || a.angle === 120 || a.angle === 180)
    : chart.aspects;
  return h('div', null,
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
      h('span', { style: { fontSize: 12, color: TOK.sub } },
        `${list.length} 个相位（按容许度排序）`),
      h(Btn, { size: 'xs', onClick: onToggleMajor },
        majorOnly ? '显示全部相位' : '只看主要相位')),
    list.map((a, i) => h('div', {
      key: a.a + a.aspect + a.b + i,
      style: {
        display: 'flex', alignItems: 'baseline', gap: 8, padding: '3px 0',
        borderBottom: `1px solid ${TOK.lineSoft}`, fontSize: 12.5,
      },
    },
      h('span', { style: { width: 15, color: a.hard ? TOK.bad : TOK.ok, fontSize: 13 } }, a.glyph),
      h('span', { style: { flex: '1 1 auto' } }, `${a.aZh} ${a.aspectZh} ${a.bZh}`),
      h('span', {
        style: { fontFamily: TOK.mono, fontSize: 11.5, color: a.exact ? TOK.accent : TOK.dim },
      }, `${a.orb.toFixed(2)}°`),
      a.exact ? h('span', { style: { fontSize: 10.5, color: TOK.accent } }, '精准') : null)));
}

/* ================================================================== *
 * 解读：行星取象 × 落座 × 落宫，全部取自课程知识库
 * ================================================================== */
const HOUSE_NAMES = ['第一宫', '第二宫', '第三宫', '第四宫', '第五宫', '第六宫',
  '第七宫', '第八宫', '第九宫', '第十宫', '第十一宫', '第十二宫'];

function conceptOf(term) {
  return CONCEPTS.find((c) => c.term === term) ?? null;
}

function srcText(source) {
  if (!source || (!source.part && source.t == null)) return '';
  const t = source.t != null
    ? `${Math.floor(source.t / 60)}:${String(Math.floor(source.t % 60)).padStart(2, '0')}`
    : '';
  return `${source.part ?? ''}${t ? ' ' + t : ''}`;
}

function ConceptLine({ role, term, concept, tone }) {
  if (!concept || !concept.covered) {
    return h('div', { style: { marginBottom: 6 } },
      h('div', { style: { fontSize: 11.5, color: TOK.dim } }, `${role}｜${term}`),
      h('div', { style: { color: TOK.dim, fontSize: 12 } }, '课程中未展开该概念的定义'));
  }
  return h('div', { style: { marginBottom: 8 } },
    h('div', { style: { fontSize: 11.5, color: tone ?? TOK.sub, marginBottom: 2 } }, `${role}｜${term}`),
    h('div', { style: { fontSize: 12.5 } }, concept.meaning),
    h('div', { style: { fontSize: 10.5, color: TOK.dim, marginTop: 2 } },
      `〔${srcText(concept.source)}〕`));
}

function ReadingTab({ chart }) {
  const [openKey, setOpenKey] = useState(null);
  const asc = chart.angles[0];
  const ascConcept = conceptOf('上升');

  return h('div', null,
    h('div', { style: S.card },
      h('div', { style: S.h }, '上升'),
      ascConcept
        ? h('div', null,
          h('div', { style: { fontSize: 12.5 } }, ascConcept.meaning),
          h('div', { style: { fontSize: 10.5, color: TOK.dim, marginTop: 2 } },
            `〔${srcText(ascConcept.source)}〕`))
        : h('div', { style: { color: TOK.dim, fontSize: 12 } }, '课程中未展开该概念的定义'),
      h('div', { style: { fontSize: 11.5, color: TOK.sub, marginTop: 6 } },
        `上升 ${asc.sign.zh} ${fmtDeg(asc.sign.degree)}`)),

    chart.planets.map((p) => {
      const planetC = conceptOf(p.zh);
      const signC = conceptOf(p.sign.zh);
      const houseC = conceptOf(HOUSE_NAMES[p.house - 1]);
      const open = openKey === p.key;
      return h('div', { key: p.key, style: S.card },
        h('div', {
          style: {
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
          },
          onClick: () => setOpenKey(open ? null : p.key),
        },
          h('span', { style: { fontSize: 15 } }, p.glyph),
          h('span', { style: { fontWeight: 600 } }, p.zh),
          h('span', { style: { color: TOK.sub, fontSize: 12.5 } },
            `${p.sign.zh} · 第${p.house}宫`),
          p.dignity.length
            ? h('span', { style: { color: TOK.ok, fontSize: 11 } }, p.dignity.join('·'))
            : null,
          h('span', { style: { marginLeft: 'auto', color: TOK.dim, fontSize: 11 } },
            open ? '收起' : '展开')),
        open ? h('div', { style: { marginTop: 8 } },
          h(ConceptLine, { role: '行星取象', term: p.zh, concept: planetC, tone: TOK.accent }),
          h(ConceptLine, { role: '落座特质', term: p.sign.zh, concept: signC }),
          h(ConceptLine, { role: '落宫领域', term: HOUSE_NAMES[p.house - 1], concept: houseC }),
          signC && signC.usage
            ? h('div', { style: { fontSize: 11.5, color: TOK.sub, marginTop: 4 } },
              `判读要点：${signC.usage}`)
            : null,
          signC && signC.caveats
            ? h('div', { style: { fontSize: 11, color: TOK.warn, marginTop: 4 } },
              `注意：${signC.caveats}`)
            : null) : null);
    }),

    h('div', { style: { fontSize: 11, color: TOK.dim, marginTop: 4, lineHeight: 1.6 } },
      '以上为课程素材的组件拆分，不是结论。判读需要把「行星取象 × 落座 × 落宫 × 相位」组合起来看，'
      + '并且不同宫位系统下结论会变。想看完整解读，可把这张盘发给对话里的 AI。'));
}

/* ================================================================== *
 * 输入表单
 * ================================================================== */
function BirthForm({ input, setInput, onApply, error, dirty }) {
  const set = (k) => (v) => setInput((prev) => ({ ...prev, [k]: v }));
  const [query, setQuery] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const results = useMemo(() => (listOpen ? searchPlaces(query) : []), [query, listOpen]);

  const pick = (place) => {
    setInput((prev) => ({
      ...prev,
      city: place.name,
      lat: String(place.lat),
      lon: String(place.lon),
      tz: place.tz,
    }));
    setQuery('');
    setListOpen(false);
  };

  return h('div', {
    style: S.card,
    onKeyDown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onApply();
      }
    },
  },
    h('div', { style: S.row },
      h(Field, { label: '年', value: input.year, onChange: set('year'), width: 62 }),
      h(Field, { label: '月', value: input.month, onChange: set('month'), width: 50 }),
      h(Field, { label: '日', value: input.day, onChange: set('day'), width: 50 }),
      h(Field, { label: '时', value: input.hour, onChange: set('hour'), width: 50 }),
      h(Field, { label: '分', value: input.minute, onChange: set('minute'), width: 50 })),

    // 地名检索：到县级，支持任意小县城
    h('div', { style: { marginTop: 8 } },
      h('div', { style: S.label }, '出生地（输入省 / 市 / 县 / 区名）'),
      h('input', {
        type: 'text', value: query, placeholder: '例如：正定、隆回、嘉善、台山…',
        onChange: (e) => { setQuery(e.target.value); setListOpen(true); },
        onFocus: () => setListOpen(true),
        style: { ...S.input, width: '100%', marginTop: 3 },
      }),
      query.trim() && listOpen ? h('div', {
        style: {
          marginTop: 4, border: `1px solid ${TOK.line}`, borderRadius: TOK.radiusSm,
          maxHeight: 176, overflowY: 'auto', background: TOK.layer,
        },
      },
        results.length
          ? results.map((r) => h('button', {
            key: r.name + r.lat + r.lon, type: 'button', onClick: () => pick(r),
            style: {
              display: 'flex', width: '100%', justifyContent: 'space-between', gap: 8,
              padding: '5px 8px', fontFamily: 'inherit', fontSize: 12.5, cursor: 'pointer',
              color: TOK.text, background: 'transparent', border: 'none',
              borderBottom: `1px solid ${TOK.lineSoft}`, textAlign: 'left',
            },
          },
            h('span', null, r.name),
            h('span', { style: { color: TOK.dim, fontSize: 11, flex: '0 0 auto' } },
              `${r.lat.toFixed(2)}, ${r.lon.toFixed(2)}`)))
          : h('div', { style: { padding: '6px 8px', color: TOK.dim, fontSize: 12 } },
            '没找到。可换更短的关键词，或直接在下面填经纬度。'))
        : null,
      input.city
        ? h('div', { style: { fontSize: 11.5, color: TOK.ok, marginTop: 4 } }, `已选：${input.city}`)
        : null),

    h('div', { style: { ...S.row, marginTop: 8 } },
      h(Field, { label: '纬度', value: input.lat, onChange: set('lat'), type: 'text', width: 78 }),
      h(Field, { label: '经度', value: input.lon, onChange: set('lon'), type: 'text', width: 78 }),
      h(Field, {
        label: '时区 (IANA)', value: input.tz, onChange: set('tz'), type: 'text', width: 158,
        placeholder: 'Asia/Shanghai',
      }),
      h(Pick, {
        label: '宫位制', value: input.houseSystem, onChange: set('houseSystem'), width: 148,
        options: HOUSE_OPTIONS,
      })),
    h('div', { style: { ...S.row, marginTop: 8, alignItems: 'center' } },
      h(Btn, { tone: 'primary', onClick: onApply }, dirty ? '排盘（有改动）' : '排盘'),
      dirty
        ? h('span', { style: { fontSize: 11.5, color: TOK.warn } },
          '参数已改动，点「排盘」或按回车更新')
        : null),
    error ? h(Note, { tone: 'bad' }, error) : null,
    h(Note, null,
      `内置 ${PLACES.length} 个中国大陆地名（到县级），另有 ${INTL_CITIES.length} 个境外常用城市；`
      + '选定后经纬度与时区会自动填好，仍可手动改。'));
}
