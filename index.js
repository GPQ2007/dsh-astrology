/**
 * @local/dsh-astrology —— 占星排盘与解读服务。
 *
 * 工具输出「结构化命盘 + 结构事实 + 课程规则素材」，措辞由模型组织，
 * 插件本身不生成无依据的自由散文。
 *
 * @module dsh-astrology
 */

import { computeChart, HOUSE_SYSTEMS, findAspects, PLANETS, signOf, localParts } from './lib/engine.js';
import { renderChartText, renderTransitText, renderSynastryText, fmtSign } from './lib/format.js';
import { buildContext, compose, renderCompose, componentMaterial, renderComponents, FOCUS_AREAS } from './lib/interpret.js';
import { kbStats, search } from './lib/kb.js';

// 不 import '@deepseek-ai/dsh-tools'：本包以链接目录方式安装，模块解析走不到
// dsh 安装目录。ctx.tools.register 直接接受符合 ToolDefinition 的普通对象，
// 因此这里只做类型标注用的恒等包装。
const defineTool = (definition) => definition;

export const name = 'astrology';

export const inject = ['tools'];

/* --------------------------------------------------------------- 参数片段 */

const BIRTH_PARAMS = {
  year: { type: 'number', required: true, description: '出生年份，四位数字，如 1995。' },
  month: { type: 'number', required: true, description: '出生月份 1-12。' },
  day: { type: 'number', required: true, description: '出生日期 1-31。' },
  hour: { type: 'number', description: '出生小时（24 小时制），默认 0。时辰不确定时用 12 并在结果中说明存疑。' },
  minute: { type: 'number', description: '出生分钟，默认 0。' },
  tz: { type: 'string', description: '出生地 IANA 时区，如 "Asia/Shanghai"、"America/New_York"。按当地当时的实际时区（含历史夏令时）换算，不要手动加减。默认 "Asia/Shanghai"。' },
  lat: { type: 'number', required: true, description: '出生地纬度，北纬为正，如北京 39.9。' },
  lon: { type: 'number', required: true, description: '出生地经度，东经为正，如北京 116.4。' },
  houseSystem: { type: 'string', enum: HOUSE_SYSTEMS, description: '宫位系统，默认 placidus（现代占星常用）。' },
};

const buildChart = (args) => computeChart({
  year: args.year,
  month: args.month,
  day: args.day,
  hour: args.hour ?? 0,
  minute: args.minute ?? 0,
  tz: args.tz ?? 'Asia/Shanghai',
  lat: args.lat,
  lon: args.lon,
  houseSystem: args.houseSystem ?? 'placidus',
});

const textOutput = {
  schema: {
    type: 'object',
    additionalProperties: false,
    required: ['text'],
    properties: { text: { type: 'string' } },
  },
  render: (_args, value) => [{ type: 'text', text: value.text }],
};

/* ------------------------------------------------------------------- 工具 */

function natalTool(ctx) {
  return defineTool({
    name: 'astro_natal',
    description:
      '计算本命盘并给出结构化判读素材。返回四轴、十大行星与南北交点的星座度数与宫位、'
      + '十二宫宫头、相位列表（含容许度）、元素/模式平衡，以及课程知识库中命中的判读规则。'
      + '需要出生日期、时刻、时区与经纬度；出生时间未知时星体落宫与上升点不可靠，会在输出中标注。',
    parameters: {
      ...BIRTH_PARAMS,
      focus: {
        type: 'string',
        enum: FOCUS_AREAS,
        description: '解读侧重领域，用于给命中的规则加权排序。',
      },
      includeRules: {
        type: 'boolean',
        description: '是否附上课程判读规则素材，默认 true。',
      },
    },
    output: textOutput,
    async execute(args) {
      const chart = buildChart(args);
      const parts = [renderChartText(chart)];

      if (args.includeRules !== false) {
        const context = buildContext(chart);

        const components = renderComponents(componentMaterial(context));
        if (components) parts.push('', components);

        const composed = compose(context, { focus: args.focus });
        if (composed.rules.length) parts.push('', renderCompose(composed));
        if (!composed.rules.length) {
          const kb = kbStats();
          if (!kb.concepts && !kb.rules) {
            parts.push('', '（课程知识库尚未构建：本次没有任何课程判读素材。解读时须说明依据来自通用占星知识，'
              + '不要声称出自本课程。）');
          } else if (kb.concepts || kb.corpusSegments) {
            parts.push('', `（知识库现有 ${kb.concepts} 条组件概念、${kb.rules} 条逐条规则；本盘未命中逐条规则，`
              + '判读请以上方组件素材组合推理，并说明哪一层依据来自课程、哪一层属于通行占星知识。）');
          }
        }
      }

      if (!args.hour && args.hour !== 0) {
        parts.push('', '注意：未提供出生时刻，上升点与宫位按 00:00 计算，仅有参考意义。');
      }
      return { text: parts.join('\n') };
    },
  });
}

