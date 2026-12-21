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

export function singular(word: string): string {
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
