import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLoaderData,
} from "react-router";
import { AppProvider as PolarisAppProvider } from "@shopify/polaris";
import { AppProvider as ShopifyAppProvider } from "@shopify/shopify-app-react-router/react";
import { authenticate } from "./shopify.server";
import polarisStyles from "@shopify/polaris/build/esm/styles.css?url";

export const loader = async ({ request }) => {
  await authenticate.admin(request);
  return { apiKey: process.env.SHOPIFY_API_KEY || "" };
};

export function Layout({ children }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
        <link rel="stylesheet" href={polarisStyles} />
      </head>
      <body>
        {children}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  const { apiKey } = useLoaderData();
  
  return (
    <ShopifyAppProvider embedded apiKey={apiKey}>
      <PolarisAppProvider
        i18n={{
          Polaris: {
            Common: {
              checkbox: "checkbox",
            },
          },
        }}
      >
        <Outlet />
      </PolarisAppProvider>
    </ShopifyAppProvider>
  );
}