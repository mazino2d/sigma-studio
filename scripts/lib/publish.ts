// Reads an episode's script and publishing settings: publish.defaults.yaml
// with episodes/<id>.publish.yaml merged over it.
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { episodeSchema, publishSchema, type Publish } from "../../src/schema";

export const root = path.resolve(import.meta.dirname, "..", "..");

const find = (name: string) => {
  const hit = readdirSync(path.join(root, "episodes"), { recursive: true, encoding: "utf8" }).find((f) => path.basename(f) === name);
  if (!hit) throw new Error(`No episodes/**/${name}`);
  return path.join(root, "episodes", hit);
};

type Plain = Record<string, unknown>;
const isObject = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);
// Objects merge key by key; anything else (lists included) replaces.
const merge = (base: unknown, over: unknown): unknown =>
  isObject(base) && isObject(over)
    ? Object.fromEntries([...new Set([...Object.keys(base), ...Object.keys(over)])].map((k) => [k, k in over ? merge(base[k], over[k]) : base[k]]))
    : over === undefined
      ? base
      : over;

export const readEpisode = (id: string) => episodeSchema.parse(parse(readFileSync(find(`${id}.yaml`), "utf8")));

export const readPublish = (id: string): Publish => {
  const defaults = parse(readFileSync(path.join(root, "publish.defaults.yaml"), "utf8"));
  const own = parse(readFileSync(find(`${id}.publish.yaml`), "utf8"));
  const result = publishSchema.safeParse(merge(defaults, own));
  if (!result.success) throw new Error(`${id}.publish.yaml (over publish.defaults.yaml):\n${result.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`).join("\n")}`);
  return result.data;
};
