import { API_BASE_URL } from '../config/env';
import type { ApiErrorBody } from '../models/api.types';

export class HttpError extends Error {
  readonly status: number;
  readonly details?: unknown;

  constructor(status: number, message: string, details?: unknown) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.details = details;
  }
}

interface HttpRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  signal?: AbortSignal;
}

function buildUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}

function getAuthToken(): string | null {
  try {
    const storedToken = localStorage.getItem('token');
    if (storedToken && storedToken.trim()) {
      return storedToken.trim();
    }
  } catch {
    // Ignorar errores de acceso a localStorage si ocurren
  }

  const envToken = import.meta.env.VITE_API_TOKEN;
  if (typeof envToken === 'string' && envToken.trim()) {
    return envToken.trim();
  }

  return null;
}

function extractErrorMessage(body: unknown, status: number): string {
  if (typeof body === 'string' && body.trim()) {
    return body.trim();
  }

  if (body && typeof body === 'object') {
    const record = body as Record<string, unknown>;

    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message.trim();
    }
    if (typeof record.error === 'string' && record.error.trim()) {
      return record.error.trim();
    }
    if (record.error && typeof record.error === 'object') {
      const nested = record.error as Record<string, unknown>;
      if (typeof nested.message === 'string' && nested.message.trim()) {
        return nested.message.trim();
      }
    }
    if (Array.isArray(record.errors) && record.errors.length > 0) {
      return record.errors
        .map((item) =>
          typeof item === 'string'
            ? item
            : item && typeof item === 'object' && 'message' in item
              ? String((item as { message?: unknown }).message ?? '')
              : '',
        )
        .filter(Boolean)
        .join(' | ');
    }
  }

  return `La solicitud falló con el código HTTP ${status}.`;
}

export async function httpRequest<T>(
  path: string,
  options: HttpRequestOptions = {},
): Promise<T> {
  const { method = 'GET', body, signal } = options;

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  const token = getAuthToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path), {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw error;
    }
    throw new HttpError(
      0,
      'No se pudo conectar con el servidor. Verifica que la API esté encendida.',
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const rawText = await response.text();
  let parsedBody: unknown = null;

  if (rawText) {
    try {
      parsedBody = JSON.parse(rawText);
    } catch {
      if (!response.ok) {
        throw new HttpError(
          response.status,
          `Error HTTP ${response.status} al comunicarse con la API.`,
        );
      }
      throw new HttpError(
        response.status,
        'La respuesta del servidor no tiene formato JSON válido.',
      );
    }
  }

  if (!response.ok) {
    const errorObj = (parsedBody ?? {}) as ApiErrorBody;
    const message = extractErrorMessage(parsedBody, response.status);
    throw new HttpError(response.status, message, errorObj.details);
  }

  return parsedBody as T;
}