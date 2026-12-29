// Sanitizes untrusted on-chain token metadata by stripping hidden Unicode
// bidirectional/control characters and allowing clickable links only for https:// URLs.

import { isSafeHttpsUrl } from "@/lib/solana/validation";

const BIDI_AND_CONTROL_RE =
  /[\u0000-\u001F\u007F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;

export function stripUnsafeUnicodeChars(input: string): string {
  return input.replace(BIDI_AND_CONTROL_RE, "");
}

export function sanitizeMetadataText(input: string): string {
  return stripUnsafeUnicodeChars(input).trim();
}

export function sanitizeMetadataLink(input: string): string | null {
  const cleaned = sanitizeMetadataText(input);
  if (!cleaned) return null;
  return isSafeHttpsUrl(cleaned) ? cleaned : null;
}

export interface SanitizedMetadataField {
  key: string;
  value: string;
  safeHref: string | null;
}

export function sanitizeMetadataField(
  key: string,
  value: string,
): SanitizedMetadataField {
  const cleanKey = sanitizeMetadataText(key);
  const cleanValue = sanitizeMetadataText(value);
  return {
    key: cleanKey,
    value: cleanValue,
    safeHref: sanitizeMetadataLink(cleanValue),
  };
}

export interface SanitizedTokenMetadata {
  name: string;
  symbol: string;
  uri: string;
  safeUriHref: string | null;
  additionalMetadata: SanitizedMetadataField[];
}

export function sanitizeTokenMetadata(input: {
  name: string;
  symbol: string;
  uri: string;
  additionalMetadata: ReadonlyArray<readonly [string, string]>;
}): SanitizedTokenMetadata {
  const cleanUri = sanitizeMetadataText(input.uri);

  return {
    name: sanitizeMetadataText(input.name),
    symbol: sanitizeMetadataText(input.symbol),
    uri: cleanUri,
    safeUriHref: sanitizeMetadataLink(cleanUri),
    additionalMetadata: input.additionalMetadata.map(([k, v]) =>
      sanitizeMetadataField(k, v),
    ),
  };
}
