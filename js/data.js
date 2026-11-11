// js/data.js — reconstructed from the published artifact bundle (2026-11-11)

let cache = null;
let withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), ms))]);

async function fromArtifactDb() {
  if (!window.claude?.use) return null;
  let db = await withTimeout(window.claude.use("db"), 1e4).catch(() => null);
  if (!db) throw new Error("db-unavailable");
  let ids = ["meta", "hba", "hma", "rates", "indices", "index_history", "sentiment"], snaps = await withTimeout(Promise.all(ids.map(id => db.doc("ref/" + id).get())), 1e4), d = Object.fromEntries(ids.map((id, i) => [id, snaps[i].exists ? snaps[i].data() : null]));
  if (!d.hba || !d.hma || !d.rates) throw new Error("db-empty");
  return {
    data: {
      updated: d.meta?.updated || d.hba.periods?.[0]?.date,
      hbaPeriods: d.hba.periods || [],
      hmaPeriods: d.hma.periods || [],
      indices: d.indices?.rows || [],
      indicesAsOf: d.indices?.asOf || null,
      indexHistory: d.index_history || null,
      sentiment: d.sentiment || null
    },
    rates: d.rates
  };
}
async function fromJsonFiles() {
  let [data, rates] = await Promise.all([fetch("data/data.json", {
    cache: "no-cache"
  }).then(r => r.json()), fetch("data/rates.json", {
    cache: "no-cache"
  }).then(r => r.json())]);
  return {
    data,
    rates
  };
}
export async function loadData() {
  return cache || (cache = await fromArtifactDb() || await fromJsonFiles(), cache);
}
