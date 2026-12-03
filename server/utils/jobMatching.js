function computeRelevanceScore(job, user) {
  let score = 0;
  const userSkills = new Set((user.skills || []).map((s) => s.toLowerCase().trim()));
  const jobSkills = (job.requiredSkills || []).map((s) => s.toLowerCase().trim());

  let matchedSkills = 0;
  for (const skill of jobSkills) {
    if (userSkills.has(skill)) {
      matchedSkills += 1;
    }
  }
  score += matchedSkills * 20;

  if (user.preferredRole) {
    const roleTerms = user.preferredRole.toLowerCase().split(/\s+/).filter(Boolean);
    const titleLower = (job.title || '').toLowerCase();
    for (const term of roleTerms) {
      if (term.length > 2 && titleLower.includes(term)) {
        score += 15;
      }
    }
  }

  if (user.preferredWorkMode && user.preferredWorkMode !== 'Any') {
    if (job.workMode === user.preferredWorkMode) {
      score += 12;
    }
  }

  if (user.preferredLocation) {
    const prefLoc = user.preferredLocation.toLowerCase();
    const jobLoc = (job.location || '').toLowerCase();
    if (jobLoc.includes(prefLoc) || (prefLoc.includes('remote') && job.workMode === 'Remote')) {
      score += 12;
    }
  }

  if (job.minimumCGPA && user.cgpa !== null && user.cgpa !== undefined) {
    if (user.cgpa >= job.minimumCGPA) {
      score += 5;
    } else {
      score -= 10;
    }
  }

  return score;
}

function enrichJobForUser(job, applicationMap, savedSet, user) {
  const jobObj = job.toObject ? job.toObject() : { ...job };
  const jobIdStr = String(jobObj._id);
  const application = applicationMap.get(jobIdStr);

  return {
    ...jobObj,
    isApplied: Boolean(application),
    applicationStatus: application ? application.status : null,
    appliedAt: application ? application.appliedAt : null,
    isSaved: savedSet.has(jobIdStr),
    relevanceScore: user ? computeRelevanceScore(jobObj, user) : 0
  };
}

module.exports = {
  computeRelevanceScore,
  enrichJobForUser
};
