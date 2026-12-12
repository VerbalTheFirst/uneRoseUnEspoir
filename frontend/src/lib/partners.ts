/**
 * Partners of the latest edition, as entered in Strapi. Empty when Strapi is
 * offline or has none.
 */
export async function getPartners(): Promise<any[]> {
  // Direct fetch with deep populate for partenaires.logo (nested component media)
  const strapiUrl = import.meta.env.STRAPI_URL || 'http://localhost:1337';
  try {
    const res = await fetch(
      `${strapiUrl}/api/editions?sort=annee:desc&pagination[limit]=1&populate[partenaires][populate][logo]=true`,
    );
    const json = await res.json();
    return json.data?.[0]?.partenaires ?? [];
  } catch (error) {
    console.error('Edition fetch error:', error);
    return [];
  }
}
