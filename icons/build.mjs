#!/usr/bin/env node
// Builds the generated icon files from icons/svg/*.svg, which are the source of truth:
//
//   icons/mermaid/bunnings.json           Iconify JSON icon set for Mermaid
//   icons/plantuml/bunnings-sprites.puml  PlantUML sprites, loaded with !include
//
// Never edit the generated files by hand.
//
//   node icons/build.mjs           write the generated files
//   node icons/build.mjs --check   exit 1 if a generated file is out of date
//
// Requires Node.js 18+. No dependencies.

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ICONS_DIR = dirname(fileURLToPath(import.meta.url));
const SVG_DIR = join(ICONS_DIR, 'svg');
const MERMAID_FILE = join(ICONS_DIR, 'mermaid', 'bunnings.json');
const PLANTUML_FILE = join(ICONS_DIR, 'plantuml', 'bunnings-sprites.puml');

const PREFIX = 'bunnings';
const REPO_URL = 'https://github.com/Bunnings-Engineering/plantuml.theme';
const RAW_URL = 'https://raw.githubusercontent.com/Bunnings-Engineering/plantuml.theme';
const SIZE = 24;

const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
// PlantUML drops every root <svg> attribute except the viewBox size, so colours and
// strokes must live on child elements.
const ROOT_ATTRIBUTES = ['xmlns', 'width', 'height', 'viewBox'];
// The icons are inlined into diagrams and sprites, so only inert drawing elements are allowed.
const SHAPES = new Set(['path', 'circle', 'ellipse', 'rect', 'polygon', 'polyline', 'line']);
const ELEMENTS = new Set([...SHAPES, 'g', 'defs', 'linearGradient', 'radialGradient', 'stop']);

