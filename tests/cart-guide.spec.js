const childProcess = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { expect, test } = require('@playwright/test');

const generatorPath = path.resolve(__dirname, '..', 'scripts', 'cart-guide.js');
const validData = {
  formatVersion: 1,
  examples: [
    {
      id: 'example-one',
      actions: [{ type: 'submit-item', name: 'A', price: '1.00' }],
      expected: {
        visibleItemLines: ['A 1.00 each x 1 = 1.00'],
        visibleCartTotal: '1.00',
      },
    },
  ],
  guideFacts: [
    {
      id: 'fact-one',
      claimType: 'item-add-displays-details',
      exampleIds: ['example-one'],
    },
  ],
};

function documentationBlock(data) {
  return `<script id="cart-doc-examples" type="application/json" data-format-version="1">${JSON.stringify(data)}</script>`;
}

function makeFixture(options = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cart-guide-check-'));
  const scriptsPath = path.join(root, 'scripts');
  const docsPath = path.join(root, 'docs');
  fs.mkdirSync(scriptsPath);
  fs.mkdirSync(docsPath);
  fs.copyFileSync(generatorPath, path.join(scriptsPath, 'cart-guide.js'));
  fs.writeFileSync(
    path.join(root, 'index.html'),
    options.indexHtml === undefined ? documentationBlock(validData) : options.indexHtml,
    'utf8',
  );
  fs.writeFileSync(
    path.join(root, 'README.md'),
    options.readme === undefined ? '[Cart guide](docs/cart-guide.md)\n' : options.readme,
    'utf8',
  );
  if (options.guide !== undefined) {
    fs.writeFileSync(path.join(docsPath, 'cart-guide.md'), options.guide, 'utf8');
  }
  return root;
}

