const jwt = require("jsonwebtoken");
const CustomErrorHandle = require("../utils/custom-errorhandle");
const { accesstoken } = require("../utils/token");

module.exports = function (req, res, next) {
  try {
    // 1. Tokenni Authorization Header'dan olamiz
    const authHeader = req.headers.authorization;

    // Bearer token mavjudligini tekshiramiz (aynan "Bearer " so'zi bilan boshlanishi shart)
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      throw CustomErrorHandle.UnAuthorized("Refresh token topilmadi (Bearer token yuborilmagan)!");
    }

    // "Bearer eyJhbGci..." matnidan faqat token qismini ajratib olamiz
    const refresh_token = authHeader.split(" ")[1];

    if (!refresh_token) {
      throw CustomErrorHandle.UnAuthorized("Refresh token formati noto'g'ri!");
    }

    // 2. Tokenni .env dagi kalit bilan tekshiramiz
    const decode = jwt.verify(refresh_token, process.env.JWT_REFRESH_SECRET);

    const payload = {
      username: decode.username,
      email: decode.email,
      role: decode.role,
      id: decode.id || decode._id,
    };

    // 3. Yangi access_token generatsiya qilamiz
    const access_token = accesstoken(payload);

    // Agar access_tokenni ham cookiega yozish kerak bo'lsa qoladi, bo'lmasa o'chirib tashlasangiz ham bo'ladi
    res.cookie("access_token", access_token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 15,
    });

    return res.status(200).json({
      message: "Successful",
      access_token,
    });
  } catch (error) {
    if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError") {
      return next(CustomErrorHandle.UnAuthorized("Yaroqsiz yoki muddati o'tgan refresh token!"));
    }
    next(error);
  }
};