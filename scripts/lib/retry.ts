// fetch with retries, so a network blip or a busy API doesn't fail a release.
//
// By default a request is retried on a network error and on 408, 429 and
// 5xx, waiting 2 s, 4 s, 8 s between tries. A request that creates something
// once (a video upload, a comment) passes `once: true`: it is retried only
// when the server says it did not take it (429, 503), never on a dropped
// connection, which may have gone through and would post twice.
export type Retry = { attempts?: number; delayMs?: number; also?: number[]; once?: boolean };

const transient = (status: number) => status === 408 || status === 429 || status >= 500;
const refused = (status: number) => status === 429 || status === 503;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export const fetchRetry = async (url: string, init: RequestInit = {}, retry: Retry = {}): Promise<Response> => {
  const { attempts = 4, delayMs = 2000, also = [], once = false } = retry;
  const name = `${init.method ?? "GET"} ${url.split("?")[0]}`;
  for (let i = 1; ; i++) {
    try {
      const response = await fetch(url, init);
      const again = (once ? refused : transient)(response.status) || also.includes(response.status);
      if (response.ok || !again || i >= attempts) return response;
      console.log(`${name}: ${response.status}, trying again (${i}/${attempts - 1})`);
    } catch (error) {
      if (once || i >= attempts) throw error;
      console.log(`${name}: ${(error as Error).message}, trying again (${i}/${attempts - 1})`);
    }
    await sleep(delayMs * 2 ** (i - 1));
  }
};
