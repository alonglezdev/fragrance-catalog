import { HttpTestingController, TestRequest } from '@angular/common/http/testing';

const maxRounds = 50;

const nextMacrotask = (): Promise<void> => new Promise((resolve) => setTimeout(resolve));

export async function waitForRequest(
  backend: HttpTestingController,
  url: string,
): Promise<TestRequest> {
  for (let round = 0; round < maxRounds; round++) {
    const [request] = backend.match(url);
    if (request) {
      return request;
    }
    await nextMacrotask();
  }
  throw new Error(`No request to ${url} was made.`);
}