async function withFixture(options, callback) {
  const root = makeFixture(options);
  try {
    await callback(root);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
}

function runGenerator(root, command) {
  return childProcess.spawnSync(
    process.execPath,
    [path.join(root, 'scripts', 'cart-guide.js'), command],
    { cwd: root, encoding: 'utf8' },
  );
}

function expectFailure(result, message) {
  expect(result.status).not.toBe(0);
  expect(result.stderr).toContain(message);
}

function snapshot(root) {
  return Object.fromEntries(
    ['index.html', 'README.md', 'docs/cart-guide.md', 'scripts/cart-guide.js'].map((relativePath) => {
      const filePath = path.join(root, relativePath);
      if (!fs.existsSync(filePath)) {
        return [relativePath, null];
      }
      const stat = fs.statSync(filePath);
      return [
        relativePath,
        {
          contents: fs.readFileSync(filePath, 'utf8'),
          modifiedAt: stat.mtimeMs,
        },
      ];
    }),
  );
}

async function generateGuide(root) {
  const result = runGenerator(root, 'generate');
  expect(result.status, result.stderr).toBe(0);
}

test('check accepts a current guide and README link', async () => {
  await withFixture({}, async (root) => {
    await generateGuide(root);
    const result = runGenerator(root, 'check');
    expect(result.status, result.stderr).toBe(0);
    expect(result.stdout).toContain('Guide is current and README.md links to docs/cart-guide.md.');
  });
});

test('generator renders a fixed claim template with its evidence reference', async () => {
  await withFixture({}, async (root) => {
    await generateGuide(root);
    const guide = fs.readFileSync(path.join(root, 'docs', 'cart-guide.md'), 'utf8');
    expect(guide).toContain(
      '- Adding an item displays its name, price, quantity, line total, and cart total. (Examples: `example-one`)',
    );
    expect(guide).not.toContain('Adding A displays');
  });
});

test('check reports a missing guide and does not create one', async () => {
  await withFixture({}, async (root) => {
    const result = runGenerator(root, 'check');
    expectFailure(result, 'docs/cart-guide.md is missing. Run node scripts/cart-guide.js generate.');
    expect(fs.existsSync(path.join(root, 'docs', 'cart-guide.md'))).toBe(false);
  });
});

test('check reports a stale guide', async () => {
  await withFixture({ guide: 'stale guide\n' }, async (root) => {
    const result = runGenerator(root, 'check');
    expectFailure(result, 'docs/cart-guide.md is stale. Run node scripts/cart-guide.js generate.');
  });
});

test('check reports a missing README link', async () => {
  await withFixture({ readme: '# Project\n', guide: '# Shopping cart guide\n' }, async (root) => {
    await generateGuide(root);
    const result = runGenerator(root, 'check');
    expectFailure(result, 'README.md does not link to docs/cart-guide.md.');
  });
});

test('check leaves index, README, and guide files unchanged', async () => {
  await withFixture({}, async (root) => {
    await generateGuide(root);
    const before = snapshot(root);
    const result = runGenerator(root, 'check');
    expect(result.status, result.stderr).toBe(0);
    expect(snapshot(root)).toEqual(before);
  });
});

const duplicateExampleData = {
  ...validData,
  examples: [...validData.examples, validData.examples[0]],
};
const duplicateFactData = {
  ...validData,
  guideFacts: [...validData.guideFacts, validData.guideFacts[0]],
};
const unresolvedReferenceData = {
  ...validData,
  guideFacts: [{ ...validData.guideFacts[0], exampleIds: ['unknown-example'] }],
};
const factWithoutExamplesData = {
  ...validData,
  guideFacts: [{ ...validData.guideFacts[0], exampleIds: [] }],
};
const freeFormClaimData = {
  ...validData,
  guideFacts: [{ ...validData.guideFacts[0], text: 'An unsupported claim.' }],
};
const unsupportedClaimTypeData = {
  ...validData,
  guideFacts: [{ ...validData.guideFacts[0], claimType: 'free-form-claim' }],
};
const unsupportedEvidenceData = {
  ...validData,
  examples: [
    {
      ...validData.examples[0],
      expected: {
        visibleItemLines: ['A 1.00 each x 1 = 9.99'],
        visibleCartTotal: '9.99',
      },
    },
  ],
};

const invalidSources = [
  ['missing source block', '<html></html>', 'Missing <script id="cart-doc-examples">'],
  [
    'duplicated source block',
    `${documentationBlock(validData)}${documentationBlock(validData)}`,
    'exactly one is allowed',
  ],
  [
    'malformed JSON',
    '<script id="cart-doc-examples" type="application/json" data-format-version="1">{ invalid }</script>',
    'Invalid JSON in the <script id="cart-doc-examples"> block',
  ],
  [
    'duplicate example IDs',
    documentationBlock(duplicateExampleData),
    'Duplicate example ID "example-one".',
  ],
  [
    'duplicate guide fact IDs',
    documentationBlock(duplicateFactData),
    'Duplicate guide fact ID "fact-one".',
  ],
  [
    'unresolved example references',
    documentationBlock(unresolvedReferenceData),
    'references unknown example ID "unknown-example".',
  ],
  [
    'guide facts without examples',
    documentationBlock(factWithoutExamplesData),
    'guideFacts[0].exampleIds must be a non-empty array.',
  ],
  [
    'free-form guide fact text',
    documentationBlock(freeFormClaimData),
    'guideFacts[0].text is unsupported; guide claims use fixed claimType templates.',
  ],
  [
    'unsupported claim type',
    documentationBlock(unsupportedClaimTypeData),
    'guideFacts[0].claimType "free-form-claim" is unsupported.',
  ],
  [
    'claim without matching expected results',
    documentationBlock(unsupportedEvidenceData),
    'is not supported by example "example-one" actions and expected results.',
  ],
];

for (const [label, indexHtml, expectedError] of invalidSources) {
  test(`check rejects ${label}`, async () => {
    await withFixture({ indexHtml }, async (root) => {
      const result = runGenerator(root, 'check');
      expectFailure(result, expectedError);
      expect(fs.existsSync(path.join(root, 'docs', 'cart-guide.md'))).toBe(false);
    });
  });
}
