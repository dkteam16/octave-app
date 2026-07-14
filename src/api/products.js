import { shopifyRequest } from './client';

// Fields shared by every product card across Home / Collection / Cart
const PRODUCT_CARD_FIELDS = `
  id
  title
  handle
  description
  featuredImage {
    url
    altText
  }
  priceRange {
    minVariantPrice {
      amount
      currencyCode
    }
  }
`;

// ---- Home page: featured/all products ----
export async function getProducts(first = 20) {
  const query = `
    query GetProducts($first: Int!) {
      products(first: $first) {
        edges {
          node {
            ${PRODUCT_CARD_FIELDS}
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { first });
  return data.products.edges.map((edge) => edge.node);
}

// ---- Home page: list of collections to show as categories ----
// export async function getCollections(first = 10) {
//   const query = `
//     query GetCollections($first: Int!) {
//       collections(first: $first) {
//         edges {
//           node {
//             id
//             title
//             handle
//             image {
//               url
//               altText
//             }
//           }
//         }
//       }
//     }
//   `;
//   const data = await shopifyRequest(query, { first });
//   return data.collections.edges.map((edge) => edge.node);
// }
// export async function getCollections(first = 10) {
//   const query = `
//     query GetCollections($first: Int!) {
//       collections(first: $first) {
//         edges {
//           node {
//             id
//             title
//             handle
//             image {
//               url
//               altText
//             }
//             products(first: 1) {
//               edges {
//                 node {
//                   featuredImage {
//                     url
//                     altText
//                   }
//                 }
//               }
//             }
//           }
//         }
//       }
//     }
//   `;
//   const data = await shopifyRequest(query, { first });
//   return data.collections.edges.map((edge) => {
//     const node = edge.node;
//     const fallbackImage = node.products.edges[0]?.node.featuredImage || null;
//     return {
//       id: node.id,
//       title: node.title,
//       handle: node.handle,
//       image: node.image || fallbackImage,
//     };
//   });
// }


// Fixed home page collections — fetches exactly these 6 by handle,
// in this order, regardless of what other collections exist in the store.
const HOME_COLLECTION_HANDLES = [
  'all-clothing-women',
  'all-clothing-men',
  'juniors-boys-shirts',
  'juniors-t-shirts',
  'all-accessories-new',
  'shop-all-clearance',
];

// Override titles for home page display (Shopify collection names don't match)
const HOME_COLLECTION_TITLES = {
  'juniors-boys-shirts': 'Boys',
  'juniors-t-shirts': 'Girls',
};

export async function getCollections() {
  const query = `
    query GetCollectionByHandle($handle: String!) {
      collectionByHandle(handle: $handle) {
        id
        title
        handle
        image {
          url
          altText
        }
        products(first: 1) {
          edges {
            node {
              featuredImage {
                url
                altText
              }
            }
          }
        }
      }
    }
  `;

  // Fetch all 6 in parallel
  const results = await Promise.all(
    HOME_COLLECTION_HANDLES.map((handle) =>
      shopifyRequest(query, { handle })
    )
  );

  return results
    .map((data) => {
      const node = data.collectionByHandle;
      if (!node) return null;
      const fallbackImage = node.products.edges[0]?.node.featuredImage || null;
      return {
        id: node.id,
        title: HOME_COLLECTION_TITLES[node.handle] || node.title,
        handle: node.handle,
        image: node.image || fallbackImage,
      };
    })
    .filter(Boolean); // remove any that weren't found
}



export async function getCollectionByHandle(
  handle,
  first = 20,
  after = null,
  filters = [],
  sortKey = 'COLLECTION_DEFAULT',
  reverse = false
) {
  const query = `
    query GetCollection(
      $handle: String!,
      $first: Int!,
      $after: String,
      $filters: [ProductFilter!],
      $sortKey: ProductCollectionSortKeys,
      $reverse: Boolean
    ) {
      collection(handle: $handle) {
        id
        title
        description

        products(
          first: $first
          after: $after
          filters: $filters
          sortKey: $sortKey
          reverse: $reverse
        ) {
          pageInfo {
            hasNextPage
            endCursor
          }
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
            ${PRODUCT_CARD_FIELDS}
          }
        }
      }
    }
  `;

  const data = await shopifyRequest(query, {
    handle,
    first,
    after,
    filters,
    sortKey,
    reverse,
  });

  if (!data.collection) return null;

  return {
    ...data.collection,
    products: data.collection.products.nodes,
    pageInfo: data.collection.products.pageInfo,
    filters: data.collection.products.filters,
  };
}

// export async function getCollectionByHandle(
//   handle,
//   first = 20,
//   filters = []
// ) {
//   const query = `
//     query GetCollection(
//       $handle: String!,
//       $first: Int!,
//       $filters: [ProductFilter!]
//     ) {
//       collection(handle: $handle) {
//         id
//         title
//         description

//         products(
//           first: $first
//           filters: $filters
//         ) {
//           filters {
//             id
//             label
//             type
//             values {
//               id
//               label
//               count
//               input
//             }
//           }

//           nodes {
//             ${PRODUCT_CARD_FIELDS}
//           }
//         }
//       }
//     }
//   `;

//   const data = await shopifyRequest(query, {
//     handle,
//     first,
//     filters,
//   });

//   if (!data.collection) {
//     return null;
//   }

//   return {
//     ...data.collection,

//     // IMPORTANT
//     products: data.collection.products.nodes,

//     // IMPORTANT
//     filters: data.collection.products.filters,
//   };
// }

// ---- Mega menu: first N products in a collection for the thumbnail row ----
export async function getCollectionProducts(handle, first = 6) {
  const query = `
    query GetCollectionProducts($handle: String!, $first: Int!) {
      collectionByHandle(handle: $handle) {
        products(first: $first) {
          edges {
            node {
              id
              title
              handle
              featuredImage { url altText }
              priceRange {
                minVariantPrice { amount currencyCode }
              }
            }
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { handle, first });
  return data.collectionByHandle?.products.edges.map((e) => e.node) || [];
}

// ---- Search: text search across products ----
export async function searchProducts(searchTerm, first = 20) {
  const query = `
    query SearchProducts($query: String!, $first: Int!) {
      products(first: $first, query: $query) {
        edges {
          node {
            ${PRODUCT_CARD_FIELDS}
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { query: searchTerm, first });
  return data.products.edges.map((edge) => edge.node);
}

// ---- PDP: full product detail including variants/options, by handle ----
export async function getProductByHandle(handle) {
  const query = `
    query GetProduct($handle: String!) {
      productByHandle(handle: $handle) {
        id
        title
        description
        descriptionHtml
        images(first: 10) {
          edges {
            node {
              url
              altText
            }
          }
        }
        options {
          name
          values
        }
        variants(first: 50) {
          edges {
            node {
              id
              title
              availableForSale
              price {
                amount
                currencyCode
              }
              selectedOptions {
                name
                value
              }
            }
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { handle });
  if (!data.productByHandle) return null;
  return {
    ...data.productByHandle,
    images: data.productByHandle.images.edges.map((edge) => edge.node),
    variants: data.productByHandle.variants.edges.map((edge) => edge.node),
  };
}


// ---- Register a new customer ----
export async function registerCustomer({ firstName, lastName, email, password }) {
  const query = `
    mutation CustomerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer {
          id
          firstName
          lastName
          email
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const data = await shopifyRequest(query, {
    input: { firstName, lastName, email, password, acceptsMarketing: false },
  });
 
  if (data.customerCreate.customerUserErrors.length) {
    throw new Error(data.customerCreate.customerUserErrors[0].message);
  }
  return data.customerCreate.customer;
}
 
// ---- Login existing customer ----
export async function loginCustomer({ email, password }) {
  const query = `
    mutation CustomerLogin($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken {
          accessToken
          expiresAt
        }
        customerUserErrors {
          code
          field
          message
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { input: { email, password } });
 
  if (data.customerAccessTokenCreate.customerUserErrors.length) {
    throw new Error(data.customerAccessTokenCreate.customerUserErrors[0].message);
  }
  return data.customerAccessTokenCreate.customerAccessToken;
}
 
// ---- Fetch customer profile using their access token ----
export async function getCustomer(accessToken) {
  const query = `
    query GetCustomer($accessToken: String!) {
      customer(customerAccessToken: $accessToken) {
        id
        firstName
        lastName
        email
        phone
        orders(first: 5) {
          edges {
            node {
              id
              orderNumber
              totalPrice {
                amount
                currencyCode
              }
              processedAt
              fulfillmentStatus
              lineItems(first: 3) {
                edges {
                  node {
                    title
                    quantity
                  }
                }
              }
            }
          }
        }
        defaultAddress {
          address1
          address2
          city
          country
          zip
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { accessToken });
  return data.customer;
}
 
// ---- Logout: delete the access token from Shopify ----
export async function logoutCustomer(accessToken) {
  const query = `
    mutation CustomerLogout($accessToken: String!) {
      customerAccessTokenDelete(customerAccessToken: $accessToken) {
        deletedAccessToken
        userErrors {
          field
          message
        }
      }
    }
  `;
  await shopifyRequest(query, { accessToken });
}

export async function getSubCategoryMetadata(handles) {
  const query = `
    query GetCollectionMetadata($handle: String!) {
      collection(handle: $handle) {
        title
        metafields(identifiers: [
          {namespace: "custom", key: "multi_collection_image"},
          {namespace: "custom", key: "multi_collection_name"}
        ]) {
          key
          value
          reference {
            ... on MediaImage {
              image {
                url
              }
            }
            ... on GenericFile {
              url
            }
          }
        }
        products(first: 1) {
          nodes {
            featuredImage {
              url
            }
          }
        }
      }
    }
  `;
  
  try {
    const results = await Promise.all(
      handles.map(async (handle) => {
        try {
          const res = await shopifyRequest(query, { handle });
          const col = res?.collection;
          if (!col) return { handle, title: null, imageUrl: null };

          const metafields = col.metafields || [];
          const imageMetafield = metafields.find(m => m && m.key === 'multi_collection_image');
          const nameMetafield = metafields.find(m => m && m.key === 'multi_collection_name');

          let displayName = null;
          if (nameMetafield && nameMetafield.value) {
            try {
              const parsed = JSON.parse(nameMetafield.value);
              displayName = Array.isArray(parsed) ? parsed[0] : parsed;
            } catch (e) {
              displayName = nameMetafield.value;
            }
          }

          const metaImageUrl = imageMetafield?.reference?.image?.url || imageMetafield?.reference?.url || null;
          const productImageUrl = col.products?.nodes[0]?.featuredImage?.url || null;

          return {
            handle,
            title: displayName || col.title,
            imageUrl: metaImageUrl || productImageUrl || null,
          };
        } catch (e) {
          console.warn(`Error loading metadata for subcategory ${handle}:`, e);
          return { handle, title: null, imageUrl: null };
        }
      })
    );
    return results.reduce((acc, curr) => {
      acc[curr.handle] = {
        title: curr.title,
        imageUrl: curr.imageUrl,
      };
      return acc;
    }, {});
  } catch (err) {
    console.log('Error fetching subcategory metadata:', err);
    return {};
  }
}

