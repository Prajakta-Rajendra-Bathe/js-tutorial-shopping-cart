const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const sourcePath = path.join(root, 'index.html');
const guidePath = path.join(root, 'docs', 'cart-guide.md');
const readmePath = path.join(root, 'README.md');
const blockId = 'cart-doc-examples';
const stableIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class GuideError extends Error {}

function fail(message) {
  throw new GuideError(message);
}

function readSource() {
  try {
    return fs.readFileSync(sourcePath, 'utf8');
  } catch (error) {
    throw new GuideError(`Could not read index.html: ${error.message}`);
  }
}

function attributeValues(attributes, name) {
  const values = [];
  const matcher = /(?:^|\s)([^\s=/>]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+))/gi;

  for (const match of attributes.matchAll(matcher)) {
    if (match[1].toLowerCase() === name) {
      values.push(match[2] ?? match[3] ?? match[4]);
    }
  }

  return values;
}

function extractBlock(source) {
  const scripts = [...source.matchAll(/<script\b([^>]*)>/gi)];
  const markedScripts = scripts.filter(([, attributes]) =>
    attributeValues(attributes, 'id').includes(blockId),
  );

  if (markedScripts.length === 0) {
    fail(`Missing <script id="${blockId}"> documentation block in index.html.`);
  }
  if (markedScripts.length > 1) {
    fail(`Found ${markedScripts.length} <script id="${blockId}"> blocks; exactly one is allowed.`);
  }

  const [openingTag, attributes] = markedScripts[0];
  const ids = attributeValues(attributes, 'id');
  const types = attributeValues(attributes, 'type');
  const formatVersions = attributeValues(attributes, 'data-format-version');

  if (ids.length !== 1 || types.length !== 1 || types[0].toLowerCase() !== 'application/json') {
    fail(`The <script id="${blockId}"> block must have one id and type="application/json".`);
  }
  if (formatVersions.length !== 1 || formatVersions[0] !== '1') {
    fail(`The <script id="${blockId}"> block must have data-format-version="1".`);
  }

  const contentStart = markedScripts[0].index + openingTag.length;
  const closingTagPattern = /<\/script\s*>/gi;
  closingTagPattern.lastIndex = contentStart;
  const closingTag = closingTagPattern.exec(source);

  if (!closingTag) {
    fail(`The <script id="${blockId}"> documentation block is missing its closing </script> tag.`);
  }

  const json = source.slice(contentStart, closingTag.index);
  try {
    return JSON.parse(json);
  } catch (error) {
    throw new GuideError(`Invalid JSON in the <script id="${blockId}"> block: ${error.message}`);
  }
}

function requireObject(value, location) {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    fail(`${location} must be an object.`);
  }
}

function requireString(value, location) {
  if (typeof value !== 'string' || value.trim() === '') {
    fail(`${location} must be a non-empty string.`);
  }
}

function requireId(value, location) {
  requireString(value, location);
  if (!stableIdPattern.test(value)) {
    fail(`${location} must be a stable kebab-case ID.`);
  }
}

function requireIndex(value, location) {
  if (!Number.isInteger(value) || value < 0) {
    fail(`${location} must be a non-negative integer.`);
  }
}

function validateAction(action, location) {
  requireObject(action, location);

  switch (action.type) {
    case 'submit-item':
      requireString(action.name, `${location}.name`);
      if (typeof action.price !== 'string') {
        fail(`${location}.price must be a string.`);
      }
      break;
    case 'update-quantity':
      requireIndex(action.itemIndex, `${location}.itemIndex`);
      if (typeof action.value !== 'string') {
        fail(`${location}.value must be a string.`);
      }
      break;
    case 'click-item-button':
      requireIndex(action.itemIndex, `${location}.itemIndex`);
      if (action.button !== 'decrement' && action.button !== 'remove') {
        fail(`${location}.button must be "decrement" or "remove".`);
      }
      break;
    default:
      fail(`${location}.type is unsupported.`);
  }
}

function validateExpected(expected, location) {
  requireObject(expected, location);
  if (!Array.isArray(expected.visibleItemLines)) {
    fail(`${location}.visibleItemLines must be an array.`);
  }
  expected.visibleItemLines.forEach((line, index) =>
    requireString(line, `${location}.visibleItemLines[${index}]`),
  );
  requireString(expected.visibleCartTotal, `${location}.visibleCartTotal`);

  if (expected.renderedElements !== undefined) {
    if (!Array.isArray(expected.renderedElements)) {
      fail(`${location}.renderedElements must be an array.`);
    }
    expected.renderedElements.forEach((element, index) => {
      const elementLocation = `${location}.renderedElements[${index}]`;
      requireObject(element, elementLocation);
      requireIndex(element.itemIndex, `${elementLocation}.itemIndex`);
      requireString(element.tag, `${elementLocation}.tag`);
      requireString(element.text, `${elementLocation}.text`);
    });
  }
}

