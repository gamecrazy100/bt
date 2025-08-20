import fetch from "node-fetch";

export async function handler(event, context) {
  try {
    // Humble Bundle (storefront JSON feed)
    const humbleRes = await fetch("https://www.humblebundle.com/api/v1/bundle/list");
    const humbleData = await humbleRes.json();

    // Fanatical (API for bundles)
    const fanaticalRes = await fetch("https://www.fanatical.com/api/v1/products/bundle?category=game_bundles");
    const fanaticalData = await fanaticalRes.json();

    // Transform the results into a common format
    const deals = [];

    if (humbleData?.results) {
      for (const bundle of humbleData.results) {
        deals.push({
          source: "HumbleBundle",
          title: bundle.human_name || bundle.name,
          link: `https://www.humblebundle.com/bundles/${bundle.slug}`,
          expires: bundle.end_date,
        });
      }
    }

    if (fanaticalData?.products) {
      for (const bundle of fanaticalData.products) {
        deals.push({
          source: "Fanatical",
          title: bundle.title,
          link: `https://www.fanatical.com/en/bundle/${bundle.slug}`,
          expires: bundle.end_date,
        });
      }
    }

    return {
      statusCode: 200,
      body: JSON.stringify(deals),
      headers: {
        "Content-Type": "application/json"
      }
    };

  } catch (err) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: err.message }),
    };
  }
}
