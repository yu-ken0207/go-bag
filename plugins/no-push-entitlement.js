// 每天提醒是手機本機排的通知，不需要推播。
// expo-notifications 會自動加上 iOS 推播權限（aps-environment），這裡拿掉，
// App ID 就不用開推播，送審時也少一項要解釋的權限。要放在 expo-notifications 前面（Expo 的修改是倒過來執行的，排前面的最後才跑）。
const { withEntitlementsPlist } = require('expo/config-plugins');

module.exports = (config) =>
  withEntitlementsPlist(config, (c) => {
    delete c.modResults['aps-environment'];
    return c;
  });
