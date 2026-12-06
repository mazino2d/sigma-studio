# Idea pool

Ideas for videos, each one a piece of data science with a twist that surprises. Pick any, in any order: videos stand alone and carry no number. When one is made, put its id in the **Video** column.

Each idea has a `category` (the video's header chip and its YouTube playlist, `CATEGORIES` in `src/schema.ts`) and suggested keywords for `keywords` in its `<id>.publish.yaml` (YouTube hidden tags and the hashtags on every post). The hook and twist are starting points; the story around them is free (docs/cast.md).

## Probability that defies intuition (`probability`)

| # | Idea | Hook | Twist | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 1 | Bayes and base rates | A fraud alarm that is 99% accurate flags you. Are you a fraudster? | Only about 9%: fraud is so rare that most alarms are false | xacsuat, bayes | |
| 2 | The birthday paradox | How many people before two share a birthday? | Only 23 for better than even odds | xacsuat, nghichly | |
| 3 | Monty Hall | Three doors, the host opens an empty one: switch or stay? | Switching doubles your chance of winning | xacsuat, nghichly | |
| 4 | The gambler's fallacy | Five heads in a row: tails is due? | Still 50/50; the coin has no memory | xacsuat | |
| 5 | The law of large numbers | How can an insurer bet on each person and still never lose? | One person is a gamble, a million are a near-certainty | xacsuat, thongke | |

## Numbers that mislead (`misleading`)

| # | Idea | Hook | Twist | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 6 | Mean vs median | A billionaire walks into a café: everyone is a millionaire on average | The median, the person in the middle, didn't move | thongke, trungbinh | |
| 7 | Simpson's paradox | A beats B in every group | Yet B wins overall, because the groups differ in size | thongke, nghichly | |
| 8 | Survivorship bias | Reinforce the bombers where the bullet holes are | The planes hit elsewhere never came back | thongke, bias | |
| 9 | Charts that lie | "Profit tripled!" says the chart | The axis starts at 98%: it rose 2% | bieudo, thongke | |
| 10 | Regression to the mean | Praise makes people worse, scolding makes them better | Neither: extreme results drift back to normal | thongke, nghichly | |

## Cause, effect and experiments (`causality`)

| # | Idea | Hook | Twist | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 11 | Correlation is not causation | Ice-cream sales and drownings rise together | Hot weather drives both | nhanqua, thongke | |
| 12 | A/B testing | Changing a button's colour moved millions in sales | How a fair test proves it was the button | abtest, thinghiem | |
| 13 | The placebo effect | A sugar pill works | Which is why every test needs a control group | thinghiem, nhanqua | |
| 14 | Selection bias | An in-app survey: 95% love the app | Those who hate it deleted it and never answered | bias, khaosat | |

## Machine learning, clever and foolish (`ml`)

| # | Idea | Hook | Twist | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 15 | The accuracy paradox | A fraud model that is 99.9% accurate | It always says "not fraud" and catches no one | machinelearning, ai | |
| 16 | Overfitting | The model aces the practice test | It memorised the answers and fails the real one | machinelearning, ai | |
| 17 | Data leakage | A model predicts late payers perfectly | It was peeking at the answer | machinelearning, ai | |
| 18 | Wolf or husky | An AI tells wolves from huskies | It was looking at the snow, not the animal | ai, machinelearning | |
| 19 | Biased AI | An AI learns from past decisions | And repeats their prejudice | ai, congbang | |
| 20 | Wisdom of crowds | 800 people guess an ox's weight | Their average is almost exact; random forests work the same way | machinelearning, ai | |

## Data in the real world (`real-world`)

| # | Idea | Hook | Twist | Keywords | Video |
| --- | --- | --- | --- | --- | --- |
| 21 | Anomaly detection | Two people send money at 3 a.m.: block whom? | Unusual means unusual for you, not for others | batthuong, luadao | |
| 22 | Your data knows you | A shop knew a customer was pregnant before her family | Small buying habits add up to a prediction | dulieu, quyenriengtu | |
| 23 | Benford's law | Real numbers start with 1 six times as often as 9 | Which is how faked accounts get caught | thongke, luadao | |
| 24 | Anonymous isn't anonymous | Birth date, sex and postcode | Pick out 87% of Americans | quyenriengtu, dulieu | |
| 25 | Seasons in data | Paydays and Tết make the chart dance | And the dance is predictable | chuoithoigian, dubao | |
