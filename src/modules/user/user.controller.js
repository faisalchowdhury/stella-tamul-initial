const userService = require("./user.service");
const userModel = require("./user.model");
const bcrypt = require("bcrypt");
const { sendEmail } = require("../../utils/email");
const { generateOTP } = require("../../utils/otp");
const jwt = require("jsonwebtoken");
// Create api
const createUser = async (req, res) => {
  try {
    const { name, email, password, confirmPassword } = req.body;

    // Check if user already exists
    const existingUser = await userModel.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already registered" });
    }

    // Validate password match
    if (password !== confirmPassword) {
      return res.status(400).json({ error: "Passwords do not match" });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate OTP and HTML template before using them
    const { otp, html } = generateOTP();

    // Send verification email
    await sendEmail(email, "Your verification code", html);

    // Build user payload including otp and expiry
    const userPayload = {
      name,
      email,
      password: hashedPassword,
      otpCode: otp,
      otpExpires: Date.now() + 10 * 60 * 1000, // 10 mins expiry
    };

    // Save user
    const user = await userService.createUser(userPayload);

    console.log(user);
    // Remove sensitive fields from response
    const userObj = user.toObject();
    delete userObj.password;

    res.status(201).json(userObj);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Verification Api

const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log(email, otp);
    const user = await userModel.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    if (user.isVerified)
      return res.status(400).json({ error: "Email already verified" });

    if (user.otpCode !== otp)
      return res.status(400).json({ error: "Invalid OTP" });

    if (user.otpExpires < Date.now())
      return res.status(400).json({ error: "OTP expired" });

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.json({ message: "Email verified successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const getUsers = async (req, res) => {
  try {
    const users = await userService.getAllUsers();
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// login

const login = async (req, res) => {
  const { email, password } = req.body;

  console.log(email, password);

  const userExist = await userModel.findOne({ email });

  if (!userExist) {
    return res.status(404).send({ message: "User not registered" });
  }

  const passwordCheck = await bcrypt.compare(password, userExist.password);

  console.log(passwordCheck);

  if (!passwordCheck) {
    return res.status(404).json({ message: "Wrong Password" });
  }

  // Generate Token
  const token = jwt.sign({ id: userExist._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.status(200).json({
    message: "Login Successfull",
    token,
    user: {
      name: userExist.name,
      email: userExist.email,
    },
  });
};

// update user profile

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id; // comes from auth middleware
    const { name, gender, age, weight } = req.body;

    const updatedUser = await userModel
      .findByIdAndUpdate(
        userId,
        { name, gender, age, weight },
        { new: true, runValidators: true }
      )
      .select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json({
      message: "Profile updated successfully",
      user: updatedUser,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
module.exports = { createUser, getUsers, login, verifyEmail, updateProfile };
