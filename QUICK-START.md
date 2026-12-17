# StartupForge AI - Quick Start Guide

## 🚀 Get Started in 2 Minutes

### 1. Run the Application

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📍 Navigation Guide

### Landing Page
**URL:** `/`
- Beautiful hero section with animations
- Features showcase
- Testimonials
- Pricing
- CTA sections

### Authentication (UI Only - No Real Login)
**Sign Up:** `/sign-up`
**Sign In:** `/sign-in`

*Note: These are UI-only pages. No authentication is implemented.*

### Main Dashboard
**URL:** `/dashboard`

**What you'll see:**
- 4 stats cards at the top
- 6 sample projects in a grid
- Each project card is clickable

**Try this:**
1. Click "New Project" button → Opens creation modal
2. Click any project card → Opens project workspace

---

## 🎯 Exploring a Project

### Access Any Project
**URL Pattern:** `/dashboard/projects/[id]`

**Try these URLs:**
- `/dashboard/projects/1` (TaskMaster Pro - has full mock data)
- `/dashboard/projects/2` (FitConnect)
- `/dashboard/projects/3` (CodeMentor AI)

### 9 Available Tabs

Navigate using the left sidebar or directly via URL:

#### 1. Overview (Default)
`/dashboard/projects/1`
- Project details
- Startup score (87/100)
- Key insights
- Quick actions

#### 2. Research
`/dashboard/projects/1/research`
- 3 competitor cards (Asana, Monday.com, Notion)
- Market trends
- Opportunities

#### 3. Validation
`/dashboard/projects/1/validation`
- 4 score cards with progress bars
- Key insights
- Assessment

#### 4. PRD
`/dashboard/projects/1/prd`
- 2 user personas
- 4 features (accordion)
- 3 user stories

#### 5. Architecture
`/dashboard/projects/1/architecture`
- Tech stack grouped by category
- 4 APIs
- Infrastructure details
- Diagram placeholder

#### 6. Database
`/dashboard/projects/1/database`
- 4 database tables
- Field lists
- ERD placeholder

#### 7. Roadmap
`/dashboard/projects/1/roadmap`
- 3 development phases
- Timeline visualization
- Status indicators

#### 8. Code Plan
`/dashboard/projects/1/code-plan`
- Component structure
- API endpoints
- HTTP methods with color coding

#### 9. AI Co-Founder Chat
`/dashboard/projects/1/chat`
- Chat interface with 3 mock messages
- 6 suggested questions
- Message input (UI only)

---

## 🎨 Testing Different Features

### Create Project Modal
1. Go to `/dashboard`
2. Click "New Project" button
3. Fill out the form
4. Click "Generate Blueprint" (closes modal)

### Regenerate Project Modal
1. Go to any project workspace
2. Click "Regenerate" button in top-right
3. Modify the fields
4. Click "Regenerate Plan" (closes modal)

### Suggested Questions (Chat)
1. Go to `/dashboard/projects/1/chat`
2. Click any suggested question chip
3. It fills the input field

### Empty State
To see the empty state:
1. Edit `lib/mock-data.ts`
2. Change `mockProjects` to an empty array: `export const mockProjects = [];`
3. Refresh `/dashboard`

---

## 📱 Responsive Testing

### Desktop (Default)
- Full sidebar visible
- 3-column project grid
- 2-column layouts in workspace

### Tablet (768px - 1024px)
- Full sidebar visible
- 2-column project grid
- Stacked content in some areas

### Mobile (< 768px)
- Sidebar hidden or collapsible
- Single column everywhere
- Mobile-optimized navigation

**Test by resizing your browser window.**

---

## 🎭 Mock Data Locations

### Dashboard Data
**File:** `lib/mock-data.ts`

Contains:
- 6 projects
- Stats (projects, reports, conversations, avg score)

**Edit to:**
- Add more projects
- Change project details
- Modify stats

### Workspace Data
**File:** `lib/workspace-mock-data.ts`

Contains all data for "TaskMaster Pro":
- Overview
- Research (competitors, trends, opportunities)
- Validation (4 scores, insights)
- PRD (personas, features, user stories)
- Architecture (tech stack, APIs, infrastructure)
- Database (4 tables with fields)
- Roadmap (3 phases)
- Code Plan (components, APIs)
- Chat (3 messages)

**Edit to:**
- Customize project content
- Add more items to any section
- Change scores and metrics

---

## 🎨 Customization Quick Wins

### Change Theme Colors
**File:** `tailwind.config.ts`

Look for:
- `violet` colors (primary)
- `indigo` colors (secondary)

Replace with your preferred colors.

### Add More Projects
**File:** `lib/mock-data.ts`

Copy an existing project object and modify:
```typescript
{
  id: "7",
  name: "Your New Project",
  description: "Project description...",
  status: "active",
  lastUpdated: "1 hour ago",
  startupScore: 85,
  industry: "SaaS",
  targetAudience: "Your target audience",
}
```

