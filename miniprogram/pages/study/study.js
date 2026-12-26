const STUDY_DATA = require('../../data/study_cards.js');

Page({
  data: {
    songs: STUDY_DATA.songs,
    catalog: STUDY_DATA.catalog,
    activeIdx: 0,
    currentSong: STUDY_DATA.songs[0] || {},
    eyeCare: false
  },
  selectSong(e) {
    const idx = Number(e.currentTarget.dataset.idx);
    this.setData({
      activeIdx: idx,
      currentSong: this.data.songs[idx]
    });
  },
  toggleEye() {
    this.setData({ eyeCare: !this.data.eyeCare });
  },
  copyLyrics() {
    const txt = this.data.currentSong.copyText || '';
    wx.setClipboardData({
      data: txt,
      success() {
        wx.showToast({ title: '整首口诀已复制', icon: 'success' });
      }
    });
  },
  onShareAppMessage() {
    return {
      title: '中学九大学科零重复记忆口诀卡（语数英物化全覆盖）',
      path: '/pages/study/study'
    };
  }
});
