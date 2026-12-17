# StartupForge AI - Complete Project Map

## 📁 Complete File Structure

```
StartupForge-AI/
│
├── 📄 Documentation (4 files)
│   ├── README-STARTUPFORGE.md       ← Start here: Comprehensive guide
│   ├── FEATURES-OVERVIEW.md         ← Detailed feature list
│   ├── QUICK-START.md               ← Quick start guide
│   ├── DELIVERY-SUMMARY.md          ← What was delivered
│   └── PROJECT-MAP.md               ← This file
│
├── 📱 App Routes (14 pages)
│   ├── (auth)/
│   │   ├── sign-in/page.tsx         ← Sign in page
│   │   └── sign-up/page.tsx         ← Sign up page
│   │
│   └── dashboard/
│       ├── page.tsx                 ← Main dashboard
│       └── projects/[projectId]/
│           ├── page.tsx             ← 1. Overview tab
│           ├── research/page.tsx    ← 2. Research tab
│           ├── validation/page.tsx  ← 3. Validation tab
│           ├── prd/page.tsx         ← 4. PRD tab
│           ├── architecture/page.tsx← 5. Architecture tab
│           ├── database/page.tsx    ← 6. Database tab
│           ├── roadmap/page.tsx     ← 7. Roadmap tab
│           ├── code-plan/page.tsx   ← 8. Code Plan tab
│           └── chat/page.tsx        ← 9. AI Chat tab
│
├── 🧩 Components (11 components)
│   ├── dashboard/
│   │   ├── dashboard-navbar.tsx     ← Top navigation bar
│   │   ├── empty-state.tsx          ← No projects state
│   │   ├── project-card.tsx         ← Project preview card
│   │   ├── stats-card.tsx           ← Metric display card
│   │   └── create-project-modal.tsx ← New project form
│   │
│   ├── workspace/
│   │   ├── workspace-sidebar.tsx    ← Left sidebar nav
│   │   ├── section-card.tsx         ← Content wrapper
│   │   ├── chat-message.tsx         ← Chat bubble
│   │   ├── suggested-question.tsx   ← Question chip
│   │   └── regenerate-modal.tsx     ← Regenerate form
│   │
│   └── ui/                          ← ShadCN components (57 files)
│       ├── accordion.tsx
│       ├── avatar.tsx
│       ├── badge.tsx
│       ├── button.tsx
│       ├── card.tsx
│       ├── dialog.tsx
│       ├── input.tsx
│       ├── select.tsx
│       ├── textarea.tsx
│       └── ... (48 more)
│
├── 📊 Data (2 files)
│   └── lib/
│       ├── mock-data.ts             ← Dashboard data (6 projects)
│       └── workspace-mock-data.ts   ← Workspace data (all tabs)
│
└── ⚙️ Config Files
    ├── package.json
    ├── tsconfig.json
    ├── next.config.mjs
    ├── tailwind.config.ts
    └── postcss.config.mjs
```

---

## 🗺️ Page Navigation Map

```
Landing Page (/)
    │
    ├──→ Sign Up (/sign-up)
    │       │
    │       └──→ Dashboard
    │
    └──→ Sign In (/sign-in)
            │
            └──→ Dashboard

Dashboard (/dashboard)
    │
    ├──→ Click "New Project" → Create Project Modal
    │
    └──→ Click Project Card → Project Workspace
                                  │
                                  ├──→ Overview (default)
                                  │       │
                                  │       └──→ Click "Regenerate" → Regenerate Modal
                                  │
                                  ├──→ Research
                                  │       ├── Competitors (3 cards)
                                  │       ├── Market Trends (4 items)
                                  │       └── Opportunities (4 items)
                                  │
                                  ├──→ Validation
                                  │       ├── Startup Score
                                  │       ├── Feasibility Score
                                  │       ├── Competition Score
                                  │       └── Market Score
                                  │
                                  ├──→ PRD
                                  │       ├── User Personas (2)
                                  │       ├── Features (4)
                                  │       └── User Stories (3)
                                  │
                                  ├──→ Architecture
                                  │       ├── Tech Stack
                                  │       ├── APIs (4)
                                  │       └── Infrastructure
                                  │
                                  ├──→ Database
                                  │       └── Tables (4)
                                  │
                                  ├──→ Roadmap
                                  │       ├── MVP Phase
                                  │       ├── Beta Phase
                                  │       └── Launch Phase
                                  │
                                  ├──→ Code Plan
                                  │       ├── Components
                                  │       └── API Endpoints
                                  │
                                  └──→ Chat
                                          ├── Messages (3)
                                          └── Suggested Questions (6)
```

