import { z } from 'zod';

const isHttpUrl = (value: string) => {
  try {
    const { protocol } = new URL(value);
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

/** An absolute http(s) URL. Rejects javascript:, data: and other schemes. */
export const httpUrl = z.string().trim().max(2048).refine(isHttpUrl, 'Use a full http:// or https:// URL.');

/** Optional http(s) URL; an empty string means "not set". */
export const optionalHttpUrl = httpUrl.optional().or(z.literal(''));

/** An image source: an http(s) URL or a site-relative path such as /images/dg.png. */
export const imageSource = z
  .string()
  .trim()
  .min(1)
  .max(1200)
  .refine((value) => isHttpUrl(value) || /^\/(?!\/)[\w\-./]+$/.test(value), 'Use an http(s) URL or a path starting with /.');

/** Accepts real booleans and the strings "true"/"false" (form data). Unlike z.coerce.boolean, "false" stays false. */
export const booleanish = z.union([z.boolean(), z.enum(['true', 'false']).transform((value) => value === 'true')]);