function transitTool() {
  return defineTool({
    name: 'astro_transit',
    description:
      '计算某一时刻的行运盘，并列出行运行星对本命行星与四轴的相位。'
      + '本命出生数据必填；目标时间默认当前时刻。行运用于观察「某个时间点被激活的本命主题」。',
    parameters: {
      ...BIRTH_PARAMS,
      targetYear: { type: 'number', description: '行运日期年份，默认当前年份。' },
      targetMonth: { type: 'number', description: '行运月份 1-12，默认当前月份。' },
      targetDay: { type: 'number', description: '行运日期，默认今天。' },
      targetHour: { type: 'number', description: '行运小时，默认当前小时（按本命时区）。' },
      maxOrb: { type: 'number', description: '相位容许度上限，默认 3 度（行运宜取紧容许度）。' },
    },
    output: textOutput,
    async execute(args) {
      const natal = buildChart(args);
      const tz = args.tz ?? 'Asia/Shanghai';
      const now = localParts(new Date(), tz);
      const target = computeChart({
        year: args.targetYear ?? now.year,
        month: args.targetMonth ?? now.month,
        day: args.targetDay ?? now.day,
        hour: args.targetHour ?? now.hour,
        minute: args.targetHour === undefined ? now.minute : 0,
        tz,
        lat: args.lat,
        lon: args.lon,
        houseSystem: args.houseSystem ?? 'placidus',
      });

      const natalPoints = [
        ...natal.planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon })),
        ...natal.angles.filter((a) => a.key === 'ASC' || a.key === 'MC').map((a) => ({ key: a.key, zh: a.zh, lon: a.lon })),
      ];
      const transitPoints = target.planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon }));

      const maxOrb = args.maxOrb ?? 3;
      const hits = findAspects(transitPoints, natalPoints)
        .filter((h) => h.orb <= maxOrb)
        .filter((h) => h.aspect !== 'semisextile' && h.aspect !== 'semisquare' && h.aspect !== 'sesquiquadrate');

      const text = [
        renderTransitText(target, natal, hits),
        '',
        `（相位按 0/60/90/120/180/150 度计算，容许度上限 ${maxOrb}°。）`,
      ].join('\n');
      return { text };
    },
  });
}

