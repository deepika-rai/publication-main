/**
 * bookToken.js
 *
 * Fetches an encrypted token for a given book ID from the backend.
 * The real numeric/UUID ID is never exposed in the browser URL —
 * only the opaque AES-GCM token returned here is used in navigation.
 */

import axios from "axios";

/**
 * Returns a URL-safe encrypted token for the given bookId.
 * Throws if the request fails.
 *
 * @param {string|number} bookId  - real database book ID
 * @returns {Promise<string>}      - encrypted token safe to put in a URL
 */
export async function getBookToken(bookId) {
  const { data } = await axios.get(`/api/book/token/${bookId}`);
  if (!data.success) throw new Error(data.message || "Could not get book token");
  return data.token;
}
