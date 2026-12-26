# A complete script

A made-up product. This script follows every rule of the checklist. Copy the format, never the words.

```json
{
  "product": "Refundly",
  "length": 28,
  "cta": "refundly.example",
  "proof": [
    { "claim": "13 refunds", "source": "sample data, marked on screen" },
    { "claim": "38 seconds", "source": "screen recording take-3.mov, 0:04 to 0:42" },
    { "claim": "$50", "source": "the rule that the viewer sees at 9 s" }
  ],
  "beats": [
    { "start": 0, "end": 4.5, "type": "hook", "product": true,
      "show": "Refundly refund table, full screen. 14 labels change from Waiting to a green Refunded, one after the other. A clock runs to 0:38. Label: 10x speed.",
      "text": "Your agent approved 13 refunds in 38 seconds" },
    { "start": 4.5, "end": 8, "type": "pain",
      "show": "The same work by hand. One browser tab opens for each customer until the bar is full. A big counter goes from 1 to 14.",
      "text": "By hand, you open 14 tabs" },
    { "start": 8, "end": 13.5, "type": "demo",
      "show": "The words 'Approve refunds under $50' type into the rule box. The cursor clicks Save. The answer '13 of 14 refunds match' appears.",
      "text": "Give it one rule" },
    { "start": 13.5, "end": 20, "type": "demo",
      "show": "Close-up of the photo in one order: an open box and a broken vase. The agent types this in the note. The label changes to Refunded.",
      "text": "It checks every order" },
    { "start": 20, "end": 24, "type": "demo",
      "show": "Back to the table. Only the $289 row is yellow. The cursor clicks Approve and the row turns green. The green fills the screen.",
      "text": "Over $50, it asks you" },
    { "start": 24, "end": 28, "type": "cta",
      "show": "Green end card with the name, one line and the address. Nothing moves for the last 3 seconds.",
      "text": "Refundly. Clear your refunds today: refundly.example" }
  ]
}
```
