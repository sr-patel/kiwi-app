export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/^#+/, '')
    .toLocaleLowerCase()
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isFileNameMatch(fileName: string, query: string): boolean {
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  return normalizeSearchText(fileName).includes(normalizedQuery);
}

type RankedTag = { tag: string; count: number };

function getTagScore(tag: string, query: string): number | null {
  const normalizedTag = normalizeSearchText(tag);
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return 0;
  if (normalizedTag === normalizedQuery) return 0;
  if (normalizedTag.startsWith(normalizedQuery)) return 10 + normalizedTag.length;

  const words = normalizedTag.split(' ');
  const wordPrefix = words.findIndex((word) => word.startsWith(normalizedQuery));
  if (wordPrefix >= 0) return 30 + wordPrefix;

  const queryTokens = normalizedQuery.split(' ').filter(Boolean);
  if (queryTokens.every((token) => normalizedTag.includes(token))) {
    return 50 + queryTokens.reduce((score, token) => score + normalizedTag.indexOf(token), 0);
  }

  const substringIndex = normalizedTag.indexOf(normalizedQuery);
  if (substringIndex >= 0) return 100 + substringIndex;

  // A restrained subsequence match catches short searches such as "ntr" for
  // "nature" without allowing a single character to match every tag.
  if (normalizedQuery.length >= 3) {
    let queryIndex = 0;
    let gaps = 0;
    let previousMatch = -1;
    for (let tagIndex = 0; tagIndex < normalizedTag.length; tagIndex += 1) {
      if (normalizedTag[tagIndex] === normalizedQuery[queryIndex]) {
        if (previousMatch >= 0) gaps += tagIndex - previousMatch - 1;
        previousMatch = tagIndex;
        queryIndex += 1;
        if (queryIndex === normalizedQuery.length) return 200 + gaps;
      }
    }
  }

  return null;
}

export function rankTags(tags: RankedTag[], query: string, limit?: number): RankedTag[] {
  const ranked = tags
    .map((item) => ({ item, score: getTagScore(item.tag, query) }))
    .filter((entry): entry is { item: RankedTag; score: number } => entry.score !== null)
    .sort(
      (a, b) =>
        a.score - b.score ||
        b.item.count - a.item.count ||
        a.item.tag.localeCompare(b.item.tag, undefined, { sensitivity: 'base' }),
    )
    .map(({ item }) => item);

  return limit === undefined ? ranked : ranked.slice(0, limit);
}