const TAG = /<(\/?)([A-Za-z][\w:.-]*)((?:\s+[^\s"'<>\/=]+="[^"<>]*")*)\s*(\/?)>/y;
const ATTRIBUTE = /([^\s"'<>\/=]+)="([^"<>]*)"/g;
const ATTRIBUTE_LIST = /^(?:\s+[^\s"'<>\/=]+="[^"<>]*")*\s*$/;
const LOCAL_URL = /^#([\w.-]+)$/;
const ID_VALUE = /^[\w.-]+$/;

function attributeProblem(name) {
  if (/^on/i.test(name)) return 'event handlers are not allowed';
  if (name === 'style' || name === 'class') return 'CSS is not supported, use fill and stroke attributes';
  if (name === 'href' || name.includes(':')) return 'links and namespaced attributes are not allowed';
  if (name === 'xmlns') return 'only the root <svg> declares a namespace';
  return null;
}

function attributesOf(text, where, fail) {
  if (!ATTRIBUTE_LIST.test(text)) fail(`${where} attributes must be double-quoted and separated by spaces`);
  const attributes = new Map();
  for (const [, name, value] of text.matchAll(ATTRIBUTE)) {
    if (attributes.has(name)) fail(`${where} has the attribute "${name}" twice`);
    attributes.set(name, value);
  }
  return attributes;
}

// Lints the markup that ships, so nothing unchecked reaches the generated files. Returns
// the ids the icon defines.
function checkMarkup(body, fail) {
  const open = [];
  const ids = new Set();
  const references = new Set();
  for (let position = 0; position < body.length; position = TAG.lastIndex) {
    TAG.lastIndex = position;
    const tag = TAG.exec(body);
    if (!tag) {
      fail(`cannot parse the markup near "${body.slice(position, position + 40)}": attributes must be double-quoted and separated by spaces, and text, entities, CDATA and processing instructions are not allowed`);
    }
    const [, closing, name, list, selfClosing] = tag;

    if (closing) {
      if (list || selfClosing) fail(`</${name}> is malformed`);
      const expected = open.pop();
      if (expected !== name) fail(expected ? `</${name}> closes <${expected}>` : `</${name}> has no opening tag`);
      continue;
    }

    if (!ELEMENTS.has(name)) fail(`<${name}> is not allowed (allowed: ${[...ELEMENTS].join(', ')})`);
    const attributes = attributesOf(list, `<${name}>`, fail);
    for (const [attribute, value] of attributes) {
      const problem = attributeProblem(attribute);
      if (problem) fail(`<${name}> attribute "${attribute}" is not allowed: ${problem}`);
      if (/[&\\]/.test(value)) fail(`<${name}> attribute "${attribute}" must not contain "&" or "\\"`);
      for (const [, target] of value.matchAll(/url\(([^)]*)\)/gi)) {
        const reference = target.trim().match(LOCAL_URL);
        if (!reference) fail(`<${name}> attribute "${attribute}": url() may only point at an id inside the same icon`);
        references.add(reference[1]);
      }
      if (attribute === 'id') {
        if (!ID_VALUE.test(value) || ids.has(value)) fail(`<${name}> id "${value}" is invalid or repeated`);
        ids.add(value);
      }
    }
    // Every shape needs its own fill: an unset fill is black in browsers but the current text
    // colour in PlantUML sprites, and PlantUML's SAX parser ignores a fill set on a parent <g>.
    if (SHAPES.has(name) && !attributes.get('fill')) {
      fail(`<${name}> needs its own fill attribute (a fill on a parent <g> is not enough)`);
    }
    if (!selfClosing) open.push(name);
  }
  if (open.length) fail(`<${open.at(-1)}> is never closed`);
  for (const reference of references) {
    if (!ids.has(reference)) fail(`url(#${reference}) points at an id that is not defined in this icon`);
  }
  return ids;
}

function parseIcon(file) {
  const id = file.replace(/\.svg$/, '');
  const fail = (message) => {
    throw new Error(`icons/svg/${file}: ${message}`);
  };
  if (!ID_PATTERN.test(id)) fail('file name must be lower-case kebab-case');

  const source = readFileSync(join(SVG_DIR, file), 'utf8').replace(/^\uFEFF/, '');
  if (/<!(?:DOCTYPE|ENTITY)/i.test(source)) fail('DOCTYPE and entity declarations are not allowed');
  const match = source.match(/^\s*(?:<\?xml[^>]*\?>\s*|<!--[\s\S]*?-->\s*)*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/);
  if (!match) fail('expected a single <svg> root element');

  const root = attributesOf(match[1], '<svg>', fail);
  for (const name of root.keys()) {
    if (!ROOT_ATTRIBUTES.includes(name)) fail(`unsupported attribute "${name}" on <svg> (allowed: ${ROOT_ATTRIBUTES.join(', ')})`);
  }
  if (root.get('xmlns') !== SVG_NAMESPACE) fail(`<svg> needs xmlns="${SVG_NAMESPACE}"`);
  const canvas = `0 0 ${SIZE} ${SIZE}`;
  if (root.get('viewBox') !== canvas || root.get('width') !== `${SIZE}` || root.get('height') !== `${SIZE}`) {
    fail(`width, height and viewBox must describe a ${SIZE}x${SIZE} canvas ("${canvas}")`);
  }

  const body = match[2]
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(title|desc)\b[^>]*>[^<]*<\/\1>/gi, '')
    .replace(/\s+/g, ' ')
    .replace(/> </g, '><')
    .trim();
  if (!body) fail('icon has no content');

  return { id, body, ids: checkMarkup(body, fail) };
}

function readIcons() {
  const files = readdirSync(SVG_DIR).filter((f) => f.endsWith('.svg')).sort();
  if (!files.length) throw new Error('icons/svg contains no .svg files');
  const icons = files.map(parseIcon);

  // Diagram tools put many icons in one document, where a repeated id resolves to the wrong gradient.
  const owners = new Map();
  for (const { id, ids } of icons) {
    for (const used of ids) {
      if (owners.has(used)) {
        throw new Error(`icons/svg/${id}.svg: id "${used}" is also used by icons/svg/${owners.get(used)}.svg; ids must be unique across icons`);
      }
      owners.set(used, id);
    }
  }
  return icons;
}

function mermaidPack(icons) {
  return {
    prefix: PREFIX,
    info: {
      name: 'Bunnings architecture icons',
      author: { name: 'Bunnings Engineering', url: REPO_URL },
      license: {
        title: 'Mixed licences, including a modified Apache-2.0 icon (apigee) - see NOTICE.md',
        url: `${REPO_URL}/blob/main/icons/NOTICE.md`,
      },
      total: icons.length,
      height: SIZE,
      palette: true,
    },
    width: SIZE,
    height: SIZE,
    icons: Object.fromEntries(icons.map(({ id, body }) => [id, { body }])),
  };
}

function plantumlSprites(icons) {
  const sprites = icons.map(
    ({ id, body }) =>
      `sprite $${PREFIX}_${id.replaceAll('-', '_')} <svg xmlns="${SVG_NAMESPACE}" width="${SIZE}" height="${SIZE}" viewBox="0 0 ${SIZE} ${SIZE}">${body}</svg>`,
  );
  return [
    "' Generated by icons/build.mjs from icons/svg/*.svg. Do not edit by hand.",
    "'",
    "' Pin <commit-sha> to a full commit SHA:",
    `'   !include ${RAW_URL}/<commit-sha>/icons/plantuml/bunnings-sprites.puml`,
    `'   participant "<$${PREFIX}_cloudflare{scale=2}>\\nCloudflare" as cloudflare`,
    "'",
    "' The azure_* sprites use gradients: add `!pragma svgparser sax` before the !include to",
    "' render them in colour. Every other sprite renders the same with either parser.",
    "'",
    `' Sources and terms: ${REPO_URL}/blob/main/icons/NOTICE.md`,
    "' The apigee sprite is a modified copy of a Google Cloud icon (Apache-2.0).",
    ...sprites,
    '',
  ].join('\n');
}

const args = process.argv.slice(2);
if (args.some((arg) => arg !== '--check')) {
  console.error('Usage: node icons/build.mjs [--check]');
  process.exit(2);
}
const check = args.includes('--check');

const icons = readIcons();
const outputs = [
  [MERMAID_FILE, `${JSON.stringify(mermaidPack(icons), null, 2)}\n`],
  [PLANTUML_FILE, plantumlSprites(icons)],
];
const name = (file) => relative(dirname(ICONS_DIR), file);

if (check) {
  const stale = outputs.filter(([file, content]) => {
    try {
      // A checkout that converted line endings to CRLF is not stale.
      return readFileSync(file, 'utf8').replaceAll('\r\n', '\n') !== content;
    } catch {
      return true;
    }
  });
  if (stale.length) {
    console.error(`Out of date: ${stale.map(([file]) => name(file)).join(', ')}. Run: node icons/build.mjs`);
    process.exit(1);
  }
  console.log(`Generated files are up to date (${icons.length} icons)`);
} else {
  for (const [file, content] of outputs) {
    mkdirSync(dirname(file), { recursive: true });
    writeFileSync(file, content);
    console.log(`Wrote ${name(file)} (${icons.length} icons)`);
  }
}
