#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

const files = [
  'app/dashboard/projects/[projectId]/prd/page.tsx',
  'app/dashboard/projects/[projectId]/validation/page.tsx',
  'app/dashboard/projects/[projectId]/architecture/page.tsx',
  'app/dashboard/projects/[projectId]/roadmap/page.tsx',
  'app/dashboard/projects/[projectId]/database/page.tsx',
  'app/dashboard/projects/[projectId]/code-plan/page.tsx',
  'app/dashboard/projects/[projectId]/chat/page.tsx',
];

console.log('🔧 Fixing Next.js 16 params in all workspace pages...\n');

files.forEach(filePath => {
  if (!fs.existsSync(filePath)) {
    console.log(`⚠️  File not found: ${filePath}`);
    return;
  }

  let content = fs.readFileSync(filePath, 'utf8');
  let modified = false;

  // Check if already fixed
  if (content.includes('import { use } from "react"')) {
    console.log(`✅ Already fixed: ${filePath}`);
    return;
  }

  // 1. Add import { use } from "react" after first import
  if (content.includes('import { useEffect, useState } from "react";')) {
    content = content.replace(
      'import { useEffect, useState } from "react";',
      'import { useEffect, useState } from "react";\nimport { use } from "react";'
    );
    modified = true;
  }

  // 2. Change params type from { projectId: string } to Promise<{ projectId: string }>
  content = content.replace(
    /\{ params \}: \{ params: \{ projectId: string \} \}/g,
    '{ params }: { params: Promise<{ projectId: string }> }'
  );

  // 3. Add const { projectId } = use(params); after function declaration
  const functionMatch = content.match(/(export default function \w+\([^)]+\) \{)/);
  if (functionMatch) {
    const functionDeclaration = functionMatch[1];
    if (!content.includes('const { projectId } = use(params);')) {
      content = content.replace(
        functionDeclaration,
        functionDeclaration + '\n  const { projectId } = use(params);'
      );
      modified = true;
    }
  }

  // 4. Replace all params.projectId with projectId
  content = content.replace(/params\.projectId/g, 'projectId');

  if (modified) {
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Fixed: ${filePath}`);
  } else {
    console.log(`⏭️  Skipped (no changes needed): ${filePath}`);
  }
});

console.log('\n✅ All files processed!');
console.log('\n📝 Next steps:');
console.log('1. Restart your dev server: npm run dev');
console.log('2. Create a NEW project to test');
console.log('3. Navigate to different tabs (Research, PRD, etc.)');
console.log('4. Verify projectId is correct in URL\n');
