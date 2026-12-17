import { MongoClient } from "mongodb";
import { mkdir, readFile, writeFile, rename } from "node:fs/promises";
import { cache } from "react";
import { Entry, seed } from "./content";
import { randomUUID } from "node:crypto";
type Row = {
  _id: string;
  group: string;
  data: Entry | Record<string, string>;
  createdAt: Date;
  updatedAt: Date;
};
export const directory =
  process.env.PORTFOLIO_TEST === "1" ? ".research/test-data" : ".data";
let connection: Promise<MongoClient> | undefined;
export const local = () =>
  !process.env.MONGODB_URI &&
  (process.env.NODE_ENV === "development" || process.env.LOCAL_STORE === "1");
export async function database() {
  if (!process.env.MONGODB_URI) throw Error("Database unavailable");
  return (
    await (connection ??= new MongoClient(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 2500,
    })
      .connect()
      .catch((e) => {
        connection = undefined;
        throw e;
      }))
  ).db();
}
async function table() {
  const t = (await database()).collection<Row>("portfolio");
  await t.createIndex({ group: 1, updatedAt: -1 });
  return t;
}
async function read() {
  try {
    return JSON.parse(
      await readFile(directory + "/store.json", "utf8"),
    ) as Row[];
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw e;
  }
}
let queue = Promise.resolve();
function update(fn: (rows: Row[]) => Row[]) {
  const op = queue.then(async () => {
    await mkdir(directory, { recursive: true });
    const tmp = directory + "/" + randomUUID();
    await writeFile(tmp, JSON.stringify(fn(await read())), { mode: 0o600 });
    await rename(tmp, directory + "/store.json");
  });
  queue = op.catch(() => {});
  return op;
}
export async function rows(group: string) {
  return local()
    ? (await read()).filter((r) => r.group === group)
    : (await table()).find({ group }).sort({ updatedAt: -1 }).toArray();
}
export async function save(
  group: string,
  id: string,
  data: Row["data"],
  unique = false,
) {
  const _id = group + ":" + id,
    now = new Date(),
    item = { _id, group, data, createdAt: now, updatedAt: now };
  if (local())
    return update((list) => {
      const old = list.find((r) => r._id === _id);
      if (unique && old) throw Error("Duplicate");
      return [
        ...list.filter((r) => r !== old),
        { ...item, createdAt: old?.createdAt || now },
      ];
    });
  const t = await table();
  if (unique) await t.insertOne(item);
  else
    await t.updateOne(
      { _id },
      {
        $set: { group, data, updatedAt: now },
        $setOnInsert: { createdAt: now },
      },
      { upsert: true },
    );
}
export async function remove(group: string, id: string) {
  const _id = group + ":" + id;
  if (local()) return update((list) => list.filter((r) => r._id !== _id));
  await (await table()).deleteOne({ _id });
}
export async function all() {
  const map = new Map(seed.map((e) => [e.id, e]));
  for (const r of await rows("content")) {
    const e = r.data as Entry;
    map.set(e.id, e);
  }
  return Array.from(map.values());
}
export const published = cache(async () => {
  try {
    return (await all()).filter((e) => e.published);
  } catch {
    return seed;
  }
});
