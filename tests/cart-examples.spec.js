const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { expect, test } = require('@playwright/test');

const indexPath = path.resolve(__dirname, '..', 'index.html');
const source = fs.readFileSync(indexPath, 'utf8');
const blockPattern = /<script\b(?=[^>]*\bid="cart-doc-examples")([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const blocks = [...source.matchAll(blockPattern)];

if (blocks.length !== 1) {
  throw new Error(`Expected one cart-doc-examples block in index.html, found ${blocks.length}.`);
}
if (!/\btype="application\/json"/i.test(blocks[0][1])) {
  throw new Error('The cart-doc-examples block must be application/json.');
}

let exampleData;
try {
  exampleData = JSON.parse(blocks[0][2]);
} catch (error) {
  throw new Error(`Could not parse cart-doc-examples JSON: ${error.message}`);
}

if (!exampleData || !Array.isArray(exampleData.examples) || exampleData.examples.length === 0) {
  throw new Error('cart-doc-examples must contain a non-empty examples array.');
}

function normalizeText(text) {
  return text.replace(/\s+/g, ' ').trim();
}

async function performAction(page, action, exampleId) {
  switch (action.type) {
    case 'submit-item':
      await page.locator('#name').fill(action.name);
      await page.locator('#price').fill(action.price);
      await page.locator('#add').click();
      break;
    case 'update-quantity': {
      const row = page.locator('#items > li').nth(action.itemIndex);
      const quantityInput = row.locator('input.update');
      await quantityInput.fill(action.value);
      await quantityInput.press('Tab');
      break;
    }
    case 'edit-quantity-and-erase': {
      const row = page.locator('#items > li').nth(action.itemIndex);
      const quantityInput = row.locator('input.update');
      await quantityInput.click();
      await quantityInput.pressSequentially(action.typedValue);
      for (let index = 0; index < action.typedValue.length; index += 1) {
        await quantityInput.press('Backspace');
      }
      await expect(quantityInput).toHaveValue('');
      await quantityInput.press('Tab');
      break;
    }
    case 'click-item-button': {
      const row = page.locator('#items > li').nth(action.itemIndex);
      const selectors = {
        decrement: 'button.remove-one',
        remove: 'button.remove',
      };
      const selector = selectors[action.button];
      if (!selector) {
        throw new Error(`Example "${exampleId}" has unsupported button "${action.button}".`);
      }
      await row.locator(selector).click();
      break;
    }
    default:
      throw new Error(`Example "${exampleId}" has unsupported action type "${action.type}".`);
  }
}

test.describe('cart examples from index.html', () => {
  for (const example of exampleData.examples) {
    test(example.id, async ({ page }) => {
      await page.goto(pathToFileURL(indexPath).href);

      for (const action of example.actions) {
        await performAction(page, action, example.id);
      }

      const itemLines = await page.locator('#items > li > span:first-child').allInnerTexts();
      expect(itemLines.map(normalizeText)).toEqual(example.expected.visibleItemLines);
      await expect(page.locator('#total')).toHaveText(example.expected.visibleCartTotal);

      for (const renderedElement of example.expected.renderedElements || []) {
        if (renderedElement.tag !== 'em') {
          throw new Error(`Example "${example.id}" requests unsupported markup verification.`);
        }
        const row = page.locator('#items > li').nth(renderedElement.itemIndex);
        await expect(row.locator('em')).toHaveText(renderedElement.text);
      }
    });
  }
});