function validateData(data) {
  requireObject(data, 'Documentation block');
  if (data.formatVersion !== 1) {
    fail('Documentation block formatVersion must be 1.');
  }
  if (!Array.isArray(data.examples) || data.examples.length === 0) {
    fail('Documentation block examples must be a non-empty array.');
  }
  if (!Array.isArray(data.guideFacts) || data.guideFacts.length === 0) {
    fail('Documentation block guideFacts must be a non-empty array.');
  }

  const exampleIds = new Set();
  for (const [index, example] of data.examples.entries()) {
    const location = `examples[${index}]`;
    requireObject(example, location);
    requireId(example.id, `${location}.id`);
    if (exampleIds.has(example.id)) {
      fail(`Duplicate example ID "${example.id}".`);
    }
    exampleIds.add(example.id);

    if (!Array.isArray(example.actions) || example.actions.length === 0) {
      fail(`${location}.actions must be a non-empty array.`);
    }
    example.actions.forEach((action, actionIndex) =>
      validateAction(action, `${location}.actions[${actionIndex}]`),
    );
    validateExpected(example.expected, `${location}.expected`);
  }

  const factIds = new Set();
  for (const [index, fact] of data.guideFacts.entries()) {
    const location = `guideFacts[${index}]`;
    requireObject(fact, location);
    requireId(fact.id, `${location}.id`);
    if (factIds.has(fact.id)) {
      fail(`Duplicate guide fact ID "${fact.id}".`);
    }
    factIds.add(fact.id);

    requireString(fact.text, `${location}.text`);
    if (/[\r\n]/.test(fact.text)) {
      fail(`${location}.text must be a single line.`);
    }
    if (!Array.isArray(fact.exampleIds) || fact.exampleIds.length === 0) {
      fail(`${location}.exampleIds must be a non-empty array.`);
    }

    const referencedIds = new Set();
    for (const exampleId of fact.exampleIds) {
      requireId(exampleId, `${location}.exampleIds entry`);
      if (referencedIds.has(exampleId)) {
        fail(`Guide fact "${fact.id}" references example "${exampleId}" more than once.`);
      }
      if (!exampleIds.has(exampleId)) {
        fail(`Guide fact "${fact.id}" references unknown example ID "${exampleId}".`);
      }
      referencedIds.add(exampleId);
    }
  }
}

function renderGuide(data) {
  const facts = data.guideFacts.map((fact) => {
    const references = fact.exampleIds.map((id) => `\`${id}\``).join(', ');
    return `- ${fact.text} (Examples: ${references})`;
  });

  return [
    '# Shopping cart guide',
    '',
    'The following behavior facts are generated from the structured examples in `index.html`.',
    '',
    '## Current behavior and limitations',
    '',
    ...facts,
    '',
  ].join('\n');
}

function readOptionalFile(filePath, label) {
  try {
    return fs.readFileSync(filePath, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      return null;
    }
    throw new GuideError(`Could not read ${label}: ${error.message}`);
  }
}

function checkGuide(expectedContent) {
  const failures = [];
  const currentGuide = readOptionalFile(guidePath, 'docs/cart-guide.md');
  const readme = readOptionalFile(readmePath, 'README.md');

  if (currentGuide === null) {
    failures.push('docs/cart-guide.md is missing. Run node scripts/cart-guide.js generate.');
  } else if (currentGuide !== expectedContent) {
    failures.push('docs/cart-guide.md is stale. Run node scripts/cart-guide.js generate.');
  }

  if (readme === null) {
    failures.push('README.md is missing; restore it and add a link to docs/cart-guide.md.');
  } else if (!hasGuideLink(readme)) {
    failures.push('README.md does not link to docs/cart-guide.md. Add a Markdown link targeting docs/cart-guide.md.');
  }

  if (failures.length > 0) {
    fail(`Check failed:\n${failures.map((failure) => `- ${failure}`).join('\n')}`);
  }

  console.log('Guide is current and README.md links to docs/cart-guide.md.');
}

function hasGuideLink(readme) {
  const guideLinkPattern =
    /(?<!\!)\[[^\]]+\]\(\s*<?(?:\.\/)?docs\/cart-guide\.md(?:#[^)\s>]*)?>?(?:\s+["'][^)]*["'])?\s*\)/i;
  return guideLinkPattern.test(readme);
}

function writeGuide(content) {
  try {
    fs.mkdirSync(path.dirname(guidePath), { recursive: true });
    fs.writeFileSync(guidePath, content, 'utf8');
  } catch (error) {
    throw new GuideError(`Could not write docs/cart-guide.md: ${error.message}`);
  }
}

function main() {
  const command = process.argv[2];
  if ((command !== 'generate' && command !== 'check') || process.argv.length !== 3) {
    fail('Usage: node scripts/cart-guide.js <generate|check>');
  }

  const data = extractBlock(readSource());
  validateData(data);
  const expectedContent = renderGuide(data);

  if (command === 'generate') {
    writeGuide(expectedContent);
    console.log('Generated docs/cart-guide.md.');
  } else {
    checkGuide(expectedContent);
  }
}

try {
  main();
} catch (error) {
  if (!(error instanceof GuideError)) {
    throw error;
  }
  console.error(`cart-guide: ${error.message}`);
  process.exitCode = 1;
}
