# StartupForge AI - Frontend Documentation

## Overview

StartupForge AI is a premium AI-powered SaaS platform that helps founders transform their startup ideas into reality. This implementation includes production-quality frontend UI screens with modern design, comprehensive mock data, and a clean information architecture.

## Tech Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** ShadCN UI
- **Icons:** Lucide React

## Design Philosophy

The application follows modern SaaS design principles inspired by:
- Linear (clean layouts, subtle animations)
- Vercel Dashboard (minimalist, focus on content)
- Notion (information hierarchy, whitespace)
- Perplexity (AI-first interactions)

### Key Design Features
- Gradient accents (violet/indigo theme)
- Subtle hover states and transitions
- Responsive design (mobile, tablet, desktop)
- Dark mode support
- Clean typography hierarchy
- Generous whitespace
- Accessibility-compliant components

## Project Structure

```
app/
├── (auth)/
│   ├── sign-in/page.tsx          # Sign in page
│   └── sign-up/page.tsx          # Sign up page
├── dashboard/
│   ├── page.tsx                  # Main dashboard
│   └── projects/[projectId]/
│       ├── page.tsx              # Overview
│       ├── research/page.tsx     # Competitor analysis
│       ├── validation/page.tsx   # Startup scores
│       ├── prd/page.tsx          # Product requirements
│       ├── architecture/page.tsx # Tech stack & APIs
│       ├── database/page.tsx     # Database schema
│       ├── roadmap/page.tsx      # Development timeline
│       ├── code-plan/page.tsx    # Implementation plan
│       └── chat/page.tsx         # AI Co-Founder chat

components/
├── dashboard/
│   ├── dashboard-navbar.tsx      # Top navigation
│   ├── empty-state.tsx           # No projects state
│   ├── project-card.tsx          # Project preview card
│   ├── stats-card.tsx            # Metric cards
│   └── create-project-modal.tsx  # New project modal
├── workspace/
│   ├── workspace-sidebar.tsx     # Project navigation
│   ├── section-card.tsx          # Content sections
│   ├── chat-message.tsx          # Chat bubbles
│   ├── suggested-question.tsx    # Question chips
│   └── regenerate-modal.tsx      # Update project modal
└── ui/                           # ShadCN components

lib/
├── mock-data.ts                  # Dashboard mock data
└── workspace-mock-data.ts        # Project workspace data
```

## Pages & Features

### 1. Authentication (UI Only)

**Sign In Page** (`/sign-in`)
- Email and password fields
- "Continue with Google" option
- Forgot password link
- Link to sign up page
- No actual authentication logic

**Sign Up Page** (`/sign-up`)
- Full name, email, password, confirm password
- "Continue with Google" option
- Link to sign in page
- No actual authentication logic

### 2. Dashboard (`/dashboard`)

**Components:**
- Top navbar with search, notifications, user menu
- Welcome header with CTA
- Stats cards (projects, reports, conversations, avg score)
- Project grid with cards
- Empty state for new users

**Features:**
- Displays all user projects
- Each project shows: name, description, status badge, last updated, startup score
- Click to open project workspace
- "New Project" button triggers creation modal

### 3. Create Project Modal

**Fields:**
- Project name
- Startup idea (textarea)
- Industry (select dropdown)
- Target audience

**Actions:**
- Cancel
- Generate Blueprint (closes modal)

### 4. Project Workspace (`/dashboard/projects/[projectId]`)

**Sidebar Navigation:**
- Overview
- Research
- Validation
- PRD
- Architecture
- Database
- Roadmap
- Code Plan
- AI Co-Founder Chat

**Overview Tab:**
- Project header with name and description
- Startup score visualization
- Project details (industry, audience, business model)
- Quick action buttons
- Key insights cards

**Research Tab:**
- Competitor analysis cards with strengths/weaknesses
- Market trends list
- Opportunities list

**Validation Tab:**
- Four score cards (Startup, Feasibility, Competition, Market)
- Progress bars for each score
- Key insights with checkmarks
- Overall assessment prose

**PRD Tab:**
- User personas cards (goals and pain points)
- Core features accordion with priority badges
- User stories in highlighted cards

**Architecture Tab:**
- Tech stack grouped by category (frontend, backend, AI, infrastructure)
- API architecture cards
- Infrastructure list
- Architecture diagram placeholder

**Database Tab:**
- Database tables with field lists
- Table descriptions
- ERD diagram placeholder

**Roadmap Tab:**
- Phased timeline visualization
- Each phase shows features and status
- Visual timeline connector
- Status badges (in-progress, planned, completed)

**Code Plan Tab:**
- Component structure list
- API endpoints with HTTP methods
- Code generation CTA section

**AI Co-Founder Chat Tab:**
- Chat message history (user and AI)
- Message bubbles with avatars
- Suggested question chips
- Text input area with send button
- No actual AI integration

### 5. Regenerate Project Modal

