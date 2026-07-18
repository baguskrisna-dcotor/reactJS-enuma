const assetModules = import.meta.glob('../assets/*.{png,jpg,jpeg,webp,gif,svg}', {
  eager: true,
  import: 'default',
})

const assetLookup = Object.fromEntries(
  Object.entries(assetModules).map(([path, url]) => {
    const fileName = path.split('/').pop()
    return [fileName, url]
  }),
)

const normalizeKey = (value) =>
  value
    .split('/')
    .pop()
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .replace(/(.)\1+/g, '$1')

export function assetUrl(value) {
  if (!value) return ''

  const fileName = value.split('/').pop()
  const exact = assetLookup[fileName]
  if (exact) return exact

  const normalizedValue = normalizeKey(value)
  const matchedEntry = Object.entries(assetLookup).find(([key]) => normalizeKey(key) === normalizedValue)

  return matchedEntry?.[1] ?? `/${value}`
}
