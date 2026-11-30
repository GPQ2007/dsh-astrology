/* ================================================================== *
 * 面板外壳与客户端注册
 * ================================================================== */
const KIND = 'astrology-chart';

/** 面板可见版本号：用来判断浏览器加载的是不是最新构建。 */
const BUILD = 'v1.2.0';

const DEFAULT_INPUT = {
  year: '2000', month: '1', day: '1', hour: '12', minute: '0',
  city: '北京市', lat: '39.911', lon: '116.413', tz: 'Asia/Shanghai',
  houseSystem: 'placidus',
};

const TABS = [
  { id: 'chart', label: '命盘' },
  { id: 'aspects', label: '相位' },
  { id: 'reading', label: '解读' },
];

function safeChart(input) {
  try {
    const chart = computeChart({
      year: Number(input.year), month: Number(input.month), day: Number(input.day),
      hour: Number(input.hour), minute: Number(input.minute),
      tz: input.tz, lat: Number(input.lat), lon: Number(input.lon),
      houseSystem: input.houseSystem,
    });
    return { chart, error: null };
  } catch (e) {
    return { chart: null, error: e && e.message ? e.message : String(e) };
  }
}

function AstrologyPanel() {
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [applied, setApplied] = useState(DEFAULT_INPUT);
  const [tab, setTab] = useState('chart');
  const [majorOnly, setMajorOnly] = useState(true);
  const [copied, setCopied] = useState(false);

  const { chart, error } = useMemo(() => safeChart(applied), [applied]);
  const dirty = useMemo(
    () => JSON.stringify(input) !== JSON.stringify(applied),
    [input, applied],
  );

  const apply = useCallback(() => {
    setApplied({ ...input });
    setCopied(false);
  }, [input]);

  const copyPrompt = useCallback(() => {
    if (!chart) return;
    const text = `帮我解读这张本命盘：${chart.meta.localInput}，`
      + `纬度 ${chart.meta.lat}、经度 ${chart.meta.lon}，宫位制 ${chart.meta.houseSystem}。`
      + '请结合课程知识库的素材，并说明哪些依据来自课程、哪些来自通用占星知识。';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        setCopied(true);
      }
    } catch (e) {
      console.error('[astrology] 复制失败', e);
    }
  }, [chart]);

  return h('div', { style: S.root },
    h('div', { style: { padding: '10px 12px 6px', flex: '0 0 auto' } },
      h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' } },
        h('span', { style: { fontWeight: 700, fontSize: 14 } }, '占星排盘'),
        h('span', {
          style: {
            fontSize: 10.5, color: TOK.dim, fontFamily: TOK.mono,
            border: `1px solid ${TOK.lineSoft}`, borderRadius: 4, padding: '0 4px',
          },
        }, BUILD),
        h('span', { style: { color: TOK.dim, fontSize: 11 } },
          chart ? `${chart.meta.houseSystem}` : '未出盘')),
      h('div', { style: { color: TOK.sub, fontSize: 11.5, marginTop: 2 } },
        '本命盘 · 相位 · 课程素材')),
    h('div', { style: S.tabs }, TABS.map((entry) => h(TabBtn, {
      key: entry.id, active: entry.id === tab, onClick: () => setTab(entry.id),
    }, entry.label))),
    h('div', { style: S.body },
      h(BirthForm, { input, setInput, onApply: apply, error, dirty }),
      chart ? null : h('div', { style: { ...S.card, color: TOK.bad } }, `排盘失败：${error}`),

      chart && tab === 'chart' ? h('div', null,
        h('div', { style: { ...S.card, display: 'flex', justifyContent: 'center' } },
          h(ChartWheel, { chart })),
        h('div', { style: S.card },
          h('div', { style: S.h }, '行星'),
          h(PlanetsTable, { chart })),
        h('div', { style: { ...S.card, display: 'flex', gap: 16, flexWrap: 'wrap' } },
          h('div', { style: { flex: '1 1 150px', minWidth: 130 } }, h(BalanceBar, { chart })),
          h('div', { style: { flex: '1 1 150px', minWidth: 130, fontSize: 12 } },
            h('div', { style: { fontSize: 11.5, color: TOK.sub, marginBottom: 4 } }, '四轴'),
            ...chart.angles.map((a) => h('div', {
              key: a.key, style: { display: 'flex', justifyContent: 'space-between', gap: 8 },
            },
              h('span', { style: { color: TOK.sub } }, a.zh),
              h('span', { style: { fontFamily: TOK.mono, fontSize: 11.5 } },
                `${a.sign.zh} ${fmtDeg(a.sign.degree)}`))),
            h('div', { style: { marginTop: 6, fontSize: 10.5, color: TOK.dim } },
              `UTC ${chart.meta.utc}`))),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 } },
          h(Btn, { onClick: copyPrompt }, copied ? '已复制 ✓' : '复制成对话请求'),
          h('span', { style: { fontSize: 11, color: TOK.dim } },
            '粘贴到对话里，可让 AI 按课程素材写完整解读'))) : null,

      chart && tab === 'aspects' ? h('div', { style: S.card },
        h(AspectsList, {
          chart, majorOnly, onToggleMajor: () => setMajorOnly((v) => !v),
        })) : null,

      chart && tab === 'reading' ? h(ReadingTab, { chart }) : null));
}

