// This interface defines props for the missing-pet listing page.
// It accepts the Next.js search parameter promise.
// It differs from SpottedPageProps only by page routing context.
// Example use is when rendering the missing report filter page.
export interface MissingPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the spotted-and-care listing page.
// It accepts the Next.js search parameter promise.
// It differs from MissingPageProps by targeting the spotted report section.
// Example use is when rendering the spotted report filter page.
export interface SpottedPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the account report status page.
// It accepts open or resolved status search parameters.
// It differs from listing page props because it represents an account activity view.
// Example use is when rendering your open or resolved reports.
export interface ReportsPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the new report page.
// It accepts optional report and update-prefill search parameters.
// It differs from EditReportPageProps because it creates rather than edits.
// Example use is when opening a missing report or sighting update form.
export interface NewReportPageProps {
    searchParams: Promise<
        Record<string, string | string[] | undefined>
    >;
}

// This interface defines props for the report edit page.
// It contains the report ID route parameter.
// It differs from ReportDetailsPageProps because it targets editing.
// Example use is when loading an owned report into the edit form.
export interface EditReportPageProps {
    params: Promise<{ id: string }>;
}

// This interface defines props for an account conversation page.
// It contains the conversation ID route parameter.
// It differs from ReportDetailsPageProps because it targets messaging.
// Example use is when loading a conversation thread.
export interface ConversationPageProps {
    params: Promise<{ conversationId: string }>;
}

// This interface defines props for a public report detail page.
// It contains the report ID route parameter.
// It differs from EditReportPageProps because it provides read-only public details.
// Example use is when loading report 87 or one of its updates.
export interface ReportDetailsPageProps {
    params: Promise<{ id: string }>;
}
