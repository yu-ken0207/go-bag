# 防災包管家（Go Bag）

[English](README.md) | **繁體中文**

讓避難包隨時能用。防災包管家照防災建議清單幫你建好避難包，水、乾糧、電池快過期前提醒你更換。

> **狀態：** TestFlight 測試中，還沒上架 App Store。介面是繁體中文。

## 怎麼用

1. 第一次開啟時選家裡有誰（大人、小孩、嬰兒、長輩、寵物、慢性病）。App 照清單填好物資和數量，例如每人幾瓶 600 ml 的水。
2. 幫物品填到期日（年、月、日），拍一張包裝的照片。
3. 首頁列出快過期的東西。到期前 30 天和 7 天各提醒一次，每年 3 月和 9 月提醒檢查整包。

其他細節：

- **類別**可以收合、改名、新增。長按拖曳可以排序，也能拖到別的類別。左滑刪除，可以復原。
- **一次買斷新增更多防災包。** 1 個免費。家裡、車上、公司各放一包就一次買斷：不用訂閱、沒有廣告。購買只透過 Apple 的 StoreKit。

## 隱私

不用帳號、沒有廣告、沒有分析工具，除了 Apple 的購買服務以外不連網。資料和照片只存在手機裡，提醒是本機通知。規則和套件檢查表在 [docs/privacy-rules.md](docs/privacy-rules.md)，隱私權政策在 [docs/privacy.html](docs/privacy.html)。

## 執行

需要 [Node.js](https://nodejs.org/) 22 以上，以及裝了 [Expo Go](https://expo.dev/go) 的 iPhone。

```bash
git clone https://github.com/yu-ken0207/go-bag.git
cd go-bag
npm ci
npm start
```

用 iPhone 相機掃 QR code，手機和電腦要在同一個 Wi-Fi。購買只有在 App Store 或 TestFlight 的版本才能用。

## 開發

```bash
npm test            # 清單、到期、提醒、類別、拖曳、購買
npm run typecheck
```

`npm run web` 在瀏覽器執行。開在 8099 埠時，`npm run walk` 會用 Playwright 走完整個流程，並列出所有連到電腦外面的請求。

## 授權

[GPL-3.0](LICENSE)
