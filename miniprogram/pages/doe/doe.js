const PRESETS = [
  [
    { name: '烘焙温度(℃)', lo: '170', mid: '190', hi: '210' },
    { name: '烘焙时间(min)', lo: '12', mid: '16', hi: '20' },
    { name: '加水量(%)', lo: '55', mid: '60', hi: '65' }
  ],
  [
    { name: '反应温度(℃)', lo: '60', mid: '80', hi: '100' },
    { name: '反应时间(h)', lo: '2', mid: '4', hi: '6' },
    { name: '催化剂用量(%)', lo: '1', mid: '2', hi: '3' }
  ],
  [
    { name: '超声功率(W)', lo: '150', mid: '250', hi: '350' },
    { name: '萃取时间(min)', lo: '20', mid: '35', hi: '50' },
    { name: '液料比(mL/g)', lo: '10', mid: '20', hi: '30' }
  ]
];

function seededShuffle(arr, seed) {
  const copy = arr.slice();
  let s = seed || 42;
  for (let i = copy.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

Page({
  data: {
    mode: 'bbd',
    centerCount: 3,
    factors: PRESETS[0].map((x) => ({ ...x })),
    headers: [],
    runs: [],
    metaTitle: '',
    metaNote: '',
    csvText: ''
  },
  onLoad() {
    this.generateDOE();
  },
  loadPreset(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    this.setData({ factors: PRESETS[idx].map((x) => ({ ...x })) }, () => this.generateDOE());
  },
  setMode(e) {
    this.setData({ mode: e.currentTarget.dataset.mode }, () => this.generateDOE());
  },
  onFactorInput(e) {
    const i = Number(e.currentTarget.dataset.i);
    const field = e.currentTarget.dataset.field;
    const key = `factors[${i}].${field}`;
    this.setData({ [key]: e.detail.value });
  },
  decCenter() {
    if (this.data.centerCount > 1) {
      this.setData({ centerCount: this.data.centerCount - 1 }, () => this.generateDOE());
    }
  },
  incCenter() {
    if (this.data.centerCount < 6) {
      this.setData({ centerCount: this.data.centerCount + 1 }, () => this.generateDOE());
    }
  },
  generateDOE() {
    const mode = this.data.mode;
    const activeFactors = this.data.factors.slice(0, 3);
    const headers = activeFactors.map((f) => f.name || '因素');
    const rawRuns = [];

    if (mode === 'bbd') {
      const lo = activeFactors.map((f) => { const n = parseFloat(f.lo); return Number.isNaN(n) ? 0 : n; });
      const hi = activeFactors.map((f) => { const n = parseFloat(f.hi); return Number.isNaN(n) ? 0 : n; });
      const mid = activeFactors.map((f, idx) => {
        const m = parseFloat(f.mid);
        return Number.isNaN(m) ? (lo[idx] + hi[idx]) / 2 : m;
      });
      const pairs = [[0, 1, 2], [0, 2, 1], [1, 2, 0]];
      const signs = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
      pairs.forEach(([i, j, k]) => {
        signs.forEach(([si, sj]) => {
          const row = mid.slice();
          row[i] = si > 0 ? hi[i] : lo[i];
          row[j] = sj > 0 ? hi[j] : lo[j];
          row[k] = mid[k];
          rawRuns.push(row);
        });
      });
      for (let c = 0; c < this.data.centerCount; c++) {
        rawRuns.push(mid.slice());
      }
    } else {
      const lo = activeFactors.map((f) => { const n = parseFloat(f.lo); return Number.isNaN(n) ? 0 : n; });
      const hi = activeFactors.map((f) => { const n = parseFloat(f.hi); return Number.isNaN(n) ? 0 : n; });
      for (let a = 0; a < 2; a++) {
        for (let b = 0; b < 2; b++) {
          for (let c = 0; c < 2; c++) {
            rawRuns.push([a ? hi[0] : lo[0], b ? hi[1] : lo[1], c ? hi[2] : lo[2]]);
          }
        }
      }
    }

    const csvCell = (val) => {
      const s = String(val === undefined || val === null ? '' : val);
      return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const shuffled = seededShuffle(rawRuns, 42);
    const runs = shuffled.map((vals, idx) => ({ seq: idx + 1, vals }));
    const csvLines = [['执行顺序', ...headers, '实测结果(跑完填)'].map(csvCell).join(',')];
    runs.forEach((r) => {
      csvLines.push([r.seq, ...r.vals, ''].map(csvCell).join(','));
    });

    this.setData({
      headers,
      runs,
      metaTitle: mode === 'bbd' ? 'Box-Behnken 响应面实验表' : '全因子 2^3 实验表',
      metaNote: mode === 'bbd'
        ? `3 因素｜12 边中点 + ${this.data.centerCount} 中心点｜可估主效应 + 交互 + 二次项`
        : '3 因素两水平全因子｜可估全部主效应与交互作用',
      csvText: csvLines.join('\n')
    });
  },
  copyCSV() {
    wx.setClipboardData({
      data: this.data.csvText,
      success() {
        wx.showToast({ title: 'CSV已复制，可粘进Excel', icon: 'success' });
      }
    });
  },
  onShareAppMessage() {
    return {
      title: '科研DOE排表器：1秒生成Box-Behnken实验表并导出CSV',
      path: '/pages/doe/doe'
    };
  }
});
