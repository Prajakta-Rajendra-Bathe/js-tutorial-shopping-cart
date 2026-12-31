# Shopping cart guide

The following behavior facts are generated from the structured examples in `index.html`.

## Current behavior and limitations

- Adding an item displays its name, price, quantity, line total, and cart total. (Examples: `add-item-displays-line-and-total`)
- Adding another item with the exact same name increments its quantity and retains the original price, even if a different price is submitted. (Examples: `duplicate-exact-name-retains-original-price`)
- Names differing only by case are treated as different items. (Examples: `item-names-are-case-sensitive`)
- Direct quantity updates accept zero; the item remains in the cart with a zero line total. (Examples: `quantity-update-zero`)
- Direct quantity updates accept negative values and display the resulting negative line and cart totals. (Examples: `quantity-update-negative`)
- Typing a number into the blank quantity field, erasing it, and blurring leaves the displayed quantity and total unchanged. (Examples: `quantity-update-empty`)
- Decrementing an item with quantity above one reduces its quantity and updates the total. (Examples: `decrement-updates-quantity-and-total`)
- Decrementing an item at quantity one removes it, leaving an empty-cart total of 0.00. (Examples: `decrement-to-zero-removes-item`)
- Removing an item updates the remaining cart and total. (Examples: `remove-item-updates-cart-total`)
- Item names are interpreted as HTML rather than escaped text. (Examples: `item-name-renders-harmless-html`)
