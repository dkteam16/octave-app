import { shopifyRequest } from './client';

// Fields returned for the cart on every mutation so the UI always
// has a fresh, complete cart object to render.
const CART_FIELDS = `
  id
  checkoutUrl
  totalQuantity
  cost {
    subtotalAmount { amount currencyCode }
    totalAmount { amount currencyCode }
  }
  lines(first: 50) {
    edges {
      node {
        id
        quantity
        merchandise {
          ... on ProductVariant {
            id
            title
            price { amount currencyCode }
            product {
              title
              handle
              featuredImage { url altText }
            }
          }
        }
      }
    }
  }
`;

function formatCart(cart) {
  if (!cart) return null;
  return {
    ...cart,
    lines: cart.lines.edges.map((edge) => edge.node),
  };
}

// Create a brand new cart with one starting line item.
export async function createCart(variantId, quantity = 1) {
  const query = `
    mutation CreateCart($lines: [CartLineInput!]) {
      cartCreate(input: { lines: $lines }) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyRequest(query, {
    lines: [{ merchandiseId: variantId, quantity }],
  });
  if (data.cartCreate.userErrors.length) {
    throw new Error(data.cartCreate.userErrors[0].message);
  }
  return formatCart(data.cartCreate.cart);
}

// Add a line item to an existing cart (e.g. user already has a cartId saved).
export async function addCartLine(cartId, variantId, quantity = 1) {
  const query = `
    mutation AddLine($cartId: ID!, $lines: [CartLineInput!]!) {
      cartLinesAdd(cartId: $cartId, lines: $lines) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyRequest(query, {
    cartId,
    lines: [{ merchandiseId: variantId, quantity }],
  });
  if (data.cartLinesAdd.userErrors.length) {
    throw new Error(data.cartLinesAdd.userErrors[0].message);
  }
  return formatCart(data.cartLinesAdd.cart);
}

// Update the quantity of an existing line (e.g. +/- stepper in cart screen).
export async function updateCartLine(cartId, lineId, quantity) {
  const query = `
    mutation UpdateLine($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
      cartLinesUpdate(cartId: $cartId, lines: $lines) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyRequest(query, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });
  if (data.cartLinesUpdate.userErrors.length) {
    throw new Error(data.cartLinesUpdate.userErrors[0].message);
  }
  return formatCart(data.cartLinesUpdate.cart);
}

// Remove a line entirely (e.g. trash icon in cart screen).
export async function removeCartLine(cartId, lineId) {
  const query = `
    mutation RemoveLine($cartId: ID!, $lineIds: [ID!]!) {
      cartLinesRemove(cartId: $cartId, lineIds: $lineIds) {
        cart { ${CART_FIELDS} }
        userErrors { field message }
      }
    }
  `;
  const data = await shopifyRequest(query, { cartId, lineIds: [lineId] });
  if (data.cartLinesRemove.userErrors.length) {
    throw new Error(data.cartLinesRemove.userErrors[0].message);
  }
  return formatCart(data.cartLinesRemove.cart);
}

// Fetch an existing cart by id (e.g. on app restart, from saved storage).
export async function getCart(cartId) {
  const query = `
    query GetCart($cartId: ID!) {
      cart(id: $cartId) { ${CART_FIELDS} }
    }
  `;
  const data = await shopifyRequest(query, { cartId });
  return formatCart(data.cart);
}
