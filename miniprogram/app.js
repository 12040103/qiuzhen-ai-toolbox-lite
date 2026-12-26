App({
  globalData: {
    brandName: '求真AI百宝箱',
    // 满 1000 UV 开通微信流量主后，把后台生成的 adUnitId 填进下面即可生效
    adConfig: {
      bannerUnitId: '',
      rewardedUnitId: ''
    }
  },
  onLaunch() {
    if (!wx.getStorageSync('qz_favorites')) {
      wx.setStorageSync('qz_favorites', []);
    }
  }
});