---

## 🎯 Component Hierarchy

### Dashboard Page
```
Dashboard
├── DashboardNavbar
│   ├── Logo
│   ├── SearchInput
│   ├── NotificationButton
│   └── UserDropdownMenu
│
├── Header
│   ├── Title + Subtitle
│   └── NewProjectButton → CreateProjectModal
│
├── StatsSection
│   ├── StatsCard (Total Projects)
│   ├── StatsCard (Reports Generated)
│   ├── StatsCard (Active Conversations)
│   └── StatsCard (Avg Score)
│
└── ProjectsGrid | EmptyState
    ├── ProjectCard × 6
    │   ├── Name
    │   ├── Description
    │   ├── StatusBadge
    │   ├── Timestamp
    │   ├── ScoreBar
    │   └── ViewButton
    │
    └── EmptyState (if no projects)
        ├── Icon
        ├── Title
        ├── Description
        └── CreateButton
```

### Project Workspace
```
Workspace
├── DashboardNavbar
│   └── (same as above)
│
├── WorkspaceSidebar
│   ├── Overview (active highlight)
│   ├── Research
│   ├── Validation
│   ├── PRD
│   ├── Architecture
│   ├── Database
│   ├── Roadmap
│   ├── Code Plan
│   └── Chat
│
└── MainContent (varies by tab)
    ├── Header
    │   ├── Title
    │   ├── Description
    │   └── RegenerateButton → RegenerateModal
    │
    └── Content
        └── SectionCard × Multiple
            ├── Icon
            ├── Title
            ├── Description
            └── Children (content)
```

### Chat Page
```
Chat
├── DashboardNavbar
├── WorkspaceSidebar
│
└── ChatLayout (vertical flex)
    ├── Header
    │   ├── Title
    │   └── Description
    │
    ├── ScrollArea (chat messages)
    │   ├── ChatMessage × 3
    │   │   ├── Avatar
    │   │   ├── Content
    │   │   └── Timestamp
    │   │
    │   └── SuggestedQuestions
    │       └── SuggestedQuestion × 6
    │
    └── InputArea
        ├── Textarea
        └── SendButton
```

---

## 🎨 Design Token Map

### Colors by Use Case
```
Primary Actions
├── Violet 600-700          → Main CTAs, primary buttons
└── Indigo 600-700          → Secondary accents

Status Colors
├── Green 600               → Active, Success, Completed
├── Amber 600               → Warning, Medium priority
├── Red 600                 → Error, High priority
└── Slate 400-700           → Draft, Neutral, Inactive

Background Layers
├── White / Slate 950       → Base background
├── Slate 50 / Slate 900    → Card backgrounds
└── Slate 100 / Slate 800   → Nested elements

Text Hierarchy
├── Slate 950 / White       → Primary text
├── Slate 700 / Slate 300   → Secondary text
└── Slate 600 / Slate 400   → Tertiary text
```

### Typography Scale
```
Display Headlines (Hero)
└── 4xl to 7xl (36px-72px)

Page Titles
└── 3xl to 4xl (30px-36px)

Section Headers
└── xl to 2xl (20px-24px)

Body Text
└── sm to base (14px-16px)

Captions & Labels
└── xs to sm (12px-14px)
```

### Spacing System
```
Component Padding
├── Card padding: p-6 (24px)
├── Modal padding: p-6 (24px)
└── Button padding: px-6 py-3 (24px × 12px)

Section Gaps
├── Between sections: gap-6 (24px)
├── Grid gaps: gap-6 (24px)
└── Form fields: gap-4 (16px)

Page Margins
├── Desktop: px-8 (32px)
├── Tablet: px-6 (24px)
└── Mobile: px-4 (16px)
```

