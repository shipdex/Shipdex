# Doorbell API

One call tells your customer when the parcel arrives.

```js
const eta = await doorbell.eta({ parcel: "PX-4471", to: "8 Mill Lane, Leeds" });
// { from: "14:10", to: "14:35", driver: "3 stops away" }
```

- The answer is a window of 25 minutes, not a full day. We checked this on 12,400 deliveries in November 2026: 93% arrived in the window (`reports/november.csv`).
- Works with the 6 biggest carriers in the UK.
- First 1,000 calls each month are free. Then 0.4 pence for each call.
- Docs: doorbell.example/docs

What our customers build with it: a line in the order page, a text message, a reply in the support chat.