**Fields:**
- Change target audience
- Change industry
- Change business model

**Actions:**
- Cancel
- Regenerate Plan (closes modal)

## Mock Data

### Dashboard Mock Data (`lib/mock-data.ts`)

- 6 sample projects with varying statuses
- Stats: 6 projects, 24 reports, 12 conversations, 77 avg score

### Workspace Mock Data (`lib/workspace-mock-data.ts`)

Complete mock data for "TaskMaster Pro" project:
- Overview details
- 3 competitors with analysis
- 4 market trends
- 4 opportunities
- Validation scores
- 2 user personas
- 4 core features
- 3 user stories
- Tech stack details
- 4 APIs
- 5 infrastructure items
- 4 database tables
- 3 roadmap phases
- Component structure
- API endpoints
- 3 chat messages

## Components

### Reusable Dashboard Components

- `DashboardNavbar` - Top navigation with search and user menu
- `EmptyState` - Beautiful empty state for new users
- `ProjectCard` - Project preview with hover effects
- `StatsCard` - Metric display with icons and trends
- `CreateProjectModal` - Form for new projects

### Reusable Workspace Components

- `WorkspaceSidebar` - Project section navigation
- `SectionCard` - Wrapper for content sections
- `ChatMessage` - Chat bubble component
- `SuggestedQuestion` - Clickable question chips
- `RegenerateModal` - Form to update project parameters

### ShadCN UI Components Used

- Accordion
- Avatar
- Badge
- Button
- Card
- Dialog
- DropdownMenu
- Input
- Label
- ScrollArea
- Select
- Separator
- Textarea

## Design Tokens

### Colors
- Primary: Violet (600-700)
- Secondary: Indigo (600-700)
- Accent: Gradient from violet to indigo
- Status:
  - Active: Green
  - Draft: Slate
  - Completed: Blue

### Typography
- Font: Default Next.js font stack
- Headings: Bold, tight tracking
- Body: Regular, relaxed leading

### Spacing
- Consistent 4px base unit
- Generous whitespace between sections
- Card padding: 1.5rem (24px)

### Transitions
- Duration: 200-300ms
- Easing: Default ease

## Responsive Breakpoints

- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

All layouts are fully responsive with mobile-first approach.

## Getting Started

1. **Install dependencies:**
```bash
npm install
# or
pnpm install
```

2. **Run development server:**
```bash
npm run dev
# or
pnpm dev
```

3. **Open browser:**
```
http://localhost:3000
```

## Navigation Flow

```
Landing Page (/)
  → Sign Up (/sign-up)
  → Sign In (/sign-in)
  
Dashboard (/dashboard)
  → Create Project (modal)
  → Project Workspace (/dashboard/projects/[id])
      → Overview
      → Research
      → Validation
      → PRD
      → Architecture
      → Database
      → Roadmap
      → Code Plan
      → Chat
```

## Notes

### What's Implemented (UI Only)
✅ All authentication screens
✅ Complete dashboard with stats and projects
✅ All project workspace tabs with rich content
✅ Create and regenerate modals
✅ AI chat interface
✅ Responsive layouts
✅ Dark mode support
✅ Mock data throughout

### What's NOT Implemented (As Requested)
❌ Firebase integration
❌ Authentication logic
❌ Backend APIs
❌ Database connections
❌ AI functionality
❌ Actual form submissions
❌ Real data persistence

## Customization

### Change Theme Colors
Edit `tailwind.config.ts` and update the color palette.

### Add More Mock Projects
Edit `lib/mock-data.ts` and add entries to the `mockProjects` array.

### Modify Workspace Data
Edit `lib/workspace-mock-data.ts` to change project content.

### Add New Workspace Tabs
1. Create new page in `app/dashboard/projects/[projectId]/[tab]/page.tsx`
2. Add navigation item in `components/workspace/workspace-sidebar.tsx`
3. Add mock data if needed

## Best Practices Used

1. **Component Composition** - Small, reusable components
2. **Type Safety** - TypeScript throughout
3. **Accessibility** - Semantic HTML and ARIA labels
4. **Performance** - Client components only where needed
5. **Code Organization** - Logical folder structure
6. **Consistent Styling** - Tailwind utilities and design system
7. **Responsive Design** - Mobile-first approach
8. **User Experience** - Smooth transitions, clear CTAs, intuitive navigation

## Future Implementation (When Backend is Ready)

When you're ready to add functionality:

1. Replace mock data with API calls
2. Add authentication with NextAuth.js or similar
3. Connect forms to API endpoints
4. Integrate AI API for chat and generation features
5. Add Firebase/database for persistence
6. Implement real-time updates
7. Add error handling and loading states

## Support

This is a frontend-only implementation with mock data. All interactions are UI-only and no data is persisted.

---

**Built with ❤️ using Next.js 15, TypeScript, Tailwind CSS, and ShadCN UI**
