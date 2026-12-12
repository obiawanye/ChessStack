const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') || '/api/v1';

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}.`;
    try {
      const body: unknown = await response.json();
      if (body && typeof body === 'object' && 'error' in body) {
        const apiError = body.error;
        if (typeof apiError === 'string') {
          message = apiError;
        } else if (
          apiError &&
          typeof apiError === 'object' &&
          'message' in apiError &&
          typeof apiError.message === 'string'
        ) {
          message = apiError.message;
        }
      }
    } catch (error) {
      console.warn('Unable to read an API error response.', error);
    }
    throw new Error(message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
