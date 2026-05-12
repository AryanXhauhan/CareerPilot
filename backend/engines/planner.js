const { all } = require('../db/database');

/**
 * Generate a personalized learning roadmap.
 * Priority = high demand + missing/weak skill + required by job.
 */
function generatePlan(gaps, userSkillIds, targetJobId = null) {
  const plan = [];
  const userProfMap = {};
  userSkillIds.forEach(us => { userProfMap[us.skill_id] = us.proficiency; });

  // Score each gap skill
  const scoredItems = [];

  for (const skill of gaps.missing) {
    const priority_score =
      (skill.demand_score * 0.4) +
      (skill.importance === 'required' ? 0.4 : 0.2) +
      (skill.weight * 0.2);
    scoredItems.push({ ...skill, type: 'missing', priority_score, target_days: estimateDays(skill) });
  }

  for (const skill of gaps.weak) {
    const gap = (skill.required_proficiency - skill.current_proficiency) / 5;
    const priority_score =
      (skill.demand_score * 0.4) +
      (gap * 0.4) +
      0.2;
    scoredItems.push({ ...skill, type: 'weak', priority_score, target_days: Math.ceil(estimateDays(skill) * 0.5) });
  }

  // Sort by priority
  scoredItems.sort((a, b) => b.priority_score - a.priority_score);

  let cumulativeDays = 0;
  scoredItems.forEach((item, index) => {
    cumulativeDays += item.target_days;
    plan.push({
      rank: index + 1,
      skill_id: item.skill_id,
      skill_name: item.name,
      category: item.category,
      type: item.type,
      current_proficiency: item.current_proficiency || 0,
      target_days: item.target_days,
      cumulative_days: cumulativeDays,
      reason: generateReason(item),
      resources: suggestResources(item.name, item.category),
      weekly_hours: item.type === 'missing' ? 10 : 5,
    });
  });

  return plan;
}

function estimateDays(skill) {
  // More complex skills need more time
  const complexityMap = {
    'AI/ML': 45, 'Architecture': 30, 'DevOps': 21, 'Cloud': 21,
    'Backend': 14, 'Frontend': 10, 'Database': 10, 'Data': 14,
    'Tools': 7, 'Soft Skills': 14,
  };
  return complexityMap[skill.category] || 14;
}

function generateReason(skill) {
  if (skill.type === 'missing') {
    return `${skill.importance === 'required' ? '🔴 Required' : '🟡 Preferred'} skill with ${Math.round(skill.demand_score * 100)}% market demand. Learning this opens ${Math.round(skill.demand_score * 10)} job categories.`;
  }
  return `⚠️ Current proficiency (${skill.current_proficiency}/5) is below job requirement. Strengthening this boosts your match score significantly.`;
}

function suggestResources(skillName, category) {
  const resourceMap = {
    JavaScript: ['javascript.info', 'MDN Web Docs', 'Eloquent JavaScript'],
    TypeScript: ['TypeScript Handbook', 'Execute Program', 'Matt Pocock\'s TypeScript'],
    React: ['React Docs (react.dev)', 'Full Stack Open', 'Scrimba React'],
    'Node.js': ['Node.js Docs', 'The Odin Project', 'FreeCodeCamp Backend'],
    Python: ['Python.org Tutorial', 'Automate the Boring Stuff', 'Real Python'],
    'Machine Learning': ['fast.ai', 'Andrew Ng ML Course', 'Kaggle Learn'],
    'Deep Learning': ['fast.ai Deep Learning', 'DeepLearning.AI', 'PyTorch Tutorials'],
    Docker: ['Docker Official Docs', 'TechWorld with Nana', 'KodeKloud'],
    Kubernetes: ['Kubernetes.io', 'Kelsey Hightower\'s K8s', 'CKA Course'],
    AWS: ['AWS Skill Builder', 'A Cloud Guru', 'AWS Documentation'],
    'System Design': ['Designing Data-Intensive Apps (book)', 'SystemDesign.io', 'Grokking System Design'],
    SQL: ['SQLZoo', 'Mode Analytics SQL Tutorial', 'LeetCode SQL'],
  };
  return resourceMap[skillName] || [`${skillName} - Official Docs`, `${skillName} on Coursera`, `${skillName} YouTube tutorials`];
}

/**
 * Predict career paths based on current skills.
 */
function predictCareerPaths(userSkills, allJobs, allJobSkills, allSkills) {
  const skillNameMap = {};
  allSkills.forEach(s => { skillNameMap[s.id] = s.name; });

  // Group user skills by category
  const categoryCount = {};
  userSkills.forEach(us => {
    const skill = allSkills.find(s => s.id === us.skill_id);
    if (skill) {
      categoryCount[skill.category] = (categoryCount[skill.category] || 0) + us.proficiency;
    }
  });

  // Sort categories by strength
  const sorted = Object.entries(categoryCount).sort((a, b) => b[1] - a[1]);
  const topCategories = sorted.slice(0, 2).map(([cat]) => cat);

  const paths = [];
  const pathDefinitions = {
    Frontend: { title: 'Senior Frontend Engineer', roles: ['UI Developer', 'Frontend Architect', 'React Specialist'], salary: '₹18–35 LPA', timeline: '18 months' },
    Backend: { title: 'Backend Engineer / Tech Lead', roles: ['API Developer', 'Backend Architect', 'Platform Engineer'], salary: '₹20–45 LPA', timeline: '24 months' },
    'AI/ML': { title: 'ML/AI Engineer', roles: ['Data Scientist', 'ML Researcher', 'AI Product Engineer'], salary: '₹25–80 LPA', timeline: '24 months' },
    DevOps: { title: 'DevOps / SRE Lead', roles: ['Platform Engineer', 'Cloud Architect', 'Site Reliability'], salary: '₹22–40 LPA', timeline: '18 months' },
    Data: { title: 'Data Engineer / Analyst', roles: ['BI Developer', 'Data Platform Engineer'], salary: '₹15–35 LPA', timeline: '12 months' },
    Architecture: { title: 'Solutions Architect', roles: ['System Architect', 'Principal Engineer'], salary: '₹35–80 LPA', timeline: '36 months' },
  };

  for (const cat of topCategories) {
    const def = pathDefinitions[cat] || { title: `${cat} Specialist`, roles: [cat], salary: '₹12–25 LPA', timeline: '12 months' };
    paths.push({ category: cat, ...def, difficulty: topCategories.indexOf(cat) === 0 ? 'Moderate' : 'Challenging' });
  }

  // Always add a "stretch" path
  if (paths.length < 2) {
    paths.push({ category: 'Full Stack', title: 'Full Stack Engineer', roles: ['Product Engineer', 'Startup CTO', 'Tech Generalist'], salary: '₹18–40 LPA', timeline: '24 months', difficulty: 'Moderate' });
  }

  return paths.slice(0, 2);
}

module.exports = { generatePlan, predictCareerPaths };
