# Idea pool

Ideas for videos, each one a piece of data science a viewer gets in about a minute. Pick any, in any order: videos stand alone and carry no number. When one is made, put its id in the **Video** column.

An idea is only its **insight**, the moment a viewer gets it. It is one of: a *surprise* (people expect A, it is B), an *explanation* (how something familiar works), a *tip* (something to use right away) or a *real story* (a famous case retold). Most ideas here are surprises; add the other kinds too. How to tell it is chosen per video (the `episode` skill's formats and tones), and the same idea can be told several ways. **Formats** suggests some that fit; any other works too.

Each idea has a `category` (the video's header chip and its YouTube playlist, `CATEGORIES` in `src/schema.ts`) and suggested **Keywords** for `keywords` in its `<id>.publish.yaml` (YouTube hidden tags and the hashtags on every post).

## Probability that defies intuition (`probability`)

| # | Idea | The insight | Formats | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 1 | Bayes and base rates | A 99%-accurate fraud alarm flags you, yet the chance you are a fraudster is only about 9%: fraud is that rare | Đố bạn, story with a twist | xác suất, bayes, nghịch lý | bayes-fraud-alert |
| 2 | The birthday paradox | 23 people are enough for better than even odds that two share a birthday | Đố bạn, live experiment | xác suất, nghịch lý | birthday-23 |
| 3 | Monty Hall | After the host opens an empty door, switching doubles your chance of winning | Đố bạn, two sides, live experiment | xác suất, nghịch lý | monty-hall-doors |
| 4 | The gambler's fallacy | After five heads in a row, tails is still 50/50: the coin has no memory | Myth-buster, live experiment | xác suất, ngộ nhận | monte-carlo-26 |
| 5 | The law of large numbers | One person is a gamble, a million are a near-certainty: how insurers never lose | Live experiment, story with a twist | xác suất, thống kê | million-scooters |

## Numbers that mislead (`misleading`)

| # | Idea | The insight | Formats | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 6 | Mean vs median | A billionaire walks into a café and everyone becomes a millionaire on average, while the person in the middle didn't move | Đố bạn, story with a twist | thống kê, trung bình | billionaire-cafe |
| 7 | Simpson's paradox | A beats B in every group, yet B wins overall, because the groups differ in size | Two sides, Đố bạn | thống kê, nghịch lý | simpson-shippers |
| 8 | Survivorship bias | The bullet holes on returning bombers show where armour is not needed: the planes hit elsewhere never came back | Story with a twist, classic mistake | thống kê, survivorship bias | survivorship-bombers |
| 9 | Charts that lie | "Profit tripled!" on a chart whose axis starts at 98%: it rose 2% | Myth-buster, rewind | biểu đồ, thống kê | milk-tea-chart |
| 10 | Regression to the mean | Praise seems to make people worse and scolding better, but extreme results just drift back to normal | Classic mistake, two sides | thống kê, nghịch lý | praise-or-scold |

## Cause, effect and experiments (`causality`)

| # | Idea | The insight | Formats | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 11 | Correlation is not causation | Ice-cream sales and drownings rise together because hot weather drives both | Myth-buster, Đố bạn | nhân quả, tương quan | ice-cream-drowning |
| 12 | A/B testing | A button's colour moved millions in sales, and only a fair test can prove it was the button | Story with a twist, live experiment | A/B test, thí nghiệm | orange-button |
| 13 | The placebo effect | A sugar pill works, which is why every test needs a control group | Myth-buster, story with a twist | thí nghiệm, nhân quả | candy-cure |
| 14 | Selection bias | An in-app survey says 95% love the app: those who hate it deleted it and never answered | Classic mistake, rewind | khảo sát, selection bias | fake-prophet |

## Machine learning, clever and foolish (`ml`)

| # | Idea | The insight | Formats | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 15 | The accuracy paradox | A fraud model 99.9% accurate that always says "not fraud" and catches no one | Đố bạn, classic mistake | machine learning, accuracy | billion-dong-scam |
| 16 | Overfitting | The model aces the practice test because it memorised the answers, then fails the real one | Story with a twist, two sides | machine learning, overfitting | parrot-math |
| 17 | Data leakage | A model predicts late payers perfectly because it was peeking at the answer | Rewind, classic mistake | machine learning, data leakage | pho-debt |
| 18 | Wolf or husky | An AI that tells wolves from huskies was looking at the snow, not the animal | Story with a twist, Đố bạn | AI, machine learning | wolf-husky-snow |
| 19 | Biased AI | An AI that learns from past decisions repeats their prejudice | Story with a twist, two sides | AI, công bằng | gold-guard |
| 20 | Wisdom of crowds | 800 guesses of an ox's weight average out almost exact, and random forests work the same way | Live experiment, Đố bạn | machine learning, random forest | |

## Data in the real world (`real-world`)

| # | Idea | The insight | Formats | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 21 | Anomaly detection | Two people send money at 3 a.m.: unusual means unusual for you, not for others | Đố bạn, two sides | bất thường, lừa đảo | nap-thief |
| 22 | Your data knows you | A shop knew a customer was pregnant before her family, from small buying habits | Story with a twist, rewind | dữ liệu, quyền riêng tư | diaper-coupon |
| 23 | Benford's law | Real numbers start with 1 six times as often as 9, which is how faked accounts get caught | Đố bạn, live experiment | thống kê, lừa đảo | |
| 24 | Anonymous isn't anonymous | Birth date, sex and postcode alone pick out 87% of Americans | Myth-buster, Đố bạn | quyền riêng tư, dữ liệu | |
| 25 | Seasons in data | Paydays and Tết make the chart dance, and the dance is predictable | Live experiment, story with a twist | chuỗi thời gian, dự báo | |
