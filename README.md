# hook-scorer

Score a social-media hook from 0 to 100, with a breakdown and one concrete
fix. The rules are transparent — every point can be explained.

## Install

```sh
npm install -g hook-scorer
# or use it locally
npm install
```

## Library

```js
const { scoreHook } = require('hook-scorer');

scoreHook('Why do most founders post every day and still get zero clients?');
// {
//   score: 83,
//   grade: 'Strong',
//   breakdown: { length: 25, clarity: 20, curiosity: 8, question: 10, clickbait: 20 },
//   suggestion: 'Open with a question word (why / how / what) or add a surprising number.'
// }
```

## CLI

```sh
hook-scorer --text "Why do most founders post every day and still get zero clients?"
```

```text
Score: 83/100 — Strong

  Length     25/25
  Clarity    20/25
  Curiosity  8/20
  Question   10/10
  Clickbait  20/20  (higher = cleaner)

Fix: Open with a question word (why / how / what) or add a surprising number.
```

## How the score works

| Dimension | Max | Rule |
| --------- | --- | ---- |
| Length | 25 | Best at 40–120 chars; shorter or much longer loses points |
| Clarity | 25 | + for 6+ words and concrete numbers, − for vague words (amazing, stuff, very…) |
| Curiosity | 20 | + for question words, numbers, "you/your", contrast words (but, without, vs) |
| Question | 10 | 10 if it ends with `?` or starts with a question word |
| Clickbait | 20 | Starts at 20, −10 per banned pattern ("you won't believe", "shocking", "one weird trick", "secret"…), −5 for shouting / `!!!` |

Grades: 80+ Strong, 60–79 Good, 40–59 Needs work, below 40 Weak. The fix
suggestion always targets the weakest dimension.

## License

MIT — see [LICENSE](LICENSE).
