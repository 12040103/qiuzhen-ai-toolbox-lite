Page({
  data: {
    tab: 'biz',
    biz: { cash: '60000', cost: '8000', rev: '5000', price: '199' },
    bizRes: {},
    carbon: { elec: '120000', gas: '1.5', diesel: '2.0', petrol: '0.5' },
    carbonRes: {}
  },
  onLoad() {
    this.calcBiz();
    this.calcCarbon();
  },
  switchTab(e) {
    this.setData({ tab: e.currentTarget.dataset.tab });
  },
  onBizInput(e) {
    const k = e.currentTarget.dataset.k;
    this.setData({ [`biz.${k}`]: e.detail.value }, () => this.calcBiz());
  },
  onCarbonInput(e) {
    const k = e.currentTarget.dataset.k;
    this.setData({ [`carbon.${k}`]: e.detail.value }, () => this.calcCarbon());
  },
  calcBiz() {
    const cash = Math.max(0, parseFloat(this.data.biz.cash) || 0);
    const cost = Math.max(0, parseFloat(this.data.biz.cost) || 0);
    const rev = Math.max(0, parseFloat(this.data.biz.rev) || 0);
    const price = Math.max(parseFloat(this.data.biz.price) || 1, 1);
    const net = rev - cost;
    const breakEvenOrders = cost > 0 ? Math.ceil(cost / price) : 0;
    const safeRev = cost > 0 ? Math.ceil(cost / 0.8) : 0;
    const safeOrders = safeRev > 0 ? Math.ceil(safeRev / price) : 0;

    let runwayText = '永续正循环';
    if (net < 0) {
      const m = cash / Math.abs(net);
      runwayText = `可撑 ${m.toFixed(1)} 个月`;
    }

    let lamp = '🟢 绿灯健康';
    let tone = 'ok';
    let advice = '现金流已跑正且留有安全垫，可把精力全部投给复购与老带新。';
    if (net < 0) {
      const months = cash / Math.abs(net);
      if (months < 12) {
        lamp = '🔴 红灯预警';
        tone = 'bad';
        advice = '可撑不足 12 个月！先砍掉 3 项非核心月支出，并先做出一个能直接收钱的最小版本。';
      } else {
        lamp = '🟡 黄灯警戒';
        tone = 'warn';
        advice = '还能撑 1 年以上，但每月仍在净流出。先把月支出压到回款的 80% 以下。';
      }
    } else if (rev < safeRev) {
      lamp = '🟡 黄灯微盈';
      tone = 'warn';
      advice = '刚好打平但安全垫薄，建议把主力客单或复购提升至安全线以上。';
    }

    this.setData({
      bizRes: {
        lamp,
        tone,
        runwayText,
        netText: (net >= 0 ? '+' : '') + net.toFixed(0),
        breakEvenOrders,
        safeRev,
        safeOrders,
        advice
      }
    });
  },
  calcCarbon() {
    const elec = Math.max(0, parseFloat(this.data.carbon.elec) || 0);
    const gas = Math.max(0, parseFloat(this.data.carbon.gas) || 0);
    const diesel = Math.max(0, parseFloat(this.data.carbon.diesel) || 0);
    const petrol = Math.max(0, parseFloat(this.data.carbon.petrol) || 0);
    const s2 = (elec * 0.5306) / 1000.0;
    const s1 = gas * 21.62 + diesel * 3.096 + petrol * 2.925;
    const total = s1 + s2;
    this.setData({
      carbonRes: {
        s1: s1.toFixed(2),
        s2: s2.toFixed(2),
        total: total.toFixed(2)
      }
    });
  },
  copyCarbon() {
    const c = this.data.carbon;
    const r = this.data.carbonRes;
    const txt = `【企业碳排快速估算简报】
总排放(Scope1+2): ${r.total} tCO2
- 直接燃料(Scope1): ${r.s1} tCO2（天然气 ${c.gas} 万Nm³、柴油 ${c.diesel} t、汽油 ${c.petrol} t）
- 外购电力(Scope2): ${r.s2} tCO2（用电 ${c.elec} kWh）
因子依据：生态环境部公告2025年第47号（电力 0.5306 kgCO2/kWh）、发改办气候〔2015〕1722号。`;
    wx.setClipboardData({
      data: txt,
      success() {
        wx.showToast({ title: '核算简报已复制', icon: 'success' });
      }
    });
  },
  onShareAppMessage() {
    return {
      title: '一人公司生死算账器 & 官方因子碳排估算工具',
      path: '/pages/calc/calc'
    };
  }
});
