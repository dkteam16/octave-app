// ====================================================================
// SHOPIFY STORE CONFIG
// ====================================================================
// Fill in these two values from your Shopify Admin:
//
// 1. SHOPIFY_DOMAIN
//    Your store's .myshopify.com domain, e.g. "my-store.myshopify.com"
//
// 2. STOREFRONT_ACCESS_TOKEN
//    This is NOT your Admin API key. Generate a separate Storefront
//    API token here:
//      Shopify Admin -> Settings -> Apps and sales channels
//      -> Develop apps -> Create an app -> Configure Storefront API
//      scopes -> Install app -> reveal "Storefront API access token"
//
//    The Storefront token is safe to ship inside a mobile app — it
//    only allows storefront-safe actions (browse products, manage a
//    cart, customer login/signup). It cannot edit your store.
//
//    NEVER put your Admin API key/secret in this app. That key has
//    full read/write access to your store and must stay only on a
//    secure server, never inside a mobile app binary.
// ====================================================================

export const SHOPIFY_DOMAIN = 'octavenew.myshopify.com';
export const STOREFRONT_ACCESS_TOKEN = '45cdf3a1f0b39ed01486e5db24c4f0fd';

// Storefront API version - update periodically, see:
// https://shopify.dev/docs/api/storefront
export const STOREFRONT_API_VERSION = '2026-04';

export const STOREFRONT_API_URL = `https://${SHOPIFY_DOMAIN}/api/${STOREFRONT_API_VERSION}/graphql.json`;
