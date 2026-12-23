let favoriteIds: number[] = [25];

export function getFavoriteIds(): number[] {
  return [...favoriteIds];
}

export function addFavoriteId(id: number) {
  if (!Number.isNaN(id) && !favoriteIds.includes(id)) {
    favoriteIds.push(id);
  }
}

export function removeFavoriteId(id: number) {
  if (!Number.isNaN(id)) {
    favoriteIds = favoriteIds.filter((item) => item !== id);
  }
}