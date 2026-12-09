// This interface defines props for the administrator data dashboard page.
// It accepts the table section and URL search parameters.
// It differs from ReportsPageProps by loading account or report administration data.
// Example use is when an admin searches users or reports in a paginated table.
export interface AdminPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}
