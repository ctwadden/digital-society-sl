import test from "node:test";
import assert from "node:assert/strict";
import { defaultSettings, simulate, judge, allocate } from "../model.js";

const run = s => judge(s, simulate(s));
const met = (r, id) => r.requests.find(x => x.id === id).met;

test("allocate: high first, then share in proportion", () => {
  const g = allocate([{ id: "a", need: 4 }, { id: "b", need: 30 }], 25, id => (id === "a" ? "high" : "normal"));
  assert.equal(g.a, 4); assert.equal(Math.round(g.b), 21);
});

test("default settings fail every fixable request", () => {
  const r = run(defaultSettings());
  for (const id of ["grandpa", "mo", "mom", "guests"]) assert.equal(met(r, id), false, id);
  assert.equal(r.security.filter(x => x.ok === true).length, 0);
});

test("a thoughtful setup meets all four requests", () => {
  const s = defaultSettings();
  s.priority["grandpa-tablet"] = "high";
  s.priority["mom-laptop"] = "high";
  s.priority["dad-pc"] = "low";
  s.block["mo-tablet"] = { on: true, from: 21, to: 7 };
  s.guest = { on: true, isolate: true };
  s.security = { adminPassword: "harbour-lamp-77", encryption: "wpa3", firmware: "2.4.1" };
  s.monitor = "filter";
  const r = run(s);
  for (const id of ["grandpa", "mo", "mom", "guests"]) assert.equal(met(r, id), true, id + ": " + r.requests.find(x => x.id === id).why);
  assert.ok(r.security.every(x => x.ok === true));
  assert.ok(r.backup >= 0.6, "backup still finishes on low priority: " + r.backup);
  console.log("moods", r.mood);
});

test("blocking Mo too early is only partial", () => {
  const s = defaultSettings(); s.block["mo-tablet"] = { on: true, from: 20, to: 7 };
  assert.equal(met(run(s), "mo"), "partial");
});

test("WEP lets a stranger in, who uses the plan", () => {
  const s = defaultSettings(); s.security.encryption = "wep";
  const sim = simulate(s);
  assert.ok(sim.steps.some(st => st.flows.some(f => f.id === "neighbour")));
});

test("bigger plan fixes grandpa without priority, but costs mood", () => {
  const s = defaultSettings(); s.plan = 50;
  const r = run(s);
  assert.equal(met(r, "grandpa"), true);
  assert.ok(r.mood.mom < 100);
});
