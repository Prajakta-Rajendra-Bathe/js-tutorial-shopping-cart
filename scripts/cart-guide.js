const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const sourcePath = path.join(root, 'index.html');
const guidePath = path.join(root, 'docs', 'cart-guide.md');
const readmePath = path.join(root, 'README.md');
const blockId = 'cart-doc-examples';
const stableIdPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

class GuideError extends Error {}

function money(value) {
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue.toFixed(2) : null;
}

function itemLine(name, price, quantity) {
  const total = money(Number(price) * quantity);
  return total === null ? null : `${name} ${price} each x ${quantity} = ${total}`;
}

function matchesExpected(example, lines, total) {
  return (
    total !== null &&
    JSON.stringify(example.expected.visibleItemLines) === JSON.stringify(lines) &&
    example.expected.visibleCartTotal === total
  );
}

const claimTypes = {
  'item-add-displays-details': {
    text: 'Adding an item displays its name, price, quantity, line total, and cart total.',
    supports(example) {
      if (example.actions.length !== 1 || example.actions[0].type !== 'submit-item') {
        return false;
      }
      const { name, price } = example.actions[0];
      return matchesExpected(example, [itemLine(name, price, 1)], money(price));
    },
  },
  'duplicate-name-retains-first-price': {
    text: 'Adding another item with the exact same name increments its quantity and retains the original price, even if a different price is submitted.',
    supports(example) {
      const [first, second] = example.actions;
      if (
        example.actions.length !== 2 ||
        first.type !== 'submit-item' ||
        second.type !== 'submit-item' ||
        first.name !== second.name ||
        first.price === second.price
      ) {
        return false;
      }
      const line = itemLine(first.name, first.price, 2);
      return matchesExpected(example, [line], money(Number(first.price) * 2));
    },
  },
  'case-variant-names-are-distinct': {
    text: 'Names differing only by case are treated as different items.',
    supports(example) {
      const [first, second] = example.actions;
      if (
        example.actions.length !== 2 ||
        first.type !== 'submit-item' ||
        second.type !== 'submit-item' ||
        first.name === second.name ||
        first.name.toLowerCase() !== second.name.toLowerCase()
      ) {
        return false;
      }
      const lines = [
        itemLine(first.name, first.price, 1),
        itemLine(second.name, second.price, 1),
      ];
      return matchesExpected(example, lines, money(Number(first.price) + Number(second.price)));
    },
  },
  'quantity-update-accepts-zero': {
    text: 'Direct quantity updates accept zero; the item remains in the cart with a zero line total.',
    supports(example) {
      return supportsQuantityUpdate(example, '0', 0);
    },
  },
  'quantity-update-accepts-negative': {
    text: 'Direct quantity updates accept negative values and display the resulting negative line and cart totals.',
    supports(example) {
      const update = example.actions[1];
      return (
        update &&
        update.type === 'update-quantity' &&
        typeof update.value === 'string' &&
        /^-\d+$/.test(update.value) &&
        supportsQuantityUpdate(example, update.value, Number(update.value))
      );
    },
  },
  'erasing-quantity-before-blur-keeps-cart-unchanged': {
    text: 'Typing a number into the blank quantity field, erasing it, and blurring leaves the displayed quantity and total unchanged.',
    supports(example) {
      const [submit, edit] = example.actions;
      if (
        example.actions.length !== 2 ||
        submit.type !== 'submit-item' ||
        edit.type !== 'edit-quantity-and-erase' ||
        edit.itemIndex !== 0 ||
        !/^\d+$/.test(edit.typedValue)
      ) {
        return false;
      }
      return matchesExpected(
        example,
        [itemLine(submit.name, submit.price, 1)],
        money(submit.price),
      );
    },
  },
  'decrement-above-one-updates-quantity': {
    text: 'Decrementing an item with quantity above one reduces its quantity and updates the total.',
    supports(example) {
      const [first, second, decrement] = example.actions;
      if (
        example.actions.length !== 3 ||
        first.type !== 'submit-item' ||
        second.type !== 'submit-item' ||
        first.name !== second.name ||
        first.price !== second.price ||
        decrement.type !== 'click-item-button' ||
        decrement.button !== 'decrement' ||
        decrement.itemIndex !== 0
      ) {
        return false;
      }
      return matchesExpected(
        example,
        [itemLine(first.name, first.price, 1)],
        money(first.price),
      );
    },
  },
  'decrement-at-one-removes-item': {
    text: 'Decrementing an item at quantity one removes it, leaving an empty-cart total of 0.00.',
    supports(example) {
      const [submit, decrement] = example.actions;
      return (
        example.actions.length === 2 &&
        submit.type === 'submit-item' &&
        decrement.type === 'click-item-button' &&
        decrement.button === 'decrement' &&
        decrement.itemIndex === 0 &&
        matchesExpected(example, [], '0.00')
      );
    },
  },
  'remove-item-updates-remaining-cart': {
    text: 'Removing an item updates the remaining cart and total.',
    supports(example) {
      const [first, duplicate, remaining, remove] = example.actions;
      if (
        example.actions.length !== 4 ||
        first.type !== 'submit-item' ||
        duplicate.type !== 'submit-item' ||
        first.name !== duplicate.name ||
        remaining.type !== 'submit-item' ||
        remaining.name === first.name ||
        remove.type !== 'click-item-button' ||
        remove.button !== 'remove' ||
        remove.itemIndex !== 0
      ) {
        return false;
      }
      return matchesExpected(
        example,
        [itemLine(remaining.name, remaining.price, 1)],
        money(remaining.price),
      );
    },
  },
  'item-name-renders-harmless-html': {
    text: 'Item names are interpreted as HTML rather than escaped text.',
    supports(example) {
      const [submit] = example.actions;
      const markup = submit && /^<em>([^<>]+)<\/em>$/.exec(submit.name);
      const rendered = example.expected.renderedElements;
      return (
        example.actions.length === 1 &&
        submit.type === 'submit-item' &&
        markup !== null &&
        Array.isArray(rendered) &&
        rendered.length === 1 &&
        rendered[0].itemIndex === 0 &&
        rendered[0].tag === 'em' &&
        rendered[0].text === markup[1] &&
        matchesExpected(
          example,
          [itemLine(markup[1], submit.price, 1)],
          money(submit.price),
        )
      );
    },
  },
};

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
    case 'edit-quantity-and-erase':
      requireIndex(action.itemIndex, `${location}.itemIndex`);
      if (typeof action.typedValue !== 'string' || !/^\d+$/.test(action.typedValue)) {
        fail(`${location}.typedValue must contain one or more digits.`);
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

  const examplesById = new Map(data.examples.map((example) => [example.id, example]));
  const factIds = new Set();
  for (const [index, fact] of data.guideFacts.entries()) {
    const location = `guideFacts[${index}]`;
    requireObject(fact, location);
    const unsupportedFields = Object.keys(fact).filter(
      (field) => !['id', 'claimType', 'exampleIds'].includes(field),
    );
    if (unsupportedFields.length > 0) {
      fail(`${location}.${unsupportedFields[0]} is unsupported; guide claims use fixed claimType templates.`);
    }
    requireId(fact.id, `${location}.id`);
    if (factIds.has(fact.id)) {
      fail(`Duplicate guide fact ID "${fact.id}".`);
    }
    factIds.add(fact.id);

    requireString(fact.claimType, `${location}.claimType`);
    if (!Object.prototype.hasOwnProperty.call(claimTypes, fact.claimType)) {
      fail(`${location}.claimType "${fact.claimType}" is unsupported.`);
    }
    if (!Array.isArray(fact.exampleIds) || fact.exampleIds.length === 0) {
      fail(`${location}.exampleIds must be a non-empty array.`);
    }
    if (fact.exampleIds.length !== 1) {
      fail(`${location}.exampleIds must identify exactly one supporting example.`);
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

    const example = examplesById.get(fact.exampleIds[0]);
    if (!claimTypes[fact.claimType].supports(example)) {
      fail(
        `Guide fact "${fact.id}" claimType "${fact.claimType}" is not supported by example "${example.id}" actions and expected results.`,
      );
    }
  }
}

function renderGuide(data) {
  const facts = data.guideFacts.map((fact) => {
    const references = fact.exampleIds.map((id) => `\`${id}\``).join(', ');
    return `- ${claimTypes[fact.claimType].text} (Examples: ${references})`;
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

function supportsQuantityUpdate(example, value, quantity) {
  const [submit, update] = example.actions;
  return (
    example.actions.length === 2 &&
    submit.type === 'submit-item' &&
    update.type === 'update-quantity' &&
    update.itemIndex === 0 &&
    update.value === value &&
    matchesExpected(
      example,
      [itemLine(submit.name, submit.price, quantity)],
      money(Number(submit.price) * quantity),
    )
  );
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
