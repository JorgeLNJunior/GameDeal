import {
  createCuimpHttp,
  type CuimpDescriptorInput,
  type CuimpHttp,
} from "cuimp";
import { injectable } from "tsyringe";

import { createError, HttpService, RequestConfig } from "./http.service";
import { PinoLogger } from "./pino.logger";

const DESCRIPTORS: CuimpDescriptorInput[] = [
  // Chrome
  { browser: "chrome", version: "124", platform: "linux" },
  { browser: "chrome", version: "124", platform: "android" },
  { browser: "chrome", version: "124", platform: "windows" },
  { browser: "chrome", version: "131", platform: "linux" },
  { browser: "chrome", version: "131", platform: "android" },
  { browser: "chrome", version: "131", platform: "windows" },
  { browser: "chrome", version: "136", platform: "linux" },
  { browser: "chrome", version: "136", platform: "android" },
  { browser: "chrome", version: "136", platform: "windows" },
  { browser: "chrome", version: "142", platform: "linux" },
  { browser: "chrome", version: "142", platform: "android" },
  { browser: "chrome", version: "142", platform: "windows" },
  // Firefox
  { browser: "firefox", version: "133", platform: "linux" },
  { browser: "firefox", version: "133", platform: "android" },
  { browser: "firefox", version: "133", platform: "windows" },
  { browser: "firefox", version: "135", platform: "linux" },
  { browser: "firefox", version: "135", platform: "android" },
  { browser: "firefox", version: "135", platform: "windows" },
  { browser: "firefox", version: "145", platform: "linux" },
  { browser: "firefox", version: "145", platform: "android" },
  { browser: "firefox", version: "145", platform: "windows" },
  // Edge
  { browser: "edge", version: "101", platform: "linux" },
  { browser: "edge", version: "101", platform: "windows" },
  // Safari
  { browser: "safari", version: "184", platform: "macos" },
  { browser: "safari", version: "184", platform: "ios" },
  { browser: "safari", version: "260", platform: "macos" },
  { browser: "safari", version: "260", platform: "ios" },
];
function pickDescriptor(): CuimpDescriptorInput {
  return DESCRIPTORS[Math.floor(Math.random() * DESCRIPTORS.length)];
}

@injectable()
export class CuimpService implements HttpService {
  constructor(private readonly logger: PinoLogger) { }

  private createClient(): CuimpHttp {
    return createCuimpHttp({
      descriptor: pickDescriptor(),
    });
  }

  async get<Response>(url: string, config?: RequestConfig): Promise<Response> {
    const response = await this.createClient().get(url, {
      headers: {
        ...config?.headers,
      },
    });
    if (response.status >= 400) {
      throw createError(response.status, url);
    }

    if (typeof Response == "string") {
      return response.rawBody.toString() as Response;
    }
    return response.data as Response;
  }

  async post<Response>(
    url: string,
    body?: object,
    config?: RequestConfig,
  ): Promise<Response> {
    const response = await this.createClient().post(
      url,
      { ...body },
      {
        headers: {
          ...config?.headers,
        },
      },
    );
    if (response.status >= 400) {
      throw createError(response.status, url);
    }

    if (typeof Response == "string") {
      return response.rawBody.toString() as Response;
    }
    return response.data as Response;
  }
}
