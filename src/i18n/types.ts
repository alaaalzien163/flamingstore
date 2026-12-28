/**
 * Widens literal string values in a dictionary object so the English
 * translation can use different strings while keeping the exact same shape as
 * the Arabic source of truth.
 */
export type WidenDictionary<T> = T extends string
  ? string
  : T extends number
    ? number
    : T extends boolean
      ? boolean
      : T extends readonly (infer Item)[]
        ? readonly WidenDictionary<Item>[]
        : { readonly [Key in keyof T]: WidenDictionary<T[Key]> };

export type LocaleDictionary<T> = {
  readonly ar: T;
  readonly en: WidenDictionary<T>;
};

export type NormalizedLocaleDictionary<T> = Readonly<
  Record<'ar' | 'en', WidenDictionary<T>>
>;

export function defineLocaleDictionary<const T extends Record<string, unknown>>(
  dictionary: LocaleDictionary<T>,
): NormalizedLocaleDictionary<T> {
  return dictionary as unknown as NormalizedLocaleDictionary<T>;
}
