import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID, REQUEST } from '@angular/core';
import { environment } from '../../environments/environment';

function cookieValue(cookieHeader: string | null, name: string): string | undefined {
  return cookieHeader
    ?.split(';')
    .map((cookie) => cookie.trim())
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.slice(name.length + 1);
}

export const apiCredentialsInterceptor: HttpInterceptorFn = (request, next) => {
  if (!request.url.startsWith(environment.apiBaseUrl)) return next(request);

  const platformId = inject(PLATFORM_ID);
  const document = inject(DOCUMENT);
  const serverRequest = inject(REQUEST, { optional: true });
  const browser = isPlatformBrowser(platformId);
  const cookieHeader = browser ? document.cookie : (serverRequest?.headers.get('cookie') ?? null);
  const xsrfToken = cookieValue(cookieHeader, 'XSRF-TOKEN');
  const url = !browser && serverRequest ? new URL(request.url, serverRequest.url).toString() : request.url;
  const headers: Record<string, string> = {};
  if (xsrfToken) headers['X-XSRF-TOKEN'] = decodeURIComponent(xsrfToken);
  if (!browser && cookieHeader) headers['Cookie'] = cookieHeader;

  return next(
    request.clone({
      url,
      withCredentials: true,
      ...(Object.keys(headers).length ? { setHeaders: headers } : {}),
    }),
  );
};
