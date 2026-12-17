# Go Bag

**English** | [繁體中文](README.zh-TW.md)

Keep your emergency kit ready. Go Bag builds a kit from a disaster-preparedness checklist and reminds you before water, food and batteries expire.

> **Status:** in TestFlight, not on the App Store yet. The interface is in Traditional Chinese.

## How it works

1. On first launch, say who lives with you (adults, kids, a baby, elders, pets, chronic conditions). The app fills a kit with quantities from the checklist, such as 600 ml bottles of water per person.
2. Give items an expiry date (year, month, day) and a photo of the package.
3. The home screen lists what is expiring soon. Reminders come 30 and 7 days before an item expires, and every March and September to check the whole kit.

Some details:

- **Categories** you can collapse, rename and add to. Long-press to reorder items or drag them to another category. Swipe left to delete, with undo.
- **Pay once for more kits.** One kit is free. A one-time purchase lets you keep one at home, one in the car and one at work: no subscription, no ads. The purchase goes through Apple's StoreKit only.

## Privacy

No account, no ads, no analytics, and no network use apart from Apple's purchase service. Data and photos stay on the phone, and reminders are local notifications. The rules and the package checklist are in [docs/privacy-rules.md](docs/privacy-rules.md); the privacy policy is [docs/privacy.html](docs/privacy.html).

## Run it

You need [Node.js](https://nodejs.org/) 22 or later, and an iPhone with [Expo Go](https://expo.dev/go).

```bash
git clone https://github.com/yu-ken0207/go-bag.git
cd go-bag
npm ci
npm start
```

Scan the QR code with the iPhone camera. The phone and the computer need to be on the same Wi-Fi. Purchases only work in a build from the App Store or TestFlight.

## Development

```bash
npm test            # checklist, expiry, reminders, categories, drag and drop, purchases
npm run typecheck
```

`npm run web` runs the app in a browser. With it running on port 8099, `npm run walk` goes through the whole flow with Playwright and reports any request that leaves the computer.

## License

[GPL-3.0](LICENSE)
