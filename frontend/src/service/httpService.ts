const BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data: T;
  errors?: Array<
    { msg?: string; message?: string; path?: string } | string | null
  >;
  meta?: any;
}

interface RequestOptions {
  headers?: Record<string, string>;
}

class HttpService {
  private getReadableErrorMessage<T = any>(
    data: ApiResponse<T>
  ): string {
    const fallback = data?.message || "Request failed";

    // No errors array
    if (!Array.isArray(data?.errors) || data.errors.length === 0) {
      return fallback;
    }

    const firstError = data.errors[0];

    // Handle string error
    if (typeof firstError === "string") {
      return `${fallback}: ${firstError}`;
    }

    // Handle null/undefined/non-object
    if (!firstError || typeof firstError !== "object") {
      return fallback;
    }

    // Safe access
    const field = firstError?.path
      ? `${firstError.path} `
      : "";

    const detail =
      firstError?.msg ||
      firstError?.message;

    return detail
      ? `${fallback}: ${field}${detail}`
      : fallback;
  }

  private buildUrl(endPoint: string): string {
    const normalizedBase = BASE_URL.replace(/\/+$/, "");

    const normalizedEndpoint = endPoint.startsWith("/")
      ? endPoint
      : `/${endPoint}`;

    return `${normalizedBase}${normalizedEndpoint}`;
  }

  private async parseResponse<T = any>(
    response: Response
  ): Promise<ApiResponse<T>> {
    const contentType =
      response.headers.get("content-type") || "";

    if (contentType.includes("application/json")) {
      return (await response.json()) as ApiResponse<T>;
    }

    const text = await response.text();

    throw new Error(
      `Expected JSON response but got ${
        contentType || "unknown content type"
      }. ` +
        `Check NEXT_PUBLIC_API_URL (${BASE_URL}) and backend availability. ` +
        `Response preview: ${text.slice(0, 120)}`
    );
  }

  private getAuthHeaders(): Record<string, string> {
    const token = localStorage.getItem("token");

    return {
      "Content-Type": "application/json",
      ...(token && {
        Authorization: `Bearer ${token}`,
      }),
    };
  }

  private getHeaders(
    auth: boolean = true
  ): Record<string, string> {
    if (auth) {
      return this.getAuthHeaders();
    }

    return {
      "Content-Type": "application/json",
    };
  }

  private async makeRequest<T = any>(
    endPoint: string,
    method: string,
    body?: any,
    auth: boolean = true,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    try {
      const url = this.buildUrl(endPoint);

      const headers = {
        ...this.getHeaders(auth),
        ...options?.headers,
      };

      const config: RequestInit = {
        method,
        headers,
        ...(body && {
          body: JSON.stringify(body),
        }),
      };

      const response = await fetch(url, config);

      const data: ApiResponse<T> =
        await this.parseResponse<T>(response);

      if (!response.ok) {
        throw new Error(
          this.getReadableErrorMessage(data) ||
            `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return data;
    } catch (error: any) {
      console.error(
        `API Error [${method} ${endPoint}]:`,
        error
      );

      console.error("FULL ERROR:", error);

      // Helpful backend debugging
      if (error?.response) {
        console.error(
          "ERROR RESPONSE:",
          error.response
        );
      }

      throw error;
    }
  }

  // =========================
  // AUTH REQUESTS
  // =========================

  async getWithAuth<T = any>(
    endPoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "GET",
      null,
      true,
      options
    );
  }

  async postWithAuth<T = any>(
    endPoint: string,
    body: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "POST",
      body,
      true,
      options
    );
  }

  async putWithAuth<T = any>(
    endPoint: string,
    body: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "PUT",
      body,
      true,
      options
    );
  }

  async deleteWithAuth<T = any>(
    endPoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "DELETE",
      null,
      true,
      options
    );
  }

  // =========================
  // PUBLIC REQUESTS
  // =========================

  async postWithoutAuth<T = any>(
    endPoint: string,
    body: any,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "POST",
      body,
      false,
      options
    );
  }

  async getWithoutAuth<T = any>(
    endPoint: string,
    options?: RequestOptions
  ): Promise<ApiResponse<T>> {
    return this.makeRequest<T>(
      endPoint,
      "GET",
      null,
      false,
      options
    );
  }
}

// Export singleton instance
export const httpService = new HttpService();

// Bind methods
export const getWithAuth =
  httpService.getWithAuth.bind(httpService);

export const postWithAuth =
  httpService.postWithAuth.bind(httpService);

export const putWithAuth =
  httpService.putWithAuth.bind(httpService);

export const deleteWithAuth =
  httpService.deleteWithAuth.bind(httpService);

export const postWithoutAuth =
  httpService.postWithoutAuth.bind(httpService);

export const getWithoutAuth =
  httpService.getWithoutAuth.bind(httpService);