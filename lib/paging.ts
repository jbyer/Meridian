export const PAGE_SIZES = [10, 25, 50] as const;
export const DEFAULT_PAGE_SIZE = 10;

/** Reads ?page and ?per safely; the page is clamped once the total is known. */
export function readPaging(params: { page?: string; per?: string }) {
  const per = PAGE_SIZES.find((n) => String(n) === params.per) ?? DEFAULT_PAGE_SIZE;
  const page = Math.max(1, Math.floor(Number(params.page)) || 1);
  return { page, per };
}

export function clampPage(page: number, per: number, total: number) {
  const pages = Math.max(1, Math.ceil(total / per));
  const current = Math.min(page, pages);
  return { pages, current, from: (current - 1) * per, to: Math.min(current * per, total) };
}
