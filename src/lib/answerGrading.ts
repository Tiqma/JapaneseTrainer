/** Normalize common typing differences without changing Japanese kana/kanji. */
export function normalizeAnswer(value: string) {
  return value.trim().normalize('NFKC').toLocaleLowerCase()
    .replace(/[ā]/g, 'aa').replace(/[ī]/g, 'ii').replace(/[ū]/g, 'uu').replace(/[ē]/g, 'ee').replace(/[ō]/g, 'ou')
    .replace(/[。、.!?？！，,\s]/g, '')
}

export function isAcceptedAnswer(value: string, answer: string, accepted: string[] = []) {
  const normalized = normalizeAnswer(value)
  return [answer, ...accepted].some((candidate) => normalizeAnswer(candidate) === normalized)
}
