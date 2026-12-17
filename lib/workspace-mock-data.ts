export const mockWorkspaceData = {
  overview: {
    projectName: "TaskMaster Pro",
    description: "AI-powered task management platform for remote teams with smart prioritization and collaboration features.",
    industry: "SaaS",
    targetAudience: "Remote teams and distributed companies",
    businessModel: "Subscription",
    startupScore: 87,
  },
  research: {
    competitors: [
      {
        name: "Asana",
        marketShare: "32%",
        strengths: "Established brand, robust features, integrations",
        weaknesses: "Complex UI, expensive for small teams",
        pricing: "$10.99-$24.99/user/month",
      },
      {
        name: "Monday.com",
        marketShare: "28%",
        strengths: "Visual interface, customizable workflows",
        weaknesses: "Steep learning curve, limited free tier",
        pricing: "$8-$16/user/month",
      },
      {
        name: "Notion",
        marketShare: "15%",
        strengths: "All-in-one workspace, flexible, affordable",
        weaknesses: "Not specialized for task management, performance issues",
        pricing: "$8-$15/user/month",
      },
    ],
    marketTrends: [
      "AI-powered task prioritization is becoming standard",
      "Remote work tools seeing 40% YoY growth",
      "Integration with communication tools is critical",
      "Mobile-first approach increasingly important",
    ],
    opportunities: [
      "Underserved SMB market looking for affordable solutions",
      "AI differentiation opportunity with smart automation",
      "White-label potential for enterprise customers",
      "API-first approach for developer-friendly integrations",
    ],
  },
  validation: {
    startupScore: 87,
    feasibilityScore: 82,
    competitionScore: 68,
    marketScore: 91,
    insights: [
      "Strong market demand with clear pain points",
      "Technically feasible with available technologies",
      "Competitive landscape requires strong differentiation",
      "Revenue model validated by existing competitors",
    ],
  },
  prd: {
    userPersonas: [
      {
        name: "Remote Team Manager Sarah",
        age: "35-45",
        role: "Project Manager",
        goals: ["Streamline team coordination", "Increase productivity", "Reduce tool sprawl"],
        painPoints: ["Too many tools", "Hard to track progress", "Team alignment issues"],
      },
      {
        name: "Freelancer Alex",
        age: "25-35",
        role: "Independent Consultant",
        goals: ["Manage multiple clients", "Track billable hours", "Stay organized"],
        painPoints: ["Context switching", "Time tracking", "Client communication"],
      },
    ],
    features: [
      {
        name: "AI Task Prioritization",
        priority: "High",
        description: "Automatically prioritize tasks based on deadlines, dependencies, and team capacity",
      },
      {
        name: "Smart Notifications",
        priority: "High",
        description: "Intelligent notifications that learn user preferences and minimize interruptions",
      },
      {
        name: "Team Analytics",
        priority: "Medium",
        description: "Real-time insights into team productivity, bottlenecks, and workload distribution",
      },
      {
        name: "Integration Hub",
        priority: "High",
        description: "Seamless integrations with Slack, GitHub, Figma, and other popular tools",
      },
    ],
    userStories: [
      "As a project manager, I want to see all team tasks in one view so I can identify bottlenecks",
      "As a developer, I want my GitHub commits to auto-update tasks so I don't duplicate work",
      "As a team lead, I want AI to suggest optimal task assignments based on skills and workload",
    ],
  },
  architecture: {
    techStack: {
      frontend: ["Next.js 14", "TypeScript", "Tailwind CSS", "ShadCN UI"],
      backend: ["Node.js", "Express", "PostgreSQL", "Redis"],
      ai: ["OpenAI GPT-4", "LangChain", "Pinecone"],
      infrastructure: ["Vercel", "AWS RDS", "Cloudflare"],
    },
    apis: [
      { name: "REST API", description: "Main application API for CRUD operations" },
      { name: "WebSocket API", description: "Real-time updates and notifications" },
      { name: "AI API", description: "Task prioritization and smart suggestions" },
      { name: "Integration API", description: "Third-party tool integrations" },
    ],
    infrastructure: [
      "CDN: Cloudflare for global content delivery",
      "Database: PostgreSQL on AWS RDS with read replicas",
      "Cache: Redis for session management and real-time data",
      "Storage: AWS S3 for file attachments",
      "Monitoring: Datadog for APM and error tracking",
    ],
  },
  database: {
    tables: [
      {
        name: "users",
        description: "User accounts and authentication",
        fields: ["id", "email", "name", "avatar", "created_at", "updated_at"],
      },
      {
        name: "workspaces",
        description: "Team workspaces",
        fields: ["id", "name", "owner_id", "settings", "created_at"],
      },
      {
        name: "projects",
        description: "Projects within workspaces",
        fields: ["id", "workspace_id", "name", "description", "status", "created_at"],
      },
      {
        name: "tasks",
        description: "Individual tasks",
        fields: ["id", "project_id", "title", "description", "assignee_id", "priority", "due_date", "status"],
      },
    ],
  },
  roadmap: [
    {
      phase: "MVP - Month 1-2",
      features: ["User authentication", "Task CRUD", "Basic prioritization", "Team invites"],
      status: "in-progress",
    },
    {
      phase: "Beta - Month 3-4",
      features: ["AI prioritization", "Slack integration", "Mobile app", "Analytics dashboard"],
      status: "planned",
    },
    {
      phase: "Launch - Month 5-6",
      features: ["GitHub integration", "API access", "Advanced permissions", "White-label option"],
      status: "planned",
    },
  ],
  codePlan: {
    components: [
      { name: "/app/auth/*", description: "Authentication pages and logic" },
      { name: "/app/dashboard/*", description: "Main dashboard and project views" },
      { name: "/components/ui/*", description: "Reusable UI components" },
      { name: "/lib/ai/*", description: "AI integration and prioritization logic" },
    ],
    apis: [
      { endpoint: "/api/tasks", methods: ["GET", "POST", "PUT", "DELETE"], description: "Task management" },
      { endpoint: "/api/ai/prioritize", methods: ["POST"], description: "AI task prioritization" },
      { endpoint: "/api/integrations/*", methods: ["GET", "POST"], description: "Third-party integrations" },
    ],
  },
  chat: [
    {
      role: "assistant" as const,
      content: "Hey! I'm your AI Startup Co-Founder. I've analyzed your TaskMaster Pro project and I'm here to help you build it. What would you like to discuss?",
      timestamp: "10:00 AM",
    },
    {
      role: "user" as const,
      content: "What do you think about the competition? Should I be worried about Asana and Monday?",
      timestamp: "10:02 AM",
    },
    {
      role: "assistant" as const,
      content: "Great question! While Asana and Monday are established players, they have clear weaknesses you can exploit:\n\n1. **Complexity**: Both have become feature-bloated. Your focus on AI-powered simplicity is a strong differentiator.\n\n2. **Pricing**: They're expensive for small teams. Your freemium model can capture the SMB market they're missing.\n\n3. **AI Gap**: Neither has truly intelligent task prioritization. This is your killer feature.\n\nMy recommendation: Position TaskMaster Pro as the 'intelligent, affordable alternative' and focus on the 5-50 person team segment.",
      timestamp: "10:02 AM",
    },
  ],
};
