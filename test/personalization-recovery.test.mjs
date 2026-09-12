import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

registerHooks({ resolve(specifier, context, next) {
  if (specifier.startsWith("@/")) return next(pathToFileURL(resolve("src", specifier.slice(2) + ".ts")).href, context);
  if (specifier.startsWith("./personalization-draft-schema")) return next(specifier + ".ts", context);
  return next(specifier, context);
} });
const { workingDraftKey, personalizationDraftSchema } = await import("../src/lib/personalization-draft-schema.ts");
const { draftSnapshot, writePersonalizationDraft, loadPersonalizationDraft, removePersonalizationDraft } = await import("../src/lib/personalization-draft-storage.ts");
const { clearOwnerDrafts } = await import("../src/lib/clear-owner-drafts.ts");
const text = { id: "text-1", text: "Keep this gift", side: "front", x: 100, y: 100, fontSize: 22, fontFamily: "Inter", color: "#334455", rotation: 0 };
function storage() {
  const values = new Map();
  globalThis.window = {};
  globalThis.localStorage = { getItem: key => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value), removeItem: key => values.delete(key) };
  return values;
}

test("working drafts separate owners, products and saved designs", () => {
  const keys = [workingDraftKey("a", "gift"), workingDraftKey("b", "gift"),
    workingDraftKey("a", "gift", "saved"), workingDraftKey("a:gift", "new")];
  assert.equal(new Set(keys).size, 4);
});
test("both sides and editable image data survive a browser snapshot", () => {
  storage();
  const image = { id: "image-1", side: "back", src: "data:image/png;base64,AAAA", x: 50, y: 50, width: 40, height: 40, scale: 1, rotation: 0, imageElement: { private: true } };
  const draft = draftSnapshot([text, { ...text, id: "back", side: "back" }], [image]);
  writePersonalizationDraft("saved", draft);
  const restored = loadPersonalizationDraft("saved");
  assert.equal(restored.textLayers[1].side, "back");
  assert.equal(restored.imageLayers[0].src, image.src);
  assert.equal("imageElement" in restored.imageLayers[0], false);
});
test("a discarded working copy never changes its saved original", () => {
  storage();
  writePersonalizationDraft("saved", draftSnapshot([text], []));
  writePersonalizationDraft("working:a:gift:saved", draftSnapshot([{ ...text, text: "Unsaved edit" }], []));
  removePersonalizationDraft("working:a:gift:saved");
  assert.equal(loadPersonalizationDraft("saved").textLayers[0].text, text.text);
});
test("corrupt metadata is rejected, and a corrupt legacy index cannot block saving", () => {
  const values = storage();
  values.set("ecogifts:personalization:index", '{"not":"an array"}');
  values.set("ecogifts:personalization:broken", "{");
  assert.equal(loadPersonalizationDraft("broken"), null);
  writePersonalizationDraft("new", draftSnapshot([text], []));
  assert.ok(loadPersonalizationDraft("new"));
  assert.equal(personalizationDraftSchema.safeParse({ textLayers: [text], imageLayers: [{ src: "javascript:alert(1)" }] }).success, false);
});
test("storage quota errors leave older artwork intact rather than evicting it", () => {
  storage();
  writePersonalizationDraft("original", draftSnapshot([text], []));
  globalThis.localStorage.setItem = () => { throw new Error("QuotaExceededError"); };
  assert.throws(() => writePersonalizationDraft("new", draftSnapshot([text], [])), /browser could not save/);
  assert.equal(loadPersonalizationDraft("original").textLayers[0].text, text.text);
});

test("a durable retry identity survives serialization", () => {
  storage();
  const saveRequest = { key: "95f5e875-3e80-4f8d-9556-979844a8be83", fingerprint: "a".repeat(64) };
  writePersonalizationDraft("working:a:gift:new", { ...draftSnapshot([text], [], "saved-id"), ownerId: "a", saveRequest });
  assert.deepEqual(loadPersonalizationDraft("working:a:gift:new").saveRequest, saveRequest);
  assert.equal(loadPersonalizationDraft("working:a:gift:new").customizationId, "saved-id");
});

test("deleting one account preserves other users and unowned legacy browser drafts", () => {
  const values = { "ecogifts:personalization:working:a:gift:new": "{}",
    "ecogifts:personalization:saved-a": '{"ownerId":"a"}',
    "ecogifts:personalization:saved-b": '{"ownerId":"b"}',
    "ecogifts:personalization:legacy": "{}" };
  globalThis.localStorage = Object.assign(values, {
    getItem: key => values[key] ?? null, removeItem: key => { delete values[key]; },
  });
  clearOwnerDrafts("a");
  assert.equal(values["ecogifts:personalization:saved-a"], undefined);
  assert.equal(values["ecogifts:personalization:working:a:gift:new"], undefined);
  assert.ok(values["ecogifts:personalization:saved-b"]);
  assert.ok(values["ecogifts:personalization:legacy"]);
});
