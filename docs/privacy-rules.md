# 隱私規則

防災包管家（Go Bag）對使用者的承諾：**一次買斷、沒有廣告、不用帳號、不收集任何資料、照片只存在手機裡。**
加任何功能或套件之前，先對照這份文件。

## 1. 收費不用第三方服務

- 收費用 Apple 的 App 內購買（一次性解鎖多個防災包），用 expo-iap 直接接 StoreKit，在手機上驗證購買。
- 不用 RevenueCat 或其他第三方收費服務：這類服務會把購買紀錄和裝置代號傳到它們的伺服器。
- 恢復購買也走 StoreKit，不另外架伺服器。

## 2. 每個套件都要查

新增或升級任何套件前，都要確認它不會連網、不會收集資料。檢查方法：

1. `node <kai-app>/scripts/privacy/scan-net.js .` 搜尋原始碼裡連網的寫法。
2. 看套件文件，確認沒有預設開啟的統計、當機回報或遠端更新。
3. `npm run walk` 在網頁版走完整個流程，記錄所有不是本機的請求（要是 0 個）。
4. 上架前裝正式版，iPhone「設定 > 隱私權與安全性 > App 隱私權報告」用一陣子，確認沒有網路活動。

| 套件 | 用途 | 會連網嗎 | 查過的版本 | 結果 |
|---|---|---|---|---|
| expo | 執行環境 | 只有開發用的連線（Metro） | 58.1.4 | 正式版不連網 |
| expo-file-system | 存資料和照片到手機 | 有下載函式，App 沒用到 | 58.0.18 | 不連網 |
| expo-image-picker | 拍照、選照片 | 否 | 58.0.10 | 不連網 |
| expo-notifications | 本機提醒 | 有推播 token 函式，App 沒呼叫；推播權限已用 plugins/no-push-entitlement.js 拿掉 | 58.1.12 | 不連網 |
| expo-iap | App 內購買 | 只有 Apple 自己的購買連線；Amazon／第三方商店通道 iOS 不會用到 | 6.7.3 | 只連 Apple |
| expo-haptics | 震動 | 否 | 58.0.8 | 不連網 |
| expo-status-bar | 狀態列 | 否 | 58.0.6 | 不連網 |
| @expo/metro-runtime | 開發時的打包執行環境 | 只在開發時連 Metro | 58.0.19 | 正式版不連網 |
| @react-native-picker/picker | 期限滾輪 | 否 | 2.11.4 | 不連網 |
| react / react-native | 介面 | 有網路模組，App 沒用到 | 19.3.0 / 0.88.1 | 不連網 |
| react-native-gesture-handler | 左滑、拖曳 | 否 | 3.3.0 | 不連網 |
| react-native-reanimated / react-native-worklets | 動畫 | worklets 有網路模組，App 沒用到 | 4.7.1 / 0.13.3 | 不連網 |
| react-native-safe-area-context | 瀏海、底部安全區 | 否 | 5.11.1 | 不連網 |

2026-12-17：scan-net 查過，App 自己的程式沒有任何連網的寫法；`npm run walk` 整個流程（含買斷）對外請求 0 個。iPhone 正式版的 App 隱私權報告還沒確認（等 TestFlight）。

## 3. 其他

- 不放廣告。
- 不做使用紀錄，不問年紀、性別；需要數據時只看 App Store Connect 後台。
- 不使用 Expo 的遠端更新（expo-updates）。
- 商店頁隱私標示填「不收集任何資料」。第 2 節最後一步（App 隱私權報告）確認前，不能送審。
