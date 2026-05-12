const { getDB, run, saveDB } = require('./database');
const { initSchema } = require('./schema');
const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

async function seed() {
  console.log("🌱 Seeding Advanced Job Data...");
  
  await getDB();
  await initSchema(); // Ensure tables exist before seeding
  
  const password = await bcrypt.hash('password123', 10);
  
  // 1. CLEAR OLD DATA
  run("DELETE FROM users");
  run("DELETE FROM skills");
  run("DELETE FROM jobs");
  run("DELETE FROM user_skills");

  // 2. CREATE ADMIN & USERS
  run("INSERT INTO users (id, name, email, password_hash, role) VALUES (?, ?, ?, ?, ?)", 
    [uuidv4(), 'Aryan Admin', 'aryan@careerpilot.dev', password, 'admin']);

  // 3. SEED SKILLS
  const skills = [
    ['React', 'Frontend'], ['Node.js', 'Backend'], ['Python', 'Data Science'],
    ['Java', 'Backend'], ['AWS', 'Cloud'], ['Docker', 'DevOps'],
    ['MongoDB', 'Database'], ['SQL', 'Database'], ['TypeScript', 'Frontend'],
    ['Figma', 'Design'], ['Kubernetes', 'DevOps'], ['Go', 'Backend']
  ];
  skills.forEach(s => run("INSERT INTO skills (name, category, demand_score) VALUES (?, ?, ?)", [s[0], s[1], Math.random()]));

  // 4. SEED 50+ DIVERSE JOBS
  const companies = [
    { name: 'Google', type: 'Product', loc: 'Bangalore', portal: 'https://google.com/careers' },
    { name: 'Razorpay', type: 'Fintech', loc: 'Bangalore', portal: 'https://razorpay.com/jobs' },
    { name: 'TCS', type: 'Service', loc: 'Noida', portal: 'https://tcs.com/careers' },
    { name: 'Zomato', type: 'Product', loc: 'Gurugram', portal: 'https://zomato.com/careers' },
    { name: 'Paytm', type: 'Fintech', loc: 'Noida', portal: 'https://paytm.com/careers' },
    { name: 'Byjus', type: 'EdTech', loc: 'Bangalore', portal: 'https://byjus.com/careers' },
    { name: 'Infosys', type: 'Service', loc: 'Pune', portal: 'https://infosys.com/careers' },
    { name: 'Cred', type: 'Fintech', loc: 'Bangalore', portal: 'https://cred.club/careers' }
  ];

  const roles = ['Frontend Engineer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'UI/UX Designer', 'Product Manager', 'Intern - Software Engineering'];
  const salaries = ['5-10 LPA', '12-25 LPA', '30-50 LPA', 'Unpaid/Stipend', '80k-1L / month'];
  const exps = ['Internship', 'Entry', 'Mid', 'Senior'];

  for(let i=0; i<100; i++) {
    const comp = companies[i % companies.length];
    const role = roles[i % roles.length];
    const exp = role.includes('Intern') ? 'Internship' : exps[i % exps.length];
    const sal = exp === 'Internship' ? salaries[3] : salaries[i % salaries.length];
    
    run(`INSERT INTO jobs (id, title, company, company_type, location, salary_range, experience_level, requirements, portal_url) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, 
      [uuidv4(), role, comp.name, comp.type, comp.loc, sal, exp, 'React, Node.js, SQL', comp.portal]);
  }

  saveDB();
  console.log("✅ Seeded 100+ Advanced Job Records");
}

seed().catch(console.error);
