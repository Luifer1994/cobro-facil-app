export const sameText = (typed, expected) =>
  String(typed ?? '').trim().toLowerCase() === String(expected ?? '').trim().toLowerCase()
