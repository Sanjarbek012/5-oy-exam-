const jwt = require("jsonwebtoken");
const CustomErrorHandle = require("./custom-errorhandle");

const accesstoken = (payload) => {
    try {
      // TO'G'RILANDI: process.env.JWT_ACCESS_SECRET qilindi
      return jwt.sign(payload, process.env.JWT_ACCESS_SECRET, {expiresIn:"15m"})
    } catch (error) {
      throw CustomErrorHandle.BadRequest(error.message)
    }
}

const refreshtoken = (payload) => {
    try {
      // TO'G'RILANDI: process.env.JWT_REFRESH_SECRET qilindi
      return jwt.sign(payload, process.env.JWT_REFRESH_SECRET, {expiresIn:"15d"})
    } catch (error) {
      throw CustomErrorHandle.BadRequest(error.message)
    }
}

module.exports = {
    accesstoken,
    refreshtoken
}