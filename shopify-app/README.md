# MyShopifyApp — Starter project

A React Native (Expo) starter app connected to your Shopify store via the
Storefront API. Includes Home, Collection, Product (PDP), Cart, Login, and
About/Terms screens.

## 1. Install dependencies

You need Node.js installed on your computer (download from nodejs.org if
you don't have it). Then, inside this project folder:

```
npm install
```

## 2. Connect your Shopify store

Open `src/api/config.js` and fill in two values:

- `SHOPIFY_DOMAIN` — your store's `.myshopify.com` address
- `STOREFRONT_ACCESS_TOKEN` — a Storefront API token (NOT your Admin API key)

To get the Storefront token:
1. Go to your Shopify Admin
2. Settings -> Apps and sales channels -> Develop apps
3. Create an app (or use an existing one)
4. Configure Storefront API scopes -> allow the product/cart/customer
   scopes you need
5. Install the app, then reveal the "Storefront API access token"

This token is safe to ship inside the app — it only allows storefront
actions (browsing, cart, customer login). Never put your Admin API key in
this app; that key can fully control your store and must stay on a secure
server only.

## 3. Run the app

```
npm start
```

This opens Expo's developer tools. From there you can:
- Press `i` to open in iOS Simulator (Mac only, needs Xcode installed)
- Press `a` to open in Android Emulator (needs Android Studio installed)
- Scan the QR code with the **Expo Go** app on your own phone — easiest
  way to test on a real device without any extra setup

## 4. What's included

| File | Purpose |
|---|---|
| `src/api/config.js` | Your Shopify domain + token go here |
| `src/api/client.js` | Shared GraphQL client for Storefront API |
| `src/api/products.js` | Queries for products and collections |
| `src/api/cart.js` | Cart create/update/remove + checkout URL |
| `src/context/CartContext.js` | Global cart state, used by any screen |
| `src/screens/HomeScreen.js` | Product grid |
| `src/screens/CollectionScreen.js` | Products within one collection |
| `src/screens/ProductScreen.js` | PDP — variant picker, add to cart |
| `src/screens/CartScreen.js` | Cart, quantity controls, checkout button |
| `src/screens/LoginScreen.js` | Customer login |
| `src/screens/AboutScreen.js` / `TermsScreen.js` | Static info pages |
| `src/navigation/RootNavigator.js` | Tab + stack navigation |

## 5. Checkout

Tapping "Checkout" in the Cart screen opens Shopify's own hosted checkout
in an in-app browser (`expo-web-browser`). This is the standard, supported
way to handle payment from a custom storefront app — it covers PCI
compliance, taxes, discount codes, Apple Pay, and Google Pay without you
building any of that yourself.

## 6. Next steps before going live

- Apply your Figma design system (colors, fonts, spacing) — this starter
  uses plain default styling so the logic is easy to follow
- Add a product detail image carousel (currently shows only the first image)
- Wire up customer account screens (order history, addresses) using the
  Shopify Customer Account API — check current Shopify docs, as this has
  been migrating to a newer OAuth-based flow
- Add app icons/splash screens in `assets/`
- Set up an Apple Developer account ($99/yr) and Google Play Developer
  account ($25 one-time) before submitting to the stores
