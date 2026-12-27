import assert from "node:assert/strict";
import { readFile, access } from "node:fs/promises";
import { test } from "node:test";

const html = await readFile(new URL("../index.html", import.meta.url), "utf8");
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((match) => match[1]);

test("a página entrega o nome, as seções aprovadas e suas âncoras no HTML", () => {
  assert.match(html, /<h1 aria-label="Emanuel Sidon">/);
  assert.deepEqual(
    [...html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)].map(
      (match) => match[1],
    ),
    ["inicio", "sobre", "expertise", "projetos", "trajetoria", "contato"],
  );
  assert.equal(ids.length, new Set(ids).size);
  for (const [, target] of html.matchAll(
    /(?:href="#|aria-controls=")([^"]+)"/g,
  )) {
    assert.ok(ids.includes(target), target);
  }
});

test("os recursos e os símbolos usados pela página existem", async () => {
  const icons = await readFile(
    new URL("../assets/icons.svg", import.meta.url),
    "utf8",
  );
  for (const [, file, symbol] of html.matchAll(
    /(?:src|href)="\.\/([^"#]+)(?:#([^"]+))?"/g,
  )) {
    await access(new URL("../" + file, import.meta.url));
    if (symbol) assert.ok(icons.includes('id="' + symbol + '"'), symbol);
  }
});

test("as novas abas ficam isoladas e o carregamento usa apenas arquivos locais", () => {
  for (const [tag] of html.matchAll(/<a\b[^>]+>/g)) {
    if (tag.includes('target="_blank"'))
      assert.match(tag, /rel="noopener noreferrer"/);
  }
  assert.doesNotMatch(html, /\bsrc="(?:https?:|\/\/|data:)|\son\w+="/i);
  assert.match(html, /script-src 'self'/);
});