/** 侧栏 tab 标题。 */
function AstroTitle() {
  return h('span', { style: { fontSize: 12.5, whiteSpace: 'nowrap' } }, '占星排盘');
}

/** 页头入口按钮。 */
function Opener({ open }) {
  const [hover, setHover] = useState(false);
  var hoverStyle = {
    display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, padding: '0 9px',
    fontSize: 12, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap',
    color: TOK.text,
    background: hover ? TOK.layer3 : 'transparent',
  };
  hoverStyle.border = `1px solid ${hover ? TOK.line : 'transparent'}`;
  hoverStyle.borderRadius = TOK.radiusSm;
  return h('button', {
    type: 'button', onClick: open,
    onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false),
    title: '打开占星排盘', 'aria-label': '打开占星排盘',
    style: hoverStyle,
  }, h('span', { style: { fontSize: 13 } }, '☉'), h('span', null, '占星'));
}

const astroModule = {
  inject: ['slots', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx) {
    const openPanel = (sessionId) => {
      try {
        if (sessionId !== undefined && typeof ctx.sidebarRight.openTabIn === 'function') {
          ctx.sidebarRight.openTabIn(sessionId, KIND);
        } else {
          ctx.sidebarRight.openTab(KIND);
        }
      } catch (error) {
        console.error('[astrology] 打开面板失败', error);
      }
    };

    ctx.effect(() => ctx.sidebarRightTabs.register({
      id: NS,
      kind: KIND,
      priority: 'extension',
      title: () => '占星排盘',
      guide: [{
        id: 'open',
        order: 40,
        title: () => '占星排盘',
        description: () => '本命盘、相位，以及按课程知识库拆分的行星取象与落宫素材',
      }],
    }), 'astrology.tab-type');

    ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab', key: NS,
    }, AstrologyPanel)), 'astrology.body');

    ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab.title', key: NS,
    }, AstroTitle)), 'astrology.title');

    ctx.effect(() => ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
      name: 'conversation.session.header.actions',
      id: 'astrology-opener',
      inject: (sessionId) => ({ open: () => openPanel(sessionId) }),
    }, Opener)), 'astrology.opener');
  },
  // 无浏览器时可被 Node 直接驱动，用于冒烟与回归
  __test: {
    computeChart, safeChart, conceptOf, fmtDeg,
    searchPlaces, tzOfPlace,
    CONCEPTS, PLACES, INTL_CITIES, DEFAULT_INPUT, KIND,
    components: { AstrologyPanel, ChartWheel, PlanetsTable, AspectsList, ReadingTab, BirthForm, Opener, AstroTitle },
  },
};

return astroModule;
  },
});