### Modify Navigation Items
**File:** `components/workspace/workspace-sidebar.tsx`

Edit the `navItems` array to add/remove/reorder tabs.

---

## 🧪 Testing Scenarios

### New User Experience
1. Start at `/dashboard`
2. See stats and 6 projects
3. Click "New Project"
4. Explore the creation modal
5. Click a project to enter workspace

### Exploring Research
1. Go to `/dashboard/projects/1/research`
2. Review competitor cards
3. See market trends
4. Check opportunities

### Checking Validation
1. Go to `/dashboard/projects/1/validation`
2. See 4 different score types
3. Check progress bars
4. Read assessment

### Planning Development
1. Go to `/dashboard/projects/1/roadmap`
2. See 3 phases (MVP, Beta, Launch)
3. Note status badges
4. Review features per phase

### Chat with AI
1. Go to `/dashboard/projects/1/chat`
2. Read existing conversation
3. Click suggested questions
4. See input area

---

## ✅ What Works (UI)

- ✅ All pages render correctly
- ✅ Navigation between pages
- ✅ Modals open and close
- ✅ Forms accept input
- ✅ Buttons are clickable
- ✅ Cards have hover effects
- ✅ Progress bars animate
- ✅ Responsive layouts
- ✅ Dark mode toggle (if theme provider configured)
- ✅ Smooth transitions

---

## ❌ What Doesn't Work (By Design)

- ❌ Sign up/sign in (no authentication)
- ❌ Creating projects (no backend)
- ❌ Saving changes (no database)
- ❌ Sending chat messages (no AI)
- ❌ Generating blueprints (no AI)
- ❌ Regenerating plans (no AI)
- ❌ User profile updates (no backend)
- ❌ Search functionality (no search implementation)
- ❌ Notifications (no notification system)

**All interactions are UI-only for demonstration purposes.**

---

## 🐛 Common Issues

### Build Errors
```bash
npm run build
```
Check for TypeScript errors. All components should compile successfully.

### Missing Components
If you see "Cannot find module" errors:
1. All ShadCN components are already included
2. Check import paths are correct
3. Run `npm install` again

### Styling Issues
- Ensure Tailwind CSS is configured correctly
- Check `globals.css` is imported in layout
- Verify dark mode classes if using dark theme

### Route Not Found
- Ensure you're using the correct route pattern
- Dynamic routes need `[projectId]` in the path
- All routes follow Next.js App Router conventions

---

## 📚 File Structure Reference

```
Key Files to Know:

lib/
├── mock-data.ts           ← Dashboard data
└── workspace-mock-data.ts ← Project workspace data

app/
├── (auth)/
│   ├── sign-in/page.tsx
│   └── sign-up/page.tsx
├── dashboard/
│   └── projects/[projectId]/
│       ├── page.tsx              ← Overview
│       ├── research/page.tsx
│       ├── validation/page.tsx
│       ├── prd/page.tsx
│       ├── architecture/page.tsx
│       ├── database/page.tsx
│       ├── roadmap/page.tsx
│       ├── code-plan/page.tsx
│       └── chat/page.tsx

components/
├── dashboard/
│   ├── create-project-modal.tsx
│   └── [other dashboard components]
└── workspace/
    ├── workspace-sidebar.tsx
    └── [other workspace components]
```

---

## 🎓 Learning Path

If you're new to this codebase:

**Day 1:** Understand the structure
1. Browse `/dashboard`
2. Click into a project
3. Navigate all 9 tabs
4. Open modals

**Day 2:** Read the mock data
1. Open `lib/mock-data.ts`
2. Open `lib/workspace-mock-data.ts`
3. Understand data structure

**Day 3:** Explore components
1. Look at `components/dashboard/`
2. Look at `components/workspace/`
3. See how they're reused

**Day 4:** Customize
1. Change colors in Tailwind
2. Add a new project to mock data
3. Modify a workspace tab

**Day 5:** Plan for backend
1. Read `README-STARTUPFORGE.md`
2. Plan API endpoints
3. Design database schema

---

## 💡 Pro Tips

1. **Use Project ID "1"** - It has the most complete mock data
2. **Check dark mode** - Toggle your system theme to test
3. **Test responsive** - Resize browser to see mobile/tablet views
4. **Read the code** - All components are well-structured and commented
5. **Check ShadCN docs** - Understand the UI components used

---

## 🤝 Next Steps

When ready to add functionality:

1. **Authentication**
   - Add NextAuth.js or Clerk
   - Replace sign-in/sign-up with real forms
   - Add protected routes

2. **Backend**
   - Create API routes in `app/api/`
   - Connect to database (Prisma, MongoDB, etc.)
   - Add server actions

3. **AI Integration**
   - Connect to OpenAI API
   - Implement chat functionality
   - Add generation features

4. **State Management**
   - Add React Context or Zustand
   - Replace mock data with API calls
   - Implement real-time updates

---

**Ready to build? Start exploring at** `/dashboard` **🚀**
