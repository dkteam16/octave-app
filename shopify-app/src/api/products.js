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
export async function getCollections(first = 10) {
  const query = `
    query GetCollections($first: Int!) {
      collections(first: $first) {
        edges {
          node {
            id
            title
            handle
            image {
              url
              altText
            }
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { first });
  return data.collections.edges.map((edge) => edge.node);
}

// ---- Collection page: products within one collection, by handle ----
export async function getCollectionByHandle(handle, first = 20) {
  const query = `
    query GetCollection($handle: String!, $first: Int!) {
      collectionByHandle(handle: $handle) {
        id
        title
        description
        products(first: $first) {
          edges {
            node {
              ${PRODUCT_CARD_FIELDS}
            }
          }
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { handle, first });
  if (!data.collectionByHandle) return null;
  return {
    ...data.collectionByHandle,
    products: data.collectionByHandle.products.edges.map((edge) => edge.node),
  };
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
