import { AngularNodeAppEngine, createNodeRequestHandler, isMainModule, writeResponseToNodeResponse } from '@angular/ssr/node';
import { ɵsetAngularAppEngineManifest } from '@angular/ssr';
import express from 'express';
import { request as httpRequest } from 'node:http';
import { request as httpsRequest } from 'node:https';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const serverDistFolder = dirname(fileURLToPath(import.meta.url));
const browserDistFolder = join(serverDistFolder, '../browser');
const backendOrigin = new URL(process.env['API_SERVER_ORIGIN'] ?? 'http://localhost:8080');
const allowedHosts = (process.env['SSR_ALLOWED_HOSTS'] ?? 'localhost,127.0.0.1')
  .split(',')
  .map((host) => host.trim())
  .filter(Boolean);
const server = express();
const angularApp = import(pathToFileURL(join(serverDistFolder, 'angular-app-engine-manifest.mjs')).href).then(
  (manifest) => {
    ɵsetAngularAppEngineManifest(manifest.default);
    return new AngularNodeAppEngine({ allowedHosts });
  },
);

server.use('/api', (request, response) => {
  const forward = backendOrigin.protocol === 'https:' ? httpsRequest : httpRequest;
  const upstream = forward(
    new URL(request.originalUrl, backendOrigin),
    {
      method: request.method,
      headers: { ...request.headers, host: backendOrigin.host },
    },
    (upstreamResponse) => {
      response.writeHead(upstreamResponse.statusCode ?? 502, upstreamResponse.headers);
      upstreamResponse.pipe(response);
    },
  );

  upstream.setTimeout(10_000, () => upstream.destroy(new Error('Backend request timed out')));
  upstream.on('error', () => {
    if (!response.headersSent) {
      response.status(502).json({ message: 'Backend unavailable' });
    } else {
      response.destroy();
    }
  });
  request.pipe(upstream);
});

server.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

server.use((request, response, next) => {
  angularApp
    .then((engine) => engine.handle(request))
    .then((result) => (result ? writeResponseToNodeResponse(result, response) : next()))
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  server.on('error', (error) => { throw error; });
  server.listen(port, () => console.log(`Node Express server listening on http://localhost:${port}`));
}

export const reqHandler = createNodeRequestHandler(server);
