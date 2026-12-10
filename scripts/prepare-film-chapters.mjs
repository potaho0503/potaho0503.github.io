import { readFile, writeFile } from "node:fs/promises";

const sourceRoot = new URL("../public/images/research/", import.meta.url);
const target = new URL("../content/bridge-scan-chapters.json", import.meta.url);

async function readChapters(language) {
  const text = await readFile(new URL("bridge-scan-" + language + ".vtt", sourceRoot), "utf8");
  const [header, ...blocks] = text.trim().split(/\r?\n\s*\r?\n/);
  if (header.trim() !== "WEBVTT" || !blocks.length) throw new Error("Empty or invalid caption track: " + language);
  return blocks.map(block => {
    const [timing, title, ...description] = block.split(/\r?\n/);
    const match = /^(\d+):(\d+):(\d+(?:\.\d+)?)\s+-->/.exec(timing);
    if (!match || !title) throw new Error("Invalid bridge film cue: " + timing);
    return { start: Number(match[1]) * 3600 + Number(match[2]) * 60 + Number(match[3]), title, description: description.join(" ") };
  });
}

const [ko, en] = await Promise.all([readChapters("ko"), readChapters("en")]);
const next = JSON.stringify({ko,en}, null, 2) + "\n";
let previous;
try { previous = await readFile(target,"utf8"); }
catch (error) { if (error.code !== "ENOENT") throw error; }
if (previous?.replaceAll("\r\n","\n") !== next) await writeFile(target,next);