---

## 📊 Data Structure Map

### Dashboard Data (`lib/mock-data.ts`)
```typescript
mockProjects: [
  {
    id: string
    name: string
    description: string
    status: "active" | "draft" | "completed"
    lastUpdated: string
    startupScore: number
    industry: string
    targetAudience: string
  }
] × 6

mockStats: {
  totalProjects: 6
  reportsGenerated: 24
  activeConversations: 12
  averageScore: 77
}
```

### Workspace Data (`lib/workspace-mock-data.ts`)
```typescript
mockWorkspaceData: {
  overview: {
    projectName, description, industry,
    targetAudience, businessModel, startupScore
  }
  
  research: {
    competitors: [ ... ] × 3
    marketTrends: [ ... ] × 4
    opportunities: [ ... ] × 4
  }
  
  validation: {
    startupScore, feasibilityScore,
    competitionScore, marketScore,
    insights: [ ... ] × 4
  }
  
  prd: {
    userPersonas: [ ... ] × 2
    features: [ ... ] × 4
    userStories: [ ... ] × 3
  }
  
  architecture: {
    techStack: { frontend, backend, ai, infrastructure }
    apis: [ ... ] × 4
    infrastructure: [ ... ] × 5
  }
  
  database: {
    tables: [ ... ] × 4
  }
  
  roadmap: [ ... ] × 3 phases
  
  codePlan: {
    components: [ ... ] × 4
    apis: [ ... ] × 3
  }
  
  chat: [ ... ] × 3 messages
}
```

---

## 🔄 State Flow (UI Only - No Persistence)

```
User Journey Flow:

1. Landing Page
   └─→ Click "Get Started"
       └─→ Navigate to /sign-up

2. Sign Up Page
   └─→ Fill form (UI only, no submission)
       └─→ Navigate to /dashboard

3. Dashboard
   ├─→ View stats
   ├─→ View projects
   ├─→ Click "New Project"
   │   └─→ CreateProjectModal opens
   │       └─→ Fill form
   │           └─→ Click "Generate Blueprint"
   │               └─→ Modal closes (no action)
   │
   └─→ Click project card
       └─→ Navigate to /dashboard/projects/[id]

4. Project Workspace
   ├─→ View Overview (default tab)
   │   └─→ Click "Regenerate"
   │       └─→ RegenerateModal opens
   │           └─→ Modify fields
   │               └─→ Click "Regenerate Plan"
   │                   └─→ Modal closes (no action)
   │
   ├─→ Navigate to Research tab
   │   └─→ View competitors, trends, opportunities
   │
   ├─→ Navigate to Validation tab
   │   └─→ View scores and insights
   │
   ├─→ Navigate to PRD tab
   │   └─→ View personas, features, stories
   │
   ├─→ Navigate to Architecture tab
   │   └─→ View tech stack, APIs, infrastructure
   │
   ├─→ Navigate to Database tab
   │   └─→ View tables and schema
   │
   ├─→ Navigate to Roadmap tab
   │   └─→ View development phases
   │
   ├─→ Navigate to Code Plan tab
   │   └─→ View components and endpoints
   │
   └─→ Navigate to Chat tab
       ├─→ View conversation history
       ├─→ Click suggested question
       │   └─→ Fills input (no submission)
       └─→ Type message and click send
           └─→ No action (UI only)
```

---

## 🎯 Quick Access URLs

### Authentication
- Sign In: `http://localhost:3000/sign-in`
- Sign Up: `http://localhost:3000/sign-up`

### Dashboard
- Main Dashboard: `http://localhost:3000/dashboard`

### Project Workspace (ID: 1 recommended - has full data)
- Overview: `http://localhost:3000/dashboard/projects/1`
- Research: `http://localhost:3000/dashboard/projects/1/research`
- Validation: `http://localhost:3000/dashboard/projects/1/validation`
- PRD: `http://localhost:3000/dashboard/projects/1/prd`
- Architecture: `http://localhost:3000/dashboard/projects/1/architecture`
- Database: `http://localhost:3000/dashboard/projects/1/database`
- Roadmap: `http://localhost:3000/dashboard/projects/1/roadmap`
- Code Plan: `http://localhost:3000/dashboard/projects/1/code-plan`
- Chat: `http://localhost:3000/dashboard/projects/1/chat`

