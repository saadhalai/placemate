const validator = require('validator');
const User = require('../models/User');
const { generateToken, setAuthCookie, clearAuthCookie } = require('../utils/jwt');
const { sanitizeUser } = require('../utils/profileUtils');

const signup = async (req, res, next) => {
  try {
    const {
      name,
      email,
      password,
      confirmPassword,
      college,
      course = 'MCA',
      semester
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!email || !validator.isEmail(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters long.'
      });
    }
    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password and confirm password do not match.'
      });
    }
    if (!college || !college.trim()) {
      return res.status(400).json({ success: false, message: 'College name is required.' });
    }

    const parsedSemester = Number(semester);
    if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 8) {
      return res.status(400).json({
        success: false,
        message: 'Current semester must be a valid number between 1 and 8.'
      });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.'
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      college: college.trim(),
      course: course ? String(course).trim() : 'MCA',
      semester: parsedSemester
    });

    return res.status(201).json({
      success: true,
      message: 'Registration successful! Please sign in with your credentials.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const signin = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !validator.isEmail(String(email).trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    if (!password) {
      return res.status(400).json({ success: false, message: 'Password is required.' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.'
      });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.'
      });
    }

    const token = generateToken(user._id);
    setAuthCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      data: {
        user: sanitizeUser(user)
      }
    });
  } catch (error) {
    return next(error);
  }
};

const logout = (_req, res) => {
  clearAuthCookie(res);
  return res.status(200).json({
    success: true,
    message: 'Logged out successfully.'
  });
};

const getMe = (req, res) => {
  return res.status(200).json({
    success: true,
    data: {
      user: sanitizeUser(req.user)
    }
  });
};

module.exports = {
  signup,
  signin,
  logout,
  getMe
};
