require("dotenv").config(); 
const bcryptjs = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AuthSchema = require("../schema/auth.schema");
const CustomErrorHandle = require("../utils/custom-errorhandle");

// ✅ TO'G'RILANDI: .env faylingizdagi yangi kalitlarga moslashtirildi
const localAccessToken = (payload) => {
  const secret = process.env.JWT_ACCESS_SECRET;
  return jwt.sign(payload, secret, { expiresIn: "15m" });
};

const localRefreshToken = (payload) => {
  const secret = process.env.JWT_REFRESH_SECRET;
  return jwt.sign(payload, secret, { expiresIn: "15d" });
};

const registr = async (req, res, next) => {
  try {
    const { username, email, password, adminKey } = req.body;
    if (!username || !email || !password) {
      throw CustomErrorHandle.UnAuthorized("Username, email, password are required!");
    }

    const foundedEmail = await AuthSchema.findOne({ email });
    if (foundedEmail) {
      throw CustomErrorHandle.BadRequest("Email already exist!");
    }

    const foundedusername = await AuthSchema.findOne({ username });
    if (foundedusername) {
      throw CustomErrorHandle.BadRequest("Username already exist!");
    }

    const hash = await bcryptjs.hash(password, 12);

    const randomNumbers = "111111";
    const time = Date.now() + 600000; 

    let role = "user";
    if (adminKey === process.env.ADMIN_SECRET_KEY) {
      const adminExists = await AuthSchema.exists({ role: "admin" });
      if (!adminExists) {
        role = "admin";
      }
    }

    await AuthSchema.create({
      username,
      email,
      password: hash,
      otp: randomNumbers,
      otpTime: time,
      role
    });

    res.status(201).json({
      message: "Registration successful!",
      otp: randomNumbers
    });
  } catch (error) {
    next(error);
  }
};

const verify = async (req, res, next) => {
  try {
    const { email, otp } = req.body;

    const foundedUser = await AuthSchema.findOne({ email });
    if (!foundedUser) {
      throw CustomErrorHandle.UnAuthorized("User not found!");
    }

    const time = Date.now();
    if (foundedUser.otpTime < time) {
      throw CustomErrorHandle.BadRequest("otp time expired");
    }

    if (String(foundedUser.otp) !== String(otp)) {
      throw CustomErrorHandle.BadRequest("Wrong verification code");
    }

    await AuthSchema.findByIdAndUpdate(foundedUser._id, {
      isVerified: true,
    });

    const payload = {
      username: foundedUser.username,
      email: foundedUser.email,
      role: foundedUser.role,
      id: foundedUser._id,
    };

    const access_token = localAccessToken(payload);
    const refresh_token = localRefreshToken(payload);

    res.cookie("access_token", access_token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 15,
    });
    res.cookie("refresh_token", refresh_token, {
      httpOnly: true,
      maxAge: 3600 * 1000 * 24 * 15,
    });

    // ✅ Bearer token sifatida nusxalab olishingiz uchun refresh_token ham jsonga qo'shildi
    res.status(200).json({
      message: "Successful",
      access_token,
      refresh_token 
    });
  } catch (error) {
    next(error);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      throw CustomErrorHandle.UnAuthorized("Email, password are required!");
    }

    const foundedUser = await AuthSchema.findOne({ email });
    if (!foundedUser) {
      throw CustomErrorHandle.BadRequest("Email or password is incorrect!");
    }

    const decode = await bcryptjs.compare(password, foundedUser.password);

    if (decode && foundedUser.isVerified) {
      const payload = {
        username: foundedUser.username,
        email: foundedUser.email,
        role: foundedUser.role,
        id: foundedUser._id,
      };
      
      const access_token = localAccessToken(payload);
      const refresh_token = localRefreshToken(payload);

      res.cookie("access_token", access_token, {
        httpOnly: true,
        maxAge: 1000 * 60 * 15,
      });
      res.cookie("refresh_token", refresh_token, {
        httpOnly: true,
        maxAge: 3600 * 1000 * 24 * 15,
      });

      // ✅ Bearer token sifatida nusxalab olishingiz uchun refresh_token ham jsonga qo'shildi
      res.status(200).json({
        message: "Login successful",
        access_token,
        refresh_token 
      });
    } else {
      throw CustomErrorHandle.UnAuthorized("Invalid password or account not verified");
    }
  } catch (error) {
    next(error);
  }
};

const logout = async (req, res, next) => {
  try {
    res.clearCookie("access_token");
    res.clearCookie("refresh_token");
    res.status(200).json({ message: "Logout successful" });
  } catch (error) {
    next(error);
  }
};

const resendOtp = async (req, res, next) => {
  try {
    const { email } = req.body;
    const user = await AuthSchema.findOne({ email });
    if (!user) {
      throw CustomErrorHandle.UnAuthorized("User not found");
    }

    const randomNumbers = "111111";
    const time = Date.now() + 600000;

    await AuthSchema.findByIdAndUpdate(user._id, {
      otp: randomNumbers,
      otpTime: time,
    });

    res.status(200).json({
      message: "Successful",
      otp: randomNumbers
    });
  } catch (error) {
    next(error);
  }
};

const forgotPassword = async (req, res, next) => {
  try {
    const { email, otp, new_password } = req.body;

    const foundeduser = await AuthSchema.findOne({ email });
    if (!foundeduser) {
      throw CustomErrorHandle.UnAuthorized("User not found");
    }

    const time = Date.now();
    if (foundeduser.otpTime < time) {
      throw CustomErrorHandle.BadRequest("otp time expired");
    }

    if (String(foundeduser.otp) !== String(otp)) {
      throw CustomErrorHandle.BadRequest("Wrong verification code");
    }

    const hashpassword = await bcryptjs.hash(new_password, 12);
    await AuthSchema.findByIdAndUpdate(foundeduser._id, { password: hashpassword });

    res.status(200).json({
      message: "Successful"
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registr,
  verify,
  login,
  logout,
  resendOtp,
  forgotPassword
};