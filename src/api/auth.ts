import { LoginInput, LoginResponse, User, UserResponse } from '../types/auth';
import {
  API_BASE_URL,
  ApiError,
  authorizedFetch,
  parseApiErrorMessage,
} from './client';

export async function signIn(credentials: LoginInput): Promise<LoginResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        login: credentials.login.trim(),
        password: credentials.password,
      }),
    });
  } catch {
    throw new Error('Не удалось подключиться к серверу. Проверьте интернет-соединение.');
  }

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? 'Неверный логин или пароль.'
        : response.status >= 500
          ? 'Внутренняя ошибка сервера. Попробуйте позже.'
          : 'Не удалось выполнить вход. Проверьте введённые данные.';
    const message = await parseApiErrorMessage(response, fallback);
    throw new ApiError(message, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Сервер вернул некорректный ответ при авторизации.');
  }

  if (
    !data ||
    typeof data !== 'object' ||
    typeof (data as LoginResponse).accessToken !== 'string' ||
    !(data as LoginResponse).user
  ) {
    throw new Error('Сервер вернул некорректный ответ при авторизации.');
  }

  return data as LoginResponse;
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await authorizedFetch('/auth/me', token, {
    method: 'GET',
  });

  if (!response.ok) {
    const fallback =
      response.status === 401
        ? 'Сессия истекла или недействительна.'
        : 'Не удалось получить данные профиля.';
    const message = await parseApiErrorMessage(response, fallback);
    throw new ApiError(message, response.status);
  }

  let data: unknown;
  try {
    data = await response.json();
  } catch {
    throw new Error('Сервер вернул некорректные данные пользователя.');
  }

  if (!data || typeof data !== 'object' || !(data as UserResponse).user) {
    throw new Error('Сервер вернул некорректные данные пользователя.');
  }

  return (data as UserResponse).user;
}

export { authorizedFetch, ApiError };
