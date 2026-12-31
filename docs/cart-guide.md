# Shopping cart guide

The following behavior facts are generated from the structured examples in `index.html`.

## Current behavior and limitations

- Adding an item displays its name, price, quantity, line total, and cart total. (Examples: `add-item-displays-line-and-total`)
- Adding an item with an exact name already in the cart increments its quantity and retains the original price, even when a different price is submitted. (Examples: `duplicate-exact-name-retains-original-price`)
- Names differing only by case are treated as different items. (Examples: `item-names-are-case-sensitive`)
- Direct quantity updates accept zero and negative values; an empty value is displayed as NaN in the quantity and totals. (Examples: `quantity-update-zero`, `quantity-update-negative`, `quantity-update-empty`)
- Decrementing an item with quantity above one reduces its quantity and updates the total. (Examples: `decrement-updates-quantity-and-total`)
- Removing an item updates the remaining cart and total; decrementing an item at quantity one removes it, leaving an empty-cart total of 0.00. (Examples: `remove-item-updates-cart-total`, `decrement-to-zero-removes-item`)
- Item names are interpreted as HTML rather than escaped text. (Examples: `item-name-renders-harmless-html`)