function synastryTool() {
  return defineTool({
    name: 'astro_synastry',
    description:
      '双人合盘：分别排出 A、B 两张本命盘，并列出两张盘之间的跨盘相位。'
      + '用于关系分析（亲密关系、合作、亲子）。只给相位与落盘数据，不做配对打分的断言。',
    parameters: {
      aYear: { type: 'number', required: true, description: 'A 的出生年份。' },
      aMonth: { type: 'number', required: true, description: 'A 的出生月份。' },
      aDay: { type: 'number', required: true, description: 'A 的出生日期。' },
      aHour: { type: 'number', description: 'A 的出生小时，默认 0。' },
      aMinute: { type: 'number', description: 'A 的出生分钟，默认 0。' },
      aTz: { type: 'string', description: 'A 的出生地 IANA 时区。' },
      aLat: { type: 'number', required: true, description: 'A 的出生地纬度。' },
      aLon: { type: 'number', required: true, description: 'A 的出生地经度。' },
      bYear: { type: 'number', required: true, description: 'B 的出生年份。' },
      bMonth: { type: 'number', required: true, description: 'B 的出生月份。' },
      bDay: { type: 'number', required: true, description: 'B 的出生日期。' },
      bHour: { type: 'number', description: 'B 的出生小时，默认 0。' },
      bMinute: { type: 'number', description: 'B 的出生分钟，默认 0。' },
      bTz: { type: 'string', description: 'B 的出生地 IANA 时区。' },
      bLat: { type: 'number', required: true, description: 'B 的出生地纬度。' },
      bLon: { type: 'number', required: true, description: 'B 的出生地经度。' },
      houseSystem: { type: 'string', enum: HOUSE_SYSTEMS, description: '宫位系统，默认 placidus。' },
    },
    output: textOutput,
    async execute(args) {
      const a = computeChart({
        year: args.aYear, month: args.aMonth, day: args.aDay,
        hour: args.aHour ?? 0, minute: args.aMinute ?? 0,
        tz: args.aTz ?? 'Asia/Shanghai', lat: args.aLat, lon: args.aLon,
        houseSystem: args.houseSystem ?? 'placidus',
      });
      const b = computeChart({
        year: args.bYear, month: args.bMonth, day: args.bDay,
        hour: args.bHour ?? 0, minute: args.bMinute ?? 0,
        tz: args.bTz ?? 'Asia/Shanghai', lat: args.bLat, lon: args.bLon,
        houseSystem: args.houseSystem ?? 'placidus',
      });

      const pointsA = [
        ...a.planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon })),
        ...a.angles.filter((x) => x.key === 'ASC' || x.key === 'MC').map((x) => ({ key: x.key, zh: x.zh, lon: x.lon })),
      ];
      const pointsB = [
        ...b.planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon })),
        ...b.angles.filter((x) => x.key === 'ASC' || x.key === 'MC').map((x) => ({ key: x.key, zh: x.zh, lon: x.lon })),
      ];
      const cross = findAspects(pointsA, pointsB);

      const houseOverlay = (from, to) => from.planets.map((p) => {
        const cusps = to.houses.cusps.map((c) => c.lon);
        let h = 12;
        for (let i = 0; i < 12; i += 1) {
          const span = ((cusps[(i + 1) % 12] - cusps[i]) % 360 + 360) % 360;
          if (((p.lon - cusps[i]) % 360 + 360) % 360 < span) { h = i + 1; break; }
        }
        return `A.${p.zh} 落 B 的第${h}宫`;
      });

      const text = [
        renderSynastryText(a, b, cross),
        '',
        '【落宫】',
        ...houseOverlay(a, b),
        '',
        `（A 上升 ${fmtSign(a.angles[0].sign)}，B 上升 ${fmtSign(b.angles[0].sign)}。）`,
      ].join('\n');
      return { text };
    },
  });
}

function kbSearchTool() {
  return defineTool({
    name: 'astro_kb_search',
    description:
      '检索占星课程知识库（规则、概念与课程原文片段），返回带出处（分P / 时间码）的片段。'
      + '用于查证某个术语、某组配置在课程中的具体讲法，避免凭印象作答。',
    parameters: {
      query: { type: 'string', required: true, description: '检索词，如「第八宫」「水星逆行」「土星刑月亮」。' },
      limit: { type: 'number', description: '返回条数上限，默认 8。' },
    },
    output: textOutput,
    async execute(args) {
      const stats = kbStats();
      const results = search(args.query, args.limit ?? 8);
      if (!stats.rules && !stats.concepts && !stats.corpusSegments) {
        return { text: '课程知识库尚未构建：只能使用排盘功能，判读请说明依据不足。' };
      }
      if (!results.length) {
        return { text: `知识库中未检索到「${args.query}」。可换用更短的词或相关术语再试。` };
      }
      const lines = [`知识库检索「${args.query}」（命中 ${results.length} 条，库内 ${stats.rules} 条规则 / ${stats.concepts} 条概念 / ${stats.corpusSegments} 段原文）`, ''];
      for (const r of results) {
        const src = r.source
          ? `〔${r.source.part ?? ''}${r.source.t != null ? ` ${Math.floor(r.source.t / 60)}:${String(Math.floor(r.source.t % 60)).padStart(2, '0')}` : ''}〕`
          : '';
        const tag = r.type === 'concept' ? '概念' : r.type === 'rule' ? '规则' : '原文';
        lines.push(`- [${tag}] ${r.text} ${src}`.trim());
      }
      return { text: lines.join('\n') };
    },
  });
}

/* ------------------------------------------------------------------ 装配 */

export function apply(ctx) {
  ctx.tools.register(natalTool(ctx));
  ctx.tools.register(transitTool());
  ctx.tools.register(synastryTool());
  ctx.tools.register(kbSearchTool());
}
