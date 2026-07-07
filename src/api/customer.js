import { shopifyRequest } from './client';

export async function registerCustomer({ firstName, lastName, email, password }) {
  const query = `
    mutation CustomerCreate($input: CustomerCreateInput!) {
      customerCreate(input: $input) {
        customer { id firstName lastName email }
        customerUserErrors { code field message }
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

export async function loginCustomer({ email, password }) {
  const query = `
    mutation CustomerLogin($input: CustomerAccessTokenCreateInput!) {
      customerAccessTokenCreate(input: $input) {
        customerAccessToken { accessToken expiresAt }
        customerUserErrors { code field message }
      }
    }
  `;
  const data = await shopifyRequest(query, { input: { email, password } });
  if (data.customerAccessTokenCreate.customerUserErrors.length) {
    throw new Error(data.customerAccessTokenCreate.customerUserErrors[0].message);
  }
  return data.customerAccessTokenCreate.customerAccessToken;
}

export async function getCustomer(accessToken) {
  const query = `
    query GetCustomer($accessToken: String!) {
      customer(customerAccessToken: $accessToken) {
        id firstName lastName email phone
        orders(first: 5) {
          edges {
            node {
              id orderNumber
              totalPrice { amount currencyCode }
              processedAt fulfillmentStatus
              lineItems(first: 3) {
                edges { node { title quantity } }
              }
            }
          }
        }
        defaultAddress {
          address1 address2 city country zip
        }
      }
    }
  `;
  const data = await shopifyRequest(query, { accessToken });
  return data.customer;
}

export async function logoutCustomer(accessToken) {
  const query = `
    mutation CustomerLogout($accessToken: String!) {
      customerAccessTokenDelete(customerAccessToken: $accessToken) {
        deletedAccessToken
        userErrors { field message }
      }
    }
  `;
  await shopifyRequest(query, { accessToken });
}
