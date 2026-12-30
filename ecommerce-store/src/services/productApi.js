const API_BASE_URL = 'https://fakestoreapi.com';

function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const id = raw.id;
  const price = Number(raw.price);
  if (id === undefined || id === null || !Number.isFinite(price)) {
    return null;
  }

  return {
    id,
    title: String(raw.title ?? 'Untitled Piece').trim(),
    price,
    description: String(raw.description ?? '').trim(),
    category: String(raw.category ?? '').trim().toLowerCase(),
    image: String(raw.image ?? '').trim(),
    rating: {
      rate: Number(raw.rating?.rate) || 0,
      count: Number(raw.rating?.count) || 0,
    },
  };
}

/**
 * Fetches live product catalog data from FakeStoreAPI.
 * Intentionally provides no static mock fallback so error/retry UX is authentic.
 */
export async function fetchProducts({ signal } = {}) {
  let response;

  try {
    response = await fetch(`${API_BASE_URL}/products`, {
      signal,
      headers: {
        Accept: 'application/json',
      },
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw err;
    }
    throw new Error(
      'Unable to reach the catalog service. Please check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    throw new Error(
      `Catalog service responded with status ${response.status}. Please try again shortly.`
    );
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('Received an invalid response while loading the catalog.');
  }

  if (!Array.isArray(data)) {
    throw new Error('Catalog data format was unexpected. Please try again.');
  }

  const normalized = data.map(normalizeProduct).filter(Boolean);
  if (normalized.length === 0) {
    throw new Error('No products were returned by the catalog service.');
  }

  return normalized;
}
