/** Pagination is shown only when the table has at least this many rows. */
export const METADATA_TABLE_PAGINATION_MIN_ITEMS = 10;

export const sliceMetadataTablePage = <T>(
  items: T[],
  page: number,
  perPage: number,
): { pageRows: T[]; showPagination: boolean } => {
  const showPagination = items.length >= METADATA_TABLE_PAGINATION_MIN_ITEMS;
  if (!showPagination) {
    return { pageRows: items, showPagination: false };
  }
  const start = (page - 1) * perPage;
  return { pageRows: items.slice(start, start + perPage), showPagination: true };
};
