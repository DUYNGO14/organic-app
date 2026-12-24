export function searchText(value: string) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLocaleLowerCase("vi-VN").trim().replace(/\s+/g, " ");
}

export function matchesSearch(text: string, query: string) {
  const value = searchText(text);
  return searchText(query).split(" ").every((token) => value.includes(token));
}
