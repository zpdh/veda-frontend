import {
  Pagination as CorePagination,
  type PaginationProps,
} from "../../../core/components/Pagination";

export type { PaginationProps };

export function Pagination(props: PaginationProps) {
  return <CorePagination {...props} />;
}
