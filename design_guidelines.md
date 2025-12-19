# Student Management System - Design Guidelines

## Design Approach
**Selected Approach:** Design System - Material Design 3 with Linear-inspired refinements

**Rationale:** This is a data-intensive productivity tool requiring efficient information display, clear hierarchy, and excellent usability. Material Design 3 provides robust patterns for tables, forms, and data displays, while Linear's typography and spacing principles add modern polish.

**Core Principles:**
- Information clarity over decoration
- Scannable data tables with clear hierarchy
- Efficient form layouts for quick data entry
- Consistent feedback for all interactions

---

## Typography System

**Font Family:** Inter (primary), JetBrains Mono (code/IDs)

**Hierarchy:**
- Page Headers: text-3xl font-semibold tracking-tight
- Section Headers: text-xl font-semibold
- Card Titles: text-lg font-medium
- Body Text: text-base font-normal
- Table Headers: text-sm font-semibold uppercase tracking-wide
- Table Data: text-sm font-normal
- Form Labels: text-sm font-medium
- Helper Text: text-xs
- Student IDs/Course Codes: font-mono text-sm

---

## Layout System

**Spacing Primitives:** Tailwind units of 4, 6, 8, 12 (e.g., p-4, gap-6, mb-8, mt-12)

**Container Structure:**
- Main application wrapper: min-h-screen with sidebar + content area
- Sidebar: fixed w-64, full height navigation
- Content area: ml-64 with max-w-7xl mx-auto px-8 py-6
- Page sections: space-y-6 for consistent vertical rhythm
- Cards/panels: p-6 with rounded-lg borders

**Grid Patterns:**
- Student cards grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6
- Stats overview: grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4
- Form layouts: grid-cols-1 md:grid-cols-2 gap-6 for multi-column forms

---

## Component Library

### Navigation
**Sidebar Navigation:**
- Fixed left sidebar with logo at top
- Navigation items with icon + label (gap-3)
- Active state: full-width indicator with subtle background
- Sections: Dashboard, Students, Courses, Grades, Settings
- Bottom section: User profile with avatar + name

**Top Bar:**
- Search bar (max-w-md)
- Breadcrumb navigation
- User actions (notifications, profile dropdown)

### Data Tables
**Student/Course Lists:**
- Table header: sticky top-0 with elevated visual treatment
- Row height: py-4 for comfortable scanning
- Column structure: Avatar/Icon (48px) | Name | Email | Department | Actions
- Hover state: subtle background change on entire row
- Action buttons: IconButton group (Edit, Delete) aligned right
- Pagination: Bottom-aligned with page numbers + prev/next
- Empty state: Centered illustration with "Add Student" CTA

### Cards
**Student Profile Card:**
- Header: Avatar (96px) + Name + Department badge
- Two-column info grid: Label (text-sm font-medium) + Value (text-base)
- Sections: Personal Info, Contact, Academic Details (mb-6 between sections)

**Course Cards:**
- Compact design: p-4 with course code badge
- Title + Credits + Enrolled count
- Action menu (3-dot) top-right

### Forms
**Add/Edit Student Forms:**
- Two-column layout on desktop (grid-cols-2 gap-6)
- Field groups with clear labels above inputs
- Input fields: px-4 py-3 rounded-lg with focus ring
- Required field indicator: Asterisk in label
- Form actions: Sticky bottom bar with Cancel + Save buttons (gap-3)
- Validation: Inline error messages (text-sm) below fields

**Grade Assignment:**
- Student selector (searchable dropdown)
- Course selector (searchable dropdown)
- Grade picker: Radio group or custom select (A, B, C, D, F)
- Submit button: Full width on mobile, auto on desktop

### Data Visualization
**Student Profile - Grades Section:**
- Table format: Course Code | Course Name | Credits | Grade | Semester
- Grade pills: Rounded-full px-3 py-1 with appropriate visual treatment per grade
- GPA calculation: Large display (text-4xl font-bold) with context text

**Dashboard Stats Cards:**
- Grid of 4 metric cards
- Large number (text-3xl font-bold)
- Label (text-sm) + Trend indicator
- Icon (48px) top-right corner

### Buttons & Actions
**Primary Actions:** px-6 py-3 rounded-lg font-medium text-base
**Secondary Actions:** px-4 py-2 rounded-lg
**Icon Buttons:** p-2 rounded-lg (Edit, Delete, More actions)
**Floating Action Button:** Fixed bottom-right (Add Student/Course) - rounded-full w-14 h-14

### Modals & Overlays
**Delete Confirmation:**
- Centered modal (max-w-md)
- Icon warning at top
- Title + description (text-center)
- Action buttons: horizontal layout (Cancel + Delete)

**Quick View Drawer:**
- Slide-in from right (w-96)
- Student quick info without navigation
- Close button top-right

---

## Page Layouts

### Student List Page
- Header: Page title + Search bar + "Add Student" button
- Stats overview: 4-card grid showing total students, active courses, average GPA, departments
- Filters: Department dropdown + Sort options
- Student table/grid with pagination
- Bulk actions toolbar (appears when rows selected)

### Student Profile Page
- Breadcrumb: Students > [Student Name]
- Hero section: Student card (full-width, p-8)
- Tabbed interface: Overview | Courses | Grades | Documents
- Two-column layout: Main content (2/3 width) | Sidebar actions (1/3 width)

### Add/Edit Student Page
- Centered form (max-w-3xl)
- Progress indicator if multi-step
- Form sections with visual separators (border-t mt-8 pt-8)
- Sticky action bar at bottom

### Course List Page
- Grid view: 3-column cards on desktop
- Filter sidebar: Department, Credits, Semester
- Each card shows enrollment count + action menu

### Dashboard (Home)
- Welcome header with user name
- Stats grid (4 cards)
- Recent students table (compact, 5 rows)
- Quick actions: Add Student, Add Course, View Reports

---

## Interactions & States

**Loading States:**
- Skeleton screens for tables/cards
- Spinner for form submissions
- Progress bar for data imports

**Empty States:**
- Centered layout with illustration placeholder
- Descriptive text + primary CTA
- Examples: "No students yet", "No courses assigned"

**Feedback:**
- Toast notifications: top-right, auto-dismiss
- Success/error indicators on form submission
- Confirmation dialogs for destructive actions

---

## Accessibility
- All form inputs with associated labels
- Focus visible states on all interactive elements
- Keyboard navigation throughout
- Screen reader text for icon-only buttons
- ARIA labels for complex interactions
- Sufficient contrast ratios maintained

---

## Responsive Behavior
- Mobile: Single column, collapsible sidebar (hamburger menu)
- Tablet: Two-column grids, condensed tables
- Desktop: Full multi-column layouts, expanded sidebar
- Breakpoints: sm (640px), md (768px), lg (1024px), xl (1280px)