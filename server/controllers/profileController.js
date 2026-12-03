const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const { sanitizeUser } = require('../utils/profileUtils');
const { resumesDir, avatarsDir } = require('../middleware/uploadMiddleware');

async function removeFileIfExists(filePath) {
  if (!filePath) return;
  try {
    await fs.promises.unlink(filePath);
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error(`Failed to remove file ${filePath}:`, err.message);
    }
  }
}

const getProfile = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user)
    }
  });
};

const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const {
      name,
      phone,
      college,
      course,
      semester,
      city,
      state,
      graduationYear,
      cgpa,
      previousQualification,
      skills,
      preferredRole,
      preferredLocation,
      preferredWorkMode
    } = req.body;

    if (name !== undefined) {
      if (!String(name).trim() || String(name).trim().length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.'
        });
      }
      user.name = String(name).trim();
    }

    if (phone !== undefined) {
      const cleanedPhone = String(phone).trim();
      if (cleanedPhone && !/^[+]?[\d\s()-]{7,20}$/.test(cleanedPhone)) {
        return res.status(400).json({
          success: false,
          message: 'Please enter a valid phone number.'
        });
      }
      user.phone = cleanedPhone;
    }

    if (college !== undefined) {
      if (!String(college).trim()) {
        return res.status(400).json({ success: false, message: 'College name cannot be empty.' });
      }
      user.college = String(college).trim();
    }

    if (course !== undefined) {
      user.course = String(course).trim() || 'MCA';
    }

    if (semester !== undefined && semester !== '') {
      const parsedSem = Number(semester);
      if (!Number.isInteger(parsedSem) || parsedSem < 1 || parsedSem > 8) {
        return res.status(400).json({
          success: false,
          message: 'Current semester must be between 1 and 8.'
        });
      }
      user.semester = parsedSem;
    }

    if (city !== undefined) user.city = String(city).trim();
    if (state !== undefined) user.state = String(state).trim();

    if (graduationYear !== undefined) {
      if (graduationYear === '' || graduationYear === null) {
        user.graduationYear = null;
      } else {
        const parsedYear = Number(graduationYear);
        if (!Number.isInteger(parsedYear) || parsedYear < 2020 || parsedYear > 2035) {
          return res.status(400).json({
            success: false,
            message: 'Graduation year must be between 2020 and 2035.'
          });
        }
        user.graduationYear = parsedYear;
      }
    }

    if (cgpa !== undefined) {
      if (cgpa === '' || cgpa === null) {
        user.cgpa = null;
      } else {
        const parsedCgpa = Number(cgpa);
        if (Number.isNaN(parsedCgpa) || parsedCgpa < 0 || parsedCgpa > 10) {
          return res.status(400).json({
            success: false,
            message: 'CGPA must be a number between 0 and 10.'
          });
        }
        user.cgpa = Math.round(parsedCgpa * 100) / 100;
      }
    }

    if (previousQualification !== undefined) {
      user.previousQualification = String(previousQualification).trim();
    }

    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({ success: false, message: 'Skills must be an array.' });
      }
      const uniqueSkills = [];
      const seen = new Set();
      for (const rawSkill of skills) {
        const trimmed = String(rawSkill).trim();
        if (trimmed && !seen.has(trimmed.toLowerCase())) {
          seen.add(trimmed.toLowerCase());
          uniqueSkills.push(trimmed.slice(0, 50));
        }
      }
      user.skills = uniqueSkills;
    }

    if (preferredRole !== undefined) user.preferredRole = String(preferredRole).trim();
    if (preferredLocation !== undefined) user.preferredLocation = String(preferredLocation).trim();

    if (preferredWorkMode !== undefined) {
      const allowedModes = ['', 'On-site', 'Remote', 'Hybrid', 'Any'];
      if (!allowedModes.includes(preferredWorkMode)) {
        return res.status(400).json({
          success: false,
          message: 'Invalid preferred work mode.'
        });
      }
      user.preferredWorkMode = preferredWorkMode;
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const uploadResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a valid PDF file to upload.'
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      await removeFileIfExists(path.join(resumesDir, path.basename(req.file.filename)));
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    if (user.resume && user.resume.filename) {
      await removeFileIfExists(path.join(resumesDir, path.basename(user.resume.filename)));
    }

    user.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      size: req.file.size,
      uploadedAt: new Date()
    };

    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume uploaded successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const downloadResume = async (req, res, next) => {
  try {
    if (!req.user.resume || !req.user.resume.filename) {
      return res.status(404).json({
        success: false,
        message: 'No resume uploaded yet.'
      });
    }

    const safeFilename = path.basename(req.user.resume.filename);
    const filePath = path.join(resumesDir, safeFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'Resume file could not be found on the server. Please upload it again.'
      });
    }

    return res.download(filePath, req.user.resume.originalName || 'resume.pdf');
  } catch (error) {
    return next(error);
  }
};

const deleteResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    if (!user.resume || !user.resume.filename) {
      return res.status(404).json({ success: false, message: 'No resume found to remove.' });
    }

    await removeFileIfExists(path.join(resumesDir, path.basename(user.resume.filename)));
    user.resume = null;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Resume removed successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const uploadProfilePicture = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'Please select a JPG, PNG, or WEBP image.'
      });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      await removeFileIfExists(path.join(avatarsDir, path.basename(req.file.filename)));
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    if (user.profilePicture && user.profilePicture.startsWith('/uploads/avatars/')) {
      await removeFileIfExists(path.join(avatarsDir, path.basename(user.profilePicture)));
    }

    user.profilePicture = `/uploads/avatars/${req.file.filename}`;
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile picture updated successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const deleteProfilePicture = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    if (user.profilePicture && user.profilePicture.startsWith('/uploads/avatars/')) {
      await removeFileIfExists(path.join(avatarsDir, path.basename(user.profilePicture)));
    }

    user.profilePicture = '';
    await user.save();

    return res.status(200).json({
      success: true,
      message: 'Profile picture removed.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  uploadResume,
  downloadResume,
  deleteResume,
  uploadProfilePicture,
  deleteProfilePicture
};
