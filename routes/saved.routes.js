const { Saved } = require("../controller/saved.controller")
const authorization2 = require("../middleware/authorization2")

const savedrouter = require("express").Router()

savedrouter.post("/cars/:id/saved", authorization2, Saved)

module.exports = savedrouter 