const { Router } = require("express")

const { change_pasport, add_profile, getProfile, updateProfile } = require("../controller/user.controller")
// BU YERDA XATO TO'G'RILANDI: auhtorization2 -> authorization2
const authorization2 = require("../middleware/authorization2")

const usersecondRoutes = Router()

usersecondRoutes.post("/change_password", authorization2, change_pasport)
usersecondRoutes.post("/add_profile", authorization2, add_profile)
usersecondRoutes.get("/get_profile", authorization2, getProfile)
usersecondRoutes.put("/update_profile", authorization2, updateProfile)

module.exports = usersecondRoutes