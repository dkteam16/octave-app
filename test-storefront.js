// // Run with: node test-collections.js
// // Tests the exact same "collections" query the app uses, to rule out
// // a scopes/permissions issue specific to collections access.

// const DOMAIN = 'octavenew.myshopify.com';
// const TOKEN = '45cdf3a1f0b39ed01486e5db24c4f0fd';
// const VERSION = '2026-04';

// const url = `https://${DOMAIN}/api/${VERSION}/graphql.json`;

// const query = `
//   query GetCollections($first: Int!) {
//     collections(first: $first) {
//       edges {
//         node {
//           id
//           title
//           handle
//         }
//       }
//     }
//   }
// `;

// fetch(url, {
//   method: 'POST',
//   headers: {
//     'X-Shopify-Storefront-Access-Token': TOKEN,
//     'Content-Type': 'application/json',
//   },
//   body: JSON.stringify({ query, variables: { first: 6 } }),
// })
//   .then(async (res) => {
//     console.log('HTTP status:', res.status);
//     const data = await res.json();
//     console.log(JSON.stringify(data, null, 2));
//   })
//   .catch((err) => console.error('Network error:', err));

// Run with: node test-collections.js

const DOMAIN = 'octavenew.myshopify.com';
const TOKEN = '45cdf3a1f0b39ed01486e5db24c4f0fd';
const VERSION = '2026-04';

const url = `https://${DOMAIN}/api/${VERSION}/graphql.json`;

const query = `
query GetCollection($handle: String!) {
  collection(handle: $handle) {
    id
    title
    handle

    products(first: 10) {
      filters {
        id
        label
        type

        values {
          id
          label
          count
          input
        }
      }

      nodes {
        id
        title
        handle
      }
    }
  }
}
`;

fetch(url, {
  method: 'POST',
  headers: {
    'X-Shopify-Storefront-Access-Token': TOKEN,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    query,
    variables: {
      handle: 'men', // Change to your collection handle
    },
  }),
})
  .then(async (res) => {
    console.log('HTTP status:', res.status);

    const data = await res.json();

    console.log(JSON.stringify(data, null, 2));
  })
  .catch((err) => console.error('Network error:', err));