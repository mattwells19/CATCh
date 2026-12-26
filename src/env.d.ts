/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

type Nullable<T> = { [K in keyof T]: T[K] | null };

type ISOYear = `${number}${number}${number}${number}`;
type ISOMonth = `${number}${number}`;
type ISODay = `${number}${number}`;
type ISOHours = `${number}${number}`;
type ISOMinutes = `${number}${number}`;
type ISOSeconds = `${number}${number}`;

/**
 * Represent a string like `2021-01-08`
 */
type ISODate = `${ISOYear}-${ISOMonth}-${ISODay}`;

/**
 * Represent a string like `14:42:34.678`
 */
type ISOTime = `${ISOHours}:${ISOMinutes}:${ISOSeconds}`;

type ISOTzOffset = `${ISOHours}:${ISOMinutes}`;

/**
 * Represent a string like `2021-01-08T14:42:34.678-05:00` (format: ISO 8601).
 *
 * It is not possible to type more precisely (list every possible values for months, hours etc) as
 * it would result in a warning from TypeScript:
 *   "Expression produces a union type that is too complex to represent. ts(2590)
 */
type ISOString = `${ISODate}T${ISOTime}-${ISOTzOffset}`;
