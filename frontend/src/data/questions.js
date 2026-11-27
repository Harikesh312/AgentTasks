const questions = [
  {
    "id": 1,
    "title": "Recreate this Hero Section Pixel-Perfect",
    "difficulty": "Easy",
    "category": "Component",
    "isOptimizationTrap": false,
    "avgAttempts": 1.2,
    "description": "Guide the AI agent to recreate a modern hero section with a headline, subtext, call-to-action button, and a background gradient. The layout should match the reference design exactly.",
    "referenceImage": "/images/references/q1_hero.svg",
    "requirements": [
      "Full-width hero section with vertical centering",
      "Large heading with gradient text effect",
      "Subtext paragraph below the heading",
      "Primary CTA button with hover animation",
      "Subtle background gradient (dark to slightly lighter)"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Use semantic HTML elements",
      "No external CSS frameworks"
    ],
    "requiredContent": {
      "headline": "Build the Future Faster",
      "subtext": "Ship your product in days, not months. The most powerful SaaS boilerplate.",
      "cta": "Get Started"
    },
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 2,
    "title": "Build a SaaS Pricing Page from Screenshot",
    "difficulty": "Medium",
    "category": "Landing Page",
    "isOptimizationTrap": false,
    "avgAttempts": 2.1,
    "description": "Prompt the AI agent to build a complete SaaS pricing page with three plan cards, feature comparison lists, toggle for monthly/annual billing, and a FAQ section. Match the reference layout closely.",
    "referenceImage": "/images/references/q2_pricing.svg",
    "requirements": [
      "Three pricing cards (Free, Pro, Enterprise) side by side",
      "Monthly/Annual toggle switch that changes prices",
      "Feature checkmark list per plan",
      "Highlighted/recommended plan card (Pro)",
      "FAQ accordion section below pricing cards"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Responsive: cards stack on mobile",
      "Use CSS Grid or Flexbox for layout"
    ],
    "requiredContent": {
      "headline": "Simple, transparent pricing",
      "monthly": "Monthly",
      "annually": "Annually",
      "freePlan": "Free",
      "proPlan": "Professional",
      "enterprisePlan": "Enterprise"
    },
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 3,
    "title": "Clone this Analytics Dashboard Layout",
    "difficulty": "Hard",
    "category": "Dashboard",
    "isOptimizationTrap": true,
    "avgAttempts": 3.8,
    "description": "Direct the AI agent to clone a complex analytics dashboard with a sidebar, stat cards, charts area, and data table. WARNING: The agent's first attempt will use a broken grid layout with fixed pixel widths that don't respond to different screen sizes. You must use follow-up prompts to guide the agent toward a correct, responsive implementation.",
    "referenceImage": "/images/references/q3_dashboard.svg",
    "requirements": [
      "Sidebar navigation with icons and labels",
      "Top stat cards row (4 cards: Users, Revenue, Growth, Conversions)",
      "Main chart area (placeholder chart block)",
      "Data table below charts with sortable column headers",
      "Responsive: sidebar collapses on mobile"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Evaluate both visual match AND code quality",
      "Agent's first pass intentionally uses fixed pixel widths"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 4,
    "title": "Fix the Agent's Inefficient Data Table Rendering",
    "difficulty": "Hard",
    "category": "Optimization Challenge",
    "isOptimizationTrap": true,
    "avgAttempts": 4.2,
    "description": "The AI agent will generate a data table component that renders 10,000 rows without any optimization — no virtualization, no pagination, no lazy loading. Your job is to prompt the agent to refactor the output with proper performance patterns. This tests your ability to identify and communicate optimization strategies.",
    "referenceImage": "/images/references/q4_datatable.svg",
    "requirements": [
      "Data table displaying user records (name, email, role, status, date)",
      "Pagination controls (items per page selector, page navigation)",
      "Search/filter input for table rows",
      "Sortable column headers with visual indicators",
      "Loading skeleton state"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Code efficiency is weighted 2x for scoring",
      "Agent's first pass renders all 10k rows at once (intentionally slow)"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 5,
    "title": "Build a Responsive Navbar Matching Design",
    "difficulty": "Easy",
    "category": "Component",
    "isOptimizationTrap": false,
    "avgAttempts": 1.4,
    "description": "Build a clean, responsive navigation bar. It should show a logo and links on desktop, but collapse into a hamburger menu on mobile screens.",
    "referenceImage": "/images/references/q5_navbar.svg",
    "requirements": [
      "Logo on the left, nav links centered or right-aligned",
      "Hamburger icon on mobile that opens a slide-down menu",
      "Active link indicator (underline or highlight)",
      "Smooth transition for mobile menu open/close",
      "Sticky position on scroll"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Pure CSS for mobile menu animation (no JS toggle library)",
      "Must work on screens 320px and up"
    ],
    "requiredContent": {
      "brand": "Brand",
      "home": "Home",
      "features": "Features",
      "pricing": "Pricing",
      "contact": "Contact",
      "cta": "Sign Up"
    },
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 6,
    "title": "Recreate this E-commerce Product Card",
    "difficulty": "Medium",
    "category": "Component",
    "isOptimizationTrap": false,
    "avgAttempts": 1.9,
    "description": "Prompt the agent to build a product card component with an image, title, price, rating stars, and an 'Add to Cart' button. Include hover effects and a 'Sale' badge overlay.",
    "referenceImage": "/images/references/q6_product.svg",
    "requirements": [
      "Product image with hover zoom effect",
      "Sale badge positioned on top-left corner",
      "Star rating display (4.5/5 style with half-star support)",
      "Original price with strikethrough + sale price",
      "'Add to Cart' button with icon and hover state",
      "Wishlist heart icon on top-right"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Card should be reusable as a component",
      "Use CSS transitions for all hover effects"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 7,
    "title": "Guide the Agent to Fix Broken Responsive Breakpoints",
    "difficulty": "Hard",
    "category": "UI Cloning",
    "isOptimizationTrap": true,
    "avgAttempts": 3.5,
    "description": "The agent will attempt to clone a portfolio website layout but will generate CSS with hardcoded widths and missing media queries. Content will overflow on tablet and stack incorrectly on mobile. Guide the agent with follow-up prompts to implement proper responsive breakpoints and fluid layouts.",
    "referenceImage": "/images/references/q7_responsive.svg",
    "requirements": [
      "Portfolio grid (3 columns desktop, 2 tablet, 1 mobile)",
      "Hero section with overlapping text on image",
      "About section with image + text side by side",
      "Contact form with proper field alignment at all sizes",
      "Footer with multi-column link layout"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Must handle 3 breakpoints: mobile (<768px), tablet (768-1024px), desktop (>1024px)",
      "Agent's first pass has no media queries at all"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 8,
    "title": "Build a Multi-Step Form with Validation",
    "difficulty": "Medium",
    "category": "Component",
    "isOptimizationTrap": false,
    "avgAttempts": 2.3,
    "description": "Build a 3-step checkout form (Account, Shipping, Payment) that validates input before allowing the user to proceed to the next step.",
    "referenceImage": "/images/references/q8_form.svg",
    "requirements": [
      "Step progress bar showing current step (1 of 3)",
      "Step 1: Name, email, phone fields with validation",
      "Step 2: Username, password, confirm password with strength meter",
      "Step 3: Review/confirmation summary of all entered data",
      "Next/Back navigation buttons with disabled state",
      "Success animation on final submit"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Client-side validation only",
      "Smooth slide transition between steps"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 9,
    "title": "Accessible Login Form with Validation States",
    "difficulty": "Easy",
    "category": "Forms & Accessibility",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Build an email/password login form with inline validation, error states, a submitting state, and full keyboard/screen-reader support.",
    "referenceImage": "/images/references/q9_login.svg",
    "requirements": [
      "Validate email format on blur and enforce a minimum password length.",
      "Show text errors beside invalid fields and announce them accessibly.",
      "Set aria-invalid and connect errors using aria-describedby.",
      "Disable the submit button and show a spinner during a simulated request.",
      "On failed authentication, show “Invalid email or password.”",
      "Support visible focus states and Enter-to-submit."
    ],
    "constraints": [
      "Labels are correctly associated with inputs.",
      "Errors do not cause noticeable layout shift.",
      "No keyboard traps."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 19,
    "title": "Kanban Board with Draggable Task Columns",
    "difficulty": "Medium",
    "category": "Drag & Drop / State Management",
    "isOptimizationTrap": true,
    "avgAttempts": 12,
    "description": "Build a Trello-style board with To Do, In Progress, and Done columns.",
    "referenceImage": "/images/references/q19_kanban.svg",
    "requirements": [
      "Cards show title, optional tag, and assignee avatar.",
      "Support moving cards between columns and reordering within a column.",
      "Display a clear drop-target/placeholder while dragging.",
      "Update the underlying state model, not only the DOM.",
      "Display live task counts in each column header.",
      "Show “Drop here” affordance for empty columns.",
      "Provide keyboard alternative such as a “Move to column” action."
    ],
    "constraints": [
      "Cards cannot be duplicated or lost.",
      "Order and column survive forced re-render.",
      "Dragging must persist after any re-render; cards must not snap back."
    ],
    "maxPromptTurns": 20,
    "type": "ui-generation"
  },
  {
    "id": 10,
    "title": "Responsive Profile Settings Card",
    "difficulty": "Easy",
    "category": "Component Design & Responsive Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Recreate a profile settings card with avatar, editable name/email fields, unsaved-change state, and Save action.",
    "referenceImage": "/images/references/q10_profile.svg",
    "requirements": [
      "Avatar and “Change photo” control are beside fields on desktop and stack on mobile.",
      "Show an unsaved-changes indicator only when values differ from the original data.",
      "Keep Save disabled until a field changes.",
      "Reset the unsaved state after a successful save.",
      "Prevent horizontal scrolling from 320px to 1440px."
    ],
    "constraints": [
      "Use responsive flex/grid layout, not fixed-width hacks.",
      "Avatar uses object-fit: cover and never stretches."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 24,
    "title": "Virtualized Data Table for a Large Dataset",
    "difficulty": "Hard",
    "category": "Performance & Tables",
    "isOptimizationTrap": true,
    "avgAttempts": 22,
    "description": "Build a table that smoothly displays 10,000+ rows with virtualization, sticky header, sorting, and dynamic row heights.",
    "referenceImage": "/images/references/q24_virtualized.svg",
    "requirements": [
      "Mount only rows near the viewport.",
      "Keep scrolling smooth with mouse wheel and scrollbar dragging.",
      "Maintain sticky-header alignment with table columns.",
      "Sort full dataset, not only visible rows.",
      "Reset scroll sensibly after sorting.",
      "Support expanding rows without breaking offsets."
    ],
    "constraints": [
      "DOM node count stays roughly constant.",
      "No blank flashes during fast scrolling.",
      "Dynamic row height changes do not misalign later rows.",
      "Do not filter/sort on scroll or synchronously recalculate all row positions every scroll event."
    ],
    "maxPromptTurns": 30,
    "type": "ui-generation"
  },
  {
    "id": 11,
    "title": "Notification Dropdown with Unread/Read States",
    "difficulty": "Easy",
    "category": "Component Design & State Management",
    "isOptimizationTrap": false,
    "avgAttempts": 6,
    "description": "Build a bell notification dropdown with unread/read state, unread count badge, and “Mark all as read.”",
    "referenceImage": "/images/references/q11_notification.svg",
    "requirements": [
      "Badge count derives automatically from unread notification data.",
      "Unread notifications have a dot and bold text.",
      "Clicking an unread item marks it as read.",
      "“Mark all as read” clears all unread states.",
      "Close the dropdown on outside click and Escape.",
      "Add an empty state: “You’re all caught up.”"
    ],
    "constraints": [
      "Badge never becomes out of sync with item state.",
      "Fully usable with mouse and keyboard."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 20,
    "title": "Admin Data Table with Filters, Sorting, and Pagination",
    "difficulty": "Medium",
    "category": "Tables & Data Management",
    "isOptimizationTrap": true,
    "avgAttempts": 14,
    "description": "Build an admin user table with text search, status filter, sort controls, pagination, and accurate empty states.",
    "referenceImage": "/images/references/q20_admin.svg",
    "requirements": [
      "Sort columns ascending → descending → unsorted.",
      "Show sort direction clearly.",
      "Search by user name/email.",
      "Filter by status: Active, Invited, Suspended.",
      "Combine search, filter, and sort correctly.",
      "Reset to page one when filters change.",
      "Show “Showing X–Y of Z” based on filtered results."
    ],
    "constraints": [
      "Pagination count matches the filtered dataset.",
      "Distinguish loading, no matches, and truly empty dataset states.",
      "Apply filtering/sorting to complete data before pagination."
    ],
    "maxPromptTurns": 20,
    "type": "ui-generation"
  },
  {
    "id": 12,
    "title": "Responsive Navigation Bar with Mobile Menu",
    "difficulty": "Easy",
    "category": "Navigation & Responsive Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 6,
    "description": "Build a top navigation with logo, links, CTA, and a mobile hamburger menu.",
    "referenceImage": "/images/references/q12_navbar.svg",
    "requirements": [
      "Show horizontal links and CTA on desktop.",
      "Collapse navigation into a hamburger-triggered drawer/overlay on mobile.",
      "Trap focus while the mobile menu is open.",
      "Close menu on Escape and outside click.",
      "Lock page scroll while menu is open.",
      "Highlight the active route in desktop and mobile navigation.",
      "Animate hamburger icon into an X when open."
    ],
    "constraints": [
      "No content jump when the drawer opens.",
      "Full keyboard navigation including CTA works."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 25,
    "title": "Real-Time Collaboration Dashboard with Activity Feed",
    "difficulty": "Hard",
    "category": "Real-Time UI & State Management",
    "isOptimizationTrap": true,
    "avgAttempts": 20,
    "description": "Build a shared task dashboard with presence indicators, live activity feed, optimistic updates, and simulated request failures.",
    "referenceImage": "/images/references/q25_collaboration.svg",
    "requirements": [
      "Optimistically complete tasks/add comments before simulated request resolves.",
      "Roll back only failed changes with a clear message.",
      "Append simulated activity events from other users.",
      "Show user presence avatars and “X is typing…” state.",
      "Never interrupt an actively focused comment input."
    ],
    "constraints": [
      "Only failed change reverts.",
      "No duplicate/out-of-order activity entries.",
      "Incoming events never steal focus.",
      "Avoid full-page refetch/reset when one optimistic action fails."
    ],
    "maxPromptTurns": 30,
    "type": "ui-generation"
  },
  {
    "id": 13,
    "title": "E-commerce Quantity Selector & Add-to-Cart Module",
    "difficulty": "Easy",
    "category": "E-commerce UI & State Management",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Build a quantity stepper with manual input and an Add to Cart button with loading, success, and stock-limit states.",
    "referenceImage": "/images/references/q13_cart.svg",
    "requirements": [
      "Quantity range is 1 to 8.",
      "Clamp and validate manually typed values.",
      "Prevent non-numeric values and NaN.",
      "Disable + button at stock limit and explain why.",
      "Add to Cart shows spinner, then “Added” success state, then resets.",
      "Prevent duplicate actions on rapid clicks."
    ],
    "constraints": [
      "Disabled controls use semantic disabled, not only CSS.",
      "Quantity logic remains stable for invalid input."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 21,
    "title": "Multi-Step Checkout Form with Validation",
    "difficulty": "Medium",
    "category": "Forms & Multi-Step Flows",
    "isOptimizationTrap": false,
    "avgAttempts": 13,
    "description": "Build a Shipping → Payment → Review checkout flow with validation and progress tracking.",
    "referenceImage": "/images/references/q21_checkout.svg",
    "requirements": [
      "Show current/completed steps in progress indicator.",
      "Permit going back to completed steps but not skipping ahead over invalid steps.",
      "Validate fields before moving forward.",
      "Preserve values while moving back and forth.",
      "Review all information before Place Order.",
      "Show loading and success confirmation on submit."
    ],
    "constraints": [
      "Review cannot be reached with invalid shipping/payment data.",
      "Browser/in-app back action does not wipe form state."
    ],
    "maxPromptTurns": 20,
    "type": "ui-generation"
  },
  {
    "id": 14,
    "title": "Pricing Comparison Card Set",
    "difficulty": "Easy",
    "category": "Design Reproduction & Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 4,
    "description": "Recreate a Basic, Pro, and Enterprise pricing section with a highlighted “Most Popular” Pro plan.",
    "referenceImage": "/images/references/q14_pricing.svg",
    "requirements": [
      "Display three cards in a row on desktop and stacked on mobile.",
      "Highlight Pro using a badge, border, elevation, or shadow.",
      "Add monthly/annual billing toggle that updates all prices together.",
      "Include feature checklist and consistent included/excluded icons.",
      "Add CTA actions with toast or stubbed handler."
    ],
    "constraints": [
      "All card heights align on desktop despite different feature counts.",
      "Price updates are synchronous and correctly formatted."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 26,
    "title": "Fix Severe Rendering and Performance Issues in an Analytics Dashboard",
    "difficulty": "Hard",
    "category": "Debugging & Performance",
    "isOptimizationTrap": false,
    "avgAttempts": 20,
    "description": "Fix excessive re-renders, memory leaks, and filter input jank in an existing analytics dashboard without changing visual output.",
    "referenceImage": "/images/references/q26_fix.svg",
    "requirements": [
      "Identify unstable props/callbacks causing expensive chart re-renders.",
      "Clean up leaking interval/subscription on unmount.",
      "Defer/debounce expensive filtering work.",
      "Preserve all current visual behavior and functionality."
    ],
    "constraints": [
      "Chart render count measurably drops on unrelated state updates.",
      "No console warnings/errors after repeated mount/unmount.",
      "Filtering remains responsive with full mock data.",
      "Explain root cause and fix for all three issues."
    ],
    "maxPromptTurns": 30,
    "type": "ui-generation"
  },
  {
    "id": 15,
    "title": "Search Input with Empty, Loading, and Result States",
    "difficulty": "Easy",
    "category": "State Management & UX Patterns",
    "isOptimizationTrap": true,
    "avgAttempts": 6,
    "description": "Build a debounced search input against a mock dataset with idle, loading, result, and no-results states.",
    "referenceImage": "/images/references/q15_search.svg",
    "requirements": [
      "Debounce input by approximately 300ms.",
      "Show loading only while simulated search is pending.",
      "Distinguish no query from no matching results.",
      "Add clear-input button.",
      "Cancel/ignore stale requests when users type quickly."
    ],
    "constraints": [
      "Only latest query results appear.",
      "No unnecessary loading flicker.",
      "Old slow responses must never overwrite results for the latest query."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 22,
    "title": "SaaS Dashboard with Sidebar and Chart Area",
    "difficulty": "Medium",
    "category": "Dashboards & Responsive Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 15,
    "description": "Reproduce an analytics dashboard with collapsible sidebar, header date-range control, stat cards, and chart area.",
    "referenceImage": "/images/references/q22_dashboard.svg",
    "requirements": [
      "Collapse sidebar to icon-only mode.",
      "Persist collapsed state through simulated navigation.",
      "Convert sidebar to focus-trapped overlay drawer below tablet width.",
      "Resize chart correctly on sidebar collapse/expand.",
      "Date-range control updates chart data and stat values together."
    ],
    "constraints": [
      "No layout jumps or clipped chart canvas.",
      "Chart never mounts at zero width/height.",
      "Drawer closes on Escape and outside click."
    ],
    "maxPromptTurns": 20,
    "type": "ui-generation"
  },
  {
    "id": 16,
    "title": "Keyboard-Accessible FAQ Accordion",
    "difficulty": "Easy",
    "category": "Accessibility & Component Design",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Build an FAQ accordion with smooth expansion and keyboard accessibility.",
    "referenceImage": "/images/references/q16_faq.svg",
    "requirements": [
      "Use real buttons with aria-expanded and aria-controls.",
      "Support Enter/Space to toggle.",
      "Support Up/Down arrow navigation between headers.",
      "Use either single-open or multi-open behavior consistently.",
      "Animate expansion without abrupt display: none behavior."
    ],
    "constraints": [
      "ARIA state always matches visible state.",
      "Focus is never lost while opening or closing panels."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 27,
    "title": "Configurable Form-Builder Interface",
    "difficulty": "Hard",
    "category": "Dynamic Forms & Component Architecture",
    "isOptimizationTrap": false,
    "avgAttempts": 24,
    "description": "Build a form builder where users create, configure, reorder, delete, export, and preview form fields.",
    "referenceImage": "/images/references/q27_formbuilder.svg",
    "requirements": [
      "Support text, select, checkbox, and date fields.",
      "Add fields from palette to canvas.",
      "Configure label, required, placeholder, and field-specific options.",
      "Reorder via drag-and-drop or up/down actions.",
      "Confirm before deletion.",
      "Generate a live working Preview form entirely from configuration.",
      "Support serializable JSON export/import."
    ],
    "constraints": [
      "Validation is derived entirely from the field configuration.",
      "Preview order matches builder order.",
      "Exported config can recreate identical builder state."
    ],
    "maxPromptTurns": 30,
    "type": "ui-generation"
  },
  {
    "id": 17,
    "title": "User Avatar Dropdown Menu",
    "difficulty": "Easy",
    "category": "Component Design & Accessibility",
    "isOptimizationTrap": false,
    "avgAttempts": 4,
    "description": "Build a top-right avatar dropdown containing Profile, Settings, divider, and Log out.",
    "referenceImage": "/images/references/q17_avatar.svg",
    "requirements": [
      "Use a button trigger with avatar and optional caret.",
      "Keep dropdown visible inside viewport near screen edges.",
      "Support Arrow-key navigation, Escape close, and focus return to trigger.",
      "Style Log out as a distinct destructive action.",
      "Close menu after selecting an item."
    ],
    "constraints": [
      "Use proper accessible menu pattern.",
      "Never render partially off screen."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 23,
    "title": "Debug and Fix a Broken Responsive Product Listing Page",
    "difficulty": "Medium",
    "category": "Debugging & Responsive Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 11,
    "description": "Diagnose and fix an intentionally broken product-grid page without a full rewrite.",
    "referenceImage": "/images/references/q23_debug.svg",
    "requirements": [
      "Fix distorted images.",
      "Fix overflowing cards at a tablet breakpoint.",
      "Fix uneven card heights.",
      "Fix truncated price/label text.",
      "Preserve existing card content, spacing, and hover behavior.",
      "Make targeted CSS/markup fixes only."
    ],
    "constraints": [
      "Grid works from 320px to 1920px.",
      "Explain root cause of every issue, not only the visual patch."
    ],
    "maxPromptTurns": 20,
    "type": "ui-generation"
  },
  {
    "id": 18,
    "title": "Responsive Analytics Stat-Card Grid",
    "difficulty": "Easy",
    "category": "Dashboards & Responsive Layout",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Recreate four analytics stat cards for Revenue, Users, Orders, and Conversion Rate.",
    "referenceImage": "/images/references/q18_stats.svg",
    "requirements": [
      "Four columns desktop, two columns tablet, one column mobile.",
      "Include value, label, and positive/negative trend.",
      "Use icon/sign plus color for trend direction.",
      "Format currency, commas, and percentages correctly."
    ],
    "constraints": [
      "No clipped text or overlapping cards.",
      "Long labels and large values do not break layout."
    ],
    "maxPromptTurns": 10,
    "type": "ui-generation"
  },
  {
    "id": 28,
    "title": "Accessible Command Palette / Global Search",
    "difficulty": "Hard",
    "category": "Accessibility & Keyboard Navigation",
    "isOptimizationTrap": true,
    "avgAttempts": 18,
    "description": "Build a Cmd/Ctrl+K command palette with fuzzy search across pages, actions, and recent items.",
    "referenceImage": "/images/references/q28_command.svg",
    "requirements": [
      "Open globally with Cmd/Ctrl+K.",
      "Close with Escape and restore original focus.",
      "Group results into Pages, Actions, and Recent.",
      "Support fuzzy/substring filtering and ranking.",
      "Navigate results with Arrow keys and activate with Enter.",
      "Keep selected item scrolled into view.",
      "Trap focus while open.",
      "Announce result count and selected item to screen readers."
    ],
    "constraints": [
      "Entire flow works with keyboard only.",
      "Search stays responsive with a large mock item dataset.",
      "Avoid rerendering expensive grouped fuzzy results on every keystroke in a way that causes typing lag."
    ],
    "maxPromptTurns": 30,
    "type": "ui-generation"
  },
  {
    "id": 29,
    "title": "Intersection of Two Arrays",
    "difficulty": "Easy",
    "category": "Sets",
    "isOptimizationTrap": false,
    "avgAttempts": 1.8,
    "description": "Given two integer arrays, return an array of their intersection. Each element in the result must be unique.",
    "referenceImage": "/images/references/q34_intersection.svg",
    "requirements": [
      "Return unique intersecting elements",
      "Order does not matter"
    ],
    "constraints": [
      "1 <= arr.length <= 1000",
      "0 <= arr[i] <= 1000"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 30,
    "title": "Merge Intervals",
    "difficulty": "Medium",
    "category": "Intervals",
    "isOptimizationTrap": false,
    "avgAttempts": 2.7,
    "description": "Given an array of intervals, merge all overlapping intervals and return an array of the non-overlapping intervals.",
    "referenceImage": "/images/references/q39_intervals.svg",
    "requirements": [
      "Return the merged intervals",
      "Time complexity O(N log N)"
    ],
    "constraints": [
      "1 <= intervals.length <= 10^4",
      "intervals[i].length == 2"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 31,
    "title": "Alien Dictionary",
    "difficulty": "Hard",
    "category": "Graphs",
    "isOptimizationTrap": true,
    "avgAttempts": 5.5,
    "description": "Given a list of words from an alien language dictionary, deduce the alphabetical order of its characters.",
    "referenceImage": "/images/references/q48_alien_dict.svg",
    "requirements": [
      "Return a string of the unique characters in order",
      "Topological sort"
    ],
    "constraints": [
      "1 <= words.length <= 100",
      "1 <= words[i].length <= 100"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 32,
    "title": "Binary Search Implementation",
    "difficulty": "Easy",
    "category": "Binary Search",
    "isOptimizationTrap": false,
    "avgAttempts": 1.4,
    "description": "Implement binary search to find the index of a target element in a sorted array.",
    "referenceImage": "/images/references/q35_binary_search.svg",
    "requirements": [
      "Return the index if target exists, else -1",
      "Time complexity O(log N)",
      "Space complexity O(1)"
    ],
    "constraints": [
      "1 <= arr.length <= 10^4",
      "Array is sorted in ascending order"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 33,
    "title": "Top K Frequent Elements",
    "difficulty": "Medium",
    "category": "Heaps",
    "isOptimizationTrap": true,
    "avgAttempts": 2.8,
    "description": "Given an integer array nums and an integer k, return the k most frequent elements.",
    "referenceImage": "/images/references/q42_top_k.svg",
    "requirements": [
      "Return an array of integers",
      "Time complexity better than O(N log N)"
    ],
    "constraints": [
      "1 <= nums.length <= 10^5",
      "1 <= k <= number of unique elements"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 34,
    "title": "Word Ladder",
    "difficulty": "Hard",
    "category": "Graphs",
    "isOptimizationTrap": true,
    "avgAttempts": 5.1,
    "description": "Find the length of the shortest transformation sequence from beginWord to endWord, such that only one letter can be changed at a time.",
    "referenceImage": "/images/references/q45_word_ladder.svg",
    "requirements": [
      "Return the length of the sequence",
      "Time complexity O(M^2 * N)",
      "Use BFS"
    ],
    "constraints": [
      "1 <= beginWord.length <= 10",
      "1 <= wordList.length <= 5000"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 35,
    "title": "Reverse a String",
    "difficulty": "Easy",
    "category": "Two Pointers",
    "isOptimizationTrap": false,
    "avgAttempts": 1.1,
    "description": "Write a function that reverses a string. The input string is given as an array of characters.",
    "referenceImage": "/images/references/q33_reverse_string.svg",
    "requirements": [
      "Modify the array in-place",
      "Time complexity O(N)",
      "Space complexity O(1)"
    ],
    "constraints": [
      "1 <= s.length <= 10^5"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 36,
    "title": "Group Anagrams",
    "difficulty": "Medium",
    "category": "Hash Maps",
    "isOptimizationTrap": false,
    "avgAttempts": 2.2,
    "description": "Given an array of strings, group the anagrams together. You can return the answer in any order.",
    "referenceImage": "/images/references/q38_anagrams.svg",
    "requirements": [
      "Return a list of lists of strings",
      "Time complexity O(N * K log K) or O(N * K)"
    ],
    "constraints": [
      "1 <= strs.length <= 10^4",
      "0 <= strs[i].length <= 100"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 37,
    "title": "Trapping Rain Water",
    "difficulty": "Hard",
    "category": "Two Pointers",
    "isOptimizationTrap": true,
    "avgAttempts": 4.5,
    "description": "Given n non-negative integers representing an elevation map where the width of each bar is 1, compute how much water it can trap.",
    "referenceImage": "/images/references/q44_rain_water.svg",
    "requirements": [
      "Return the integer amount of trapped water",
      "Time complexity O(N)",
      "Space complexity O(1)"
    ],
    "constraints": [
      "1 <= n <= 2 * 10^4",
      "0 <= height[i] <= 10^5"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 38,
    "title": "First Unique Character",
    "difficulty": "Easy",
    "category": "Hash Maps",
    "isOptimizationTrap": false,
    "avgAttempts": 1.2,
    "description": "Find the first non-repeating character in a string and return its index. If it does not exist, return -1.",
    "referenceImage": "/images/references/q32_unique_char.svg",
    "requirements": [
      "Return the index of the character",
      "Time complexity O(N)",
      "Space complexity O(1) (26 alphabet chars)"
    ],
    "constraints": [
      "1 <= s.length <= 10^5",
      "String contains only lowercase English letters"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 39,
    "title": "Level Order Traversal",
    "difficulty": "Medium",
    "category": "Trees",
    "isOptimizationTrap": false,
    "avgAttempts": 2.1,
    "description": "Given the root of a binary tree, return the level order traversal of its nodes values.",
    "referenceImage": "/images/references/q40_tree_level.svg",
    "requirements": [
      "Return a list of lists representing levels",
      "Time complexity O(N)"
    ],
    "constraints": [
      "0 <= Number of nodes <= 2000"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 40,
    "title": "Largest Rectangle in Histogram",
    "difficulty": "Hard",
    "category": "Stacks",
    "isOptimizationTrap": true,
    "avgAttempts": 5.9,
    "description": "Given an array of integers heights representing the histograms bar height where the width of each bar is 1, return the area of the largest rectangle.",
    "referenceImage": "/images/references/q50_histogram.svg",
    "requirements": [
      "Return the integer area",
      "Time complexity O(N)",
      "Use a monotonic stack"
    ],
    "constraints": [
      "1 <= heights.length <= 10^5",
      "0 <= heights[i] <= 10^4"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 41,
    "title": "Valid Parenthesis Pairs",
    "difficulty": "Easy",
    "category": "Stacks",
    "isOptimizationTrap": false,
    "avgAttempts": 1.3,
    "description": "Determine if a string containing only parentheses is valid. Every open parenthesis must have a corresponding closing parenthesis.",
    "referenceImage": "/images/references/q30_parentheses.svg",
    "requirements": [
      "Return true if valid, false otherwise",
      "Time complexity O(N)",
      "Space complexity O(N)"
    ],
    "constraints": [
      "1 <= s.length <= 10^4",
      "String contains only ( and )"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 42,
    "title": "Subarray Sum Equals K",
    "difficulty": "Medium",
    "category": "Prefix Sums",
    "isOptimizationTrap": true,
    "avgAttempts": 3.1,
    "description": "Given an array of integers and an integer k, return the total number of subarrays whose sum equals to k.",
    "referenceImage": "/images/references/q37_prefix_sum.svg",
    "requirements": [
      "Return the integer count",
      "Time complexity O(N)",
      "Use a hash map to store prefix sums"
    ],
    "constraints": [
      "1 <= nums.length <= 2 * 10^4",
      "-1000 <= nums[i] <= 1000"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 43,
    "title": "N-Queens",
    "difficulty": "Hard",
    "category": "Backtracking",
    "isOptimizationTrap": false,
    "avgAttempts": 4.8,
    "description": "The n-queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other. Return all distinct solutions.",
    "referenceImage": "/images/references/q47_n_queens.svg",
    "requirements": [
      "Return a list of board configurations",
      "Time complexity O(N!)"
    ],
    "constraints": [
      "1 <= n <= 9"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 44,
    "title": "Merge Two Sorted Arrays",
    "difficulty": "Easy",
    "category": "Two Pointers",
    "isOptimizationTrap": false,
    "avgAttempts": 1.6,
    "description": "Merge two sorted integer arrays into a single sorted array. Do this in-place if possible, or return a new array.",
    "referenceImage": "/images/references/q31_merge_arrays.svg",
    "requirements": [
      "Return the merged sorted array",
      "Time complexity O(N+M)",
      "Space complexity O(1) extra space"
    ],
    "constraints": [
      "0 <= N, M <= 1000"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 45,
    "title": "Word Search",
    "difficulty": "Medium",
    "category": "Backtracking",
    "isOptimizationTrap": false,
    "avgAttempts": 3.4,
    "description": "Given an m x n grid of characters board and a string word, return true if word exists in the grid.",
    "referenceImage": "/images/references/q43_word_search.svg",
    "requirements": [
      "Return true or false",
      "Time complexity O(N * 3^L) where L is word length"
    ],
    "constraints": [
      "1 <= m, n <= 6",
      "1 <= word.length <= 15"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 46,
    "title": "Edit Distance",
    "difficulty": "Hard",
    "category": "Dynamic Programming",
    "isOptimizationTrap": false,
    "avgAttempts": 4.2,
    "description": "Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2.",
    "referenceImage": "/images/references/q49_edit_distance.svg",
    "requirements": [
      "Return the integer min operations",
      "Time complexity O(M * N)",
      "Space complexity O(M * N)"
    ],
    "constraints": [
      "0 <= word1.length, word2.length <= 500"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 47,
    "title": "Find the Missing Digit",
    "difficulty": "Easy",
    "category": "Arrays & Strings",
    "isOptimizationTrap": false,
    "avgAttempts": 1.5,
    "description": "Given a string representing a sequence of numbers from 1 to N, one digit is missing. Find the missing digit.",
    "referenceImage": "/images/references/q29_missing_digit.svg",
    "requirements": [
      "Return the missing digit as an integer",
      "Handle cases where the missing digit is 0",
      "Time complexity should be O(N)"
    ],
    "constraints": [
      "1 <= N <= 100",
      "String contains only digits"
    ],
    "maxPromptTurns": 5,
    "type": "ui-generation"
  },
  {
    "id": 48,
    "title": "Number of Islands",
    "difficulty": "Medium",
    "category": "Graphs",
    "isOptimizationTrap": false,
    "avgAttempts": 2.9,
    "description": "Given a 2D grid map of 1s (land) and 0s (water), count the number of islands. An island is surrounded by water.",
    "referenceImage": "/images/references/q41_islands.svg",
    "requirements": [
      "Return the integer count",
      "Time complexity O(M * N)"
    ],
    "constraints": [
      "1 <= m, n <= 300",
      "grid[i][j] is 0 or 1"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 49,
    "title": "Merge K Sorted Lists",
    "difficulty": "Hard",
    "category": "Heaps",
    "isOptimizationTrap": false,
    "avgAttempts": 3.9,
    "description": "You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list.",
    "referenceImage": "/images/references/q46_merge_k.svg",
    "requirements": [
      "Return the head of the merged linked list",
      "Time complexity O(N log K)"
    ],
    "constraints": [
      "0 <= k <= 10^4",
      "0 <= lists[i].length <= 500"
    ],
    "maxPromptTurns": 12,
    "type": "ui-generation"
  },
  {
    "id": 50,
    "title": "Longest Substring Without Repeating Characters",
    "difficulty": "Medium",
    "category": "Sliding Window",
    "isOptimizationTrap": true,
    "avgAttempts": 2.5,
    "description": "Given a string, find the length of the longest substring without repeating characters.",
    "referenceImage": "/images/references/q36_sliding_window.svg",
    "requirements": [
      "Return the integer length",
      "Time complexity O(N)",
      "Space complexity O(K) where K is alphabet size"
    ],
    "constraints": [
      "0 <= s.length <= 5 * 10^4"
    ],
    "maxPromptTurns": 8,
    "type": "ui-generation"
  },
  {
    "id": 51,
    "title": "Fix the Broken Counter",
    "difficulty": "Easy",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 1.5,
    "description": "This counter component has 4 bugs. The increment button doesn't work, the reset doesn't clear to 0, and the decrement goes below the minimum of 0. Use the AI agent to identify and fix all bugs.",
    "expectedBehavior": "Counter should start at 0, increment by 1, decrement by 1 (minimum 0), and reset to 0.",
    "buggyCode": {
      "counter.js": "function Counter() {\n  let count = 0;\n\n  const increment = () => {\n    count + 1;\n  };\n\n  const decrement = () => {\n    count--;\n  };\n\n  const reset = () => {\n    count = 1;\n  };\n\n  function render() {\n    return `\n      <div class=\"counter\">\n        <h2>Count: ${count}</h2>\n        <button onclick=\"increment()\">+</button>\n        <button onclick=\"decrement()\">-</button>\n        <button onclick=\"reset()\">Reset</button>\n      </div>\n    `;\n  }\n\n  return { increment, decrement, reset, render };\n}"
    },
    "bugCount": 4,
    "bugDescriptions": [
      "Using plain variable instead of reactive state — changes won't trigger re-render",
      "increment uses 'count + 1' expression without assignment (should be 'count = count + 1' or 'count++')",
      "decrement has no minimum boundary check — count can go below 0",
      "reset sets count to 1 instead of 0"
    ],
    "requirements": [
      "Find and fix all 4 bugs in the counter",
      "Counter must start at 0",
      "Increment must increase count by 1",
      "Decrement must decrease count by 1 but never below 0",
      "Reset must set count back to 0"
    ],
    "constraints": [
      "You have up to 5 prompt turns",
      "Use the AI to identify and fix bugs"
    ],
    "testCases": [
      {
        "input": "increment()",
        "expectedOutput": "count === 1",
        "description": "Increment from 0 should give 1"
      },
      {
        "input": "decrement() from 0",
        "expectedOutput": "count === 0",
        "description": "Decrement from 0 should stay at 0"
      },
      {
        "input": "reset()",
        "expectedOutput": "count === 0",
        "description": "Reset should return count to 0"
      },
      {
        "input": "increment() x3 then decrement()",
        "expectedOutput": "count === 2",
        "description": "3 increments then 1 decrement = 2"
      }
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 52,
    "title": "Fix the Todo List",
    "difficulty": "Easy",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 1.8,
    "description": "This todo list has bugs: items can't be added when pressing Enter, completed items aren't visually marked, and delete removes the wrong item.",
    "expectedBehavior": "Todo items should be added on Enter key or button click, completed items should have strikethrough styling, and delete should remove the correct item.",
    "buggyCode": {
      "todo.js": "class TodoList {\n  constructor() {\n    this.todos = [];\n    this.nextId = 1;\n  }\n\n  addTodo(text) {\n    if (text === '') return;\n    this.todos.push({ id: this.nextId, text: text, completed: false });\n\n  }\n\n  toggleTodo(id) {\n    const todo = this.todos.find(t => t.id == id);\n    if (todo) {\n      todo.completed = !todo.completed;\n    }\n  }\n\n  deleteTodo(id) {\n    this.todos = this.todos.filter(t => t.id !== id);\n  }\n\n  render() {\n    return this.todos.map(todo => {\n      const style = todo.completed ? 'text-decoration: line-through' : '';\n      return `<li style=\"${style}\">\n        <input type=\"checkbox\" ${todo.completed ? 'checked' : ''}\n               onchange=\"app.toggleTodo('${todo.id}')\">\n        <span>${todo.text}</span>\n        <button onclick=\"app.deleteTodo('${todo.id}')\">Delete</button>\n      </li>`;\n    }).join('');\n  }\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "addTodo doesn't trim whitespace before checking empty — '   ' is accepted as valid",
      "addTodo doesn't increment nextId — all items get id=1, causing toggle/delete issues",
      "deleteTodo uses strict equality (===) but id is passed as string from onclick — type mismatch"
    ],
    "requirements": [
      "Fix all 3 bugs",
      "Adding todos with only whitespace should be rejected",
      "Each todo must have a unique ID",
      "Delete must remove the correct todo item"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 53,
    "title": "Fix the Form Validator",
    "difficulty": "Easy",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 1.6,
    "description": "This form validator has bugs: email validation accepts invalid formats, password strength check is wrong, and the confirm password comparison doesn't work.",
    "expectedBehavior": "Email must contain @ and a domain with a dot. Password must be at least 8 characters. Confirm password must match password exactly.",
    "buggyCode": {
      "validator.js": "function validateForm(email, password, confirmPassword) {\n  const errors = [];\n\n  // Email validation\n  if (email.includes('@')) {\n    // valid\n  } else {\n    errors.push('Invalid email address');\n  }\n\n  // Password validation\n  if (password.length > 8) {\n    // valid\n  } else {\n    errors.push('Password must be at least 8 characters');\n  }\n\n  // Confirm password\n  if (password == confirmPassword) {\n    // valid\n  } else {\n    errors.push('Passwords do not match');\n  }\n\n  return { isValid: errors.length === 0, errors };\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "Email validation only checks for '@' — should also require a domain with a dot after @",
      "Password length uses > instead of >= — a password of exactly 8 characters is incorrectly rejected",
      "Confirm password uses == (loose equality) instead of === — can cause subtle type coercion bugs"
    ],
    "requirements": [
      "Fix all 3 validation bugs",
      "Email must contain @ and a dot in the domain part",
      "Password must accept exactly 8 characters",
      "Use strict equality for password comparison"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 54,
    "title": "Fix the Image Carousel",
    "difficulty": "Easy",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 2,
    "description": "This image carousel has bugs: the next button skips past the last image, auto-play timer isn't cleared on manual navigation, and the dots indicator doesn't update.",
    "expectedBehavior": "Carousel should wrap around at the ends, auto-play should reset on manual navigation, and dot indicators should highlight the current slide.",
    "buggyCode": {
      "carousel.js": "class Carousel {\n  constructor(images) {\n    this.images = images;\n    this.currentIndex = 0;\n    this.timer = null;\n  }\n\n  next() {\n    this.currentIndex++;\n    this.render();\n  }\n\n  prev() {\n    this.currentIndex--;\n    if (this.currentIndex < 0) {\n      this.currentIndex = this.images.length - 1;\n    }\n    this.render();\n  }\n\n  goTo(index) {\n    this.currentIndex = index;\n\n    this.render();\n  }\n\n  startAutoPlay(interval = 3000) {\n    this.timer = setInterval(() => this.next(), interval);\n  }\n\n  stopAutoPlay() {\n    clearInterval(this.timer);\n  }\n\n  render() {\n    const dots = this.images.map((_, i) => {\n      const active = i === this.currentIndex ? 'active' : '';\n      return `<span class=\"dot ${active}\" onclick=\"carousel.goTo(${i})\"></span>`;\n    });\n\n    document.getElementById('carousel-image').src = this.images[this.currentIndex];\n  }\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "next() doesn't wrap around — currentIndex exceeds array bounds",
      "goTo() doesn't clear and restart the auto-play timer, causing timing desync",
      "render() generates dot HTML but never updates the DOM element with it"
    ],
    "requirements": [
      "Fix all 3 bugs",
      "Next should wrap to first image after last",
      "Manual navigation should reset auto-play timer",
      "Dot indicators must update in the DOM"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 55,
    "title": "Debug the API Data Fetcher",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 2.8,
    "description": "A data fetcher has race conditions when rapid requests are made, missing error handling for network failures, and a memory leak from uncleared intervals.",
    "expectedBehavior": "Only the latest request's data should be displayed. Network errors should show a user-friendly message. Polling should be properly cleaned up.",
    "buggyCode": {
      "fetcher.js": "class DataFetcher {\n  constructor(url) {\n    this.url = url;\n    this.data = null;\n    this.loading = false;\n    this.error = null;\n    this.pollInterval = null;\n  }\n\n  async fetchData() {\n    this.loading = true;\n    this.error = null;\n\n    const response = await fetch(this.url);\n    const data = await response.json();\n    this.data = data;\n    this.loading = false;\n    this.render();\n  }\n\n  startPolling(interval = 5000) {\n    this.fetchData();\n    this.pollInterval = setInterval(() => this.fetchData(), interval);\n  }\n\n  stopPolling() {\n\n    clearInterval(this.pollInterval);\n  }\n\n  destroy() {\n\n    this.data = null;\n  }\n\n  render() {\n    const container = document.getElementById('data-container');\n    if (this.loading) {\n      container.innerHTML = '<p>Loading...</p>';\n    } else if (this.error) {\n      container.innerHTML = `<p class=\"error\">${this.error}</p>`;\n    } else {\n      container.innerHTML = `<pre>${JSON.stringify(this.data, null, 2)}</pre>`;\n    }\n  }\n}"
    },
    "bugCount": 4,
    "bugDescriptions": [
      "Race condition: rapid fetchData() calls can result in stale responses overwriting newer data",
      "No error handling: doesn't check response.ok or catch network errors",
      "stopPolling doesn't null out the interval reference, allowing potential double-clears",
      "destroy() doesn't call stopPolling(), causing a memory leak from the running interval"
    ],
    "requirements": [
      "Fix all 4 bugs",
      "Implement request cancellation or sequencing to handle race conditions",
      "Add proper error handling for network failures",
      "Ensure polling is fully cleaned up on destroy"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 56,
    "title": "Debug the Shopping Cart",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 3,
    "description": "The shopping cart has floating-point precision errors in price calculations, quantity update doesn't validate input, and the discount code logic applies discounts cumulatively instead of once.",
    "expectedBehavior": "Prices should be calculated accurately to 2 decimal places. Quantity must be a positive integer. Discount codes should apply only once per order.",
    "buggyCode": {
      "cart.js": "class ShoppingCart {\n  constructor() {\n    this.items = [];\n    this.discountApplied = false;\n    this.discountPercent = 0;\n  }\n\n  addItem(product, quantity = 1) {\n    const existing = this.items.find(i => i.product.id === product.id);\n    if (existing) {\n      existing.quantity += quantity;\n    } else {\n      this.items.push({ product, quantity });\n    }\n  }\n\n  updateQuantity(productId, quantity) {\n\n    const item = this.items.find(i => i.product.id === productId);\n    if (item) {\n      item.quantity = quantity;\n    }\n  }\n\n  getSubtotal() {\n\n    return this.items.reduce((sum, item) => {\n      return sum + (item.product.price * item.quantity);\n    }, 0);\n  }\n\n  applyDiscount(code) {\n    const discounts = { 'SAVE10': 10, 'SAVE20': 20, 'HALF': 50 };\n    if (discounts[code]) {\n\n      this.discountPercent += discounts[code];\n      this.discountApplied = true;\n    }\n  }\n\n  getTotal() {\n    const subtotal = this.getSubtotal();\n    const discount = subtotal * (this.discountPercent / 100);\n    const tax = (subtotal - discount) * 0.08;  // 8% tax\n    return subtotal - discount + tax;\n  }\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "updateQuantity accepts invalid values (0, negative, non-integer) — should validate and reject",
      "getSubtotal uses raw floating-point arithmetic — should round to 2 decimal places",
      "applyDiscount adds to discountPercent instead of replacing — allows stacking multiple discount codes"
    ],
    "requirements": [
      "Fix all 3 bugs",
      "Quantity must be a positive integer (>= 1)",
      "All monetary calculations rounded to 2 decimal places",
      "Only one discount code can be active at a time"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 57,
    "title": "Debug the Pagination Component",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 2.5,
    "description": "The pagination component shows wrong page numbers, has an off-by-one error in data slicing, and the 'Go to page' input doesn't validate boundaries.",
    "expectedBehavior": "Page numbers should be correct, data should be sliced accurately for each page, and page input should be clamped to valid range.",
    "buggyCode": {
      "pagination.js": "class Pagination {\n  constructor(data, pageSize = 10) {\n    this.data = data;\n    this.pageSize = pageSize;\n    this.currentPage = 1;\n  }\n\n  get totalPages() {\n    return Math.floor(this.data.length / this.pageSize);\n  }\n\n  getPageData() {\n    const start = this.currentPage * this.pageSize;\n    const end = start + this.pageSize;\n    return this.data.slice(start, end);\n  }\n\n  goToPage(page) {\n\n    this.currentPage = page;\n    this.render();\n  }\n\n  nextPage() {\n    if (this.currentPage < this.totalPages) {\n      this.currentPage++;\n      this.render();\n    }\n  }\n\n  prevPage() {\n    if (this.currentPage > 1) {\n      this.currentPage--;\n      this.render();\n    }\n  }\n\n  render() {\n    // render implementation\n  }\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "totalPages uses Math.floor — should be Math.ceil to account for partial last page",
      "getPageData calculates start as currentPage * pageSize — should be (currentPage - 1) * pageSize",
      "goToPage doesn't clamp the page number to [1, totalPages] range"
    ],
    "requirements": [
      "Fix all 3 bugs",
      "Total pages should correctly account for partial last pages",
      "First page should show the first pageSize items",
      "goToPage should clamp to valid range [1, totalPages]"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 58,
    "title": "Debug the Event Emitter",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 3.2,
    "description": "This custom event emitter has bugs: 'once' listeners fire multiple times, 'off' removes all listeners instead of just the specified one, and emitting with arguments doesn't pass them correctly.",
    "expectedBehavior": "once() should fire exactly once then auto-remove. off() should only remove the specified listener. emit() should pass all arguments to listeners.",
    "buggyCode": {
      "emitter.js": "class EventEmitter {\n  constructor() {\n    this.listeners = {};\n  }\n\n  on(event, callback) {\n    if (!this.listeners[event]) {\n      this.listeners[event] = [];\n    }\n    this.listeners[event].push(callback);\n    return this;\n  }\n\n  once(event, callback) {\n\n    const wrapper = (...args) => {\n      callback(...args);\n    };\n    this.on(event, wrapper);\n    return this;\n  }\n\n  off(event, callback) {\n    if (this.listeners[event]) {\n\n      this.listeners[event] = [];\n    }\n    return this;\n  }\n\n  emit(event, ...args) {\n    if (this.listeners[event]) {\n      this.listeners[event].forEach(cb => {\n        cb(event);\n      });\n    }\n    return this;\n  }\n}"
    },
    "bugCount": 3,
    "bugDescriptions": [
      "once() wrapper doesn't call off() after firing — listener fires on every emit",
      "off() clears all listeners for the event instead of filtering out just the specified callback",
      "emit() passes the event name to callbacks instead of spreading the arguments"
    ],
    "requirements": [
      "Fix all 3 bugs",
      "once() must auto-remove after first invocation",
      "off() must only remove the specific callback passed",
      "emit() must forward all arguments to listener callbacks"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 59,
    "title": "Fix the Real-Time Chat System",
    "difficulty": "Hard",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 4.5,
    "description": "A WebSocket-based chat system has message ordering bugs, reconnection failures, XSS vulnerabilities, and a memory leak in the message history. Fix all issues systematically.",
    "expectedBehavior": "Messages should appear in order, reconnection should work with exponential backoff, user input should be sanitized, and old messages should be pruned.",
    "buggyCode": {
      "chat.js": "class ChatClient {\n  constructor(wsUrl) {\n    this.wsUrl = wsUrl;\n    this.ws = null;\n    this.messages = [];\n    this.messageQueue = [];\n    this.reconnectAttempts = 0;\n  }\n\n  connect() {\n    this.ws = new WebSocket(this.wsUrl);\n\n    this.ws.onopen = () => {\n      this.reconnectAttempts = 0;\n\n    };\n\n    this.ws.onmessage = (event) => {\n      const msg = JSON.parse(event.data);\n      this.messages.push(msg);\n      this.renderMessage(msg);\n    };\n\n    this.ws.onclose = () => {\n\n      setTimeout(() => this.connect(), 1000);\n    };\n  }\n\n  send(text) {\n    const msg = {\n      id: Date.now(),\n      text: text,\n      timestamp: new Date().toISOString()\n    };\n\n    if (this.ws.readyState === WebSocket.OPEN) {\n      this.ws.send(JSON.stringify(msg));\n    } else {\n      this.messageQueue.push(msg);\n    }\n  }\n\n  renderMessage(msg) {\n    const container = document.getElementById('chat-messages');\n\n    container.innerHTML += `<div class=\"message\">\n      <span class=\"time\">${msg.timestamp}</span>\n      <p>${msg.text}</p>\n    </div>`;\n\n  }\n}"
    },
    "bugCount": 6,
    "bugDescriptions": [
      "onopen doesn't flush the messageQueue — queued messages are lost on reconnect",
      "Messages are appended without checking timestamp order — late-arriving messages appear out of order",
      "Reconnection uses fixed 1s delay with no backoff or maximum retry limit",
      "User text is inserted into HTML without sanitization — XSS vulnerability",
      "innerHTML += rebuilds entire DOM and loses event listeners on existing messages",
      "No limit on messages array — unbounded memory growth over time"
    ],
    "requirements": [
      "Fix all 6 bugs",
      "Queued messages must be sent on reconnect",
      "Messages must be displayed in timestamp order",
      "Reconnection must use exponential backoff with max retries",
      "User input must be sanitized against XSS",
      "Message history must be bounded (e.g., max 500 messages)"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 60,
    "title": "Fix the State Management Store",
    "difficulty": "Hard",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": false,
    "avgAttempts": 4,
    "description": "A Redux-like state management store has critical bugs: middleware runs in wrong order, subscribers are notified before state updates, time-travel debugging is broken, and nested state mutations aren't detected.",
    "expectedBehavior": "Middleware should run in order, subscribers see the new state, time-travel should restore exact snapshots, and deep changes should trigger updates.",
    "buggyCode": {
      "store.js": "class Store {\n  constructor(reducer, initialState = {}) {\n    this.reducer = reducer;\n    this.state = initialState;\n    this.subscribers = [];\n    this.middleware = [];\n    this.history = [];\n    this.historyIndex = -1;\n  }\n\n  getState() {\n    return this.state;\n  }\n\n  dispatch(action) {\n\n    this.state = this.reducer(this.state, action);\n    this.middleware.forEach(mw => mw(action, this.state));\n\n\n    this.subscribers.forEach(fn => fn(this.state));\n    this.history.push(this.state);\n    this.historyIndex = this.history.length - 1;\n  }\n\n  subscribe(fn) {\n    this.subscribers.push(fn);\n\n    return () => this.subscribers.pop();\n  }\n\n  use(middlewareFn) {\n    this.middleware.push(middlewareFn);\n  }\n\n  undo() {\n    if (this.historyIndex > 0) {\n      this.historyIndex--;\n      this.state = this.history[this.historyIndex];\n      this.subscribers.forEach(fn => fn(this.state));\n    }\n  }\n\n  redo() {\n    if (this.historyIndex < this.history.length - 1) {\n      this.historyIndex++;\n      this.state = this.history[this.historyIndex];\n      this.subscribers.forEach(fn => fn(this.state));\n    }\n  }\n}"
    },
    "bugCount": 5,
    "bugDescriptions": [
      "getState() returns a direct mutable reference to state — external code can mutate store state",
      "Middleware runs after the reducer instead of before, preventing middleware from intercepting/transforming actions",
      "Subscribers are notified before the state snapshot is pushed to history, causing inconsistency",
      "history.push(this.state) pushes a reference, not a deep copy — undo/redo all point to same object",
      "subscribe() returns a function that pops the last subscriber instead of removing the specific one"
    ],
    "requirements": [
      "Fix all 5 bugs",
      "getState must return an immutable copy",
      "Middleware must run before the reducer processes the action",
      "History must store deep copies for proper time-travel",
      "Unsubscribe must remove only the specific subscriber"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 61,
    "title": "Test the Email Validator",
    "difficulty": "Easy",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 1.8,
    "description": "Write comprehensive tests for an email validation function. Your tests must pass on the correct implementation and catch all 5 intentionally broken 'mutant' implementations.",
    "functionCode": "function validateEmail(email) {\n  if (typeof email !== 'string') return false;\n  const trimmed = email.trim();\n  if (trimmed.length === 0) return false;\n  const parts = trimmed.split('@');\n  if (parts.length !== 2) return false;\n  const [local, domain] = parts;\n  if (local.length === 0 || local.length > 64) return false;\n  if (domain.length === 0 || domain.length > 255) return false;\n  if (!domain.includes('.')) return false;\n  if (trimmed.includes(' ')) return false;\n  return true;\n}",
    "functionSpec": "validateEmail(email) → boolean\n\nRules:\n- Must have exactly one @\n- Domain must contain at least one dot\n- No spaces allowed\n- Local part: 1-64 characters\n- Domain: 1-255 characters\n- Non-string inputs return false",
    "correctImplementation": "function validateEmail(email) {\n  if (typeof email !== 'string') return false;\n  const trimmed = email.trim();\n  if (trimmed.length === 0) return false;\n  const parts = trimmed.split('@');\n  if (parts.length !== 2) return false;\n  const [local, domain] = parts;\n  if (local.length === 0 || local.length > 64) return false;\n  if (domain.length === 0 || domain.length > 255) return false;\n  if (!domain.includes('.')) return false;\n  if (trimmed.includes(' ')) return false;\n  return true;\n}",
    "mutantImplementations": [
      "function validateEmail(email) { if (typeof email !== 'string') return false; return email.includes('@'); }",
      "function validateEmail(email) { if (typeof email !== 'string') return false; const parts = email.split('@'); if (parts.length !== 2) return false; return true; }",
      "function validateEmail(email) { if (typeof email !== 'string') return false; const parts = email.trim().split('@'); if (parts.length !== 2) return false; const [local, domain] = parts; if (!domain.includes('.')) return false; return true; }",
      "function validateEmail(email) { if (typeof email !== 'string') return false; const parts = email.trim().split('@'); if (parts.length !== 2) return false; const [local, domain] = parts; if (local.length === 0 || local.length > 64) return false; if (!domain.includes('.')) return false; return true; }",
      "function validateEmail(email) { return typeof email === 'string' && /^[^@]+@[^@]+$/.test(email); }"
    ],
    "requirements": [
      "Write tests covering valid emails, invalid emails, and edge cases",
      "Tests must pass on the correct implementation",
      "Tests must catch all 5 mutant implementations",
      "Include boundary value tests (empty strings, max lengths)"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 62,
    "title": "Test the Stack Implementation",
    "difficulty": "Easy",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 1.5,
    "description": "Write comprehensive tests for a Stack data structure. Cover push, pop, peek, isEmpty, size, and error cases.",
    "functionCode": "class Stack {\n  constructor(maxSize = Infinity) {\n    this.items = [];\n    this.maxSize = maxSize;\n  }\n  push(item) {\n    if (this.items.length >= this.maxSize) throw new Error('Stack overflow');\n    this.items.push(item);\n    return this.size();\n  }\n  pop() {\n    if (this.isEmpty()) throw new Error('Stack underflow');\n    return this.items.pop();\n  }\n  peek() {\n    if (this.isEmpty()) return undefined;\n    return this.items[this.items.length - 1];\n  }\n  isEmpty() { return this.items.length === 0; }\n  size() { return this.items.length; }\n  clear() { this.items = []; }\n}",
    "functionSpec": "Stack class with methods:\n- push(item): adds item, returns new size, throws 'Stack overflow' if full\n- pop(): removes and returns top item, throws 'Stack underflow' if empty\n- peek(): returns top item without removing (undefined if empty)\n- isEmpty(): returns boolean\n- size(): returns number of items\n- clear(): removes all items\n- constructor(maxSize): optional max capacity",
    "correctImplementation": "class Stack {\n  constructor(maxSize = Infinity) {\n    this.items = [];\n    this.maxSize = maxSize;\n  }\n  push(item) {\n    if (this.items.length >= this.maxSize) throw new Error('Stack overflow');\n    this.items.push(item);\n    return this.size();\n  }\n  pop() {\n    if (this.isEmpty()) throw new Error('Stack underflow');\n    return this.items.pop();\n  }\n  peek() {\n    if (this.isEmpty()) return undefined;\n    return this.items[this.items.length - 1];\n  }\n  isEmpty() { return this.items.length === 0; }\n  size() { return this.items.length; }\n  clear() { this.items = []; }\n}",
    "mutantImplementations": [
      "class Stack { constructor() { this.items = []; } push(item) { this.items.push(item); return this.items.length; } pop() { return this.items.pop(); } peek() { return this.items[this.items.length - 1]; } isEmpty() { return this.items.length === 0; } size() { return this.items.length; } clear() { this.items = []; } }",
      "class Stack { constructor(maxSize = Infinity) { this.items = []; this.maxSize = maxSize; } push(item) { if (this.items.length >= this.maxSize) throw new Error('Stack overflow'); this.items.unshift(item); return this.size(); } pop() { if (this.isEmpty()) throw new Error('Stack underflow'); return this.items.shift(); } peek() { if (this.isEmpty()) return undefined; return this.items[0]; } isEmpty() { return this.items.length === 0; } size() { return this.items.length; } clear() { this.items = []; } }",
      "class Stack { constructor(maxSize = Infinity) { this.items = []; this.maxSize = maxSize; } push(item) { if (this.items.length > this.maxSize) throw new Error('Stack overflow'); this.items.push(item); return this.size(); } pop() { if (this.isEmpty()) throw new Error('Stack underflow'); return this.items.pop(); } peek() { if (this.isEmpty()) return undefined; return this.items[this.items.length - 1]; } isEmpty() { return this.items.length === 0; } size() { return this.items.length; } clear() { this.items = []; } }"
    ],
    "requirements": [
      "Test all methods: push, pop, peek, isEmpty, size, clear",
      "Test error cases: overflow and underflow",
      "Test LIFO ordering",
      "Catch all 3 mutant implementations"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 63,
    "title": "Test the String Utilities",
    "difficulty": "Easy",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 1.6,
    "description": "Write comprehensive tests for a set of string utility functions: capitalize, truncate, slugify, and countWords.",
    "functionCode": "const StringUtils = {\n  capitalize(str) {\n    if (typeof str !== 'string' || str.length === 0) return '';\n    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();\n  },\n  truncate(str, maxLength, suffix = '...') {\n    if (typeof str !== 'string') return '';\n    if (str.length <= maxLength) return str;\n    return str.slice(0, maxLength - suffix.length) + suffix;\n  },\n  slugify(str) {\n    if (typeof str !== 'string') return '';\n    return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');\n  },\n  countWords(str) {\n    if (typeof str !== 'string' || str.trim().length === 0) return 0;\n    return str.trim().split(/\\s+/).length;\n  }\n};",
    "functionSpec": "StringUtils object with:\n- capitalize(str): first letter uppercase, rest lowercase. Empty/non-string → ''\n- truncate(str, maxLength, suffix='...'): cuts string at maxLength including suffix length\n- slugify(str): lowercase, replace non-alphanumeric with hyphens, trim hyphens\n- countWords(str): count words separated by whitespace. Empty/non-string → 0",
    "correctImplementation": "const StringUtils = {\n  capitalize(str) {\n    if (typeof str !== 'string' || str.length === 0) return '';\n    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();\n  },\n  truncate(str, maxLength, suffix = '...') {\n    if (typeof str !== 'string') return '';\n    if (str.length <= maxLength) return str;\n    return str.slice(0, maxLength - suffix.length) + suffix;\n  },\n  slugify(str) {\n    if (typeof str !== 'string') return '';\n    return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');\n  },\n  countWords(str) {\n    if (typeof str !== 'string' || str.trim().length === 0) return 0;\n    return str.trim().split(/\\s+/).length;\n  }\n};",
    "mutantImplementations": [
      "const StringUtils = { capitalize(str) { if (typeof str !== 'string' || str.length === 0) return ''; return str.charAt(0).toUpperCase() + str.slice(1); }, truncate(str, maxLength, suffix = '...') { if (typeof str !== 'string') return ''; if (str.length <= maxLength) return str; return str.slice(0, maxLength) + suffix; }, slugify(str) { if (typeof str !== 'string') return ''; return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-'); }, countWords(str) { if (typeof str !== 'string' || str.trim().length === 0) return 0; return str.split(' ').length; } };",
      "const StringUtils = { capitalize(str) { if (typeof str !== 'string' || str.length === 0) return ''; return str.toUpperCase(); }, truncate(str, maxLength, suffix = '...') { if (typeof str !== 'string') return ''; if (str.length <= maxLength) return str; return str.slice(0, maxLength - suffix.length) + suffix; }, slugify(str) { if (typeof str !== 'string') return ''; return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }, countWords(str) { if (typeof str !== 'string' || str.trim().length === 0) return 0; return str.trim().split(/\\s+/).length; } };"
    ],
    "requirements": [
      "Test all 4 functions with valid inputs",
      "Test edge cases: empty strings, non-string inputs, special characters",
      "Catch all mutant implementations"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 64,
    "title": "Test the Shopping Cart",
    "difficulty": "Medium",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 2.8,
    "description": "Write comprehensive tests for a shopping cart system with addToCart, removeFromCart, calculateTotal, discount codes, and tax calculations. Your tests must catch subtle mutant bugs.",
    "functionCode": "class Cart {\n  constructor(taxRate = 0.08) {\n    this.items = new Map();\n    this.taxRate = taxRate;\n    this.discount = 0;\n  }\n  addItem(id, name, price, qty = 1) {\n    if (qty <= 0 || price < 0) throw new Error('Invalid input');\n    if (this.items.has(id)) {\n      const item = this.items.get(id);\n      item.qty += qty;\n    } else {\n      this.items.set(id, { id, name, price, qty });\n    }\n  }\n  removeItem(id) {\n    if (!this.items.has(id)) throw new Error('Item not found');\n    this.items.delete(id);\n  }\n  updateQty(id, qty) {\n    if (!this.items.has(id)) throw new Error('Item not found');\n    if (qty <= 0) { this.removeItem(id); return; }\n    this.items.get(id).qty = qty;\n  }\n  applyDiscount(percent) {\n    if (percent < 0 || percent > 100) throw new Error('Invalid discount');\n    this.discount = percent;\n  }\n  getSubtotal() {\n    let total = 0;\n    for (const item of this.items.values()) {\n      total += Math.round(item.price * item.qty * 100) / 100;\n    }\n    return Math.round(total * 100) / 100;\n  }\n  getTotal() {\n    const subtotal = this.getSubtotal();\n    const discounted = subtotal * (1 - this.discount / 100);\n    const withTax = discounted * (1 + this.taxRate);\n    return Math.round(withTax * 100) / 100;\n  }\n  getItemCount() {\n    let count = 0;\n    for (const item of this.items.values()) count += item.qty;\n    return count;\n  }\n}",
    "functionSpec": "Cart class:\n- addItem(id, name, price, qty=1): adds or increments. Throws if qty<=0 or price<0\n- removeItem(id): removes item. Throws if not found\n- updateQty(id, qty): updates quantity. If qty<=0, removes item. Throws if not found\n- applyDiscount(percent): sets discount 0-100. Throws if out of range\n- getSubtotal(): sum of price*qty, rounded to 2 decimal places\n- getTotal(): subtotal after discount, plus tax, rounded to 2 decimal places\n- getItemCount(): total quantity of all items",
    "correctImplementation": "class Cart {\n  constructor(taxRate = 0.08) {\n    this.items = new Map();\n    this.taxRate = taxRate;\n    this.discount = 0;\n  }\n  addItem(id, name, price, qty = 1) {\n    if (qty <= 0 || price < 0) throw new Error('Invalid input');\n    if (this.items.has(id)) {\n      const item = this.items.get(id);\n      item.qty += qty;\n    } else {\n      this.items.set(id, { id, name, price, qty });\n    }\n  }\n  removeItem(id) {\n    if (!this.items.has(id)) throw new Error('Item not found');\n    this.items.delete(id);\n  }\n  updateQty(id, qty) {\n    if (!this.items.has(id)) throw new Error('Item not found');\n    if (qty <= 0) { this.removeItem(id); return; }\n    this.items.get(id).qty = qty;\n  }\n  applyDiscount(percent) {\n    if (percent < 0 || percent > 100) throw new Error('Invalid discount');\n    this.discount = percent;\n  }\n  getSubtotal() {\n    let total = 0;\n    for (const item of this.items.values()) {\n      total += Math.round(item.price * item.qty * 100) / 100;\n    }\n    return Math.round(total * 100) / 100;\n  }\n  getTotal() {\n    const subtotal = this.getSubtotal();\n    const discounted = subtotal * (1 - this.discount / 100);\n    const withTax = discounted * (1 + this.taxRate);\n    return Math.round(withTax * 100) / 100;\n  }\n  getItemCount() {\n    let count = 0;\n    for (const item of this.items.values()) count += item.qty;\n    return count;\n  }\n}",
    "mutantImplementations": [
      "class Cart { constructor(taxRate = 0.08) { this.items = new Map(); this.taxRate = taxRate; this.discount = 0; } addItem(id, name, price, qty = 1) { this.items.set(id, { id, name, price, qty }); } removeItem(id) { this.items.delete(id); } updateQty(id, qty) { if (this.items.has(id)) this.items.get(id).qty = qty; } applyDiscount(percent) { this.discount = percent; } getSubtotal() { let total = 0; for (const item of this.items.values()) total += item.price * item.qty; return total; } getTotal() { const subtotal = this.getSubtotal(); return subtotal * (1 - this.discount / 100) * (1 + this.taxRate); } getItemCount() { return this.items.size; } }",
      "class Cart { constructor(taxRate = 0.08) { this.items = new Map(); this.taxRate = taxRate; this.discount = 0; } addItem(id, name, price, qty = 1) { if (qty <= 0 || price < 0) throw new Error('Invalid input'); if (this.items.has(id)) { const item = this.items.get(id); item.qty += qty; } else { this.items.set(id, { id, name, price, qty }); } } removeItem(id) { if (!this.items.has(id)) throw new Error('Item not found'); this.items.delete(id); } updateQty(id, qty) { if (!this.items.has(id)) throw new Error('Item not found'); this.items.get(id).qty = qty; } applyDiscount(percent) { if (percent < 0 || percent > 100) throw new Error('Invalid discount'); this.discount = percent; } getSubtotal() { let total = 0; for (const item of this.items.values()) { total += item.price * item.qty; } return Math.round(total * 100) / 100; } getTotal() { const subtotal = this.getSubtotal(); const discounted = subtotal * (1 - this.discount / 100); const withTax = discounted * (1 + this.taxRate); return Math.round(withTax * 100) / 100; } getItemCount() { let count = 0; for (const item of this.items.values()) count += item.qty; return count; } }"
    ],
    "requirements": [
      "Test all methods including error cases",
      "Test adding same item multiple times increments quantity",
      "Test discount and tax calculations with floating point precision",
      "Test boundary values (0 quantity, 100% discount, negative price)"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 65,
    "title": "Test the Promise Queue",
    "difficulty": "Medium",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 3,
    "description": "Write tests for a concurrent promise queue that limits the number of simultaneously running async tasks. Test concurrency limits, error handling, and ordering.",
    "functionCode": "class PromiseQueue {\n  constructor(concurrency = 1) {\n    this.concurrency = concurrency;\n    this.running = 0;\n    this.queue = [];\n    this.results = [];\n  }\n  add(taskFn) {\n    return new Promise((resolve, reject) => {\n      this.queue.push({ taskFn, resolve, reject });\n      this._process();\n    });\n  }\n  _process() {\n    while (this.running < this.concurrency && this.queue.length > 0) {\n      const { taskFn, resolve, reject } = this.queue.shift();\n      this.running++;\n      taskFn()\n        .then(result => {\n          this.results.push(result);\n          resolve(result);\n        })\n        .catch(err => reject(err))\n        .finally(() => {\n          this.running--;\n          this._process();\n        });\n    }\n  }\n  async waitAll() {\n    while (this.running > 0 || this.queue.length > 0) {\n      await new Promise(r => setTimeout(r, 10));\n    }\n    return this.results;\n  }\n}",
    "functionSpec": "PromiseQueue class:\n- constructor(concurrency): max simultaneous tasks\n- add(taskFn): enqueue an async task, returns promise that resolves with task result\n- waitAll(): waits for all tasks to complete, returns array of results\n- Never runs more than `concurrency` tasks at the same time\n- Tasks run in FIFO order\n- Individual task errors should reject the add() promise but not stop the queue",
    "correctImplementation": "class PromiseQueue {\n  constructor(concurrency = 1) {\n    this.concurrency = concurrency;\n    this.running = 0;\n    this.queue = [];\n    this.results = [];\n  }\n  add(taskFn) {\n    return new Promise((resolve, reject) => {\n      this.queue.push({ taskFn, resolve, reject });\n      this._process();\n    });\n  }\n  _process() {\n    while (this.running < this.concurrency && this.queue.length > 0) {\n      const { taskFn, resolve, reject } = this.queue.shift();\n      this.running++;\n      taskFn()\n        .then(result => {\n          this.results.push(result);\n          resolve(result);\n        })\n        .catch(err => reject(err))\n        .finally(() => {\n          this.running--;\n          this._process();\n        });\n    }\n  }\n  async waitAll() {\n    while (this.running > 0 || this.queue.length > 0) {\n      await new Promise(r => setTimeout(r, 10));\n    }\n    return this.results;\n  }\n}",
    "mutantImplementations": [
      "class PromiseQueue { constructor(concurrency = 1) { this.concurrency = concurrency; this.running = 0; this.queue = []; this.results = []; } add(taskFn) { return new Promise((resolve, reject) => { this.queue.push({ taskFn, resolve, reject }); this._process(); }); } _process() { if (this.running < this.concurrency && this.queue.length > 0) { const { taskFn, resolve, reject } = this.queue.shift(); this.running++; taskFn().then(result => { this.results.push(result); resolve(result); }).catch(err => reject(err)).finally(() => { this.running--; this._process(); }); } } async waitAll() { while (this.running > 0 || this.queue.length > 0) { await new Promise(r => setTimeout(r, 10)); } return this.results; } }",
      "class PromiseQueue { constructor(concurrency = 1) { this.concurrency = concurrency; this.running = 0; this.queue = []; this.results = []; } add(taskFn) { return new Promise((resolve, reject) => { this.queue.push({ taskFn, resolve, reject }); this._process(); }); } _process() { while (this.running < this.concurrency && this.queue.length > 0) { const { taskFn, resolve, reject } = this.queue.shift(); this.running++; taskFn().then(result => { this.results.push(result); resolve(result); }).catch(err => { this.running = 0; this.queue = []; reject(err); }).finally(() => { this.running--; this._process(); }); } } async waitAll() { while (this.running > 0 || this.queue.length > 0) { await new Promise(r => setTimeout(r, 10)); } return this.results; } }"
    ],
    "requirements": [
      "Test that concurrency limit is respected",
      "Test that tasks run in FIFO order",
      "Test that individual task failures don't stop the queue",
      "Test waitAll() returns all results"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 66,
    "title": "Test the LRU Cache",
    "difficulty": "Medium",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 2.5,
    "description": "Write tests for an LRU (Least Recently Used) cache implementation. Test capacity limits, eviction policy, and get/put operations.",
    "functionCode": "class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.cache = new Map();\n  }\n  get(key) {\n    if (!this.cache.has(key)) return -1;\n    const value = this.cache.get(key);\n    this.cache.delete(key);\n    this.cache.set(key, value);\n    return value;\n  }\n  put(key, value) {\n    if (this.cache.has(key)) this.cache.delete(key);\n    this.cache.set(key, value);\n    if (this.cache.size > this.capacity) {\n      const firstKey = this.cache.keys().next().value;\n      this.cache.delete(firstKey);\n    }\n  }\n  size() { return this.cache.size; }\n}",
    "functionSpec": "LRUCache class:\n- constructor(capacity): max number of entries\n- get(key): returns value or -1. Marks as recently used\n- put(key, value): inserts/updates. If over capacity, evicts least recently used\n- size(): returns current number of entries\n- Most recently accessed items survive eviction",
    "correctImplementation": "class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.cache = new Map();\n  }\n  get(key) {\n    if (!this.cache.has(key)) return -1;\n    const value = this.cache.get(key);\n    this.cache.delete(key);\n    this.cache.set(key, value);\n    return value;\n  }\n  put(key, value) {\n    if (this.cache.has(key)) this.cache.delete(key);\n    this.cache.set(key, value);\n    if (this.cache.size > this.capacity) {\n      const firstKey = this.cache.keys().next().value;\n      this.cache.delete(firstKey);\n    }\n  }\n  size() { return this.cache.size; }\n}",
    "mutantImplementations": [
      "class LRUCache { constructor(capacity) { this.capacity = capacity; this.cache = new Map(); } get(key) { if (!this.cache.has(key)) return -1; return this.cache.get(key); } put(key, value) { this.cache.set(key, value); if (this.cache.size > this.capacity) { const firstKey = this.cache.keys().next().value; this.cache.delete(firstKey); } } size() { return this.cache.size; } }",
      "class LRUCache { constructor(capacity) { this.capacity = capacity; this.cache = new Map(); } get(key) { if (!this.cache.has(key)) return -1; const value = this.cache.get(key); this.cache.delete(key); this.cache.set(key, value); return value; } put(key, value) { if (this.cache.has(key)) this.cache.delete(key); this.cache.set(key, value); if (this.cache.size >= this.capacity) { const firstKey = this.cache.keys().next().value; this.cache.delete(firstKey); } } size() { return this.cache.size; } }"
    ],
    "requirements": [
      "Test basic get/put operations",
      "Test eviction happens when capacity is exceeded",
      "Test that get() refreshes item's position",
      "Test that the LEAST recently used item is evicted"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 67,
    "title": "Test the Rate Limiter",
    "difficulty": "Hard",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 4,
    "description": "Write tests for a token-bucket rate limiter covering burst handling, refill timing, concurrent requests, and edge cases. This requires testing time-dependent behavior.",
    "functionCode": "class RateLimiter {\n  constructor(maxTokens, refillRate, refillInterval = 1000) {\n    this.maxTokens = maxTokens;\n    this.tokens = maxTokens;\n    this.refillRate = refillRate;\n    this.refillInterval = refillInterval;\n    this.lastRefill = Date.now();\n  }\n  _refill() {\n    const now = Date.now();\n    const elapsed = now - this.lastRefill;\n    const intervals = Math.floor(elapsed / this.refillInterval);\n    if (intervals > 0) {\n      this.tokens = Math.min(this.maxTokens, this.tokens + intervals * this.refillRate);\n      this.lastRefill = now;\n    }\n  }\n  tryAcquire(tokens = 1) {\n    this._refill();\n    if (this.tokens >= tokens) {\n      this.tokens -= tokens;\n      return true;\n    }\n    return false;\n  }\n  getTokens() {\n    this._refill();\n    return this.tokens;\n  }\n  reset() {\n    this.tokens = this.maxTokens;\n    this.lastRefill = Date.now();\n  }\n}",
    "functionSpec": "RateLimiter (Token Bucket):\n- constructor(maxTokens, refillRate, refillInterval=1000ms)\n- tryAcquire(tokens=1): consume tokens, return true if available, false if not\n- getTokens(): return current token count (after refill)\n- reset(): restore to full capacity\n- Tokens refill at refillRate per refillInterval\n- Never exceeds maxTokens",
    "correctImplementation": "class RateLimiter {\n  constructor(maxTokens, refillRate, refillInterval = 1000) {\n    this.maxTokens = maxTokens;\n    this.tokens = maxTokens;\n    this.refillRate = refillRate;\n    this.refillInterval = refillInterval;\n    this.lastRefill = Date.now();\n  }\n  _refill() {\n    const now = Date.now();\n    const elapsed = now - this.lastRefill;\n    const intervals = Math.floor(elapsed / this.refillInterval);\n    if (intervals > 0) {\n      this.tokens = Math.min(this.maxTokens, this.tokens + intervals * this.refillRate);\n      this.lastRefill = now;\n    }\n  }\n  tryAcquire(tokens = 1) {\n    this._refill();\n    if (this.tokens >= tokens) {\n      this.tokens -= tokens;\n      return true;\n    }\n    return false;\n  }\n  getTokens() {\n    this._refill();\n    return this.tokens;\n  }\n  reset() {\n    this.tokens = this.maxTokens;\n    this.lastRefill = Date.now();\n  }\n}",
    "mutantImplementations": [
      "class RateLimiter { constructor(maxTokens, refillRate, refillInterval = 1000) { this.maxTokens = maxTokens; this.tokens = maxTokens; this.refillRate = refillRate; this.refillInterval = refillInterval; this.lastRefill = Date.now(); } _refill() { const now = Date.now(); const elapsed = now - this.lastRefill; const intervals = Math.floor(elapsed / this.refillInterval); if (intervals > 0) { this.tokens = this.tokens + intervals * this.refillRate; this.lastRefill = now; } } tryAcquire(tokens = 1) { this._refill(); if (this.tokens >= tokens) { this.tokens -= tokens; return true; } return false; } getTokens() { this._refill(); return this.tokens; } reset() { this.tokens = this.maxTokens; this.lastRefill = Date.now(); } }",
      "class RateLimiter { constructor(maxTokens, refillRate, refillInterval = 1000) { this.maxTokens = maxTokens; this.tokens = maxTokens; this.refillRate = refillRate; this.refillInterval = refillInterval; this.lastRefill = Date.now(); } _refill() { const now = Date.now(); const elapsed = now - this.lastRefill; const intervals = Math.floor(elapsed / this.refillInterval); if (intervals > 0) { this.tokens = Math.min(this.maxTokens, this.tokens + intervals * this.refillRate); this.lastRefill = now; } } tryAcquire(tokens = 1) { this._refill(); if (this.tokens > tokens) { this.tokens -= tokens; return true; } return false; } getTokens() { this._refill(); return this.tokens; } reset() { this.tokens = this.maxTokens; this.lastRefill = Date.now(); } }"
    ],
    "requirements": [
      "Test burst capacity (consume all tokens rapidly)",
      "Test token refill after waiting",
      "Test that tokens never exceed maxTokens",
      "Test acquiring more tokens than available",
      "Test reset functionality"
    ],
    "constraints": [
      "You have up to 8 prompt turns"
    ],
    "maxPromptTurns": 8
  },
  {
    "id": 68,
    "title": "Test the Virtual DOM Differ",
    "difficulty": "Hard",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": false,
    "avgAttempts": 4.5,
    "description": "Write tests for a simplified virtual DOM diff algorithm. Test node creation, attribute changes, child reordering, and deletion.",
    "functionCode": "function diff(oldTree, newTree) {\n  const patches = [];\n  function walk(oldNode, newNode, path = '') {\n    if (!oldNode && newNode) {\n      patches.push({ type: 'CREATE', path, node: newNode });\n    } else if (oldNode && !newNode) {\n      patches.push({ type: 'REMOVE', path });\n    } else if (oldNode.tag !== newNode.tag) {\n      patches.push({ type: 'REPLACE', path, node: newNode });\n    } else {\n      const attrPatches = diffAttrs(oldNode.attrs || {}, newNode.attrs || {});\n      if (attrPatches.length > 0) {\n        patches.push({ type: 'ATTRS', path, attrs: attrPatches });\n      }\n      const maxLen = Math.max(\n        (oldNode.children || []).length,\n        (newNode.children || []).length\n      );\n      for (let i = 0; i < maxLen; i++) {\n        walk(\n          (oldNode.children || [])[i],\n          (newNode.children || [])[i],\n          `${path}/${i}`\n        );\n      }\n    }\n  }\n  function diffAttrs(oldAttrs, newAttrs) {\n    const changes = [];\n    for (const key in newAttrs) {\n      if (oldAttrs[key] !== newAttrs[key]) {\n        changes.push({ key, value: newAttrs[key] });\n      }\n    }\n    for (const key in oldAttrs) {\n      if (!(key in newAttrs)) {\n        changes.push({ key, value: undefined });\n      }\n    }\n    return changes;\n  }\n  walk(oldTree, newTree);\n  return patches;\n}",
    "functionSpec": "diff(oldTree, newTree) → patches[]\n\nVNode format: { tag: 'div', attrs: { class: 'foo' }, children: [...] }\nPatch types:\n- CREATE: new node added\n- REMOVE: old node removed\n- REPLACE: tag changed\n- ATTRS: attributes changed\n\nPatches include path (e.g., '/0/1') identifying the node position.",
    "correctImplementation": "function diff(oldTree, newTree) {\n  const patches = [];\n  function walk(oldNode, newNode, path = '') {\n    if (!oldNode && newNode) {\n      patches.push({ type: 'CREATE', path, node: newNode });\n    } else if (oldNode && !newNode) {\n      patches.push({ type: 'REMOVE', path });\n    } else if (oldNode.tag !== newNode.tag) {\n      patches.push({ type: 'REPLACE', path, node: newNode });\n    } else {\n      const attrPatches = diffAttrs(oldNode.attrs || {}, newNode.attrs || {});\n      if (attrPatches.length > 0) {\n        patches.push({ type: 'ATTRS', path, attrs: attrPatches });\n      }\n      const maxLen = Math.max(\n        (oldNode.children || []).length,\n        (newNode.children || []).length\n      );\n      for (let i = 0; i < maxLen; i++) {\n        walk(\n          (oldNode.children || [])[i],\n          (newNode.children || [])[i],\n          `${path}/${i}`\n        );\n      }\n    }\n  }\n  function diffAttrs(oldAttrs, newAttrs) {\n    const changes = [];\n    for (const key in newAttrs) {\n      if (oldAttrs[key] !== newAttrs[key]) {\n        changes.push({ key, value: newAttrs[key] });\n      }\n    }\n    for (const key in oldAttrs) {\n      if (!(key in newAttrs)) {\n        changes.push({ key, value: undefined });\n      }\n    }\n    return changes;\n  }\n  walk(oldTree, newTree);\n  return patches;\n}",
    "mutantImplementations": [
      "function diff(oldTree, newTree) { const patches = []; function walk(oldNode, newNode, path = '') { if (!oldNode && newNode) { patches.push({ type: 'CREATE', path, node: newNode }); } else if (oldNode && !newNode) { patches.push({ type: 'REMOVE', path }); } else if (oldNode.tag !== newNode.tag) { patches.push({ type: 'REPLACE', path, node: newNode }); } else { const maxLen = Math.max((oldNode.children || []).length, (newNode.children || []).length); for (let i = 0; i < maxLen; i++) { walk((oldNode.children || [])[i], (newNode.children || [])[i], path + '/' + i); } } } walk(oldTree, newTree); return patches; }"
    ],
    "requirements": [
      "Test creating new nodes",
      "Test removing nodes",
      "Test replacing nodes with different tags",
      "Test attribute changes (add, modify, remove)",
      "Test deeply nested children"
    ],
    "constraints": [
      "You have up to 8 prompt turns"
    ],
    "maxPromptTurns": 8
  },
  {
    "id": 69,
    "title": "Optimize the Array Search",
    "difficulty": "Easy",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 1.5,
    "description": "The current implementation uses O(n²) nested loops to find two numbers that sum to a target. Optimize it to O(n) using a hash map approach.",
    "slowCode": {
      "search.js": "function findPair(arr, target) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = i + 1; j < arr.length; j++) {\n      if (arr[i] + arr[j] === target) {\n        return [i, j];\n      }\n    }\n  }\n  return null;\n}"
    },
    "originalComplexity": "O(n²) time, O(1) space",
    "performanceTarget": "O(n) time, O(n) space",
    "benchmarkInputSize": 100000,
    "requirements": [
      "Optimize from O(n²) to O(n) time complexity",
      "Must return the same output as the original",
      "Handle arrays up to 100,000 elements in under 50ms",
      "Use a hash map for O(1) lookups"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "testCases": [
      {
        "input": {
          "arr": [
            2,
            7,
            11,
            15
          ],
          "target": 9
        },
        "expectedOutput": [
          0,
          1
        ],
        "description": "Basic case"
      },
      {
        "input": {
          "arr": [
            3,
            2,
            4
          ],
          "target": 6
        },
        "expectedOutput": [
          1,
          2
        ],
        "description": "Not first elements"
      },
      {
        "input": {
          "arr": [
            1,
            2,
            3
          ],
          "target": 10
        },
        "expectedOutput": null,
        "description": "No solution"
      }
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 70,
    "title": "Optimize the Duplicate Finder",
    "difficulty": "Easy",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 1.8,
    "description": "The current implementation sorts the array to find duplicates, which is O(n log n). Optimize it to O(n) using a Set.",
    "slowCode": {
      "duplicates.js": "function findDuplicates(arr) {\n  const sorted = [...arr].sort();\n  const duplicates = [];\n  for (let i = 1; i < sorted.length; i++) {\n    if (sorted[i] === sorted[i - 1] && !duplicates.includes(sorted[i])) {\n      duplicates.push(sorted[i]);\n    }\n  }\n  return duplicates;\n}"
    },
    "originalComplexity": "O(n log n + n²) time (sort + includes check), O(n) space",
    "performanceTarget": "O(n) time, O(n) space",
    "benchmarkInputSize": 50000,
    "requirements": [
      "Optimize to O(n) time",
      "Return the same set of duplicates (order doesn't matter)",
      "Use Set for O(1) lookups"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 71,
    "title": "Optimize the String Anagram Check",
    "difficulty": "Easy",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 1.6,
    "description": "The current implementation sorts both strings to check for anagrams, which is O(n log n). Optimize to O(n) using character frequency counting.",
    "slowCode": {
      "anagram.js": "function isAnagram(str1, str2) {\n  if (str1.length !== str2.length) return false;\n  const sorted1 = str1.toLowerCase().split('').sort().join('');\n  const sorted2 = str2.toLowerCase().split('').sort().join('');\n  return sorted1 === sorted2;\n}"
    },
    "originalComplexity": "O(n log n) time, O(n) space",
    "performanceTarget": "O(n) time, O(1) space (fixed alphabet size)",
    "benchmarkInputSize": 100000,
    "requirements": [
      "Optimize to O(n) time using character frequency counting",
      "Case-insensitive comparison",
      "Must return same results as original"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 72,
    "title": "Optimize the DOM Renderer",
    "difficulty": "Medium",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 3,
    "description": "A list renderer re-renders 10,000 items on every keystroke in a search filter. Add debouncing, virtual scrolling concepts, and DOM recycling.",
    "slowCode": {
      "renderer.js": "class ListRenderer {\n  constructor(container, items) {\n    this.container = container;\n    this.items = items;  // Array of 10,000+ items\n    this.filterText = '';\n  }\n\n  onFilterChange(text) {\n    this.filterText = text;\n    this.render();  // Re-renders EVERYTHING on every keystroke\n  }\n\n  render() {\n    // Clears and rebuilds entire DOM\n    this.container.innerHTML = '';\n    const filtered = this.items.filter(item =>\n      item.name.toLowerCase().includes(this.filterText.toLowerCase())\n    );\n    filtered.forEach(item => {\n      const div = document.createElement('div');\n      div.className = 'list-item';\n      div.innerHTML = `\n        <h3>${item.name}</h3>\n        <p>${item.description}</p>\n        <span class=\"badge\">${item.category}</span>\n      `;\n      this.container.appendChild(div);  // Causes reflow on each append\n    });\n  }\n}"
    },
    "originalComplexity": "O(n) DOM operations per keystroke, no debouncing, full reflow on each append",
    "performanceTarget": "Debounced input (300ms), DOM fragment batching, render only visible items",
    "benchmarkInputSize": 10000,
    "requirements": [
      "Add input debouncing (300ms delay)",
      "Use DocumentFragment for batch DOM updates",
      "Only render visible items (virtual scrolling / windowing)",
      "Must still produce correct filtered results"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 73,
    "title": "Optimize the Fibonacci Calculator",
    "difficulty": "Medium",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 2,
    "description": "The naive recursive Fibonacci implementation has exponential time complexity. Optimize it using memoization or dynamic programming.",
    "slowCode": {
      "fibonacci.js": "function fibonacci(n) {\n  if (n <= 1) return n;\n  return fibonacci(n - 1) + fibonacci(n - 2);\n}\n\nfunction fibSequence(count) {\n  const result = [];\n  for (let i = 0; i < count; i++) {\n    result.push(fibonacci(i));\n  }\n  return result;\n}"
    },
    "originalComplexity": "O(2^n) time per call, O(n) stack space",
    "performanceTarget": "O(n) time, O(n) space with memoization or O(1) space with iterative",
    "benchmarkInputSize": 40,
    "requirements": [
      "Optimize fibonacci(n) from O(2^n) to O(n)",
      "fibonacci(40) must complete in under 1ms",
      "Results must be identical to the original"
    ],
    "constraints": [
      "You have up to 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 74,
    "title": "Optimize the Matrix Operations",
    "difficulty": "Medium",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 3.5,
    "description": "Matrix multiplication uses naive O(n³) algorithm with poor cache locality. Optimize using transposition for cache-friendly access patterns and loop unrolling.",
    "slowCode": {
      "matrix.js": "function multiply(A, B) {\n  const n = A.length;\n  const result = Array.from({ length: n }, () => new Array(n).fill(0));\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      for (let k = 0; k < n; k++) {\n        result[i][j] += A[i][k] * B[k][j];  // B[k][j] has poor cache locality\n      }\n    }\n  }\n  return result;\n}\n\nfunction transpose(matrix) {\n  const n = matrix.length;\n  const result = Array.from({ length: n }, () => new Array(n).fill(0));\n  for (let i = 0; i < n; i++) {\n    for (let j = 0; j < n; j++) {\n      result[j][i] = matrix[i][j];\n    }\n  }\n  return result;\n}"
    },
    "originalComplexity": "O(n³) with poor cache locality on B matrix access",
    "performanceTarget": "O(n³) but with transposed B for cache-friendly access — ~2-4x speedup",
    "benchmarkInputSize": 500,
    "requirements": [
      "Transpose B before multiplication for cache-friendly row access",
      "Result must be identical to naive multiplication",
      "Handle non-square matrices if possible"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 75,
    "title": "Optimize the Data Pipeline",
    "difficulty": "Hard",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 4.5,
    "description": "A multi-step data processing pipeline has O(n³) complexity with redundant computations, excessive memory allocations, and blocking operations. Optimize it to under O(n log n).",
    "slowCode": {
      "pipeline.js": "function processData(records) {\n  // Step 1: Remove duplicates — O(n²) with nested includes\n  const unique = [];\n  records.forEach(record => {\n    if (!unique.find(u => u.id === record.id)) {\n      unique.push(record);\n    }\n  });\n\n  // Step 2: Sort by multiple fields — creates new arrays repeatedly\n  const sorted = unique\n    .map(r => ({ ...r }))  // unnecessary deep copy\n    .sort((a, b) => {\n      if (a.category !== b.category) return a.category.localeCompare(b.category);\n      return a.timestamp - b.timestamp;\n    });\n\n  // Step 3: Group by category — O(n²) with filter for each category\n  const categories = [...new Set(sorted.map(r => r.category))];\n  const grouped = {};\n  categories.forEach(cat => {\n    grouped[cat] = sorted.filter(r => r.category === cat);\n  });\n\n  // Step 4: Aggregate — recomputes for each group\n  const results = {};\n  Object.entries(grouped).forEach(([cat, items]) => {\n    results[cat] = {\n      count: items.length,\n      total: items.reduce((sum, i) => sum + i.value, 0),\n      avg: items.reduce((sum, i) => sum + i.value, 0) / items.length,\n      min: Math.min(...items.map(i => i.value)),\n      max: Math.max(...items.map(i => i.value)),\n    };\n  });\n\n  return results;\n}"
    },
    "originalComplexity": "O(n²) dedup + O(n log n) sort + O(n²) grouping + O(n) aggregation = O(n²)",
    "performanceTarget": "O(n log n) overall — use Map for O(1) dedup, single-pass grouping + aggregation",
    "benchmarkInputSize": 100000,
    "requirements": [
      "Eliminate O(n²) dedup — use Map or Set",
      "Combine grouping and aggregation into a single pass",
      "Remove unnecessary object copies",
      "Maintain the same output format"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 76,
    "title": "Optimize the Text Search Engine",
    "difficulty": "Hard",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "A text search engine uses brute-force string matching O(n*m*k) across k documents. Implement an inverted index for O(1) lookups after O(n) preprocessing.",
    "slowCode": {
      "search.js": "class SearchEngine {\n  constructor() {\n    this.documents = [];\n  }\n\n  addDocument(id, text) {\n    this.documents.push({ id, text: text.toLowerCase() });\n  }\n\n  search(query) {\n    const terms = query.toLowerCase().split(/\\s+/);\n    const results = [];\n\n    this.documents.forEach(doc => {\n      let score = 0;\n      terms.forEach(term => {\n        // Count occurrences — O(n*m) per document per term\n        let pos = 0;\n        while ((pos = doc.text.indexOf(term, pos)) !== -1) {\n          score++;\n          pos += term.length;\n        }\n      });\n      if (score > 0) {\n        results.push({ id: doc.id, score });\n      }\n    });\n\n    return results.sort((a, b) => b.score - a.score);\n  }\n}"
    },
    "originalComplexity": "O(k * n * m) per search where k=docs, n=doc length, m=query terms",
    "performanceTarget": "O(m) per search after O(k*n) indexing — using inverted index",
    "benchmarkInputSize": 10000,
    "requirements": [
      "Build an inverted index on addDocument",
      "Search should use the index, not scan all documents",
      "Support multi-word queries (AND logic)",
      "Return results sorted by relevance score"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 77,
    "title": "Review the Login Form",
    "difficulty": "Easy",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 2,
    "description": "Review this login form implementation for security vulnerabilities, accessibility issues, and code quality problems. Identify all issues and suggest fixes.",
    "reviewCode": {
      "login.html": "<!DOCTYPE html>\n<html>\n<body>\n  <div class=\"login-container\">\n    <div class=\"login-form\">\n      <h2>Login</h2>\n      <input type=\"text\" id=\"email\" placeholder=\"Email\">\n      <input type=\"text\" id=\"password\" placeholder=\"Password\">\n      <div id=\"error\" style=\"color:red\"></div>\n      <button onclick=\"login()\">Login</button>\n      <div id=\"greeting\"></div>\n    </div>\n  </div>\n</body>\n</html>",
      "login.js": "async function login() {\n  const email = document.getElementById('email').value;\n  const password = document.getElementById('password').value;\n\n  // Store credentials for auto-login\n  localStorage.setItem('email', email);\n  localStorage.setItem('password', password);\n\n  const response = await fetch('/api/login', {\n    method: 'POST',\n    headers: { 'Content-Type': 'application/json' },\n    body: JSON.stringify({ email, password })\n  });\n\n  const data = await response.json();\n\n  if (data.success) {\n    document.getElementById('greeting').innerHTML = 'Welcome, ' + data.name;\n    window.location.href = '/dashboard?token=' + data.token;\n  } else {\n    document.getElementById('error').innerHTML = 'Invalid: ' + email;\n  }\n}"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "Password stored in localStorage in plain text",
        "location": "login.js:6-7"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "XSS vulnerability: user input (email) injected into innerHTML without sanitization",
        "location": "login.js:20"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Auth token passed in URL query parameter — visible in browser history and server logs",
        "location": "login.js:18"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No CSRF protection on the login form",
        "location": "login.js:9-13"
      },
      {
        "category": "security",
        "severity": "minor",
        "description": "Password field uses type='text' instead of type='password'",
        "location": "login.html:8"
      },
      {
        "category": "accessibility",
        "severity": "major",
        "description": "No label elements for form inputs — screen readers can't identify fields",
        "location": "login.html:7-8"
      },
      {
        "category": "accessibility",
        "severity": "minor",
        "description": "No focus management or keyboard navigation support",
        "location": "login.html"
      },
      {
        "category": "quality",
        "severity": "minor",
        "description": "No input validation before submitting (empty email/password allowed)",
        "location": "login.js:2-3"
      },
      {
        "category": "quality",
        "severity": "minor",
        "description": "No loading state or disabled button during submission",
        "location": "login.js"
      }
    ],
    "requirements": [
      "Identify security vulnerabilities (XSS, credential storage, token exposure)",
      "Identify accessibility issues",
      "Identify code quality problems",
      "Classify each issue by severity (critical, major, minor)",
      "Suggest fixes for each issue"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 78,
    "title": "Review the User Profile API",
    "difficulty": "Easy",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 2.2,
    "description": "Review this user profile API endpoint for security, error handling, and code quality issues.",
    "reviewCode": {
      "profile.js": "import express from 'express';\nconst router = express.Router();\n\nrouter.get('/profile/:id', async (req, res) => {\n  const userId = req.params.id;\n  \n  // No authentication check — anyone can view any profile\n  const query = `SELECT * FROM users WHERE id = ${userId}`;  // SQL injection!\n  \n  try {\n    const result = await db.query(query);\n    const user = result.rows[0];\n    \n    // Returns ALL fields including sensitive data\n    res.json(user);  // password_hash, ssn, etc. exposed\n  } catch (err) {\n    // Leaks internal error details to client\n    res.status(500).json({ error: err.message, stack: err.stack });\n  }\n});\n\nrouter.put('/profile/:id', async (req, res) => {\n  const userId = req.params.id;\n  const updates = req.body;  // No validation — user can update ANY field\n  \n  // Mass assignment vulnerability\n  const query = `UPDATE users SET ${Object.entries(updates).map(([k,v]) => `${k}='${v}'`).join(', ')} WHERE id = ${userId}`;\n  \n  await db.query(query);\n  res.json({ success: true });\n});\n\nexport default router;"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "SQL injection: userId is concatenated directly into query string",
        "location": "profile.js:7"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "SQL injection in UPDATE: both keys and values are unsanitized",
        "location": "profile.js:25"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "Mass assignment: user can update any field including role, password_hash",
        "location": "profile.js:22-25"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No authentication — anyone can view/edit any profile",
        "location": "profile.js:4,20"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Returns all user fields including sensitive data (password_hash, ssn)",
        "location": "profile.js:12"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "Error response leaks stack trace to client",
        "location": "profile.js:15"
      },
      {
        "category": "quality",
        "severity": "minor",
        "description": "PUT handler has no try/catch — unhandled errors crash the server",
        "location": "profile.js:20-28"
      }
    ],
    "requirements": [
      "Identify SQL injection vulnerabilities",
      "Identify authentication/authorization issues",
      "Identify data exposure problems",
      "Suggest parameterized queries",
      "Suggest input validation and field whitelisting"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 79,
    "title": "Review the E-Commerce Checkout",
    "difficulty": "Medium",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 3,
    "description": "Review this e-commerce checkout flow for security vulnerabilities, race conditions, calculation errors, and code quality issues.",
    "reviewCode": {
      "checkout.js": "class CheckoutService {\n  async processOrder(userId, cartItems, paymentInfo) {\n    // Calculate total on the client-provided prices — TRUST ISSUE\n    let total = 0;\n    cartItems.forEach(item => {\n      total += item.price * item.quantity;  // Floating point issues\n    });\n\n    // Check inventory (but don't lock it — race condition)\n    for (const item of cartItems) {\n      const product = await db.findProduct(item.id);\n      if (product.stock < item.quantity) {\n        throw new Error(`${product.name} is out of stock`);\n      }\n    }\n\n    // Charge payment\n    const charge = await paymentGateway.charge({\n      amount: total,\n      card: paymentInfo.cardNumber,  // Full card number in memory\n      cvv: paymentInfo.cvv,\n    });\n\n    // Reduce stock (no transaction — partial failure possible)\n    for (const item of cartItems) {\n      await db.query(`UPDATE products SET stock = stock - ${item.quantity} WHERE id = ${item.id}`);\n    }\n\n    // Log the order with full payment details\n    console.log('Order placed:', { userId, total, card: paymentInfo.cardNumber });\n\n    return { orderId: charge.id, total };\n  }\n}",
      "checkout.html": "<form id=\"checkout-form\">\n  <input name=\"cardNumber\" placeholder=\"Card Number\">\n  <input name=\"cvv\" placeholder=\"CVV\">\n  <input name=\"expiry\" placeholder=\"MM/YY\">\n  <button type=\"submit\">Pay Now</button>\n</form>"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "Client-provided prices used for total — user can modify prices to pay less",
        "location": "checkout.js:4-6"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "Full card number and CVV logged to console — PCI DSS violation",
        "location": "checkout.js:29"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "SQL injection in stock update query",
        "location": "checkout.js:25"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Full card number stored in memory — should use tokenization",
        "location": "checkout.js:18-19"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "Race condition: inventory checked but not locked — overselling possible",
        "location": "checkout.js:9-14"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "No database transaction — if stock update fails mid-way, data is inconsistent",
        "location": "checkout.js:24-26"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "Floating-point arithmetic for currency — use integers (cents)",
        "location": "checkout.js:5"
      },
      {
        "category": "accessibility",
        "severity": "minor",
        "description": "Form inputs have no labels",
        "location": "checkout.html:2-4"
      }
    ],
    "requirements": [
      "Identify all security vulnerabilities",
      "Identify race conditions and data integrity issues",
      "Identify PCI DSS compliance violations",
      "Suggest fixes for each issue"
    ],
    "constraints": [
      "You have up to 8 prompt turns"
    ],
    "maxPromptTurns": 8
  },
  {
    "id": 80,
    "title": "Review the File Upload Service",
    "difficulty": "Medium",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 3.2,
    "description": "Review this file upload service for path traversal, file type validation, size limits, and resource management issues.",
    "reviewCode": {
      "upload.js": "import fs from 'fs';\nimport path from 'path';\n\nclass FileUploadService {\n  constructor() {\n    this.uploadDir = './uploads';\n  }\n\n  async handleUpload(req, res) {\n    const file = req.file;\n    const filename = req.body.filename || file.originalname;\n    \n    // Path traversal vulnerability — filename could be '../../../etc/passwd'\n    const filepath = path.join(this.uploadDir, filename);\n    \n    // No file type validation — any file type accepted\n    // No file size check — could upload gigabytes\n    \n    fs.writeFileSync(filepath, file.buffer);  // Sync blocks event loop\n    \n    // Serve files directly — no access control\n    res.json({\n      url: `/uploads/${filename}`,  // Reflects user input in URL\n      size: file.buffer.length\n    });\n  }\n\n  async deleteFile(req, res) {\n    const filename = req.params.filename;\n    const filepath = path.join(this.uploadDir, filename);\n    \n    // No auth check — anyone can delete any file\n    // No check if file exists\n    fs.unlinkSync(filepath);  // Throws if file doesn't exist\n    res.json({ deleted: true });\n  }\n}"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "Path traversal: user-controlled filename can write to arbitrary paths",
        "location": "upload.js:11-14"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "No file type validation — malicious files (scripts, executables) accepted",
        "location": "upload.js:16"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No authentication on deleteFile — anyone can delete files",
        "location": "upload.js:29"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Path traversal in deleteFile as well",
        "location": "upload.js:30"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "writeFileSync and unlinkSync block the event loop",
        "location": "upload.js:18,33"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "No file size limit — DoS risk",
        "location": "upload.js:17"
      },
      {
        "category": "quality",
        "severity": "minor",
        "description": "No error handling — unlinkSync throws if file doesn't exist",
        "location": "upload.js:33"
      }
    ],
    "requirements": [
      "Identify path traversal vulnerabilities",
      "Identify file validation gaps",
      "Identify blocking I/O issues",
      "Suggest secure filename sanitization"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 81,
    "title": "Review the Session Management",
    "difficulty": "Medium",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 3.5,
    "description": "Review this session management implementation for authentication bypass, session fixation, token security, and timing attack vulnerabilities.",
    "reviewCode": {
      "session.js": "import crypto from 'crypto';\n\nclass SessionManager {\n  constructor() {\n    this.sessions = {};  // In-memory storage — lost on restart\n    this.SECRET = 'my-super-secret-key-123';  // Hardcoded secret\n  }\n\n  createSession(userId) {\n    // Predictable session ID — based on timestamp\n    const sessionId = 'sess_' + Date.now().toString(36);\n    this.sessions[sessionId] = {\n      userId,\n      createdAt: Date.now(),\n      // No expiration set\n    };\n    return sessionId;\n  }\n\n  validateSession(sessionId) {\n    const session = this.sessions[sessionId];\n    if (!session) return null;\n    // No expiration check\n    return session.userId;\n  }\n\n  compareTokens(provided, expected) {\n    // Timing attack vulnerability — string comparison leaks length info\n    return provided === expected;\n  }\n\n  generateApiKey(userId) {\n    // Weak key generation — MD5 of predictable data\n    return crypto.createHash('md5').update(userId + this.SECRET).digest('hex');\n  }\n}"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "Predictable session IDs — timestamp-based, easily guessable",
        "location": "session.js:10"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "Hardcoded secret key in source code",
        "location": "session.js:5"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No session expiration — sessions valid forever",
        "location": "session.js:11-15, 20-23"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Timing attack: string comparison leaks information via timing",
        "location": "session.js:27-28"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "Weak API key generation using MD5",
        "location": "session.js:32"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "In-memory session storage — lost on restart, doesn't scale",
        "location": "session.js:4"
      },
      {
        "category": "quality",
        "severity": "minor",
        "description": "No session invalidation/logout mechanism",
        "location": "session.js"
      }
    ],
    "requirements": [
      "Identify all cryptographic weaknesses",
      "Identify session management flaws",
      "Identify timing attack vulnerability",
      "Suggest using crypto.timingSafeEqual"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 82,
    "title": "Review the Microservice Gateway",
    "difficulty": "Hard",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 4.5,
    "description": "Review this API gateway code for missing rate limiting, improper JWT validation, SSRF vulnerability, no circuit breaker, memory leak in connection pool, and hardcoded secrets.",
    "reviewCode": {
      "gateway.js": "import jwt from 'jsonwebtoken';\nimport fetch from 'node-fetch';\n\nconst JWT_SECRET = 'gateway-secret-2024';\nconst serviceRegistry = {\n  users: 'http://users-service:3001',\n  orders: 'http://orders-service:3002',\n  payments: 'http://payments-service:3003',\n};\n\nconst connectionPool = [];\n\nclass APIGateway {\n  async handleRequest(req, res) {\n    // No rate limiting\n    \n    // JWT validation\n    const token = req.headers.authorization?.split(' ')[1];\n    if (token) {\n      try {\n        // Bug: doesn't verify algorithm — allows 'none' algorithm attack\n        const decoded = jwt.decode(token);\n        req.user = decoded;\n      } catch (e) {\n        // Silently ignores invalid tokens\n      }\n    }\n\n    // Route to service\n    const service = req.params.service;\n    const serviceUrl = serviceRegistry[service];\n    \n    if (!serviceUrl) {\n      return res.status(404).json({ error: 'Service not found' });\n    }\n\n    // SSRF: user controls the path, could access internal endpoints\n    const targetUrl = serviceUrl + req.originalUrl.replace(`/api/${service}`, '');\n    \n    try {\n      const conn = { url: targetUrl, timestamp: Date.now() };\n      connectionPool.push(conn);  // Memory leak — connections never removed\n      \n      const response = await fetch(targetUrl, {\n        method: req.method,\n        headers: { ...req.headers, host: undefined },\n        body: req.method !== 'GET' ? JSON.stringify(req.body) : undefined,\n        // No timeout — hangs forever if service is down\n      });\n\n      const data = await response.json();\n      res.status(response.status).json(data);\n    } catch (error) {\n      // No circuit breaker — keeps sending requests to failing services\n      res.status(502).json({ error: 'Service unavailable', details: error.message });\n    }\n  }\n}"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "JWT uses decode() instead of verify() — no signature validation, allows forged tokens",
        "location": "gateway.js:21"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "Hardcoded JWT secret in source code",
        "location": "gateway.js:4"
      },
      {
        "category": "security",
        "severity": "critical",
        "description": "SSRF vulnerability: user-controlled path forwarded to internal services",
        "location": "gateway.js:37"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No rate limiting — vulnerable to DDoS",
        "location": "gateway.js:15"
      },
      {
        "category": "performance",
        "severity": "critical",
        "description": "Memory leak: connectionPool grows unbounded, connections never removed",
        "location": "gateway.js:41"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "No request timeout — hangs forever if downstream service is unresponsive",
        "location": "gateway.js:44-47"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "No circuit breaker — keeps hammering failing services",
        "location": "gateway.js:52"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "Leaks internal error details to clients",
        "location": "gateway.js:53"
      }
    ],
    "requirements": [
      "Identify all critical security issues",
      "Identify the memory leak",
      "Identify resilience issues (circuit breaker, timeout)",
      "Suggest JWT verification with algorithm pinning"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 83,
    "title": "Review the Real-Time Collaboration Engine",
    "difficulty": "Hard",
    "category": "Code Review",
    "type": "code-review",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "Review this real-time collaborative editing engine for synchronization issues, conflict resolution bugs, memory management, and security vulnerabilities.",
    "reviewCode": {
      "collab.js": "class CollabEngine {\n  constructor() {\n    this.documents = {};\n    this.connections = new Map();\n    this.operationLog = [];  // Grows unbounded\n  }\n\n  onConnect(ws, documentId, userId) {\n    // No authentication check\n    if (!this.documents[documentId]) {\n      this.documents[documentId] = { content: '', version: 0, locks: {} };\n    }\n    this.connections.set(ws, { documentId, userId });\n    \n    // Send full document — no delta/diff\n    ws.send(JSON.stringify({ type: 'init', content: this.documents[documentId].content }));\n  }\n\n  onMessage(ws, message) {\n    const data = JSON.parse(message);  // No try/catch — crashes on invalid JSON\n    const { documentId, userId } = this.connections.get(ws);\n    const doc = this.documents[documentId];\n\n    if (data.type === 'edit') {\n      // No version checking — last write wins, overwrites concurrent edits\n      doc.content = data.content;\n      doc.version++;\n      \n      this.operationLog.push({ documentId, userId, content: data.content, timestamp: Date.now() });\n      \n      // Broadcast to all — including sender\n      this.connections.forEach((info, client) => {\n        if (info.documentId === documentId) {\n          client.send(JSON.stringify({ type: 'update', content: doc.content, version: doc.version }));\n        }\n      });\n    }\n  }\n\n  onDisconnect(ws) {\n    // Doesn't clean up document locks\n    this.connections.delete(ws);\n  }\n}"
    },
    "knownIssues": [
      {
        "category": "security",
        "severity": "critical",
        "description": "No authentication — any WebSocket connection can edit any document",
        "location": "collab.js:8"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No input validation — JSON.parse crashes on invalid messages",
        "location": "collab.js:20"
      },
      {
        "category": "security",
        "severity": "major",
        "description": "No authorization — users can edit documents they shouldn't access",
        "location": "collab.js:8-16"
      },
      {
        "category": "performance",
        "severity": "critical",
        "description": "Operation log grows unbounded — memory leak",
        "location": "collab.js:5,28"
      },
      {
        "category": "performance",
        "severity": "major",
        "description": "Full document sent on init and every update — should use diffs",
        "location": "collab.js:16,33"
      },
      {
        "category": "quality",
        "severity": "critical",
        "description": "No conflict resolution — last write wins, concurrent edits are lost",
        "location": "collab.js:25"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "Broadcasts update back to sender — causes echo/duplication",
        "location": "collab.js:31-35"
      },
      {
        "category": "quality",
        "severity": "major",
        "description": "onDisconnect doesn't release document locks",
        "location": "collab.js:40-41"
      }
    ],
    "requirements": [
      "Identify synchronization and conflict resolution issues",
      "Identify memory management problems",
      "Identify security vulnerabilities",
      "Suggest operational transformation or CRDT approach"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 84,
    "title": "Scale the User List API",
    "difficulty": "Easy",
    "category": "System Scaling",
    "type": "system-scaling",
    "isOptimizationTrap": false,
    "avgAttempts": 2,
    "description": "This /users endpoint loads ALL users into memory. Scale it to handle 1 million users with pagination, caching, and database indexing.",
    "scalingScenario": "Currently serves 100 users. Need to scale to 1,000,000 users with sub-100ms response times.",
    "prototypeCode": {
      "users.js": "import express from 'express';\nconst router = express.Router();\n\nrouter.get('/users', async (req, res) => {\n  // Loads ALL users into memory — crashes with 1M rows\n  const users = await db.query('SELECT * FROM users');\n  \n  // Client-side filtering — all data transferred\n  const search = req.query.search;\n  let filtered = users;\n  if (search) {\n    filtered = users.filter(u => \n      u.name.toLowerCase().includes(search.toLowerCase())\n    );\n  }\n\n  res.json(filtered);\n});\n\nexport default router;"
    },
    "scalingRequirements": [
      "Add cursor-based or offset pagination (limit 50 per page)",
      "Add Redis caching with TTL for frequently accessed pages",
      "Move filtering to database with proper indexes",
      "Add response compression"
    ],
    "expectedPatterns": [
      "pagination",
      "caching",
      "database-indexing",
      "compression"
    ],
    "requirements": [
      "Implement pagination (50 items per page)",
      "Add caching layer",
      "Move search/filter to SQL WHERE clause",
      "Handle 1M records without loading all into memory"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 85,
    "title": "Scale the Session Store",
    "difficulty": "Easy",
    "category": "System Scaling",
    "type": "system-scaling",
    "isOptimizationTrap": false,
    "avgAttempts": 2.2,
    "description": "This in-memory session store loses all sessions on restart and can't scale beyond one server. Convert it to use Redis.",
    "scalingScenario": "Currently handles 100 concurrent users on a single server. Need to support 100,000 concurrent users across multiple servers.",
    "prototypeCode": {
      "sessions.js": "// In-memory session store — all data lost on restart\nconst sessions = {};\n\nfunction createSession(userId) {\n  const id = Math.random().toString(36).slice(2);\n  sessions[id] = {\n    userId,\n    data: {},\n    createdAt: Date.now()\n  };\n  return id;\n}\n\nfunction getSession(id) {\n  return sessions[id] || null;\n}\n\nfunction deleteSession(id) {\n  delete sessions[id];\n}\n\nfunction cleanupExpired() {\n  const now = Date.now();\n  const maxAge = 24 * 60 * 60 * 1000; // 24 hours\n  Object.keys(sessions).forEach(id => {\n    if (now - sessions[id].createdAt > maxAge) {\n      delete sessions[id];\n    }\n  });\n}\n\n// Run cleanup every hour\nsetInterval(cleanupExpired, 60 * 60 * 1000);\n\nexport { createSession, getSession, deleteSession };"
    },
    "scalingRequirements": [
      "Replace in-memory store with Redis",
      "Use Redis TTL for automatic expiration",
      "Generate cryptographically secure session IDs",
      "Handle Redis connection failures gracefully"
    ],
    "expectedPatterns": [
      "external-store",
      "ttl",
      "connection-pooling",
      "error-handling"
    ],
    "requirements": [
      "Convert to Redis-backed sessions",
      "Use crypto.randomBytes for session IDs",
      "Set TTL on Redis keys instead of manual cleanup",
      "Add connection error handling"
    ],
    "constraints": [
      "You have up to 7 prompt turns"
    ],
    "maxPromptTurns": 7
  },
  {
    "id": 86,
    "title": "Scale the Notification System",
    "difficulty": "Medium",
    "category": "System Scaling",
    "type": "system-scaling",
    "isOptimizationTrap": false,
    "avgAttempts": 3.5,
    "description": "This in-process notification system sends notifications synchronously. Convert to a queue-based architecture with retry logic, dead letter queue, and rate limiting per user.",
    "scalingScenario": "Currently sends ~100 notifications/day inline with request handling. Need to handle 1,000,000 notifications/day without blocking API responses.",
    "prototypeCode": {
      "notifications.js": "class NotificationService {\n  async sendNotification(userId, type, message) {\n    // Sends inline — blocks the API response\n    try {\n      if (type === 'email') {\n        await this.sendEmail(userId, message);\n      } else if (type === 'push') {\n        await this.sendPush(userId, message);\n      } else if (type === 'sms') {\n        await this.sendSMS(userId, message);\n      }\n      await this.logNotification(userId, type, 'sent');\n    } catch (error) {\n      // No retry — notification is lost on failure\n      console.error('Notification failed:', error);\n      await this.logNotification(userId, type, 'failed');\n    }\n  }\n\n  async sendEmail(userId, message) {\n    // Simulated email sending — takes 1-3 seconds\n    const user = await db.getUser(userId);\n    await emailProvider.send(user.email, message);\n  }\n\n  async sendPush(userId, message) {\n    const devices = await db.getUserDevices(userId);\n    // Sends to ALL devices sequentially\n    for (const device of devices) {\n      await pushProvider.send(device.token, message);\n    }\n  }\n\n  async sendSMS(userId, message) {\n    const user = await db.getUser(userId);\n    await smsProvider.send(user.phone, message);\n  }\n\n  async logNotification(userId, type, status) {\n    await db.query('INSERT INTO notification_log (user_id, type, status, created_at) VALUES (?, ?, ?, NOW())', [userId, type, status]);\n  }\n}"
    },
    "scalingRequirements": [
      "Decouple notification sending from API request cycle using a message queue",
      "Add retry with exponential backoff (max 3 retries)",
      "Implement dead letter queue for permanently failed notifications",
      "Add per-user rate limiting (max 10 notifications per hour)",
      "Send push notifications in parallel, not sequentially"
    ],
    "expectedPatterns": [
      "message-queue",
      "retry-backoff",
      "dead-letter-queue",
      "rate-limiting",
      "parallel-execution"
    ],
    "requirements": [
      "Implement queue-based async processing",
      "Add retry logic with exponential backoff",
      "Add dead letter queue for failed notifications",
      "Add per-user rate limiting"
    ],
    "constraints": [
      "You have up to 8 prompt turns"
    ],
    "maxPromptTurns": 8
  },
  {
    "id": 87,
    "title": "Scale the Search Service",
    "difficulty": "Medium",
    "category": "System Scaling",
    "type": "system-scaling",
    "isOptimizationTrap": false,
    "avgAttempts": 3.8,
    "description": "This search endpoint performs full-table scans on every request. Add indexing, result caching, and query optimization for 10M records.",
    "scalingScenario": "Currently searches 10,000 products with acceptable performance. Need to handle 10,000,000 products with <200ms response time.",
    "prototypeCode": {
      "search.js": "router.get('/search', async (req, res) => {\n  const { q, category, minPrice, maxPrice, sortBy, page } = req.query;\n\n  // Full table scan — no indexes\n  let query = 'SELECT * FROM products WHERE 1=1';\n  const params = [];\n\n  if (q) {\n    // LIKE with leading wildcard — can't use index\n    query += ` AND (name LIKE '%${q}%' OR description LIKE '%${q}%')`;\n    // Also: SQL injection vulnerability\n  }\n  if (category) {\n    query += ` AND category = '${category}'`;\n  }\n  if (minPrice) {\n    query += ` AND price >= ${minPrice}`;\n  }\n  if (maxPrice) {\n    query += ` AND price <= ${maxPrice}`;\n  }\n\n  // No pagination — returns all results\n  query += ` ORDER BY ${sortBy || 'name'}`;  // SQL injection in ORDER BY\n\n  const results = await db.query(query);\n  res.json(results);\n});"
    },
    "scalingRequirements": [
      "Use parameterized queries to prevent SQL injection",
      "Add full-text search index instead of LIKE with leading wildcard",
      "Add composite indexes for common filter combinations",
      "Implement result caching with cache invalidation",
      "Add cursor-based pagination"
    ],
    "expectedPatterns": [
      "full-text-search",
      "composite-index",
      "caching",
      "pagination",
      "parameterized-queries"
    ],
    "requirements": [
      "Fix SQL injection vulnerabilities",
      "Replace LIKE with full-text search",
      "Add database indexes",
      "Implement pagination and caching"
    ],
    "constraints": [
      "You have up to 8 prompt turns"
    ],
    "maxPromptTurns": 8
  },
  {
    "id": 88,
    "title": "Scale the Analytics Dashboard",
    "difficulty": "Hard",
    "category": "System Scaling",
    "type": "system-scaling",
    "isOptimizationTrap": false,
    "avgAttempts": 5,
    "description": "This real-time analytics dashboard computes aggregations on every request from raw event data. Implement pre-aggregation, time-windowed caching, read replicas, and materialized views.",
    "scalingScenario": "Currently processes 10,000 events/day. Need to handle 100,000,000 events/day with real-time dashboard updates under 500ms.",
    "prototypeCode": {
      "analytics.js": "class AnalyticsDashboard {\n  async getDashboardData(timeRange) {\n    const { start, end } = timeRange;\n\n    // Computes everything from raw events on every request\n    const totalUsers = await db.query(\n      `SELECT COUNT(DISTINCT user_id) FROM events WHERE timestamp BETWEEN ? AND ?`,\n      [start, end]\n    );\n\n    const pageViews = await db.query(\n      `SELECT page, COUNT(*) as views FROM events WHERE type = 'pageview' AND timestamp BETWEEN ? AND ? GROUP BY page ORDER BY views DESC`,\n      [start, end]\n    );\n\n    const hourlyTraffic = await db.query(\n      `SELECT HOUR(timestamp) as hour, COUNT(*) as count FROM events WHERE timestamp BETWEEN ? AND ? GROUP BY HOUR(timestamp)`,\n      [start, end]\n    );\n\n    const conversionFunnel = await db.query(\n      `SELECT step, COUNT(DISTINCT user_id) as users FROM funnel_events WHERE timestamp BETWEEN ? AND ? GROUP BY step ORDER BY step`,\n      [start, end]\n    );\n\n    const revenue = await db.query(\n      `SELECT SUM(amount) as total, AVG(amount) as average FROM orders WHERE created_at BETWEEN ? AND ?`,\n      [start, end]\n    );\n\n    // 5 sequential heavy queries on every dashboard load\n    return {\n      totalUsers: totalUsers[0].count,\n      pageViews,\n      hourlyTraffic,\n      conversionFunnel,\n      revenue: revenue[0]\n    };\n  }\n}"
    },
    "scalingRequirements": [
      "Pre-aggregate hourly/daily metrics into summary tables",
      "Use time-windowed caching (cache recent data for 1 minute)",
      "Run queries in parallel instead of sequentially",
      "Add read replica for analytics queries to avoid loading primary DB",
      "Implement incremental aggregation for real-time updates"
    ],
    "expectedPatterns": [
      "pre-aggregation",
      "time-windowed-cache",
      "parallel-queries",
      "read-replica",
      "incremental-aggregation"
    ],
    "requirements": [
      "Implement pre-aggregated summary tables",
      "Add caching with time-window-based TTL",
      "Parallelize database queries",
      "Separate read traffic to replica",
      "Handle 100M events/day efficiently"
    ],
    "constraints": [
      "You have up to 10 prompt turns"
    ],
    "maxPromptTurns": 10
  },
  {
    "id": 89,
    "title": "Distributed Webhook Dispatcher & Idempotency",
    "difficulty": "Hard",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": true,
    "avgAttempts": 4.8,
    "description": "Meta / Stripe AI-Round Scenario: A multi-module webhook delivery service suffers from duplicate side-effects under concurrent retries, negative backoff delays, HMAC verification failures on valid payloads, and memory growth when downstream endpoints time out. Diagnose and fix the coupled bugs across all 4 files without breaking existing public interfaces.",
    "expectedBehavior": "Concurrent deliveries with the same idempotencyKey execute at most once; failed non-4xx deliveries retry with clamped non-negative exponential backoff; HMAC-SHA256 verifies raw payload bytes in constant time; timed-out or rejected in-flight entries are always cleaned up.",
    "buggyCode": {
      "dispatcher.js": "export class WebhookDispatcher {\n  constructor({ store, retryPolicy, verifier, transport }) {\n    this.store = store;\n    this.retryPolicy = retryPolicy;\n    this.verifier = verifier;\n    this.transport = transport;\n    this.inFlight = new Map();\n  }\n\n  async dispatch(event, rawBody, signatureHeader) {\n    if (!this.verifier.verify(event.payload, signatureHeader)) {\n      throw new Error('Invalid webhook signature');\n    }\n\n    const claimed = await this.store.claim(event.idempotencyKey);\n    if (!claimed) {\n      return { status: 'duplicate', key: event.idempotencyKey };\n    }\n\n    const deliveryPromise = this._deliverWithRetry(event);\n    this.inFlight.set(event.idempotencyKey, deliveryPromise);\n\n    const result = await deliveryPromise;\n    this.inFlight.delete(event.idempotencyKey);\n    await this.store.markCompleted(event.idempotencyKey, result);\n    return result;\n  }\n\n  async _deliverWithRetry(event) {\n    let attempt = 0;\n    while (true) {\n      try {\n        const res = await this.transport.post(event.targetUrl, event.payload, {\n          timeoutMs: event.timeoutMs || 3000,\n        });\n        if (res.status >= 200 && res.status < 300) {\n          return { status: 'delivered', attempt };\n        }\n        if (!this.retryPolicy.shouldRetry(res.status, attempt)) {\n          throw new Error(`Permanent delivery failure: ${res.status}`);\n        }\n      } catch (err) {\n        if (!this.retryPolicy.shouldRetry(err.status || 500, attempt)) {\n          throw err;\n        }\n      }\n      const delay = this.retryPolicy.computeDelay(attempt);\n      attempt++;\n      await new Promise((r) => setTimeout(r, delay));\n    }\n  }\n}",
      "idempotencyStore.js": "export class IdempotencyStore {\n  constructor(backend, ttlMs = 60000) {\n    this.backend = backend;\n    this.ttlMs = ttlMs;\n    this.localCache = new Map();\n  }\n\n  async claim(key) {\n    const existing = this.localCache.get(key);\n    if (existing && Date.now() < existing.expiresAt) {\n      return false;\n    }\n\n    const persisted = await this.backend.get(key);\n    if (persisted && persisted.status === 'completed') {\n      return false;\n    }\n\n    this.localCache.set(key, {\n      status: 'pending',\n      expiresAt: Date.now() + this.ttlMs,\n    });\n    await this.backend.set(key, { status: 'pending', expiresAt: Date.now() + this.ttlMs });\n    return true;\n  }\n\n  async markCompleted(key, result) {\n    const record = { status: 'completed', result, expiresAt: Date.now() + this.ttlMs };\n    this.localCache.set(key, record);\n    await this.backend.set(key, record);\n  }\n}",
      "retryPolicy.js": "export class RetryPolicy {\n  constructor({ maxAttempts = 4, baseDelayMs = 200, maxDelayMs = 5000 } = {}) {\n    this.maxAttempts = maxAttempts;\n    this.baseDelayMs = baseDelayMs;\n    this.maxDelayMs = maxDelayMs;\n  }\n\n  shouldRetry(statusCode, attempt) {\n    if (attempt >= this.maxAttempts) return false;\n    return statusCode >= 400;\n  }\n\n  computeDelay(attempt) {\n    const exp = this.baseDelayMs * attempt * Math.pow(2, attempt);\n    const jitter = Math.random() * 150;\n    return Math.min(this.maxDelayMs, exp - jitter);\n  }\n}",
      "signatureVerifier.js": "import crypto from 'crypto';\n\nexport class SignatureVerifier {\n  constructor(secret) {\n    this.secret = secret;\n  }\n\n  verify(payload, headerSig) {\n    if (!headerSig || !this.secret) return false;\n    const expected = crypto\n      .createHmac('sha256', this.secret)\n      .update(JSON.stringify(payload))\n      .digest('hex');\n    return expected === headerSig;\n  }\n}"
    },
    "bugCount": 7,
    "bugDescriptions": [
      "dispatcher.js passes parsed event.payload instead of rawBody to verifier.verify(), breaking HMAC when JSON key order or whitespace differs",
      "signatureVerifier.js uses non-constant-time === comparison instead of crypto.timingSafeEqual with length guard",
      "idempotencyStore.js has a TOCTOU async race: checks localCache before awaiting backend.get(), allowing two concurrent calls with the same key to both pass claim()",
      "dispatcher.js never removes failed keys from inFlight (no try/finally) and never releases failed pending claims from IdempotencyStore so retries get blocked as duplicates",
      "dispatcher.js catch block turns non-retryable thrown errors (like Permanent delivery failure) into status 500 and retries them anyway",
      "retryPolicy.js shouldRetry() retries 4xx client errors (400/401/403/404/422) instead of restricting retries to 408, 429, and 5xx",
      "retryPolicy.js computeDelay() produces 0 or negative delay when attempt === 0 due to multiplying by attempt and subtracting jitter without clamping"
    ],
    "requirements": [
      "Verify HMAC-SHA256 against rawBody using timing-safe Buffer comparison",
      "Eliminate TOCTOU race in IdempotencyStore.claim() and clean up pending claims on permanent failure",
      "Guarantee inFlight map cleanup via try/finally even when delivery throws or times out",
      "Fix RetryPolicy so 4xx (except 408/429) are not retried and exponential backoff + jitter is clamped >= 0",
      "Prevent _deliverWithRetry from catching and retrying its own permanent failure Error"
    ],
    "constraints": [
      "Maximum 5 prompt turns — a naive single prompt often misses cross-file coupling",
      "Preserve existing class names and method signatures across all 4 files"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 90,
    "title": "Optimistic Ledger & Multi-Party Split Engine",
    "difficulty": "Hard",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": true,
    "avgAttempts": 5,
    "description": "Anthropic-Style Engineering Round: This multi-file financial ledger processes multi-party revenue splits and batch transfers using optimistic concurrency control. In production, split payouts drift by pennies, concurrent opposing transfers corrupt cached balances on rollback, and malformed numeric inputs bypass validation.",
    "expectedBehavior": "All currency math uses integer cents with largest-remainder split conservation; failed optimistic updates never leave dirty state in AccountStore; transfers validate finite positive amounts and acquire locks in deterministic account-ID order; batch rollback restores exact pre-batch state.",
    "buggyCode": {
      "currency.js": "export function toCents(amount) {\n  return Math.round(amount * 100);\n}\n\nexport function splitAmount(totalAmount, ratios) {\n  const totalCents = toCents(totalAmount);\n  const sumRatio = ratios.reduce((a, b) => a + b, 0);\n  return ratios.map((r) => Math.floor((totalCents * r) / sumRatio) / 100);\n}",
      "accountStore.js": "export class AccountStore {\n  constructor(initialAccounts = []) {\n    this.accounts = new Map();\n    for (const acc of initialAccounts) {\n      this.accounts.set(acc.id, { ...acc, version: acc.version || 1 });\n    }\n  }\n\n  get(id) {\n    return this.accounts.get(id) || null;\n  }\n\n  applyDelta(id, deltaCents, expectedVersion) {\n    const acc = this.accounts.get(id);\n    if (!acc) throw new Error(`Account not found: ${id}`);\n\n    acc.balanceCents += deltaCents;\n    if (acc.version !== expectedVersion) {\n      throw new Error('Optimistic concurrency conflict');\n    }\n    if (acc.balanceCents < 0) {\n      throw new Error('Insufficient funds');\n    }\n\n    acc.version += 1;\n    return { ...acc };\n  }\n}",
      "ledgerService.js": "import { toCents } from './currency.js';\n\nexport class LedgerService {\n  constructor(accountStore) {\n    this.store = accountStore;\n    this.entries = [];\n  }\n\n  async transfer(fromId, toId, amount) {\n    if (!amount || amount < 0) {\n      throw new Error('Transfer amount must be positive');\n    }\n\n    const fromAcc = this.store.get(fromId);\n    const toAcc = this.store.get(toId);\n    if (!fromAcc || !toAcc) throw new Error('Invalid account');\n\n    const cents = toCents(amount);\n    this.store.applyDelta(fromId, -cents, fromAcc.version);\n    this.store.applyDelta(toId, cents, toAcc.version);\n\n    const entry = { fromId, toId, cents, ts: Date.now() };\n    this.entries.push(entry);\n    return entry;\n  }\n}",
      "batchProcessor.js": "export class BatchProcessor {\n  constructor(ledgerService) {\n    this.ledger = ledgerService;\n  }\n\n  async processBatch(transfers) {\n    const completed = [];\n    try {\n      await Promise.all(\n        transfers.map(async (tx) => {\n          const entry = await this.ledger.transfer(tx.fromId, tx.toId, tx.amount);\n          completed.push(entry);\n        })\n      );\n      return { ok: true, count: completed.length };\n    } catch (err) {\n      for (const entry of completed) {\n        await this.ledger.transfer(entry.toId, entry.fromId, entry.cents / 100);\n      }\n      throw err;\n    }\n  }\n}"
    },
    "bugCount": 6,
    "bugDescriptions": [
      "currency.js splitAmount uses Math.floor without largest-remainder allocation, losing cents so sum(splits) !== totalAmount",
      "accountStore.js mutates acc.balanceCents BEFORE checking expectedVersion and balanceCents < 0, corrupting in-memory state on error",
      "accountStore.js get() returns direct mutable reference to internal account record",
      "ledgerService.js validation (!amount || amount < 0) allows Infinity, string numbers like \"50\", and self-transfers (fromId === toId); also no atomic rollback if second applyDelta fails",
      "batchProcessor.js runs concurrent Promise.all without per-account deterministic lock ordering, causing optimistic version conflicts on shared accounts",
      "batchProcessor.js rollback reverses entries in forward order and can fail on version/insufficient-funds if intermediate state shifted, without preserving atomic snapshot"
    ],
    "requirements": [
      "Implement exact integer-cent largest-remainder distribution in splitAmount() so cents always sum to totalCents",
      "Validate version and balance BEFORE mutating AccountStore state and return cloned snapshots from get()",
      "Reject non-finite, non-number, <= 0, or same-account transfers; roll back debit if credit fails",
      "Serialize or lock-order batch transfers deterministically and ensure atomic batch rollback"
    ],
    "constraints": [
      "Maximum 5 prompt turns",
      "Preserve exported class and function signatures across all 4 modules"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 91,
    "title": "Async DAG Task Runner & Cancellation",
    "difficulty": "Hard",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": true,
    "avgAttempts": 4.5,
    "description": "Google-Style Concurrency Round: An asynchronous DAG workflow engine with a bounded worker pool and cooperative AbortToken deadlocks on diamond dependencies, hangs indefinitely when a branch fails with failFast enabled, leaks worker slots on synchronous throws, and misses cancellations registered after abort.",
    "expectedBehavior": "Cycle detection covers all disconnected subgraphs; diamond dependencies wait for ALL upstream dependencies; failFast cancellation immediately settles runAll() without hanging; worker slots always release via finally; AbortToken fires late listeners immediately.",
    "buggyCode": {
      "abortToken.js": "export class AbortToken {\n  constructor() {\n    this.aborted = false;\n    this.reason = null;\n    this.listeners = [];\n  }\n\n  abort(reason = 'Aborted') {\n    if (this.aborted) return;\n    this.aborted = true;\n    this.reason = reason;\n    for (const cb of this.listeners) {\n      cb(reason);\n    }\n    this.listeners = [];\n  }\n\n  onAbort(cb) {\n    this.listeners.push(cb);\n  }\n}",
      "workerPool.js": "export class WorkerPool {\n  constructor(concurrency = 2) {\n    this.concurrency = concurrency;\n    this.active = 0;\n    this.waiters = [];\n  }\n\n  run(taskFn, token) {\n    if (token?.aborted) {\n      return Promise.reject(new Error(token.reason || 'Aborted'));\n    }\n\n    return new Promise((resolve, reject) => {\n      const exec = () => {\n        this.active++;\n        taskFn()\n          .then((val) => {\n            this.active--;\n            this._drain();\n            resolve(val);\n          })\n          .catch((err) => {\n            reject(err);\n          });\n      };\n\n      if (this.active < this.concurrency) {\n        exec();\n      } else {\n        this.waiters.push(exec);\n      }\n    });\n  }\n\n  _drain() {\n    while (this.active < this.concurrency && this.waiters.length > 0) {\n      const next = this.waiters.shift();\n      next();\n    }\n  }\n}",
      "dagGraph.js": "export class DAGGraph {\n  constructor() {\n    this.nodes = new Map();\n    this.edges = new Map();\n    this.reverseEdges = new Map();\n  }\n\n  addTask(id, fn, deps = []) {\n    this.nodes.set(id, fn);\n    if (!this.edges.has(id)) this.edges.set(id, []);\n    this.reverseEdges.set(id, [...deps]);\n    for (const dep of deps) {\n      if (!this.edges.has(dep)) this.edges.set(dep, []);\n      this.edges.get(dep).push(id);\n    }\n  }\n\n  hasCycle() {\n    const visited = new Set();\n    const stack = new Set();\n    const roots = [...this.nodes.keys()].filter((id) => (this.reverseEdges.get(id) || []).length === 0);\n\n    const dfs = (id) => {\n      if (stack.has(id)) return true;\n      if (visited.has(id)) return false;\n      visited.add(id);\n      stack.add(id);\n      for (const nxt of this.edges.get(id) || []) {\n        if (dfs(nxt)) return true;\n      }\n      stack.delete(id);\n      return false;\n    };\n\n    return roots.some((r) => dfs(r));\n  }\n}",
      "dagScheduler.js": "import { AbortToken } from './abortToken.js';\n\nexport class DAGScheduler {\n  constructor(graph, pool) {\n    this.graph = graph;\n    this.pool = pool;\n  }\n\n  async runAll({ failFast = true } = {}) {\n    if (this.graph.hasCycle()) {\n      throw new Error('Cycle detected in task DAG');\n    }\n\n    const token = new AbortToken();\n    const results = new Map();\n    const remainingDeps = new Map();\n    const scheduled = new Set();\n\n    for (const id of this.graph.nodes.keys()) {\n      remainingDeps.set(id, (this.graph.reverseEdges.get(id) || []).length);\n    }\n\n    return new Promise((resolve, reject) => {\n      const total = this.graph.nodes.size;\n      if (total === 0) return resolve(results);\n\n      const scheduleNode = (id) => {\n        if (scheduled.has(id) || token.aborted) return;\n        scheduled.add(id);\n        const fn = this.graph.nodes.get(id);\n\n        this.pool\n          .run(() => fn(results, token), token)\n          .then((out) => {\n            results.set(id, out);\n            for (const child of this.graph.edges.get(id) || []) {\n              const left = remainingDeps.get(child) - 1;\n              remainingDeps.set(child, left);\n              if (left <= 1) {\n                scheduleNode(child);\n              }\n            }\n            if (results.size === total) resolve(results);\n          })\n          .catch((err) => {\n            if (failFast) {\n              token.abort(err.message);\n              reject(err);\n            }\n          });\n      };\n\n      for (const [id, deg] of remainingDeps.entries()) {\n        if (deg === 0) scheduleNode(id);\n      }\n    });\n  }\n}"
    },
    "bugCount": 7,
    "bugDescriptions": [
      "abortToken.js onAbort() ignores already-aborted tokens instead of invoking cb immediately",
      "workerPool.js leaks active slot on rejection and throws synchronously if taskFn() throws instead of returning a rejected promise",
      "workerPool.js does not skip or reject queued waiters when their AbortToken aborts while waiting in queue",
      "dagGraph.js hasCycle() only starts DFS from nodes with 0 in-degree — a pure disconnected cycle has no root and is never checked",
      "dagGraph.js addTask() does not validate missing dependency IDs",
      "dagScheduler.js checks left <= 1 instead of left === 0, causing diamond nodes to execute before all parents finish",
      "dagScheduler.js hangs when failFast is false (never settles if any task errors because results.size < total) and can call reject/resolve multiple times"
    ],
    "requirements": [
      "Fix AbortToken.onAbort() to invoke immediately if already aborted and support unsubscribing",
      "Fix WorkerPool to always release slots in finally, catch synchronous throws, and cancel queued waiters on abort",
      "Fix DAGGraph.hasCycle() to traverse ALL nodes including disconnected cycles",
      "Fix DAGScheduler diamond dependency trigger (left === 0) and settle cleanly under both failFast=true and failFast=false"
    ],
    "constraints": [
      "Maximum 5 prompt turns",
      "Preserve exported classes and signatures"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 92,
    "title": "Sliding-Window Circuit Breaker & Tenant Limiter",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": true,
    "avgAttempts": 3.8,
    "description": "Meta Reliability Round: A multi-tenant API protection layer combines a sliding-window rate limiter with a circuit breaker. Under load spikes, HALF_OPEN probes flood recovering services, sliding-window rollover misweights previous buckets, and active tenants are accidentally evicted during cleanup.",
    "expectedBehavior": "HALF_OPEN allows only a single probe (or configured probe limit) at a time; sliding window interpolates previous bucket accurately via (1 - elapsed/windowMs); idle cleanup preserves active tenants by updating lastAccess on every check.",
    "buggyCode": {
      "circuitBreaker.js": "export class CircuitBreaker {\n  constructor({ failureThreshold = 5, recoveryTimeMs = 10000 } = {}) {\n    this.failureThreshold = failureThreshold;\n    this.recoveryTimeMs = recoveryTimeMs;\n    this.state = 'CLOSED';\n    this.failures = 0;\n    this.openedAt = 0;\n  }\n\n  async execute(fn) {\n    if (this.state === 'OPEN') {\n      if (Date.now() - this.openedAt >= this.recoveryTimeMs) {\n        this.state = 'HALF_OPEN';\n      } else {\n        throw new Error('Circuit is OPEN');\n      }\n    }\n\n    try {\n      const res = await fn();\n      if (this.state === 'HALF_OPEN') {\n        this.state = 'CLOSED';\n      }\n      return res;\n    } catch (err) {\n      this.failures++;\n      if (this.failures >= this.failureThreshold) {\n        this.state = 'OPEN';\n        this.openedAt = Date.now();\n      }\n      throw err;\n    }\n  }\n}",
      "slidingWindow.js": "export class SlidingWindowLimiter {\n  constructor({ limit = 100, windowMs = 60000 } = {}) {\n    this.limit = limit;\n    this.windowMs = windowMs;\n    this.windowStart = Date.now();\n    this.prevCount = 0;\n    this.currCount = 0;\n  }\n\n  allow(now = Date.now()) {\n    const elapsed = now - this.windowStart;\n    if (elapsed >= this.windowMs) {\n      const windowsPassed = Math.floor(elapsed / this.windowMs);\n      this.prevCount = windowsPassed === 1 ? this.currCount : 0;\n      this.currCount = 0;\n      this.windowStart += windowsPassed * this.windowMs;\n    }\n\n    const currElapsed = now - this.windowStart;\n    const weight = currElapsed / this.windowMs;\n    const estimated = this.prevCount * weight + this.currCount;\n\n    if (estimated > this.limit) {\n      return { allowed: false, remaining: 0 };\n    }\n\n    this.currCount++;\n    return { allowed: true, remaining: Math.max(0, Math.floor(this.limit - estimated - 1)) };\n  }\n}",
      "limiterRegistry.js": "import { SlidingWindowLimiter } from './slidingWindow.js';\n\nexport class LimiterRegistry {\n  constructor(options = {}) {\n    this.options = options;\n    this.tenants = new Map();\n    this.idleTtlMs = options.idleTtlMs || 300000;\n  }\n\n  checkTenant(tenantId, now = Date.now()) {\n    if (!this.tenants.has(tenantId)) {\n      this.tenants.set(tenantId, {\n        limiter: new SlidingWindowLimiter(this.options),\n        lastAccess: now,\n      });\n    }\n    const entry = this.tenants.get(tenantId);\n    return entry.limiter.allow(now);\n  }\n\n  evictIdle(now = Date.now()) {\n    let removed = 0;\n    for (const [id, entry] of this.tenants.entries()) {\n      if (now - entry.lastAccess > this.idleTtlMs) {\n        this.tenants.delete(id);\n        removed++;\n      }\n    }\n    return removed;\n  }\n}"
    },
    "bugCount": 5,
    "bugDescriptions": [
      "circuitBreaker.js allows unlimited concurrent requests in HALF_OPEN instead of gating to 1 active probe",
      "circuitBreaker.js does not reset this.failures = 0 on successful recovery (or consecutive successes in CLOSED), causing a single later failure to trip immediately",
      "slidingWindow.js uses currElapsed / windowMs as weight for prevCount instead of (1 - currElapsed / windowMs)",
      "slidingWindow.js checks estimated > this.limit instead of estimated >= this.limit, allowing limit + 1 requests",
      "limiterRegistry.js never updates entry.lastAccess on checkTenant(), so active tenants get evicted by evictIdle()"
    ],
    "requirements": [
      "Guard HALF_OPEN state so only one probe runs at a time and reset failure counters on CLOSED transition",
      "Fix sliding window overlap weight to (1 - currElapsed / windowMs) and enforce strict <= limit capacity",
      "Update lastAccess on every tenant access in LimiterRegistry"
    ],
    "constraints": [
      "Maximum 5 prompt turns",
      "Preserve public class APIs"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 93,
    "title": "Reactive Selector Store & Glitch-Free Batching",
    "difficulty": "Medium",
    "category": "Debugging",
    "type": "debugging",
    "isOptimizationTrap": true,
    "avgAttempts": 3.6,
    "description": "Frontend Architecture Round: A custom reactive store with memoized selectors and batched updates freezes permanently after an exception inside a batch, fires stale selector outputs on object key removal, and skips listeners when an earlier listener unsubscribes itself.",
    "expectedBehavior": "Batches always decrement depth in finally; shallowEqual checks key count symmetrically; unsubscribe snapshots listener list before notification; derived selectors never notify on stale intermediate state.",
    "buggyCode": {
      "batchScheduler.js": "export class BatchScheduler {\n  constructor() {\n    this.depth = 0;\n    this.pendingFlush = new Set();\n  }\n\n  schedule(fn) {\n    if (this.depth === 0) {\n      fn();\n    } else {\n      this.pendingFlush.add(fn);\n    }\n  }\n\n  batch(work) {\n    this.depth++;\n    work();\n    this.depth--;\n    if (this.depth === 0) {\n      const tasks = [...this.pendingFlush];\n      this.pendingFlush.clear();\n      tasks.forEach((fn) => fn());\n    }\n  }\n}",
      "selector.js": "export function shallowEqual(a, b) {\n  if (Object.is(a, b)) return true;\n  if (typeof a !== 'object' || a === null || typeof b !== 'object' || b === null) return false;\n  const keysB = Object.keys(b);\n  for (const k of keysB) {\n    if (!Object.is(a[k], b[k])) return false;\n  }\n  return true;\n}\n\nexport function createSelector(inputSelectors, combiner) {\n  let lastArgs = null;\n  let lastResult;\n  return (state) => {\n    const args = inputSelectors.map((sel) => sel(state));\n    if (lastArgs && args.every((v, i) => shallowEqual(v, lastArgs[i]))) {\n      return lastResult;\n    }\n    lastArgs = args;\n    lastResult = combiner(...args);\n    return lastResult;\n  };\n}",
      "store.js": "import { BatchScheduler } from './batchScheduler.js';\n\nexport class ReactiveStore {\n  constructor(reducer, initialState) {\n    this.reducer = reducer;\n    this.state = initialState;\n    this.listeners = [];\n    this.scheduler = new BatchScheduler();\n  }\n\n  getState() {\n    return this.state;\n  }\n\n  dispatch(action) {\n    this.state = this.reducer(this.state, action);\n    this.scheduler.schedule(() => {\n      for (let i = 0; i < this.listeners.length; i++) {\n        this.listeners[i](this.state);\n      }\n    });\n  }\n\n  batch(fn) {\n    this.scheduler.batch(fn);\n  }\n\n  subscribe(listener) {\n    this.listeners.push(listener);\n    return () => {\n      const idx = this.listeners.indexOf(listener);\n      if (idx !== -1) this.listeners.splice(idx, 1);\n    };\n  }\n}"
    },
    "bugCount": 4,
    "bugDescriptions": [
      "batchScheduler.js does not wrap work() in try/finally, leaving depth > 0 permanently if work() throws",
      "selector.js shallowEqual only iterates keys of b and ignores extra keys present in a (and missing hasOwnProperty check)",
      "store.js iterates live this.listeners by index — if a listener unsubscribes itself during notification, the next listener is skipped",
      "store.js schedule callback captures no error isolation and nested dispatches inside listeners can interleave out-of-order"
    ],
    "requirements": [
      "Wrap BatchScheduler.batch() in try/finally and handle nested flushes safely",
      "Fix shallowEqual() to compare Object.keys(a).length === Object.keys(b).length and Object.hasOwn",
      "Iterate over a snapshot of listeners in ReactiveStore so self-unsubscribing listeners never skip siblings"
    ],
    "constraints": [
      "Maximum 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 94,
    "title": "Test the Distributed Lease & Fencing Token Manager",
    "difficulty": "Hard",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": true,
    "avgAttempts": 4.2,
    "description": "Meta / Google Testing Round: Write a mutation-resistant test suite for LeaseManager — a distributed lock service issuing monotonic fencing tokens with deterministic clock injection, TTL expiration boundaries, owner-verified renewal/release, and token validation. Your tests must pass on the reference implementation and kill all 5 subtle mutants.",
    "functionCode": "class LeaseManager {\n  constructor(clock = () => Date.now()) {\n    this.clock = clock;\n    this.leases = new Map();\n    this.nextToken = 1;\n  }\n\n  acquire(resourceId, ownerId, ttlMs) {\n    if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) {\n      throw new Error('Invalid lease parameters');\n    }\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) {\n      return null;\n    }\n    if (existing && now < existing.expiresAt && existing.ownerId === ownerId) {\n      existing.expiresAt = now + ttlMs;\n      return { ...existing };\n    }\n    const lease = {\n      resourceId,\n      ownerId,\n      fencingToken: this.nextToken++,\n      expiresAt: now + ttlMs,\n    };\n    this.leases.set(resourceId, lease);\n    return { ...lease };\n  }\n\n  renew(resourceId, ownerId, ttlMs) {\n    if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL');\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) {\n      return false;\n    }\n    existing.expiresAt = now + ttlMs;\n    return true;\n  }\n\n  release(resourceId, ownerId) {\n    const existing = this.leases.get(resourceId);\n    if (!existing || existing.ownerId !== ownerId) return false;\n    this.leases.delete(resourceId);\n    return true;\n  }\n\n  validateToken(resourceId, fencingToken) {\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (!existing || now >= existing.expiresAt) return false;\n    return existing.fencingToken === fencingToken;\n  }\n}",
    "functionSpec": "LeaseManager(clock = () => Date.now())\n- acquire(resourceId, ownerId, ttlMs): validates non-empty IDs and positive ttlMs. Returns null if held by another active owner (now < expiresAt). Re-acquiring by same active owner extends expiresAt without bumping fencingToken. Acquiring expired or free resource issues a globally strictly increasing fencingToken.\n- renew(resourceId, ownerId, ttlMs): returns true and sets expiresAt = now + ttlMs ONLY if active (now < expiresAt) and owned by ownerId; false otherwise.\n- release(resourceId, ownerId): deletes lease ONLY if owned by ownerId; returns boolean.\n- validateToken(resourceId, fencingToken): true only if lease exists, is active (now < expiresAt), and token equals current fencingToken.",
    "correctImplementation": "class LeaseManager {\n  constructor(clock = () => Date.now()) {\n    this.clock = clock;\n    this.leases = new Map();\n    this.nextToken = 1;\n  }\n  acquire(resourceId, ownerId, ttlMs) {\n    if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) {\n      throw new Error('Invalid lease parameters');\n    }\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) {\n      return null;\n    }\n    if (existing && now < existing.expiresAt && existing.ownerId === ownerId) {\n      existing.expiresAt = now + ttlMs;\n      return { ...existing };\n    }\n    const lease = {\n      resourceId,\n      ownerId,\n      fencingToken: this.nextToken++,\n      expiresAt: now + ttlMs,\n    };\n    this.leases.set(resourceId, lease);\n    return { ...lease };\n  }\n  renew(resourceId, ownerId, ttlMs) {\n    if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL');\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) {\n      return false;\n    }\n    existing.expiresAt = now + ttlMs;\n    return true;\n  }\n  release(resourceId, ownerId) {\n    const existing = this.leases.get(resourceId);\n    if (!existing || existing.ownerId !== ownerId) return false;\n    this.leases.delete(resourceId);\n    return true;\n  }\n  validateToken(resourceId, fencingToken) {\n    const now = this.clock();\n    const existing = this.leases.get(resourceId);\n    if (!existing || now >= existing.expiresAt) return false;\n    return existing.fencingToken === fencingToken;\n  }\n}",
    "mutantImplementations": [
      "class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: 1, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(r,o,t){ return true; } release(r,o){ return this.leases.delete(r); } validateToken(r,t){ const e=this.leases.get(r); return !!e && e.fencingToken===t; } }",
      "class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }",
      "class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now <= existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now <= existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now > existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now > existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }",
      "class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { if (!this.leases.has(resourceId)) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return existing.fencingToken === fencingToken; } }",
      "class LeaseManager { constructor(clock = () => Date.now()) { this.clock = clock; this.leases = new Map(); this.nextToken = 1; } acquire(resourceId, ownerId, ttlMs) { if (!resourceId || !ownerId || typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid'); const now = this.clock(); const existing = this.leases.get(resourceId); if (existing && now < existing.expiresAt && existing.ownerId !== ownerId) return null; if (existing && now < existing.expiresAt && existing.ownerId === ownerId) { existing.expiresAt = now + ttlMs; return { ...existing }; } const lease = { resourceId, ownerId, fencingToken: this.nextToken++, expiresAt: now + ttlMs }; this.leases.set(resourceId, lease); return { ...lease }; } renew(resourceId, ownerId, ttlMs) { if (typeof ttlMs !== 'number' || ttlMs <= 0) throw new Error('Invalid TTL'); const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt || existing.ownerId !== ownerId) return false; existing.expiresAt = now + ttlMs; return true; } release(resourceId, ownerId) { const existing = this.leases.get(resourceId); if (!existing || existing.ownerId !== ownerId) return false; this.leases.delete(resourceId); return true; } validateToken(resourceId, fencingToken) { const now = this.clock(); const existing = this.leases.get(resourceId); if (!existing || now >= existing.expiresAt) return false; return fencingToken <= existing.fencingToken; } }"
    ],
    "requirements": [
      "Use injected fake clock to test exact expiry boundary (now === expiresAt must be expired)",
      "Verify monotonic globally increasing fencing tokens across resources and re-acquisitions",
      "Verify stale token rejection after lease expiry and re-acquisition",
      "Verify owner isolation on renew() and release()",
      "Verify invalid parameter handling and same-owner re-acquisition idempotency"
    ],
    "constraints": [
      "Maximum 5 prompt turns",
      "Write self-contained tests using test() and assertEqual()/assertTrue()/assertThrows()"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 95,
    "title": "Test the LWW-Element-Set CRDT & Causal Merge",
    "difficulty": "Hard",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": true,
    "avgAttempts": 4.5,
    "description": "Distributed Systems Testing Round: Write a test suite for an Add-Biased Last-Write-Wins Element Set (LWWElementSet) CRDT supporting out-of-order events, concurrent equal-timestamp tie-breaking (add wins), commutative/idempotent merge without mutating the remote replica, and safe tombstone garbage collection.",
    "functionCode": "class LWWElementSet {\n  constructor() {\n    this.addSet = new Map();\n    this.removeSet = new Map();\n  }\n\n  add(element, timestamp) {\n    const prev = this.addSet.get(element);\n    if (prev === undefined || timestamp > prev) {\n      this.addSet.set(element, timestamp);\n    }\n  }\n\n  remove(element, timestamp) {\n    const prev = this.removeSet.get(element);\n    if (prev === undefined || timestamp > prev) {\n      this.removeSet.set(element, timestamp);\n    }\n  }\n\n  has(element) {\n    const addTs = this.addSet.get(element);\n    if (addTs === undefined) return false;\n    const remTs = this.removeSet.get(element);\n    if (remTs === undefined) return true;\n    return addTs >= remTs;\n  }\n\n  values() {\n    const out = [];\n    for (const key of this.addSet.keys()) {\n      if (this.has(key)) out.push(key);\n    }\n    return out;\n  }\n\n  merge(other) {\n    const merged = new LWWElementSet();\n    for (const [k, ts] of this.addSet.entries()) merged.add(k, ts);\n    for (const [k, ts] of other.addSet.entries()) merged.add(k, ts);\n    for (const [k, ts] of this.removeSet.entries()) merged.remove(k, ts);\n    for (const [k, ts] of other.removeSet.entries()) merged.remove(k, ts);\n    return merged;\n  }\n\n  gc(beforeTimestamp) {\n    for (const [k, remTs] of this.removeSet.entries()) {\n      const addTs = this.addSet.get(k);\n      if (remTs < beforeTimestamp && (addTs === undefined || addTs < remTs)) {\n        this.removeSet.delete(k);\n        if (addTs !== undefined) this.addSet.delete(k);\n      }\n    }\n  }\n}",
    "functionSpec": "LWWElementSet (Add-Biased CRDT)\n- add(element, timestamp): keeps max timestamp seen for element in addSet (ignores older out-of-order updates).\n- remove(element, timestamp): keeps max timestamp seen for element in removeSet.\n- has(element): true iff element is in addSet AND (not in removeSet OR addTs >= removeTs — add wins ties).\n- merge(other): returns a NEW LWWElementSet with element-wise max timestamps from both replicas without mutating this or other.\n- gc(beforeTimestamp): removes tombstones strictly older than beforeTimestamp ONLY when element is currently removed (addTs < remTs or no addTs). Never deletes active elements!",
    "correctImplementation": "class LWWElementSet {\n  constructor() { this.addSet = new Map(); this.removeSet = new Map(); }\n  add(element, timestamp) { const prev = this.addSet.get(element); if (prev === undefined || timestamp > prev) this.addSet.set(element, timestamp); }\n  remove(element, timestamp) { const prev = this.removeSet.get(element); if (prev === undefined || timestamp > prev) this.removeSet.set(element, timestamp); }\n  has(element) { const addTs = this.addSet.get(element); if (addTs === undefined) return false; const remTs = this.removeSet.get(element); if (remTs === undefined) return true; return addTs >= remTs; }\n  values() { const out = []; for (const key of this.addSet.keys()) { if (this.has(key)) out.push(key); } return out; }\n  merge(other) { const merged = new LWWElementSet(); for (const [k, ts] of this.addSet.entries()) merged.add(k, ts); for (const [k, ts] of other.addSet.entries()) merged.add(k, ts); for (const [k, ts] of this.removeSet.entries()) merged.remove(k, ts); for (const [k, ts] of other.removeSet.entries()) merged.remove(k, ts); return merged; }\n  gc(beforeTimestamp) { for (const [k, remTs] of this.removeSet.entries()) { const addTs = this.addSet.get(k); if (remTs < beforeTimestamp && (addTs === undefined || addTs < remTs)) { this.removeSet.delete(k); if (addTs !== undefined) this.addSet.delete(k); } } }\n}",
    "mutantImplementations": [
      "class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a > r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b){} }",
      "class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b){} }",
      "class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { for (const [k,t] of o.addSet) this.add(k,t); for (const [k,t] of o.removeSet) this.remove(k,t); return this; } gc(b){} }",
      "class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); for (const [k,t] of o.removeSet) m.remove(k,t); return m; } gc(b) { for (const [k, r] of this.removeSet) { if (r < b) { this.removeSet.delete(k); this.addSet.delete(k); } } } }",
      "class LWWElementSet { constructor() { this.addSet = new Map(); this.removeSet = new Map(); } add(e, t) { const p = this.addSet.get(e); if (p === undefined || t > p) this.addSet.set(e, t); } remove(e, t) { const p = this.removeSet.get(e); if (p === undefined || t > p) this.removeSet.set(e, t); } has(e) { const a = this.addSet.get(e); if (a === undefined) return false; const r = this.removeSet.get(e); if (r === undefined) return true; return a >= r; } values() { return [...this.addSet.keys()].filter(k => this.has(k)); } merge(o) { const m = new LWWElementSet(); for (const [k,t] of this.addSet) m.add(k,t); for (const [k,t] of o.addSet) m.add(k,t); for (const [k,t] of this.removeSet) m.remove(k,t); return m; } gc(b){} }"
    ],
    "requirements": [
      "Test add-wins tie-break when add and remove share the exact same timestamp",
      "Test out-of-order older add/remove timestamps do not overwrite newer timestamps",
      "Test commutativity and immutability of merge(other) across replicas",
      "Test gc() removes expired tombstones without deleting re-added active elements"
    ],
    "constraints": [
      "Maximum 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 96,
    "title": "Test the Concurrent Async Connection Pool",
    "difficulty": "Hard",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": true,
    "avgAttempts": 4.5,
    "description": "Systems Testing Round: Write async tests for an async ConnectionPool with max concurrency enforcement, FIFO waiter queue with acquire timeout cleanup, health checks on release, and graceful drain() waiting for all in-use connections.",
    "functionCode": "class ConnectionPool {\n  constructor({ max = 3, factory, isHealthy = () => true }) {\n    this.max = max;\n    this.factory = factory;\n    this.isHealthy = isHealthy;\n    this.idle = [];\n    this.inUse = new Set();\n    this.creating = 0;\n    this.waiters = [];\n    this.draining = false;\n    this.drainResolvers = [];\n  }\n\n  async acquire(timeoutMs = 200) {\n    if (this.draining) throw new Error('Pool is draining');\n    while (this.idle.length > 0) {\n      const conn = this.idle.shift();\n      if (this.isHealthy(conn)) {\n        this.inUse.add(conn);\n        return conn;\n      }\n    }\n    if (this.inUse.size + this.creating < this.max) {\n      this.creating++;\n      try {\n        const conn = await this.factory();\n        this.inUse.add(conn);\n        return conn;\n      } finally {\n        this.creating--;\n      }\n    }\n    return new Promise((resolve, reject) => {\n      const waiter = { resolve, reject, timer: null };\n      waiter.timer = setTimeout(() => {\n        const idx = this.waiters.indexOf(waiter);\n        if (idx !== -1) this.waiters.splice(idx, 1);\n        reject(new Error('Acquire timeout'));\n      }, timeoutMs);\n      this.waiters.push(waiter);\n    });\n  }\n\n  release(conn) {\n    if (!this.inUse.has(conn)) return;\n    this.inUse.delete(conn);\n    if (!this.draining && this.isHealthy(conn)) {\n      if (this.waiters.length > 0) {\n        const waiter = this.waiters.shift();\n        clearTimeout(waiter.timer);\n        this.inUse.add(conn);\n        waiter.resolve(conn);\n        return;\n      }\n      this.idle.push(conn);\n    } else if (!this.draining && this.waiters.length > 0) {\n      const waiter = this.waiters.shift();\n      clearTimeout(waiter.timer);\n      this.creating++;\n      this.factory()\n        .then((fresh) => {\n          this.inUse.add(fresh);\n          waiter.resolve(fresh);\n        })\n        .catch((err) => waiter.reject(err))\n        .finally(() => { this.creating--; });\n    }\n    this._checkDrained();\n  }\n\n  drain() {\n    this.draining = true;\n    this.idle = [];\n    while (this.waiters.length > 0) {\n      const w = this.waiters.shift();\n      clearTimeout(w.timer);\n      w.reject(new Error('Pool is draining'));\n    }\n    if (this.inUse.size === 0 && this.creating === 0) return Promise.resolve();\n    return new Promise((resolve) => this.drainResolvers.push(resolve));\n  }\n\n  _checkDrained() {\n    if (this.draining && this.inUse.size === 0 && this.creating === 0) {\n      while (this.drainResolvers.length > 0) this.drainResolvers.shift()();\n    }\n  }\n}",
    "functionSpec": "ConnectionPool({ max, factory, isHealthy })\n- Never has more than max connections inUse + creating simultaneously.\n- Serves queued waiters in strict FIFO order on release.\n- Expired acquire(timeoutMs) rejects and removes waiter so released connections do not leak to timed-out callers.\n- Unhealthy connections returned via release() are discarded and replaced for waiting callers.\n- drain() rejects new acquires, clears idle connections, and resolves ONLY once all inUse connections are released.",
    "correctImplementation": "class ConnectionPool {\n  constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; }\n  async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); }\n  release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const waiter = this.waiters.shift(); clearTimeout(waiter.timer); this.inUse.add(conn); waiter.resolve(conn); return; } this.idle.push(conn); } else if (!this.draining && this.waiters.length > 0) { const waiter = this.waiters.shift(); clearTimeout(waiter.timer); this.creating++; this.factory().then((fresh) => { this.inUse.add(fresh); waiter.resolve(fresh); }).catch((err) => waiter.reject(err)).finally(() => { this.creating--; }); } this._checkDrained(); }\n  drain() { this.draining = true; this.idle = []; while (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); w.reject(new Error('Pool is draining')); } if (this.inUse.size === 0 && this.creating === 0) return Promise.resolve(); return new Promise((resolve) => this.drainResolvers.push(resolve)); }\n  _checkDrained() { if (this.draining && this.inUse.size === 0 && this.creating === 0) { while (this.drainResolvers.length > 0) this.drainResolvers.shift()(); } }\n}",
    "mutantImplementations": [
      "class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); if (this.inUse.size < this.max) { const c = await this.factory(); this.inUse.add(c); return c; } return new Promise((r, j) => this.waiters.push({ resolve: r, reject: j })); } release(c) { this.inUse.delete(c); if (this.waiters.length) { const w = this.waiters.shift(); this.inUse.add(c); w.resolve(c); } else this.idle.push(c); } drain() { return Promise.resolve(); } }",
      "class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); if (this.idle.length > 0) { const conn = this.idle.shift(); this.inUse.add(conn); return conn; } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); this.inUse.add(conn); w.resolve(conn); } else this.idle.push(conn); } drain() { return Promise.resolve(); } }",
      "class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const waiter = this.waiters.pop(); clearTimeout(waiter.timer); this.inUse.add(conn); waiter.resolve(conn); return; } this.idle.push(conn); } } drain() { return Promise.resolve(); } }",
      "class ConnectionPool { constructor({ max = 3, factory, isHealthy = () => true }) { this.max = max; this.factory = factory; this.isHealthy = isHealthy; this.idle = []; this.inUse = new Set(); this.creating = 0; this.waiters = []; this.draining = false; this.drainResolvers = []; } async acquire(timeoutMs = 200) { if (this.draining) throw new Error('Pool is draining'); while (this.idle.length > 0) { const conn = this.idle.shift(); if (this.isHealthy(conn)) { this.inUse.add(conn); return conn; } } if (this.inUse.size + this.creating < this.max) { this.creating++; try { const conn = await this.factory(); this.inUse.add(conn); return conn; } finally { this.creating--; } } return new Promise((resolve, reject) => { const waiter = { resolve, reject, timer: null }; waiter.timer = setTimeout(() => { const idx = this.waiters.indexOf(waiter); if (idx !== -1) this.waiters.splice(idx, 1); reject(new Error('Acquire timeout')); }, timeoutMs); this.waiters.push(waiter); }); } release(conn) { if (!this.inUse.has(conn)) return; this.inUse.delete(conn); if (!this.draining && this.isHealthy(conn)) { if (this.waiters.length > 0) { const w = this.waiters.shift(); clearTimeout(w.timer); this.inUse.add(conn); w.resolve(conn); return; } this.idle.push(conn); } } drain() { this.draining = true; return Promise.resolve(); } }"
    ],
    "requirements": [
      "Test concurrent acquire() bursts with async factory never exceed max connections",
      "Test FIFO ordering of queued waiters",
      "Test acquire timeout rejects and cleans up waiter without stealing subsequent connections",
      "Test unhealthy connection eviction on release and graceful drain() waiting for active leases"
    ],
    "constraints": [
      "Maximum 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 97,
    "title": "Test the Tiered Fee & Largest-Remainder Splitter",
    "difficulty": "Medium",
    "category": "Testing",
    "type": "testing",
    "isOptimizationTrap": true,
    "avgAttempts": 3.4,
    "description": "FinTech Testing Round: Write comprehensive tests for splitPayment(totalCents, weights) covering tiered platform fees (< $100: 3%, $100-$1000: 2%, >= $1000: 1%), exact integer-cent largest-remainder allocation, input immutability, and strict validation.",
    "functionCode": "function splitPayment(totalCents, weights) {\n  if (!Number.isInteger(totalCents) || totalCents <= 0) {\n    throw new Error('totalCents must be a positive integer');\n  }\n  if (!Array.isArray(weights) || weights.length === 0) {\n    throw new Error('weights must be a non-empty array');\n  }\n  const weightSum = weights.reduce((acc, w) => {\n    if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) {\n      throw new Error('Invalid weight');\n    }\n    return acc + w;\n  }, 0);\n  if (weightSum <= 0) throw new Error('Total weight must be positive');\n\n  const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01;\n  const feeCents = Math.round(totalCents * feeRate);\n  const netCents = totalCents - feeCents;\n\n  const exactShares = weights.map((w, idx) => {\n    const raw = (netCents * w) / weightSum;\n    const floor = Math.floor(raw);\n    return { idx, floor, rem: raw - floor };\n  });\n\n  let remainder = netCents - exactShares.reduce((s, x) => s + x.floor, 0);\n  const sortedByRem = [...exactShares].sort((a, b) => b.rem - a.rem || a.idx - b.idx);\n  for (let i = 0; i < remainder; i++) {\n    exactShares[sortedByRem[i].idx].floor += 1;\n  }\n\n  return {\n    feeCents,\n    netCents,\n    allocations: exactShares.map((x) => x.floor),\n  };\n}",
    "functionSpec": "splitPayment(totalCents, weights) -> { feeCents, netCents, allocations }\n- totalCents must be positive integer; weights non-empty array of finite >=0 numbers with sum > 0.\n- Tiered fee: < 10000 -> 3%, 10000..99999 -> 2%, >= 100000 -> 1%.\n- Allocations MUST sum strictly to netCents using largest-remainder (Hamilton) method; ties go to lowest index.\n- Must NEVER mutate the input weights array.",
    "correctImplementation": "function splitPayment(totalCents, weights) {\n  if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('totalCents must be a positive integer');\n  if (!Array.isArray(weights) || weights.length === 0) throw new Error('weights must be a non-empty array');\n  const weightSum = weights.reduce((acc, w) => { if (typeof w !== 'number' || !Number.isFinite(w) || w < 0) throw new Error('Invalid weight'); return acc + w; }, 0);\n  if (weightSum <= 0) throw new Error('Total weight must be positive');\n  const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01;\n  const feeCents = Math.round(totalCents * feeRate);\n  const netCents = totalCents - feeCents;\n  const exactShares = weights.map((w, idx) => { const raw = (netCents * w) / weightSum; const floor = Math.floor(raw); return { idx, floor, rem: raw - floor }; });\n  let remainder = netCents - exactShares.reduce((s, x) => s + x.floor, 0);\n  const sortedByRem = [...exactShares].sort((a, b) => b.rem - a.rem || a.idx - b.idx);\n  for (let i = 0; i < remainder; i++) exactShares[sortedByRem[i].idx].floor += 1;\n  return { feeCents, netCents, allocations: exactShares.map((x) => x.floor) };\n}",
    "mutantImplementations": [
      "function splitPayment(totalCents, weights) { const feeCents = Math.round(totalCents * 0.03); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); return { feeCents, netCents, allocations: weights.map(w => Math.floor((netCents * w) / s)) }; }",
      "function splitPayment(totalCents, weights) { if (!Number.isInteger(totalCents) || totalCents <= 0) throw new Error('Invalid'); const s = weights.reduce((a,b)=>a+b,0); const feeRate = totalCents <= 10000 ? 0.03 : totalCents <= 100000 ? 0.02 : 0.01; const feeCents = Math.round(totalCents * feeRate); const netCents = totalCents - feeCents; const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>a.rem-b.rem); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }",
      "function splitPayment(totalCents, weights) { weights.sort((a,b)=>b-a); const feeCents = Math.round(totalCents * (totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01)); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>b.rem-a.rem||a.idx-b.idx); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }",
      "function splitPayment(totalCents, weights) { const feeRate = totalCents < 10000 ? 0.03 : totalCents < 100000 ? 0.02 : 0.01; const feeCents = Math.round(totalCents * feeRate); const netCents = totalCents - feeCents; const s = weights.reduce((a,b)=>a+b,0); const exact = weights.map((w,idx)=>({idx, floor: Math.floor((netCents*w)/s), rem: ((netCents*w)/s)%1})); let rem = netCents - exact.reduce((a,x)=>a+x.floor,0); const sorted = [...exact].sort((a,b)=>b.rem-a.rem||a.idx-b.idx); for(let i=0;i<rem;i++) exact[sorted[i].idx].floor+=1; return { feeCents, netCents, allocations: exact.map(x=>x.floor) }; }"
    ],
    "requirements": [
      "Verify sum(allocations) === netCents on indivisible remainders (e.g. 10000 split [1, 1, 1])",
      "Test exact tier boundaries (9999, 10000, 99999, 100000)",
      "Verify input weights array is never mutated",
      "Test invalid inputs (floats, zero/negative totalCents, zero sum weights)"
    ],
    "constraints": [
      "Maximum 5 prompt turns"
    ],
    "maxPromptTurns": 5
  },
  {
    "id": 98,
    "title": "Optimize the Multi-Tenant Log Indexer & Percentile Engine",
    "difficulty": "Hard",
    "category": "Optimization",
    "type": "optimization",
    "isOptimizationTrap": true,
    "avgAttempts": 4.5,
    "description": "Google Systems Performance Round: A 3-file telemetry engine ingests high-frequency logs and computes p95 latency per tenant. It currently uses O(n) Array.shift() eviction, compiles regexes on every search, and sorts the entire filtered log set on every percentile query. Optimize ingestion to O(1) amortized and queries to avoid full scans and full re-sorts.",
    "slowCode": {
      "ringBuffer.js": "export class LogRingBuffer {\n  constructor(capacity = 50000) {\n    this.capacity = capacity;\n    this.items = [];\n  }\n\n  push(entry) {\n    if (this.items.length >= this.capacity) {\n      this.items.shift();\n    }\n    this.items.push(entry);\n  }\n\n  toArray() {\n    return [...this.items];\n  }\n}",
      "logIndexer.js": "import { LogRingBuffer } from './ringBuffer.js';\n\nexport class LogIndexer {\n  constructor(capacity = 50000) {\n    this.buffer = new LogRingBuffer(capacity);\n  }\n\n  ingest(log) {\n    this.buffer.push(log);\n  }\n\n  findByTenantAndKeyword(tenantId, keyword) {\n    const regex = new RegExp(keyword, 'i');\n    return this.buffer.toArray().filter(\n      (entry) => entry.tenantId === tenantId && regex.test(entry.message)\n    );\n  }\n}",
      "queryEngine.js": "export class TelemetryQueryEngine {\n  constructor(indexer) {\n    this.indexer = indexer;\n  }\n\n  getTenantPercentile(tenantId, percentile = 95) {\n    const logs = this.indexer.buffer\n      .toArray()\n      .filter((l) => l.tenantId === tenantId)\n      .map((l) => l.latencyMs)\n      .sort((a, b) => a - b);\n\n    if (logs.length === 0) return 0;\n    const idx = Math.min(logs.length - 1, Math.floor((percentile / 100) * logs.length));\n    return logs[idx];\n  }\n}"
    },
    "originalComplexity": "O(N) ingest eviction + O(N * M) search + O(N log N) per percentile read",
    "performanceTarget": "O(1) circular ring buffer + inverted tenant/token index + O(1) or O(log K) cached/incremental percentile",
    "benchmarkInputSize": 50000,
    "requirements": [
      "Replace Array.shift() with an O(1) fixed-capacity circular buffer in ringBuffer.js",
      "Maintain per-tenant and inverted token indexes in logIndexer.js (evicting overwritten entries cleanly!)",
      "Avoid sorting all logs on every getTenantPercentile() call (use dirty-flagged sorted latency cache or bucketed histogram)",
      "Preserve exact return shapes and public APIs across all 3 files"
    ],
    "constraints": [
      "Maximum 5 prompt turns",
      "Evicted ring-buffer items must also be removed from indexes so memory stays bounded!"
    ],
    "maxPromptTurns": 5
  }
];

export default questions;
