const PROFILE_FIELDS = [
  { key: 'name', label: 'Full Name', check: (u) => Boolean(u.name && u.name.trim()) },
  { key: 'email', label: 'Email Address', check: (u) => Boolean(u.email && u.email.trim()) },
  { key: 'phone', label: 'Phone Number', check: (u) => Boolean(u.phone && u.phone.trim()) },
  { key: 'city', label: 'City', check: (u) => Boolean(u.city && u.city.trim()) },
  { key: 'state', label: 'State', check: (u) => Boolean(u.state && u.state.trim()) },
  { key: 'college', label: 'College Name', check: (u) => Boolean(u.college && u.college.trim()) },
  { key: 'course', label: 'Course / Degree', check: (u) => Boolean(u.course && u.course.trim()) },
  { key: 'semester', label: 'Current Semester', check: (u) => Boolean(u.semester) },
  { key: 'graduationYear', label: 'Graduation Year', check: (u) => Boolean(u.graduationYear) },
  { key: 'cgpa', label: 'CGPA', check: (u) => u.cgpa !== null && u.cgpa !== undefined && u.cgpa !== '' },
  {
    key: 'previousQualification',
    label: 'Previous Qualification',
    check: (u) => Boolean(u.previousQualification && u.previousQualification.trim())
  },
  {
    key: 'skills',
    label: 'Technical Skills',
    check: (u) => Array.isArray(u.skills) && u.skills.length > 0
  },
  {
    key: 'preferredRole',
    label: 'Preferred Job Role',
    check: (u) => Boolean(u.preferredRole && u.preferredRole.trim())
  },
  {
    key: 'preferredLocation',
    label: 'Preferred Location',
    check: (u) => Boolean(u.preferredLocation && u.preferredLocation.trim())
  },
  {
    key: 'preferredWorkMode',
    label: 'Preferred Work Mode',
    check: (u) => Boolean(u.preferredWorkMode && u.preferredWorkMode.trim())
  },
  {
    key: 'resume',
    label: 'PDF Resume',
    check: (u) => Boolean(u.resume && u.resume.filename)
  }
];

function calculateProfileCompletion(user) {
  if (!user) {
    return { percentage: 0, completedCount: 0, totalCount: PROFILE_FIELDS.length, missingFields: [] };
  }

  let completedCount = 0;
  const missingFields = [];

  for (const field of PROFILE_FIELDS) {
    if (field.check(user)) {
      completedCount += 1;
    } else {
      missingFields.push(field.label);
    }
  }

  const percentage = Math.round((completedCount / PROFILE_FIELDS.length) * 100);
  return {
    percentage,
    completedCount,
    totalCount: PROFILE_FIELDS.length,
    missingFields
  };
}

function sanitizeUser(userDoc) {
  const user = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete user.password;
  delete user.__v;
  user.profileCompletion = calculateProfileCompletion(user);
  return user;
}

function escapeRegex(value = '') {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = {
  calculateProfileCompletion,
  sanitizeUser,
  escapeRegex
};
