import { GraphQLClient } from 'graphql-request';
import { STOREFRONT_API_URL, STOREFRONT_ACCESS_TOKEN } from './config';

// Single shared client used by every API call in the app.
export const shopifyClient = new GraphQLClient(STOREFRONT_API_URL, {
  headers: {
    'X-Shopify-Storefront-Access-Token': STOREFRONT_ACCESS_TOKEN,
    'Content-Type': 'application/json',
  },
});

// Small wrapper so every call site gets consistent error handling
// instead of repeating try/catch everywhere.
export async function shopifyRequest(query, variables = {}) {
  try {
    return await shopifyClient.request(query, variables);
  } catch (error) {
    console.error('Shopify API error:', error?.response?.errors || error.message);
    throw error;
  }
}
