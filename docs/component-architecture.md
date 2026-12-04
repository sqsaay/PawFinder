# PawFinder Component Architecture

This describes the current MVP route and component structure based on the [PawFinder specification](./pawfinder-spec.md). Route groups organize layouts without adding URL segments.

## App Router routes

| Route                     | Access                   | Purpose                                                                           |
| ------------------------- | ------------------------ | --------------------------------------------------------------------------------- |
| `/`                       | Public                   | Overview and quick links to the public report sections                            |
| `/login`                  | Public                   | Sign in                                                                           |
| `/register`               | Public                   | Create an account                                                                 |
| `/missing`                | Public                   | Browse missing-pet report cards with city, species, date, and case-status filters |
| `/spotted`                | Public                   | Browse Spotted and In temporary care cards with the same filters                  |
| `/reports/new`            | Signed in                | Submit a Missing, Spotted, or In temporary care report                            |
| `/reports/[id]`           | Public                   | View report details and open its public map point                                 |
| `/dashboard`              | Signed in                | Manage preferred city and owned reports                                           |
| `/inbox`                  | Signed in                | List private conversations                                                        |
| `/inbox/[conversationId]` | Conversation participant | Read and send private messages                                                    |

## Project structure

```text
src/
├── app/
│   ├── layout.tsx                   # Root document, metadata, global styles, header, and footer
│   ├── page.tsx                     # Landing page
│   ├── (public)/
│   │   ├── missing/page.tsx         # /missing
│   │   ├── spotted/page.tsx         # /spotted
│   │   └── reports/[id]/page.tsx    # /reports/[id]
│   └── api/
│       └── reports/route.ts         # Public report search and filters
├── components/
│   ├── layout/                      # Header, Footer, navigation, and mobile menu
│   └── reports/                     # Shared listing, filters, and report cards
├── lib/
│   ├── db/                          # Database client and query functions
│   └── reports/                     # Public report filter parsing
└── types/                           # Shared TypeScript domain types
```

Keep route-specific data loading and page composition close to each `page.tsx`; place reusable presentation elements in `components/`. Protect account routes and verify record ownership on the server, not only in the UI. Public report and map data must not include conversation content, phone numbers, or private pickup/care addresses.

## Component hierarchy

```mermaid
flowchart TD
    Root[RootLayout]
    Root --> Home[LandingPage]
    Root --> Auth[AuthLayout]
    Root --> Public[PublicLayout]
    Root --> Account[AccountLayout]

    Auth --> Login[LoginPage]
    Auth --> Register[RegisterPage]

    Public --> Missing[MissingReportsPage]
    Public --> Spotted[SpottedReportsPage]
    Public --> Detail[ReportDetailPage]
    Missing --> Search[FilterBar]
    Spotted --> Search
    Search --> City[CityAutocomplete]
    Search --> Filters[Species / Date / Case Status]
    Missing --> List[ReportList]
    Spotted --> List
    List --> Card[ReportCard]
    Detail --> PublicPoint[PublicMapPoint link]

    Account --> Dashboard[DashboardPage]
    Account --> NewReport[NewReportPage]
    Account --> Inbox[InboxPage]
    Account --> Thread[ConversationPage]
    Dashboard --> OwnedReports[OwnedReportList]
    OwnedReports --> Actions[Edit / Delete / Resolve actions]
    NewReport --> Form[ReportForm]
    Form --> Pin[MapPinPicker]
    Form --> Uploader[PhotoUploader]
    Inbox --> Conversations[ConversationList]
    Thread --> Messages[MessageThread]
    Messages --> Composer[MessageComposer]
```

## Week 04 implementation priority

1. **Foundation and shared shell** — root layout, navigation, footer, and typed report/status values.
2. **Public discovery slice** — `/missing` and `/spotted` use shared report cards and city, species, date, and case-status filters; report details link to the public map point.
3. **Report creation** — implement `/reports/new` for all three report labels, including validation, photo selection, and author-selected public map point.
4. **Account workflow** — add `/login`, `/register`, and `/dashboard`, including preferred city and owned-report management.
5. **Messaging** — add inbox and conversation pages with participant-only access.

This is a suggested build order, not a change to the specification's provisional P1/P2 commitments. Confirm the scope and ordering as a team before treating it as a release plan.
