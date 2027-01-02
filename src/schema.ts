import { z } from "zod";
import { musicSchema } from "./music";

// `at` cues an item to a phrase in the scene's narration: it appears when that
// phrase is spoken. Items without one are spread over the shot.
const cue = z.string().optional();

// Drawn, animated pictures (src/Icons.tsx).
// Drawn characters (src/Characters.tsx), a cast any episode may use.
const character = z.enum(["binh", "cuong", "sep", "an", "dung", "phat"]);

const icon = z.enum(["credit-score", "fraud", "ab-test", "target", "transfer", "card", "app", "ask", "mine", "answer", "balance", "median", "ice-cream", "sun", "swim", "thermometer", "plane", "shield", "snowflake", "roulette", "lottery", "thief", "candy", "parrot", "prophet", "guard-dog", "pho", "tie-robot", "nosy-till"]);

// One visual inside a scene. Shots split their scene's time evenly unless a
// weight says otherwise; one with `at` starts when that phrase is spoken.
export const shotSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("headline"),
    text: z.string(),
    sub: z.string().optional(),
    icon: icon.optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("cards"),
    // `character` draws that character as the card's avatar.
    items: z
      .array(z.object({ label: z.string(), text: z.string(), character: character.optional(), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("boxes"),
    // `icon` adds a drawn, animated picture (src/Icons.tsx).
    items: z
      .array(z.object({ text: z.string(), icon: icon.optional(), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("flow"),
    // A step is its text, or { text, icon, at } to add a drawn icon and pop
    // it in when its phrase is spoken.
    steps: z.array(z.union([z.string(), z.object({ text: z.string(), icon: icon.optional(), at: cue })])).min(2),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One bar per person, to true scale, with optional steps cued to the
    // narration: bars level out to the mean and back ("share it out"), a mean
    // line, sorting from least to most, and the middle person highlighted.
    type: z.literal("values"),
    items: z
      .array(z.object({ label: z.string(), value: z.number().nonnegative(), display: z.string(), character: character.optional(), at: cue }))
      .min(2),
    grow: z.boolean().default(true), // bars grow in; false when a scene continues the chart
    sorted: z.boolean().default(false), // start already sorted
    badges: z.boolean().default(true), // a tile per bar (avatar or initial); false for things, not people
    even_at: cue, // bars level out to the mean
    back_at: cue, // and return
    mean: z.object({ label: z.string(), each: z.string().optional(), at: cue }).optional(),
    sort_at: cue,
    median: z.object({ label: z.string(), at: cue }).optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Two people side by side, their numbers counting up from zero, then a
    // sign between them ("=", "≠", "vs") that drops in at its cue.
    type: z.literal("versus"),
    items: z
      .array(z.object({ label: z.string(), character: character.optional(), count: z.number().nonnegative(), suffix: z.string().default(""), sub: z.string().optional() }))
      .length(2),
    sign: z.string().default("="),
    sign_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A week per person: one tile a day flips over to show the amount, shaded
    // by how big it is. Rows appear at their cue.
    type: z.literal("days"),
    days: z.array(z.string()).default(["T2", "T3", "T4", "T5", "T6", "T7", "CN"]),
    suffix: z.string().default(""),
    rows: z
      .array(z.object({ label: z.string(), character: character.optional(), values: z.array(z.number().nonnegative()).min(1), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One ruler per person, a dot per value dropping onto it. Optional steps
    // at their cues: a dashed line at each row's mean, sticks from every dot
    // to the mean ("how far"), and a band one standard deviation either side
    // with the row's `spread` label.
    type: z.literal("dots"),
    min: z.number(),
    max: z.number(),
    ticks: z.array(z.object({ value: z.number(), label: z.string() })).default([]),
    rows: z
      .array(z.object({ label: z.string(), character: character.optional(), values: z.array(z.number()).min(1), spread: z.string().optional(), at: cue }))
      .min(1),
    drop: z.boolean().default(true), // dots fall in; false when a scene continues the chart
    mean: z.object({ label: z.string(), at: cue }).optional(),
    sticks_at: cue,
    band_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A dial per item, its needle swinging to `value` (0 = left, 1 = right)
    // at its cue, with a word under it.
    type: z.literal("meter"),
    left: z.string(), // the dial's ends
    right: z.string(),
    items: z
      .array(z.object({ label: z.string(), character: character.optional(), value: z.number().min(0).max(1), text: z.string(), at: cue }))
      .min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Lines over time, each drawn left to right at its cue. Every line is
    // scaled to its own range, so the chart shows lines moving together, not
    // their sizes; no y axis.
    type: z.literal("lines"),
    labels: z.array(z.string()).min(2), // along the x axis, e.g. months
    // Each line in its own band, top to bottom, so lines of the same shape
    // don't hide each other.
    stacked: z.boolean().default(false),
    // A column lit across every line at one label, at its cue: "they peak together".
    highlight: z.object({ index: z.number().int().nonnegative(), at: cue }).optional(),
    series: z
      .array(z.object({ label: z.string(), icon: icon.optional(), values: z.array(z.number()).min(2), at: cue }))
      .min(1)
      .max(3),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One dot per case, x against y, dropping in. At `group_at` the dots take
    // their group's colour; at `focus.at` the other groups fade and a line
    // through the focused group shows its own trend.
    type: z.literal("scatter"),
    x_label: z.string(),
    y_label: z.string(),
    // color: pick one that matches the meaning (cool = sky, warm = main, hot = orange).
    groups: z.array(z.object({ label: z.string(), color: z.enum(["sky", "main", "orange"]).optional() })).min(1).max(3),
    points: z.array(z.tuple([z.number(), z.number(), z.number().int().nonnegative()])).min(3), // [x, y, group index]
    trend_at: cue, // the trend line across all dots
    group_at: cue,
    focus: z.object({ group: z.number().int().nonnegative(), at: cue }).optional(),
    // Every group's own trend line, each group back in full colour.
    groups_trend_at: cue,
    // A picture beside the group legend when the groups appear, e.g. a thermometer.
    group_icon: icon.optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A hidden cause: two things seem linked (a dashed "?" between them) until
    // the cause drops in above with arrows to both, and the link is crossed out.
    type: z.literal("fork"),
    cause: z.object({ text: z.string(), icon: icon.optional(), sub: z.string().optional(), at: cue }),
    effects: z.array(z.object({ text: z.string(), icon: icon.optional() })).length(2),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A character says something out loud in a big speech bubble, with an
    // optional picture. `slam_at`: the shot shakes with a bang ("đập bàn");
    // `ban_at`: a red "no" sign stamps over the picture.
    type: z.literal("shout"),
    character: character,
    label: z.string().optional(),
    text: z.string(),
    icon: icon.optional(),
    slam_at: cue,
    slam: z.string().default("RẦM!"),
    ban_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A question for the viewer, its answers, and a countdown that runs out
    // at the end of the shot (give the scene a `hold` to leave time to think).
    type: z.literal("countdown"),
    question: z.string(),
    options: z.array(z.string()).min(2).max(3),
    seconds: z.number().int().min(1).max(5).default(3),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A flower shop inside a phone as tall as a house: customers queue to
    // press its order button and walk off with bouquets. At paint_at An rolls
    // orange paint over the blue button; at double_at the queue speeds up and
    // the week's orders run from `before` to `after`; at award_at the boss
    // runs in with a certificate for the button.
    type: z.literal("flower-shop"),
    before: z.number().int().positive().default(500),
    after: z.number().int().positive().default(1000),
    paint_at: cue,
    double_at: cue,
    award_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The same shop on 8 March: An points up at point_at, a giant calendar
    // page slams down at date_at with hearts and a crowd carrying roses, and
    // from any_at the button flickers through every colour, selling all the same.
    type: z.literal("flower-day"),
    point_at: cue,
    date_at: cue,
    any_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A fair test as a fork in a path: the shop's phone splits in two (blue
    // and orange button) at two_at, a "same week" banner drops at week_at, and
    // from coin_at a robot at the fork tosses a coin for every customer, heads
    // to the left (lit at heads_at), tails to the right (tails_at). Each
    // side's counter climbs to about `customers`.
    type: z.literal("coin-fork"),
    two_at: cue,
    week_at: cue,
    coin_at: cue,
    heads_at: cue,
    tails_at: cue,
    customers: z.number().int().positive(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A hundred customers on each of two lawns, under a blue and an orange
    // button: `left` of them jump up with a bouquet at left_at, `right` at
    // right_at, the extra ones in a spotlight. real_at stamps the difference,
    // far_at crosses out "GẤP ĐÔI"; `note` says what the counts stand for.
    type: z.literal("two-lawns"),
    left: z.number().int().min(0).max(100),
    right: z.number().int().min(0).max(100),
    left_at: cue,
    right_at: cue,
    real_at: cue,
    far_at: cue,
    note: z.string().optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Why the coin is fair: it tosses each of the four `kinds` of customer
    // onto both trays of a pair of scales, which settle level; at day_at a
    // cloud "8/3" rains hearts on both; at only_at all but the two buttons
    // dims; `name` is stamped at name_at.
    type: z.literal("fair-scales"),
    kinds: z.array(z.string()).length(4),
    kinds_at: z.array(z.string()).max(4).default([]),
    day_at: cue,
    only_at: cue,
    name: z.string(),
    name_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One bouquet drops before the boss at one_at; from million_at bouquets
    // pour down and pile into a hill that lifts him, while the counters run to
    // `visitors` and, by extra_at, to `extra` more orders.
    type: z.literal("flower-hill"),
    one_at: cue,
    million_at: cue,
    extra_at: cue,
    visitors: z.number().int().positive(),
    extra: z.number().int().positive(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An award stage: the 8/3 calendar gets a giant certificate at big_at, the
    // orange button a tiny one at small_at; at brag_at the boss holds up a
    // rising chart; at ask_at the untouched blue button pops up and asks.
    type: z.literal("award-stage"),
    big_at: cue,
    small_at: cue,
    brag_at: cue,
    ask_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A call to follow: the channel's card, and its button tapped at tap_at
    // (default a third of the shot in), turning into `done`.
    type: z.literal("follow"),
    name: z.string().default("Sigma Studio"),
    handle: z.string(),
    sub: z.string().optional(),
    button: z.string().default("Theo dõi"),
    done: z.string().default("Đã theo dõi"),
    tap_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A bomber from above: bullet holes drop in at holes_at (already there
    // without it); rings mark the untouched engines and cockpit at empty_at;
    // at lost_at, planes hit exactly there fall away.
    type: z.literal("plane"),
    holes_at: cue,
    empty_at: cue,
    lost_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Photos of a wolf or a husky on snow or grass, popping in (one fills the
    // stage, more make a grid). At guess_at the AI's guess is stamped on each
    // (a tick when it names the animal, a cross when not); at heat_at a heat
    // map shows where the AI looked (`heat_on`), the rest dimmed.
    // `ground: none` is a plain white card (to introduce the animals), an item
    // without `animal` is the scenery alone, `label` names the photo in a strip
    // along its bottom; `arrow` draws an arrow between two photos ("this → that"),
    // `title` a line above them.
    type: z.literal("photos"),
    items: z
      .array(
        z.object({
          animal: z.enum(["wolf", "husky"]).optional(),
          ground: z.enum(["snow", "grass", "none"]),
          guess: z.enum(["wolf", "husky"]).optional(),
          label: z.string().optional(),
          at: cue,
        }),
      )
      .min(1)
      .max(20),
    arrow: z.boolean().default(false),
    title: z.string().optional(),
    guess_at: cue,
    heat_at: cue,
    heat_on: z.enum(["ground", "animal"]).default("ground"),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A game show's doors (Monty Hall), numbered from 1: a row, or a 10-wide
    // grid past 6. The player's `pick` lights up at pick_at (at once without
    // it); at open_at the doors in `open` swing open on goats (or, with
    // `keep`, every door but the pick and that one); at switch_at an arrow
    // offers `switch_to`. odds_at puts "1/3" over the pick and "2/3" over the
    // rest; at odds_slide_at the "2/3" slides onto the door left shut.
    // `player` and `host` stand under a row, labelled "Bạn" and "MC".
    type: z.literal("doors"),
    count: z.number().int().min(2).max(100),
    pick: z.number().int().min(1),
    pick_at: cue,
    open: z.array(z.number().int().min(1)).default([]),
    keep: z.number().int().min(1).optional(),
    open_at: cue,
    switch_to: z.number().int().min(1).optional(),
    switch_at: cue,
    odds_at: cue,
    odds_slide_at: cue,
    player: character.optional(),
    host: character.optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The prizes behind the doors (Monty Hall): a car at car_at, two goats at
    // goats_at, then the rule in a banner at rule_at.
    type: z.literal("prizes"),
    car_label: z.string().default("1 xe hơi"),
    goat_label: z.string().default("con dê"),
    car_at: cue,
    goats_at: cue,
    rule: z.string().optional(),
    rule_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A computer playing Monty Hall `total` times from start_at to end_at:
    // a game counter, three mini doors per game, and two tallies growing.
    // A fixed, seeded run in which keeping wins exactly keep_wins times.
    type: z.literal("games"),
    total: z.number().int().min(10).max(10000),
    keep_wins: z.number().int().nonnegative(),
    keep: z.object({ label: z.string(), character: character.optional() }),
    switch: z.object({ label: z.string(), character: character.optional() }),
    start_at: cue,
    end_at: cue,
    double_at: cue, // a "×2 GẤP ĐÔI" stamp over the tallies
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A class of drawn students (the birthday paradox): a date tile flips in
    // over each at dates_at; the two in `match` (0-based) light up with
    // `match_date` ("dd/mm") at match_at; at pairs_at a line joins every pair,
    // drawn fast, with a counter running up to `pairs`.
    type: z.literal("birthdays"),
    people: z.number().int().min(2).max(30),
    dates_at: cue,
    match: z.tuple([z.number().int().nonnegative(), z.number().int().nonnegative()]).optional(),
    match_date: z.string().regex(/^\d{2}\/\d{2}$/).optional(),
    match_at: cue,
    pairs: z.number().int().positive().optional(),
    pairs_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A computer making `total` classes of `size` random birthdays from
    // start_at to end_at: a class counter, the class on a mini calendar (a red
    // ring on a shared date) and two tallies. A fixed, seeded run in which
    // exactly `matches` classes share a birthday; half_at stamps "HƠN 1/2".
    type: z.literal("classes"),
    total: z.number().int().min(10).max(10000),
    size: z.number().int().min(2).max(60),
    matches: z.number().int().nonnegative(),
    start_at: cue,
    end_at: cue,
    half_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Two couriers' orders on little maps: a shop in the middle, near orders
    // in the inner ring, far ones in the outer ring, a scooter riding round.
    // The orders drop in, then turn green (on time) or red (late) at
    // reveal_at. `focus` dims the other ring; the badge under each map shows
    // the on-time rate of the focus (`show: rate`) or the order counts
    // (`show: count`). An optional sign drops between the maps at sign_at.
    type: z.literal("deliveries"),
    couriers: z
      .array(
        z.object({
          label: z.string(),
          character: character.optional(),
          near: z.object({ count: z.number().int().min(0).max(150), on_time: z.number().int().min(0) }),
          far: z.object({ count: z.number().int().min(0).max(150), on_time: z.number().int().min(0) }),
        }),
      )
      .length(2),
    focus: z.enum(["all", "near", "far"]).default("all"),
    show: z.enum(["rate", "count"]).default("rate"),
    reveal_at: cue,
    sign: z.string().optional(),
    sign_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A crowd under a fraud alarm (src/scenes/Suspects.tsx), the base rate made
    // visible: `people` tiny figures bobbing in a grid. At thieves_at the
    // `thieves` real fraudsters put on black masks, a red ring closing in on
    // each; at scan_at a scanner beam sweeps across and flags them (a red glow,
    // a blinking light); at alarms_at (default: with scan_at) another sweep
    // flags `false_alarms` innocents too. `you` draws one innocent in yellow,
    // tagged "BẠN", and makes them the first false alarm. At lineup_at every
    // flagged figure flies into a tray under the crowd and a badge counts the
    // real fraudsters among them ("1/11 ≈ 9%"). `settled` starts with every step
    // done (a scene continuing the picture); `title` is a strip above the crowd.
    // A security camera on the crowd's corner swivels all the while.
    type: z.literal("suspects"),
    people: z.number().int().min(10).max(1000),
    thieves: z.number().int().nonnegative(),
    false_alarms: z.number().int().nonnegative(),
    you: z.boolean().default(false),
    thieves_at: cue,
    scan_at: cue,
    alarms_at: cue,
    lineup_at: cue,
    settled: z.boolean().default(false),
    title: z.string().optional(),
    title_at: cue,
    // A phone notification that drops over the crowd at its cue and shakes
    // ("Tài khoản bị khóa").
    alert: z.object({ text: z.string(), sub: z.string().optional(), at: cue }).optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A scanner gate per lane (src/scenes/Gate.tsx): a crowd queueing four
    // abreast walks through an arch from start_at to end_at; whoever is
    // flagged turns red, the lamp flashes and they are pulled into a "báo đỏ"
    // pile, the rest walk on. `kind: thief` draws masked figures. The badge
    // counts flagged / passed ("99/100 báo đỏ").
    type: z.literal("gate"),
    lanes: z
      .array(
        z.object({
          label: z.string(),
          kind: z.enum(["thief", "honest"]),
          count: z.number().int().min(4).max(100),
          flagged: z.number().int().nonnegative(),
          character: character.optional(),
          start_at: cue,
          end_at: cue,
        }),
      )
      .length(2),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A street with a shop and a billboard on posts (src/scenes/Billboard.tsx),
    // the truncated-axis trick acted out: the board shows `title` over a bar
    // chart whose axis starts at `axis_from`, so a small rise looks huge.
    // Passers-by walk along the pavement and a scooter rides past all the
    // while. At crowd_at the walkers stop under the board with "!" over their
    // heads; at axis_at a ring pulses on the axis' bottom label; at unroll_at
    // the axis slides down to zero (its label counting down), the bars stretch
    // to true scale, the "!" turn to "?" and the crowd walks on. `settled`
    // starts with the axis at zero; then cut_at draws a dashed cut line at
    // `axis_from`, scissors snipping along it, and shades what lies under it
    // ("BỊ CẮT MẤT"). `stamp` slams a red stamp onto the board at its cue.
    type: z.literal("billboard"),
    shop: z.string().default("TRÀ SỮA"), // the shop's sign
    title: z.string(),
    bars: z.array(z.object({ label: z.string(), value: z.number().nonnegative(), display: z.string() })).min(2).max(4),
    axis_from: z.number().nonnegative().default(0),
    axis_suffix: z.string().default(""), // after the axis' bottom label, e.g. " tr"
    settled: z.boolean().default(false),
    crowd_at: cue,
    axis_at: cue,
    unroll_at: cue,
    cut_at: cue,
    stamp: z.object({ text: z.string(), at: cue }).optional(),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A casino in 1913 (src/scenes/Roulette.tsx), the gambler's fallacy acted
    // out: a swaying chandelier, a spinning single-zero wheel with its ball, a
    // chalkboard of results, a croupier, and players in top hats bobbing round
    // the table. The board starts with `from` blacks; between run_at and
    // run_end_at the ball lands on black until there are `to` (at most 26). At
    // bets_at the players shout "ĐỎ!" and chips fly from them onto the red
    // field (`piled` starts with them there); at sweep_at the croupier's rake
    // drags every chip away and the players slump; at odds_at a card slides
    // over the felt: red's chance on spin 1 and on spin `to` + 1, two bars
    // growing to the same 18/37. At you_at one player lights up, tagged "BẠN".
    type: z.literal("roulette"),
    from: z.number().int().min(0).max(26).default(0),
    to: z.number().int().min(0).max(26),
    run_at: cue,
    run_end_at: cue,
    piled: z.boolean().default(false),
    bets_at: cue,
    sweep_at: cue,
    odds_at: cue,
    you_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A machine tossing a coin over and over (src/scenes/Coins.tsx): coins ride
    // a belt, N (ngửa, heads) or S (sấp, tails); a bracket lights up round
    // `run` heads in a row at streak_at, and the next coin is noted and drops
    // into its jar at record_at; then it races until `total` are noted at
    // end_at, the jars filling. half_at stamps "≈ 50/50". A real seeded run.
    type: z.literal("streaks"),
    run: z.number().int().min(2).max(5).default(5),
    total: z.number().int().min(10).max(10000),
    start_at: cue,
    streak_at: cue,
    record_at: cue,
    end_at: cue,
    half_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A coin with a face and no memory (src/scenes/Coins.tsx): its five past
    // heads wait on a shelf, roll into a chest marked "ĐÃ QUA" at past_at and
    // are locked in at lock_at; at forget_at its thought bubble shows only a
    // "?"; at flip_at it flips, and two signs give each side its 50 %.
    type: z.literal("past"),
    past_at: cue,
    lock_at: cue,
    forget_at: cue,
    flip_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Who remembers (src/scenes/Coins.tsx): a roulette ball, a coin and a
    // person stand in their panels; at its cue each lights up with a thought
    // bubble; the first two are empty ("KHÔNG NHỚ"), the person's is full of tumbling past results
    // ("NHỚ HOÀI").
    type: z.literal("memory"),
    character: character.default("an"),
    ball_at: cue,
    coin_at: cue,
    you_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Flying lessons (src/scenes/Cadets.tsx), regression to the mean acted
    // out: two skies, one above the other, a small plane in each drawing a loop
    // in smoke, then a second one: round for a high score (out of 10), crooked
    // for a low one. The first loop is done by react_at, when the instructor
    // on the grass praises or scolds; the second one ends at second_at, and a
    // badge compares the scores ("9 → 5"). Then the plane keeps flying it.
    type: z.literal("flights"),
    lanes: z
      .array(
        z.object({
          first: z.number().int().min(1).max(10),
          second: z.number().int().min(1).max(10),
          react: z.enum(["praise", "scold"]),
          react_at: cue,
          second_at: cue,
        }),
      )
      .length(2),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A psychologist and a flying instructor arguing on the airfield
    // (src/scenes/Cadets.tsx), a plane passing overhead: "KHEN NHIỀU HƠN ĐI!"
    // at advise_at, "KHÔNG ĐƯỢC!" at object_at, his two results (praised 9 → 5,
    // scolded 3 → 7) at proof_at, and "PHẢI MẮNG MỚI GIỎI!" with a bang at slam_at.
    type: z.literal("debate"),
    advise_at: cue,
    object_at: cue,
    proof_at: cue,
    slam_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Coins tossed at a target behind one's back (src/scenes/Cadets.tsx): a
    // psychologist chalks a target on the floor at draw_at, ten instructors
    // turn their backs and toss a coin each at first_at and again at
    // second_at, a blackboard plotting how far each lands. At best_at the best
    // three first tosses turn green, a line to their second ones; at worst_at
    // the worst three, red. At alone_at a coin shrugs between a crossed-out
    // "KHEN" and "MẮNG". A seeded run of luck alone, no skill in it.
    type: z.literal("tosses"),
    draw_at: cue,
    first_at: cue,
    second_at: cue,
    best_at: cue,
    worst_at: cue,
    alone_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A plane's flights round its own usual level (src/scenes/Cadets.tsx), a
    // dashed line across a sky with drifting clouds. Each of `flights` is how
    // far off the line luck pushes it (-1 to 1): the highest is reached at
    // high_at on a gust ("HÊN", "KHEN!"), the one after it at fall_at; the
    // lowest at low_at under a rain cloud ("XUI", "MẮNG!"), the one after it
    // at rise_at. skill_at and luck_at fill in the strip "LẦN BAY = THỰC LỰC +
    // HÊN XUI"; name_at stamps "HỒI QUY VỀ TRUNG BÌNH". `dusk` is a sunset
    // without the instructor's words; `you` tags the plane "BẠN"; at home_at
    // hearts rise from it.
    type: z.literal("form"),
    flights: z.array(z.number().min(-1).max(1)).min(3).max(8),
    dusk: z.boolean().default(false),
    you: z.boolean().default(false),
    skill_at: cue,
    luck_at: cue,
    high_at: cue,
    fall_at: cue,
    low_at: cue,
    rise_at: cue,
    name_at: cue,
    home_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Two groups of five pupils who did badly on a test (src/scenes/Cadets.tsx),
    // only one of them scolded: a control group. The left group's `before`
    // marks show at before_at, the teacher scolds at scold_at, the papers flip
    // to `left` at left_at. The right group, under a "?" until compare_at, has
    // the same marks and a silent teacher; its papers flip to `right` at
    // right_at. A bar under each group is its average; "=" drops in at same_at.
    type: z.literal("retest"),
    before: z.array(z.number().int().min(0).max(10)).length(5),
    left: z.array(z.number().int().min(0).max(10)).length(5),
    right: z.array(z.number().int().min(0).max(10)).length(5),
    before_at: cue,
    scold_at: cue,
    left_at: cue,
    compare_at: cue,
    right_at: cue,
    same_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Dũng's little insurance stall on a street (src/scenes/Insurance.tsx), one
    // customer, Bình, beside her scooter, and a sign with what is in his till.
    // Her 500K note flies into the till at pay_at; at safe_at "LỜI 500K!"; at
    // steal_at night falls and a masked thief rides the scooter away; at
    // claim_at a new one tagged "30 TRIỆU" drops from the sky, notes streaming
    // out of the till, down to −29,5 triệu; at shut_at the shutter rattles
    // halfway down ("SẬP TIỆM?").
    type: z.literal("stall"),
    pay_at: cue,
    safe_at: cue,
    steal_at: cue,
    claim_at: cue,
    shut_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Years of thefts from a fleet (src/scenes/Insurance.tsx): a lot of 100
    // scooters over Dũng's ledger. From small_at to small_end_at the stolen of
    // each year in `small` fly off and a bar goes up, red ("LỖ") above the
    // dashed `break_even` line (in % of the fleet). At zoom_at the camera pulls
    // back until the lot is a speck in a city of a million scooters, and from
    // big_at to big_end_at the ledger fills again with `big` (stolen out of a
    // million), on the same % scale. `stamp` slams on at stamp_at.
    type: z.literal("fleet"),
    small: z.array(z.number().int().min(0).max(4)).length(8),
    big: z.array(z.number().int().min(0).max(40000)).length(8),
    break_even: z.number().positive(),
    small_at: cue,
    small_end_at: cue,
    zoom_at: cue,
    big_at: cue,
    big_end_at: cue,
    stamp: z.string().optional(),
    stamp_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The law of large numbers as a road (src/scenes/Insurance.tsx): its height
    // is the running share, in %, after 10 to 1 000 000 customers (`rates`,
    // evenly spaced on a log scale), a dashed line at 1 %. Dũng rides it, thrown
    // about on the bumps; he is on the flat from smooth_at and stops at end_at.
    // `name` is stamped on the sky at name_at.
    type: z.literal("bumpy"),
    rates: z.array(z.number().min(0).max(3)).min(10),
    smooth_at: cue,
    end_at: cue,
    name: z.string().optional(),
    name_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Where the premium goes (src/scenes/Insurance.tsx): customers file past
    // with 500K notes, each cut in two and falling into two jars. At share_at
    // the left one is "ĐỀN XE 300K" (1% × 30 triệu); from enough_at new scooters
    // keep riding out of it; at rest_at the right one is "CÒN DƯ 200K", and the
    // `costs` it pays for pop up under it at `costs_at`.
    type: z.literal("fund"),
    share_at: cue,
    enough_at: cue,
    rest_at: cue,
    costs: z.array(z.string()).length(3),
    costs_at: z.array(z.string()).max(3).default([]),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // When losses come together (src/scenes/Insurance.tsx): the stall's street
    // with four customers. At alone_at one scooter is stolen, nobody else
    // minds; at flood_at a storm breaks and the water rises, every scooter
    // floats, Dũng climbs onto his roof; at shout_at they all shout "ĐỀN!"; at
    // empty_at "KÉT RỖNG!".
    type: z.literal("flood"),
    alone_at: cue,
    flood_at: cue,
    shout_at: cue,
    empty_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // One to a million in one camera move (src/scenes/Insurance.tsx): a single
    // scooter under a flipping coin ("CÒN" / "MẤT"), "HÊN XUI" at one_at; the
    // camera pulls back from zoom_at through a lot and a district to the city,
    // where 1.000.000 × 1% = 10.000 writes itself at sum_at.
    type: z.literal("pullback"),
    one_at: cue,
    zoom_at: cue,
    sum_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    type: z.literal("bar"),
    segments: z.array(z.object({ label: z.string(), weight: z.number().positive() })).min(1),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The sale (src/scenes/Scam.tsx): An whips a cloth off a golden "MÁY BẮT TRỘM"
    // on a stage; at price_at a "1 TỶ ĐỒNG" tag swings in; at line_at an X-ray shows
    // a scrap of paper inside; at praise_at the boss throws his money at An.
    type: z.literal("scam-deal"),
    price_at: cue,
    line_at: cue,
    praise_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The machine on trial at the supermarket's door (src/scenes/Scam.tsx): shoppers
    // walk through, a green light for each; the boards count from count_at to 999
    // right at right_at, 1 wrong; "99,9%", then the contract is signed at sign_at.
    type: z.literal("shop-door"),
    count_at: cue,
    right_at: cue,
    sign_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Security camera footage (src/scenes/Scam.tsx): the shelves empty from
    // empty_at, a thief carries a fridge in at fridge_at, and at greet_at the machine
    // lights up green and wishes him a nice day.
    type: z.literal("night-cam"),
    empty_at: cue,
    fridge_at: cue,
    greet_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The boss prises the machine open at open_at (src/scenes/Scam.tsx): a cobweb and
    // a roll of paper, on which `text` is typed at line_at.
    type: z.literal("one-line"),
    text: z.string(),
    open_at: cue,
    line_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // `total` people from above, drawn one by one (src/scenes/Scam.tsx): a green
    // wave runs over them from good_at as the count climbs to total - 1; at miss_at
    // it goes dark and a spotlight finds the thief, his fridge on his back at loot_at.
    type: z.literal("good-crowd"),
    total: z.number().int().min(100).max(1000),
    good_at: cue,
    miss_at: cue,
    loot_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Recall, acted out (src/scenes/Scam.tsx): the question the boss forgot at
    // ask_at; from parade_at a conga line of `thieves` dances past the machine with
    // its loot; none_at stamps "0 / 30", name_at "RECALL = 0%".
    type: z.literal("thief-parade"),
    thieves: z.number().int().positive(),
    ask_at: cue,
    parade_at: cue,
    none_at: cue,
    name_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An honest machine (src/scenes/Scam.tsx): from false_at it wrongs `false`
    // shoppers ("OAN!"); rate_at shows its score under the old one's; the siren goes
    // off at alarm_at, a cage drops on a figure in disguise at catch_at, and at
    // reveal_at the hat flies off: An, with the billion.
    type: z.literal("siren"),
    false: z.number().int().positive(),
    false_at: cue,
    rate_at: cue,
    alarm_at: cue,
    catch_at: cue,
    reveal_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A night market of miracle machines (src/scenes/Scam.tsx): a booth lights up at
    // thief_at, another at fraud_at, "99,9%" in neon; Bình asks how many they caught
    // at ask_at, the neon dies and the prices drop to 0.
    type: z.literal("night-market"),
    thief_at: cue,
    fraud_at: cue,
    ask_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A headache in the office (src/scenes/Candy.tsx): Bình hands Dũng a small
    // white pill at give_at, the pain is gone at relief_at, and at candy_at it turns out
    // to be a milk candy.
    type: z.literal("candy-relief"),
    give_at: cue,
    relief_at: cue,
    candy_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Inside Bình's bag (src/scenes/Candy.tsx): her hand hovers over the medicine
    // and takes the candy at slip_at; Dũng praises it at the end of the shot.
    type: z.literal("candy-bag"),
    slip_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An's idea (src/scenes/Candy.tsx): from box_at candies roll in on a belt and
    // golden boxes roll out, named at label_at, priced at price_at.
    type: z.literal("candy-factory"),
    box_at: cue,
    label_at: cue,
    price_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An's stall (src/scenes/Candy.tsx): `total` people take a candy at buy_at,
    // `better` of them turn green at better_at; the boss runs in with a billion at boss_at.
    type: z.literal("candy-buyers"),
    total: z.number().int().min(20).max(100),
    better: z.number().int().min(0).max(100),
    buy_at: cue,
    better_at: cue,
    boss_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Bình stops the deal, then tests the candy (src/scenes/Candy.tsx): a hundred
    // people on An's candy, a hundred on plain candy from plain_at, told it is the miracle
    // cure at told_at; `better` of them feel better too at result_at; '=' at same_at.
    type: z.literal("candy-test"),
    better: z.number().int().min(0).max(100),
    plain_at: cue,
    told_at: cue,
    result_at: cue,
    same_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Two ways a headache goes (src/scenes/Candy.tsx): believing you took a
    // medicine (belief_at), or time (time_at), a pain gauge sinking for each.
    type: z.literal("candy-belief"),
    belief_at: cue,
    time_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The placebo effect (src/scenes/Candy.tsx), named at name_at; from germ_at
    // candies bounce off a grinning germ: it does not cure.
    type: z.literal("candy-germ"),
    name_at: cue,
    germ_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A boxing match, a new drug against a candy (src/scenes/Candy.tsx): blows from
    // fight_at, the scores run up to `drug` and `candy` at score_at, a knock-out at win_at.
    type: z.literal("candy-ring"),
    drug: z.number().int().min(0).max(100),
    candy: z.number().int().min(0).max(100),
    fight_at: cue,
    score_at: cue,
    win_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The boss pays An (src/scenes/Candy.tsx): the suitcase lands at pay_at, bursts
    // with candy at open_at, and he makes his joke at joke_at.
    type: z.literal("candy-pay"),
    pay_at: cue,
    open_at: cue,
    joke_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A parrot on its perch (src/scenes/Parrot.tsx): sums fly at it and a counter runs to
    // 100/100 from count_at; at exam_at a test paper hangs over it, at zero_at it slams
    // down with a red 0.
    type: z.literal("parrot-star"),
    count_at: cue,
    exam_at: cue,
    zero_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An reads sums to his parrot, days racing past the window (src/scenes/Parrot.tsx): the
    // book turns out to hold the answers at answers_at; 2 + 3 and 7 + 1 are asked and shouted
    // back at their cues.
    type: z.literal("parrot-lesson"),
    answers_at: cue,
    first_at: cue,
    first_answer_at: cue,
    second_at: cue,
    second_answer_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The bet, in the street (src/scenes/Parrot.tsx): a crown drops on the parrot at crown_at,
    // the scooter rolls in at bike_at, Dũng at rival_at, and the practice scores, 100 and 80
    // out of 100, at score_at.
    type: z.literal("parrot-bet"),
    crown_at: cue,
    bike_at: cue,
    rival_at: cue,
    score_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The exam hall (src/scenes/Parrot.tsx): 2 + 4 and 7 + 2 on the board, the parrot shouts the
    // memorised 5 and 8; at table_at ten questions are marked, all wrong for the parrot, and
    // from rival_at `rival` of them right for Dũng.
    type: z.literal("parrot-exam"),
    rival: z.number().int().min(0).max(10),
    first_at: cue,
    first_answer_at: cue,
    second_at: cue,
    second_answer_at: cue,
    table_at: cue,
    rival_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Dũng rides off on An's scooter, An running after it (src/scenes/Parrot.tsx).
    type: z.literal("parrot-ride"),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Why (src/scenes/Parrot.tsx): in the parrot's head a card "2 + … → 5", found at card_at; the
    // question changes at changed_at and the same card comes out, wrong at wrong_at. From
    // rival_at Dũng counts apples together instead, up to 6 from count_at.
    type: z.literal("parrot-brain"),
    card_at: cue,
    changed_at: cue,
    wrong_at: cue,
    rival_at: cue,
    count_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Overfitting (src/scenes/Parrot.tsx): a robot eats cards of old data from old_at and its bar
    // fills up; new data at new_at makes it smoke, that bar stays low; the term at name_at, and
    // at beak_at the robot turns into a parrot.
    type: z.literal("parrot-robot"),
    old_at: cue,
    new_at: cue,
    name_at: cue,
    beak_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Keeping a test set (src/scenes/Parrot.tsx): chị Bình locks three questions in a safe at
    // hide_at, asks one at ask_at, and the robot is found out at know_at.
    type: z.literal("parrot-vault"),
    hide_at: cue,
    ask_at: cue,
    know_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The walk home at night (src/scenes/Parrot.tsx): An cries at cry_at, and from echo_at the
    // parrot in its cage shouts it back while the neighbours wake up.
    type: z.literal("parrot-walk"),
    cry_at: cue,
    echo_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An unknown number's tips (src/scenes/Prophet.tsx): Red wins at tip_at and does on the TV at
    // win_at; four more matches race by from rest_at, all right by all_at.
    type: z.literal("prophet-texts"),
    tip_at: cue,
    win_at: cue,
    rest_at: cue,
    all_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The prophet rises out of An's phone (src/scenes/Prophet.tsx), asks for ten million at pay_at;
    // one lamp in thirty-two at odds_at; a halo at saint_at.
    type: z.literal("prophet-offer"),
    pay_at: cue,
    odds_at: cue,
    saint_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An's finger on the pay button (src/scenes/Prophet.tsx), the phone snatched away at grab_at;
    // Bình's own phone at same_at, a wrong tip at wrong_at, then nothing at silent_at.
    type: z.literal("prophet-grab"),
    grab_at: cue,
    same_at: cue,
    wrong_at: cue,
    silent_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The hood comes off a crook at crook_at (src/scenes/Prophet.tsx); 3,200 phones at list_at, half
    // told Red at red_at, half Blue at blue_at; one half was right at hit_at, the other is dropped
    // at drop_at and the rest split again at again_at.
    type: z.literal("prophet-split"),
    crook_at: cue,
    list_at: cue,
    red_at: cue,
    blue_at: cue,
    hit_at: cue,
    drop_at: cue,
    again_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Matches 2 to 5 halve the phones to a hundred by left_at (src/scenes/Prophet.tsx); their money
    // fills a sack, a billion at cash_at; at others_at the view pulls back over the 3,100 others.
    type: z.literal("prophet-funnel"),
    left_at: cue,
    cash_at: cue,
    others_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The term (src/scenes/Prophet.tsx), named at name_at over a sorting belt cut open: wrong tips
    // drop into a hidden bin (labelled at sift_at), only right ones reach An, sure of them at whole_at.
    type: z.literal("prophet-sieve"),
    name_at: cue,
    sift_at: cue,
    whole_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The prophet shows off 5/5 on a stage (src/scenes/Prophet.tsx), hits_at; at miss_at an avalanche
    // of wrong tips buries him.
    type: z.literal("prophet-pile"),
    hits_at: cue,
    miss_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The crook at home with his money (src/scenes/Prophet.tsx): knocks from knock_at, the door opens
    // at open_at, the police at police_at.
    type: z.literal("prophet-knock"),
    knock_at: cue,
    open_at: cue,
    police_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Two pictures: a padlock on Bình's phone at the night market at lock_at, and a thief
    // (from thief_at) strolling through a raised barrier with 50 million at pass_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-hook"),
    lock_at: cue,
    thief_at: cue,
    pass_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A sleeping town and the guard with a clock for a head: his one rule at rule_at, the
    // barrier slams at lock_at, windows go dark from sleep_at, a thief is stopped at thief_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-rule"),
    rule_at: cue,
    lock_at: cue,
    sleep_at: cue,
    thief_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The night flower market: ten years flip by from years_at, a padlock drops on
    // Bình's phone at lock_at, and she is stuck under her flowers at stuck_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-market"),
    years_at: cue,
    lock_at: cue,
    stuck_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Bác Cường asleep in his hammock; a thief takes his phone at steal_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-steal"),
    steal_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The thief waits at the guard's barrier from night until 3 p.m. at day_at; it opens at
    // open_at and he walks through. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-gate"),
    day_at: cue,
    open_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A 24-hour dial of transfers, night on top: everyone's, then from his_at only Bác
    // Cường's, all in the morning; his nap at nap_at, one red dot in it at odd_at, and who it is at who_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-dial"),
    his_at: cue,
    nap_at: cue,
    odd_at: cue,
    who_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The clock guard is wheeled off and a dog trots in at dog_at; two people's dials at
    // habit_at; it wags at Bình's 3 a.m. at wag_at and barks at Cường's 3 p.m. at bark_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-dog"),
    dog_at: cue,
    habit_at: cue,
    wag_at: cue,
    bark_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The term, named at name_at over a row of one person's days: today's is the odd one at
    // odd_at, the days are framed at self_at, other people crossed out at others_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-term"),
    name_at: cue,
    odd_at: cue,
    self_at: cue,
    others_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Nap time again: the thief presses at press_at, the dog bursts out of the phone at
    // bark_at, Cường jumps up at up_at and the hammock wraps the thief at wrap_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-catch"),
    press_at: cue,
    bark_at: cue,
    up_at: cue,
    wrap_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An buys one cup of noodles every day, and today a giant teddy bear; the dog asks at
    // ask_at; An is in love at why_at. (src/scenes/Watchdog.tsx)
    type: z.literal("watch-ask"),
    ask_at: cue,
    why_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The pot machine names who will skip out on the bill, all right (right_at); in use (use_at) it lights
    // green, unpaid bowls pile up, and at crash_at they topple and the shop's sign falls. (src/scenes/Pho.tsx)
    type: z.literal("pho-hook"),
    right_at: cue,
    use_at: cue,
    crash_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Chị Bình's phở shop: customers eat and put it on the tab (tab_at); An wheels in his machine at machine_at. (src/scenes/Pho.tsx)
    type: z.literal("pho-shop"),
    tab_at: cue,
    machine_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Last year's tab book, a hundred faces: the machine's eye picks twenty red from skipped_at, all right at right_at. (src/scenes/Pho.tsx)
    type: z.literal("pho-book"),
    skipped_at: cue,
    right_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Customers walk past the machine, green for each (green_at); a man in sunglasses eats thirty bowls
    // (shades_at), vanishes at gone_at, and nineteen more at more_at. (src/scenes/Pho.tsx)
    type: z.literal("pho-queue"),
    green_at: cue,
    shades_at: cue,
    gone_at: cue,
    more_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The machine is opened, then the tab book through its eye: it skips the bowls (look_at), locks on a
    // covered column (column_at), 'calls made' (calls_at); rows with a call turn red (red_at). (src/scenes/Pho.tsx)
    type: z.literal("pho-eye"),
    look_at: cue,
    column_at: cue,
    calls_at: cue,
    red_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // He eats, he skips, then she phones (after_at): the eye stalk reaches into the last picture (answer_at).
    // For a new customer (new_at) it finds 0 calls (zero_at) and says good (good_at). (src/scenes/Pho.tsx)
    type: z.literal("pho-future"),
    after_at: cue,
    answer_at: cue,
    new_at: cue,
    zero_at: cue,
    good_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The term, named at name_at: while learning a cracked pipe drips answers into the machine (learn_at);
    // when it must guess the pipe is dry (real_at). (src/scenes/Pho.tsx)
    type: z.literal("pho-leak"),
    name_at: cue,
    learn_at: cue,
    real_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A cloth drops over the calls column (cover_at); the score rolls from 100% to 85% (score_at), a real guess (real_at). (src/scenes/Pho.tsx)
    type: z.literal("pho-fix"),
    cover_at: cue,
    score_at: cue,
    real_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A bearded man walks in: red lamp (red_at), three neighbours' unpaid bills (owe_at), the beard comes off
    // (pull_at), it is the man in sunglasses (who_at), who ends up washing bowls (wash_at). (src/scenes/Pho.tsx)
    type: z.literal("pho-beard"),
    red_at: cue,
    owe_at: cue,
    pull_at: cue,
    who_at: cue,
    wash_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A machine shows off its 100% on a podium (proud_at); the curtain lifts at curtain_at: its eye is on the answers. (src/scenes/Pho.tsx)
    type: z.literal("pho-peek"),
    proud_at: cue,
    curtain_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A robot judge hiring a guard for a gold shop: it lifts its red paddle for a champion (no_at), a
    // spring glove knocks her out (out_at), a thief in a necktie strolls in (thief_at) and is hired (yes_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-hook"),
    no_at: cue,
    out_at: cue,
    thief_at: cue,
    yes_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The boss swears a machine cannot be biased (fair_at) and throws his old files into the robot from
    // old_at, hired ones, then rejected ones (no_at), until it has learned (done_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-teach"),
    fair_at: cue,
    old_at: cue,
    no_at: cue,
    done_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Chị Bình smashes ten bricks (chop_at), red paddle (no_at); a masked man in a tie tiptoes in
    // (man_at), green paddle (yes_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-test"),
    chop_at: cue,
    no_at: cue,
    man_at: cue,
    yes_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Spot the difference: her and him side by side under a moving magnifying glass, with a countdown
    // of `seconds` to the end of the shot. (src/scenes/GoldShop.tsx)
    type: z.literal("gold-quiz"),
    seconds: z.number().int().min(1).max(5).default(3),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The robot tosses the thief the keys (key_at), at night the gold flies into his sack; in the
    // morning (morning_at) the boss finds the shop empty (empty_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-heist"),
    key_at: cue,
    morning_at: cue,
    empty_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An opens the old files, 14 hired and 14 rejected people; the neckties of the hired light up at
    // tie_at, and the boss owns up at boss_at. (src/scenes/GoldShop.tsx)
    type: z.literal("gold-files"),
    tie_at: cue,
    boss_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Inside the robot's head: skill goes into the bin (skill_at), a curtain opens on a little boss at
    // the lever under a giant necktie (habit_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-head"),
    skill_at: cue,
    habit_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The same Bình, turned away; An throws her a necktie (tie_at) and the robot hires her (yes_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-proof"),
    tie_at: cue,
    yes_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The term, named at name_at; the boss feeds one old decision into the robot (old_at), copies pour
    // out on a belt (copy_at), and a crowd cheers how fair it is (fair_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-term"),
    name_at: cue,
    old_at: cue,
    copy_at: cue,
    fair_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The boss hires Bình; the thief creeps back at night (in_at), she throws him (throw_at), ties him
    // up (tie_at) with his own necktie (punch_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-catch"),
    in_at: cue,
    throw_at: cue,
    tie_at: cue,
    punch_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The necktie stands for sex, age or home town (gender_at, age_at, home_at); then one person twice,
    // only the age changed (change_at): the robot changes its mind (flip_at), so it is biased (bias_at). (src/scenes/GoldShop.tsx)
    type: z.literal("gold-real"),
    gender_at: cue,
    age_at: cue,
    home_at: cue,
    change_at: cue,
    flip_at: cue,
    bias_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A supermarket till with big ears scans Bình's trolley and blurts out that she is pregnant (baby_at); her
    // husband has no idea (husband_at), and she has bought no diapers (none_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-hook"),
    baby_at: cue,
    husband_at: cue,
    none_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An gets a letter: a coupon for diapers (open_at), with no cot in the house (none_at); he runs to the
    // shop (run_at) and slams the counter (slam_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-coupon"),
    open_at: cue,
    none_at: cue,
    run_at: cue,
    slam_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Bình lifts a pregnancy test, two lines light up (stick_at); nobody was told (secret_at); the room goes
    // dark and the till's ears rise outside the window (who_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-test"),
    stick_at: cue,
    secret_at: cue,
    who_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A police line-up of four things from the trolley, each stepping in at its cue; a spotlight jumps between
    // them from ask_at, with a countdown of `seconds` to the end of the shot. (src/scenes/Basket.tsx)
    type: z.literal("cart-lineup"),
    lotion_at: cue,
    cotton_at: cue,
    zinc_at: cue,
    bag_at: cue,
    ask_at: cue,
    seconds: z.number().int().min(1).max(5).default(3),
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The four suspects are let go (none_at): a street full of people carries one of them each (all_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-crowd"),
    none_at: cue,
    all_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // Earlier mothers' trolleys roll under the till; the four things are joined up (set_at), months pass
    // (later_at), and the line ends at a pack of diapers (diaper_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-pattern"),
    set_at: cue,
    later_at: cue,
    diaper_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // The term, named at name_at; people walk into the till (people_at); four puzzle pieces fly together
    // (join_at) and turn over into a baby's picture (reveal_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-term"),
    name_at: cue,
    people_at: cue,
    join_at: cue,
    reveal_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An laughs on the sofa; Bình's phone rings (ting_at): a coupon for hangover pills (pill_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-payback"),
    ting_at: cue,
    pill_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // At night An tiptoes home, mints, lemonade and balm dropping into his bag at their cues; the light snaps on
    // over Bình and a long receipt, and his vow to quit drinking is crossed out (swear_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-caught"),
    mint_at: cue,
    lemon_at: cue,
    balm_at: cue,
    swear_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // A shop's leaflet with diapers alone (same_at) gives a shopper the creeps (creep_at); a lawn mower drives in
    // beside them (mower_at), and it all looks like chance (chance_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-real"),
    same_at: cue,
    creep_at: cue,
    mower_at: cue,
    chance_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
  z.object({
    // An ad hits the bull's-eye on a phone (hit_at); the phone's ear is crossed out (ear_at); it was the trolley,
    // telling the till everything (talk_at, punch_at). (src/scenes/Basket.tsx)
    type: z.literal("cart-tip"),
    hit_at: cue,
    ear_at: cue,
    talk_at: cue,
    punch_at: cue,
    weight: z.number().positive().default(1),
    at: cue,
  }),
]);

// Sigma's moods (src/Mascot.tsx).
export const moodSchema = z.enum(["neutral", "curious", "surprised", "worried", "aha", "happy", "laugh"]);
export type Mood = z.infer<typeof moodSchema>;

// Sound effects a scene cues by hand, on top of the ones shots and moods play
// by themselves (public/sfx, scripts/sfx.sh). A riser ends on its cue; every
// other sound starts on it.
export const SOUNDS = ["riser", "impact", "scratch", "whoosh", "pop", "ding", "chime", "boing", "thud", "stamp", "tick"] as const;
export const soundSchema = z.enum(SOUNDS);

export const sceneSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  beat: z.enum(["hook", "situation", "concept", "trap", "takeaway"]),
  // What the scene should show, in prose, for whoever designs the shots.
  visual: z.string(),
  narration: z.string().min(1),
  // Which take of the narration to use. Every take is kept once made (build.ts),
  // so a scene whose voice came out wrong gets a new one by raising this.
  take: z.number().int().min(1).default(1),
  shots: z.array(shotSchema).min(1),
  // Sigma's mood through the scene: the first applies from the start, each
  // other one from its cue. Defaults to one mood per beat (src/Mascot.tsx).
  // big: Sigma jumps forward, larger, for a moment: keep it for the peaks.
  mascot: z.array(z.object({ mood: moodSchema, at: cue, big: z.boolean().default(false) })).optional(),
  // Seconds of silence after the narration, the picture held: time for the
  // viewer to think or for a joke to land.
  hold: z.number().min(0).max(4).default(0),
  // Pace of this scene's narration, over the episode's `speed`.
  speed: z.number().min(0.5).max(3).optional(),
  sfx: z.array(z.object({ sound: soundSchema, at: z.string(), volume: z.number().min(0).max(1).default(0.5) })).optional(),
});

export const formatSchema = z.enum(["portrait", "landscape"]);

// The idea pool's groups (docs/ideas.md). Each is a YouTube playlist, and its
// short name is the chip in the video's header and on the cover.
export const CATEGORIES = {
  probability: { name: "XÁC SUẤT", playlist: "Xác suất ngược trực giác" },
  misleading: { name: "SỐ LIỆU", playlist: "Số liệu đánh lừa" },
  causality: { name: "NHÂN QUẢ", playlist: "Nhân quả và thí nghiệm" },
  ml: { name: "MÁY HỌC", playlist: "Máy học khôn và ngốc" },
  "real-world": { name: "ĐỜI THẬT", playlist: "Dữ liệu trong đời thật" },
} as const;
export const categorySchema = z.enum(Object.keys(CATEGORIES) as [keyof typeof CATEGORIES, ...(keyof typeof CATEGORIES)[]]);

// charon and southern-male are the old Gemini voices, no longer called (their
// videos build from stored takes); the vieneu-*
// voices are VieNeu-TTS presets run on the build machine (free), which also
// read the inline tags in the narration (scripts/vieneu_take.py).
export const VOICE_NAMES = ["charon", "southern-male", "vieneu-thai-son", "vieneu-duc-tri", "vieneu-hai-dang"] as const;
export const voiceSchema = z.enum(VOICE_NAMES);
export type VoiceName = z.infer<typeof voiceSchema>;

export const episodeSchema = z.object({
  // A short English slug, e.g. bayes-fraud-alert. It is also the file name
  // (episodes/<id>.yaml) and the release tag. Videos carry no number, so they
  // can be posted and taken down in any order.
  id: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string(),
  category: categorySchema,
  // The narrator (VOICES in scripts/build.ts). New videos write
  // `voice: vieneu-hai-dang`. The default stays southern-male because released
  // scripts are frozen and some rely on it: a video keeps the voice it was
  // made with, so its takes are never redone.
  voice: voiceSchema.default("southern-male"),
  // Pace of the narration: the take is sped up or slowed down after it is
  // made, keeping the pitch (0.5–3, 1 = the voice's own pace). Left out, the
  // voice's default applies (1.15 for vieneu-hai-dang, 1 for the others).
  speed: z.number().min(0.5).max(3).optional(),
  // Adds "not financial advice" to the post description (never the video).
  disclaimer: z.boolean().default(false),
  captions: z.object({ burn_in: z.array(formatSchema).default([]) }).default({ burn_in: [] }),
  sources: z.array(z.string()).default([]),
  // A background music bed (src/music.ts), looped under the whole video:
  // quiet while Sigma talks, a little louder in pauses. `drop`: a scene id
  // where the music cuts out for a beat of silence, then comes back (the twist).
  music: z
    .object({
      track: musicSchema,
      volume: z.number().min(0).max(0.4).default(0.02),
      drop: z.string().optional(),
    })
    .optional(),
  // The thumbnail (out/<id>/<id>-cover.jpg): a big question, with *words*
  // highlighted and " | " for a line break; defaults to the title.
  cover: z
    .object({
      text: z.string(),
      sub: z.string().optional(),
      icon: icon.optional(),
      characters: z.array(character).max(5).default([]),
    })
    .optional(),
  scenes: z.array(sceneSchema).min(1),
});

export type Shot = z.infer<typeof shotSchema>;
export type Scene = z.infer<typeof sceneSchema>;
export type Episode = z.infer<typeof episodeSchema>;
export type Format = z.infer<typeof formatSchema>;

// What scripts/build.ts writes to public/build/<id>/timeline.json and the
// composition reads.
// `emphasis`: written *like this* in the script, highlighted in captions.
// `breakAfter`: a "|" in the script, where a caption must end.
export type Word = { text: string; startMs: number; endMs: number; emphasis: boolean; breakAfter: boolean };
export type TimelineScene = {
  id: string;
  beat: Scene["beat"];
  audio: string;
  startMs: number;
  durationMs: number;
  words: Word[];
  shots: Shot[];
  mascot?: Scene["mascot"];
  sfx?: Scene["sfx"];
};
export type Timeline = {
  id: string;
  title: string;
  disclaimer: boolean;
  burnIn: Format[];
  category: Episode["category"];
  cover: NonNullable<Episode["cover"]>;
  music?: Episode["music"];
  durationMs: number;
  scenes: TimelineScene[];
};

// Publishing settings for one episode: publish.defaults.yaml with
// episodes/<id>.publish.yaml merged over it (scripts/lib/publish.ts). Shared
// fields apply to both the YouTube Short and the Facebook Reel; the `youtube`
// and `facebook` blocks hold what only one platform has, named as in its API.
// The Facebook Reel is always public.
export const publishSchema = z
  .object({
    title: z.string().min(1).max(100),
    // Facebook's limit, the stricter one. Don't write hashtags or the
    // disclaimer: the publish scripts append them.
    description: z.string().min(1).max(2200),
    // Search words, e.g. [data science, xác suất]. YouTube gets them as
    // hidden tags as written; both descriptions end with them as hashtags,
    // without spaces or diacritics (#datascience #xacsuat).
    keywords: z.array(z.string().min(1)).max(15),
    // When both posts go live: "now", a time of day ("19:30", the next one)
    // or a date and time ("2026-12-20 19:30"), in Vietnam time
    // (scripts/lib/schedule.ts).
    schedule: z.string().regex(/^(now|(\d{4}-\d{2}-\d{2} )?([01]\d|2[0-3]):[0-5]\d)$/),
    // Comments under the Short and the Reel, each posted when it is due
    // (.github/workflows/golive.yml checks every hour). Pin one by hand.
    comments: z.array(
      z
        .object({
          text: z.string().min(1).max(1000),
          // "live" (when the posts go live), "+30m" / "+2h" / "+3d" after that,
          // or a date and time in Vietnam ("2026-12-22 20:00").
          at: z
            .string()
            .regex(/^(live|\+\d+[mhd]|\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d)$/)
            .default("live"),
          platforms: z.array(z.enum(["youtube", "facebook"])).min(1).default(["youtube", "facebook"]),
        })
        .strict(),
    ),
    youtube: z
      .object({
        // A public Short goes public at `schedule`; unlisted and private ones
        // are uploaded as such right away.
        privacy: z.enum(["public", "unlisted", "private"]),
        categoryId: z.string().regex(/^\d+$/),
        defaultLanguage: z.string().min(2),
        defaultAudioLanguage: z.string().min(2),
        selfDeclaredMadeForKids: z.boolean(),
        // The "altered or synthetic content" label (the narration is TTS).
        containsSyntheticMedia: z.boolean(),
        license: z.enum(["youtube", "creativeCommon"]),
        embeddable: z.boolean(),
        publicStatsViewable: z.boolean(),
        notifySubscribers: z.boolean(),
        recordingDate: z.iso.date().optional(),
        // Title and description in other languages, e.g. { en: { title, description } }.
        localizations: z.record(z.string().min(2), z.object({ title: z.string().min(1).max(100), description: z.string().max(4500) })).optional(),
      })
      .strict(),
    facebook: z
      .object({
        // The Page ID of a place to tag the Reel with.
        place: z.string().regex(/^\d+$/).nullable(),
      })
      .strict(),
  })
  .strict();
export type Publish = z.infer<typeof publishSchema>;

// Added to every post of an episode with `disclaimer: true`. Never in the video.
export const DISCLAIMER =
  "Nội dung giáo dục, không phải tư vấn tài chính. Các nhân vật và mọi số liệu trong video đều là hư cấu.";
