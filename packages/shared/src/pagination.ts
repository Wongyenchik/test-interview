export interface PaginateArgs {
  page: number;
  pageSize: number;
  total: number;
}

export function paginate({ page, pageSize, total }: PaginateArgs) {
  const totalPages = Math.ceil(total / pageSize);
  const offset = (page - 1) * pageSize;
  return {
    offset,
    limit: pageSize,
    totalPages,
    hasPrev: page > 1,
    hasNext: page < totalPages,
  };
}