### Other Project IDs (less complete data)
- Projects 2-6: Use same URL pattern with different ID

---

## 🎨 Component Reusability Map

### High Reusability (Used 5+ times)
- `Button` - Used in every page
- `Card` - Used for all content sections
- `Badge` - Used for status, tags, labels
- `SectionCard` - Used in all workspace tabs

### Medium Reusability (Used 2-4 times)
- `Input` - Forms, search, modals
- `Select` - Forms, filters
- `Dialog` - Modals
- `Avatar` - Navbar, chat

### Low Reusability (Single use or specific)
- `DashboardNavbar` - Top navigation
- `WorkspaceSidebar` - Project navigation
- `EmptyState` - No projects state
- `CreateProjectModal` - New project form
- `RegenerateModal` - Update project form

---

## 📱 Responsive Breakpoints Map

```
Mobile First Approach

xs (< 640px)
├── Single column layouts
├── Stacked navigation
├── Full-width cards
└── Mobile menu

sm (640px - 768px)
├── 1-2 column grids
├── Improved spacing
└── Larger touch targets

md (768px - 1024px)
├── 2-3 column grids
├── Sidebar visible
├── Desktop navigation
└── Optimized layouts

lg (1024px - 1280px)
├── 3-4 column grids
├── Full sidebar
├── Maximum content width
└── Desktop experience

xl (1280px+)
├── Centered max-width
├── Enhanced spacing
└── Premium experience
```

---

## 🧪 Testing Checklist

### Visual Testing
- [ ] All pages render correctly
- [ ] Images and icons load
- [ ] Fonts display properly
- [ ] Colors match design system
- [ ] Spacing is consistent

### Interaction Testing
- [ ] Buttons are clickable
- [ ] Links navigate correctly
- [ ] Modals open/close
- [ ] Forms accept input
- [ ] Dropdowns work

### Responsive Testing
- [ ] Mobile layout (< 768px)
- [ ] Tablet layout (768px - 1024px)
- [ ] Desktop layout (> 1024px)
- [ ] Touch targets adequate
- [ ] Text readable on all sizes

### Accessibility Testing
- [ ] Keyboard navigation works
- [ ] Focus states visible
- [ ] Alt text on images
- [ ] ARIA labels present
- [ ] Color contrast sufficient

---

## 🚀 Launch Checklist

### Development
- [x] All pages created
- [x] All components built
- [x] Mock data complete
- [x] TypeScript configured
- [x] Tailwind configured
- [x] Build successful

### Design
- [x] Responsive layouts
- [x] Dark mode compatible
- [x] Consistent spacing
- [x] Design tokens defined
- [x] Component library

### Documentation
- [x] README complete
- [x] Features documented
- [x] Quick start guide
- [x] Code comments
- [x] Type definitions

### Ready for Backend
- [ ] API endpoints identified
- [ ] Data models defined
- [ ] Authentication flow planned
- [ ] Database schema designed
- [ ] Deployment strategy set

---

## 💡 Pro Tips

### For Developers
1. Start with Project ID "1" - most complete data
2. Check `lib/workspace-mock-data.ts` first
3. All components are in `components/`
4. Use ShadCN components from `components/ui/`

### For Designers
1. Design tokens in Tailwind config
2. Color system is violet/indigo based
3. All spacing uses 4px base unit
4. Typography scale is consistent

### For Product Managers
1. All features are UI-only
2. No data persists
3. Perfect for demos and prototypes
4. Ready for user testing

### For Stakeholders
1. Everything works visually
2. No backend needed yet
3. Can showcase to investors
4. Ready for feedback

---

**This map provides a complete overview of the StartupForge AI frontend project.**

**Start exploring:** `npm run dev` → `http://localhost:3000/dashboard`
