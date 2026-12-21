/** The names a feature's files use, from its PascalCase plural name (`Customers`). */
export interface FeatureNames {
  /** `Customers` — the module folder and list names. */
  Feature: string
  /** `Customer` — one item (types, forms, detail). */
  Item: string
  /** `customers` */
  feature: string
  /** `customer` */
  item: string
  /** `customers` / `order-items` — the URL segment and permission prefix. */
  path: string
}

/** Singular words that end in `s` (`Status`, `OrderStatus`): kept as they are, and their `-es` plurals map back to them. */
const SINGULAR_S =
  /(?:Alias|Analysis|Atlas|Axis|Basis|Bias|Bonus|Bus|Campus|Canvas|Census|Corpus|Focus|Gas|Nexus|Radius|Status|Virus)$/

/** A PascalCase plural's singular (`Customers` → `Customer`); a singular name comes back unchanged. */
export function singular(word: string): string {
  if (SINGULAR_S.test(word)) return word
  const es = /es$/.test(word) ? word.slice(0, -2) : ''
  if (es && SINGULAR_S.test(es)) return es
  if (/ies$/.test(word)) return word.replace(/ies$/, 'y')
  if (/(ss|sh|ch|x|z)es$/.test(word)) return word.replace(/es$/, '')
  if (/s$/.test(word) && !/ss$/.test(word)) return word.slice(0, -1)
  return word
}

const lowerFirst = (word: string) => word[0].toLowerCase() + word.slice(1)

export function featureNames(feature: string): FeatureNames {
  if (!/^[A-Z][A-Za-z0-9]*$/.test(feature)) {
    throw new Error(
      `Feature must be PascalCase, e.g. Customers (got "${feature}")`,
    )
  }
  const Item = singular(feature)
  return {
    Feature: feature,
    Item: Item === feature ? `${feature}Item` : Item,
    feature: lowerFirst(feature),
    item: lowerFirst(Item === feature ? `${feature}Item` : Item),
    path: feature.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase(),
  }
}
