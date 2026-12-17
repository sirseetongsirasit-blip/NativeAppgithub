import type {
  ApiErrorResponse,
  ApiItemResponse,
  ApiListResponse,
  Category,
  FetchProductsParams,
  Product,
} from '../types/book';

const REQUEST_TIMEOUT_MS = 10_000;

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === 'AbortError';
}

function createAbortError(): Error {
  const err = new Error('Request aborted');
  err.name = 'AbortError';
  return err;
}

function getDebugBaseUrlLabel(): string {
  const rawUrl = process.env.EXPO_PUBLIC_API_URL;
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    return '(ไม่ได้ตั้งค่า)';
  }
  return rawUrl.trim().replace(/\/+$/, '');
}

function withDevDebugInfo(userMessage: string, errorKind: string): string {
  if (!__DEV__) {
    return userMessage;
  }
  return `${userMessage}\n\n[DEV] ประเภท: ${errorKind}\n[DEV] API URL: ${getDebugBaseUrlLabel()}`;
}

function getApiBaseUrl(): string {
  const rawUrl = process.env.EXPO_PUBLIC_API_URL;
  if (typeof rawUrl !== 'string' || rawUrl.trim() === '') {
    throw new Error(
      withDevDebugInfo(
        'ยังไม่ได้ตั้งค่า EXPO_PUBLIC_API_URL ใน frontend/.env',
        'Config Error',
      ),
    );
  }
  return rawUrl.trim().replace(/\/+$/, '');
}

function extractErrorMessage(payload: unknown, fallback: string): string {
  if (
    typeof payload === 'object' &&
    payload !== null &&
    'error' in payload &&
    typeof (payload as ApiErrorResponse).error === 'string'
  ) {
    return (payload as ApiErrorResponse).error;
  }
  return fallback;
}

async function requestJson<T>(
  path: string,
  externalSignal?: AbortSignal,
): Promise<T> {
  if (externalSignal?.aborted) {
    throw createAbortError();
  }

  const baseUrl = getApiBaseUrl();
  const controller = new AbortController();
  let timedOut = false;

  const timeoutId = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onExternalAbort = (): void => {
    controller.abort();
  };

  if (externalSignal) {
    externalSignal.addEventListener('abort', onExternalAbort);
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    let payload: unknown = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (!response.ok) {
      throw new ApiError(
        response.status,
        withDevDebugInfo(
          extractErrorMessage(
            payload,
            `Request failed with status ${response.status}`,
          ),
          `HTTP ${response.status}`,
        ),
      );
    }

    return payload as T;
  } catch (err) {
    if (timedOut) {
      throw new Error(
        withDevDebugInfo(
          'การเชื่อมต่อหมดเวลา (เกิน 10 วินาที) กรุณาลองใหม่อีกครั้ง',
          'Timeout',
        ),
      );
    }
    if (externalSignal?.aborted || isAbortError(err)) {
      throw createAbortError();
    }
    if (err instanceof ApiError) {
      throw err;
    }
    throw new Error(
      withDevDebugInfo(
        'ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณาตรวจสอบเครือข่ายหรือค่า EXPO_PUBLIC_API_URL',
        'Network Error',
      ),
    );
  } finally {
    clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function fetchCategories(
  signal?: AbortSignal,
): Promise<Category[]> {
  const result = await requestJson<ApiListResponse<Category>>(
    '/api/categories',
    signal,
  );
  return result.data;
}

export async function fetchProducts(
  params?: FetchProductsParams,
): Promise<Product[]> {
  const queryParts: string[] = [];

  const trimmedQ = params?.q?.trim();
  if (trimmedQ) {
    queryParts.push(`q=${encodeURIComponent(trimmedQ)}`);
  }

  if (
    params?.categoryId !== undefined &&
    params.categoryId !== null
  ) {
    queryParts.push(
      `category_id=${encodeURIComponent(String(params.categoryId))}`,
    );
  }

  const queryString = queryParts.length > 0 ? `?${queryParts.join('&')}` : '';
  const result = await requestJson<ApiListResponse<Product>>(
    `/api/products${queryString}`,
    params?.signal,
  );
  return result.data;
}

export async function fetchProductById(
  id: number,
  signal?: AbortSignal,
): Promise<Product> {
  const result = await requestJson<ApiItemResponse<Product>>(
    `/api/products/${encodeURIComponent(String(id))}`,
    signal,
  );
  return result.data;
}
