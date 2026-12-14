function timestampFor(value) {
  if (value == null || value === "") return null;

  const timestamp = new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

export function sortByCreatedAtDesc(items) {
  return items
    .map((item, index) => ({ item, index, timestamp: timestampFor(item.createdAt) }))
    .sort((left, right) => {
      if (left.timestamp == null && right.timestamp == null) return left.index - right.index;
      if (left.timestamp == null) return 1;
      if (right.timestamp == null) return -1;
      return right.timestamp - left.timestamp || left.index - right.index;
    })
    .map(({ item }) => item);
}
