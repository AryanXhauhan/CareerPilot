const { all, get } = require('../db/database');

/**
 * ADVANCED MATCHING ENGINE
 * Uses Weighted Vector Normalization
 * 
 * Formula: 
 * Score = Σ (User_Proficiency[i] * Job_Weight[i]) / Σ (Max_Proficiency * Job_Weight[i])
 */
function computeMatchScore(userSkills, jobSkills) {
  if (!jobSkills.length) return { score: 0, breakdown: { matched: [], partial: [], missing: [] } };

  const userMap = {};
  userSkills.forEach(us => {
    userMap[us.skill_id] = {
      proficiency: us.proficiency, // 1-5
      years: us.years_experience,
      name: us.name
    };
  });

  let weightedSum = 0;
  let maxPossibleSum = 0;
  
  const breakdown = {
    matched: [],
    partial: [],
    missing: []
  };

  for (const js of jobSkills) {
    // Importance Multiplier: Required = 2.0, Preferred = 1.0
    const importanceMult = js.importance === 'required' ? 2.0 : 1.0;
    const weight = js.weight * importanceMult;
    
    maxPossibleSum += 5 * weight; // 5 is max proficiency

    const userSkill = userMap[js.skill_id];
    
    if (userSkill) {
      weightedSum += userSkill.proficiency * weight;
      
      if (userSkill.proficiency >= 3) {
        breakdown.matched.push({ name: js.name, proficiency: userSkill.proficiency });
      } else {
        breakdown.partial.push({ name: js.name, proficiency: userSkill.proficiency, target: 3 });
      }
    } else {
      breakdown.missing.push({ name: js.name, importance: js.importance });
    }
  }

  const finalScore = maxPossibleSum > 0 ? Math.round((weightedSum / maxPossibleSum) * 100) : 0;

  return {
    score: finalScore,
    breakdown
  };
}

/**
 * Detect gaps remains similar but now feeds into the explainability UI
 */
function detectGaps(userSkillIds, jobSkills, allSkills) {
  const userSkillSet = new Set(userSkillIds.map(u => u.skill_id));
  const skillNameMap = {};
  allSkills.forEach(s => { skillNameMap[s.id] = s; });

  const missing = [];
  const weak = [];

  const userMap = {};
  userSkillIds.forEach(us => { userMap[us.skill_id] = us.proficiency; });

  for (const js of jobSkills) {
    const skill = skillNameMap[js.skill_id];
    if (!skill) continue;

    if (!userSkillSet.has(js.skill_id)) {
      missing.push({
        skill_id: js.skill_id,
        name: skill.name,
        category: skill.category,
        importance: js.importance,
        weight: js.weight,
        demand_score: skill.demand_score,
      });
    } else if (userMap[js.skill_id] < 3 && js.importance === 'required') {
      weak.push({
        skill_id: js.skill_id,
        name: skill.name,
        category: skill.category,
        current_proficiency: userMap[js.skill_id],
        required_proficiency: 3,
        demand_score: skill.demand_score,
      });
    }
  }

  return { missing, weak };
}

function buildSkillGraph(userSkillIds, allSkillRelations, allSkills) {
  const userSkillSet = new Set(userSkillIds.map(u => u.skill_id));
  const userProfMap = {};
  userSkillIds.forEach(us => { userProfMap[us.skill_id] = us.proficiency; });

  const skillNameMap = {};
  allSkills.forEach(s => { skillNameMap[s.id] = s; });

  const nodes = userSkillIds.map(us => ({
    id: us.skill_id,
    name: skillNameMap[us.skill_id]?.name || 'Unknown',
    category: skillNameMap[us.skill_id]?.category || 'Other',
    proficiency: us.proficiency,
    demand_score: skillNameMap[us.skill_id]?.demand_score || 0.5,
  }));

  const suggestedSet = new Set();
  const edges = [];

  for (const rel of allSkillRelations) {
    const has1 = userSkillSet.has(rel.skill_id_1);
    const has2 = userSkillSet.has(rel.skill_id_2);

    if (has1 || has2) {
      edges.push({
        source: rel.skill_id_1,
        target: rel.skill_id_2,
        type: rel.relation_type,
        strength: rel.strength,
      });

      if (has1 && !has2 && !suggestedSet.has(rel.skill_id_2)) {
        suggestedSet.add(rel.skill_id_2);
        const s = skillNameMap[rel.skill_id_2];
        if (s) {
          nodes.push({ id: s.id, name: s.name, category: s.category, proficiency: 0, demand_score: s.demand_score, suggested: true });
        }
      }
    }
  }

  return { nodes, edges };
}

module.exports = { computeMatchScore, detectGaps, buildSkillGraph };
