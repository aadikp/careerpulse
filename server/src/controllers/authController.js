import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const signToken = (userId, email) =>
  jwt.sign({ id: userId, email }, process.env.JWT_SECRET, { expiresIn: '7d' });

export async function signup(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: 'An account with that email already exists' });
    }

    const user = new User({ email, passwordHash: password });
    await user.save();

    const token = signToken(user._id, user.email);
    return res.status(201).json({
      success: true,
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    console.error('[signup error]', err.message);
    return res.status(500).json({ success: false, message: 'Signup failed — please try again' });
  }
}

export async function login(req, res) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Identical error message prevents user enumeration attacks
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const token = signToken(user._id, user.email);
    return res.status(200).json({
      success: true,
      token,
      user: { id: user._id, email: user.email },
    });
  } catch (err) {
    console.error('[login error]', err.message);
    return res.status(500).json({ success: false, message: 'Login failed — please try again' });
  }
}

export async function getMe(req, res) {
  return res.json({ success: true, user: req.user });
}
