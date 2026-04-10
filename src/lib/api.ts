import type { ApiResult, Authority } from "./types";

const API_BASE_URL = "https://api.tipstaff.example.com/v1";

/**
 * Posts a new authority to the Tipstaff API.
 * Replace API_BASE_URL and auth headers with real values when integrating.
 */
export async function addAuthority(
  authority: Authority,
  token: string
): Promise<ApiResult<Authority>> {
  try {
    const response = await fetch(`${API_BASE_URL}/authorities`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(authority),
    });

    if (!response.ok) {
      return { error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const data = (await response.json()) as Authority;
    return { data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unknown error" };
  }
}

/**
 * Retrieves all saved authorities from the Tipstaff API.
 */
export async function getAuthorities(
  token: string
): Promise<ApiResult<Authority[]>> {
  try {
    const response = await fetch(`${API_BASE_URL}/authorities`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      return { error: `HTTP ${response.status}: ${response.statusText}` };
    }

    const data = (await response.json()) as Authority[];
    return { data };
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unknown error" };
  }
}
