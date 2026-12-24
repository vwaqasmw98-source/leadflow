
export type WebsiteTechnology =
  | "Shopify"
  | "WooCommerce"
  | "WordPress"
  | "Wix"
  | "Webflow"
  | "Squarespace"
  | "Custom"
  | "Unknown";

export type TechnologyDetection = {
  platform: WebsiteTechnology;
  confidence: "High" | "Medium" | "Low";
  evidence: string[];
};

export function detectWebsiteTechnology(
  html: string,
  headers: Record<string, string> = {}
): TechnologyDetection {
  const content = html.toLowerCase();
  const headerText = JSON.stringify(headers).toLowerCase();

  const evidence: string[] = [];

  // Shopify
  if (
    content.includes("cdn.shopify.com") ||
    content.includes("shopify.theme") ||
    content.includes("myshopify.com") ||
    content.includes("/cart.js")
  ) {
    evidence.push("Shopify platform markers detected");

    return {
      platform: "Shopify",
      confidence: "High",
      evidence,
    };
  }

  // WooCommerce
  if (
    content.includes("wp-content/plugins/woocommerce") ||
    content.includes("wc-ajax") ||
    content.includes("class=\"woocommerce\"") ||
    content.includes("woocommerce-page") ||
    content.includes("wc-block")
  ) {
    evidence.push("WooCommerce markers detected");

    return {
      platform: "WooCommerce",
      confidence: "High",
      evidence,
    };
  }

  // WordPress
  if (
    content.includes("wp-content") ||
    content.includes("wp-includes") ||
    content.includes("wp-json")
  ) {
    evidence.push("WordPress markers detected");

    return {
      platform: "WordPress",
      confidence: "High",
      evidence,
    };
  }

  // Wix
  if (
    content.includes("wixstatic.com") ||
    content.includes("x-wix") ||
    headerText.includes("wix")
  ) {
    evidence.push("Wix platform markers detected");

    return {
      platform: "Wix",
      confidence: "High",
      evidence,
    };
  }

  // Webflow
  if (
    content.includes("webflow.js") ||
    content.includes("data-wf-page")
  ) {
    evidence.push("Webflow markers detected");

    return {
      platform: "Webflow",
      confidence: "High",
      evidence,
    };
  }

  // Squarespace
  if (
    content.includes("squarespace") ||
    content.includes("static1.squarespace.com")
  ) {
    evidence.push("Squarespace markers detected");

    return {
      platform: "Squarespace",
      confidence: "High",
      evidence,
    };
  }

  return {
    platform: "Unknown",
    confidence: "Low",
    evidence: ["No reliable platform markers found"],
  };
}
