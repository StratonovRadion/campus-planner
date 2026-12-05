import { ApiErrorResponse } from '../types/auth';

export const API_BASE_URL = (
  process.env.EXPO_PUBLIC_API_URL || 'https://campus-api.mkseva.workers.dev'
).replace(/\/+$/, '');

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export async function parseApiErrorMessage(
  response: Response,
  fallbackMessage: string
): Promise<string> {
  try {
    const data: unknown = await response.json();
    if (
      data &&
      typeof data === 'object' &&
      'error' in data &&
      typeof (data as ApiErrorResponse).error === 'string' &&
      (data as ApiErrorResponse).error.trim().length > 0
    ) {
      return (data as ApiErrorResponse).error;
    }
  } catch {
    // Игнорируем ошибку парсинга, если ответ не содержит корректного JSON
  }

  return fallbackMessage;
}

/**
 * Общий помощник для защищённых запросов к API.
 * Добавляет заголовок Authorization: Bearer <token> и сообщает вызывающему коду
 * HTTP-статус ответа через возвращённый объект Response.
 */
export async function authorizedFetch(
  path: string,
  token: string,
  init: RequestInit = {}
): Promise<Response> {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const headers = new Headers(init.headers);

  headers.set('Authorization', `Bearer ${token}`);
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json');
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  try {
    return await fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...init,
      headers,
    });
  } catch {
    throw new Error('Не удалось подключиться к серверу. Проверьте интернет-соединение.');
  }
}

/**
 * Выполняет защищённый запрос, проверяет response.ok и выбрасывает ApiError со статусом,
 * не завершая сессию при любой ошибке (обработка 401 выполняется вызывающим кодом).
 */
export async function authorizedRequest<T>(
  path: string,
  token: string,
  init: RequestInit = {},
  fallbackError = 'Не удалось выполнить запрос к серверу.'
): Promise<T> {
  const response = await authorizedFetch(path, token, init);

  if (!response.ok) {
    const defaultMsg =
      response.status === 401
        ? 'Сессия истекла или недействительна.'
        : response.status === 404
          ? 'Запись не найдена.'
          : response.status >= 500
            ? 'Внутренняя ошибка сервера. Попробуйте позже.'
            : fallbackError;

    const message = await parseApiErrorMessage(response, defaultMsg);
    throw new ApiError(message, response.status);
  }

  // Ответ 204 No Content не содержит тела
  if (response.status === 204) {
    return undefined as T;
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new Error('Сервер вернул ответ в некорректном формате.');
  }
}
