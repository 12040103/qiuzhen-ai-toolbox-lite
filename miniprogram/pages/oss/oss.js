const OSS_TOOLS = require('../../data/oss_tools.js');

Page({
  data: {
    totalCount: OSS_TOOLS.length,
    categories: ['全部', '办公PDF', '本地AI', '创业平替', '音视频', '知识笔记', '科研图表', '自动化', 'AI技能', '★ 我的收藏'],
    activeCat: '全部',
    keyword: '',
    favMap: {},
    filtered: OSS_TOOLS
  },
  onLoad() {
    this.syncFavs();
    this.applyFilter();
  },
  onShow() {
    this.syncFavs();
  },
  syncFavs() {
    const list = wx.getStorageSync('qz_favorites') || [];
    const map = {};
    list.forEach((id) => { map[id] = true; });
    this.setData({ favMap: map });
  },
  onSearch(e) {
    this.setData({ keyword: e.detail.value || '' }, () => this.applyFilter());
  },
  clearSearch() {
    this.setData({ keyword: '' }, () => this.applyFilter());
  },
  onSelectCat(e) {
    this.setData({ activeCat: e.currentTarget.dataset.cat }, () => this.applyFilter());
  },
  toggleFav(e) {
    const id = e.currentTarget.dataset.id;
    let list = wx.getStorageSync('qz_favorites') || [];
    if (list.includes(id)) {
      list = list.filter((x) => x !== id);
    } else {
      list = [...list, id];
    }
    wx.setStorageSync('qz_favorites', list);
    this.syncFavs();
    if (this.data.activeCat === '★ 我的收藏') {
      this.applyFilter();
    }
  },
  applyFilter() {
    const kw = (this.data.keyword || '').trim().toLowerCase();
    const cat = this.data.activeCat;
    const favMap = this.data.favMap;
    const res = OSS_TOOLS.filter((item) => {
      if (cat === '★ 我的收藏' && !favMap[item.id]) return false;
      if (cat !== '全部' && cat !== '★ 我的收藏' && item.cat !== cat) return false;
      if (!kw) return true;
      const hay = (item.name + ' ' + item.summary + ' ' + item.cat + ' ' + item.domain + ' ' + item.license).toLowerCase();
      return hay.includes(kw);
    });
    this.setData({ filtered: res });
  },
  copyText(e) {
    const text = e.currentTarget.dataset.text;
    wx.setClipboardData({
      data: text,
      success() {
        wx.showToast({ title: '已复制，去粘贴吧', icon: 'success' });
      }
    });
  },
  onShareAppMessage() {
    return {
      title: '96个免费可商用开源神器平替雷达（省掉上万软件订阅费）',
      path: '/pages/oss/oss'
    };
  },
  onShareTimeline() {
    return {
      title: '求真AI百宝箱 · 免费可商用开源平替雷达'
    };
  }
});
