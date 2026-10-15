// Bindings this site reads from Cloudflare at runtime (see `env` in cloudflare:workers).
declare module 'cloudflare:workers' {
  export const env: {
    /** Workers Static Assets: the built site's static files. */
    ASSETS: { fetch(input: Request | URL | string): Promise<Response> };
  };
}
