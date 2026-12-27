import { test } from "node:test";
import assert from "node:assert/strict";
import { digest, retrieve, matters, types } from "../app/model.ts";
test("standard SHA-256 and ordered package", async () => {
  const a = new Blob(["abc"]),
    b = new Blob(["d"]);
  assert.equal(
    await digest([a]),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.notEqual(await digest([a, b]), await digest([b, a]));
  assert.notEqual(
    await digest([a, b]),
    await digest([new Blob(["ab"]), new Blob(["cd"])]),
  );
});
test("scoped citation and unsupported topic", () => {
  const docs = matters.map((matter) => ({
    matter,
    type: types[0],
    title: "Service agreement",
    sources: [{ text: ["Scope", "30 days notice"] }],
  }));
  const hits = retrieve(
    docs,
    "What is the notice period in the Luntian service agreement?",
  );
  assert.equal(hits.length, 1);
  assert.equal(hits[0].i, 1);
  assert.deepEqual(
    retrieve(
      docs,
      "What does the document say about a topic that is not present?",
    ),
    [],
  );
});
