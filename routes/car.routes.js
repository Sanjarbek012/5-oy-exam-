const { Router } = require("express");

const upload = require("../utils/multer");

const {
  addcar,
  getoneCar,
  getallCar,
  updateCar,
  deleteCar,
} = require("../controller/car.controller");

const authorization = require("../middleware/authorization");
const authorization2 = require("../middleware/authorization2");
const carValidatorMiddleware = require("../middleware/car_validator.middleware");

const carRoutes = Router();

carRoutes.post(
  "/add_car",
  authorization,
  carValidatorMiddleware,
  upload.fields([
    { name: "inside360", maxCount: 1 },
    { name: "outside360", maxCount: 1 },
    { name: "model", maxCount: 1 },
  ]),
  addcar
);

carRoutes.get("/get_all_cars", authorization2, getallCar);

carRoutes.get("/get_one_car/:id", authorization2, getoneCar);

carRoutes.put(
  "/update_car/:id",
  authorization,
  upload.fields([
    { name: "inside360", maxCount: 1 },
    { name: "outside360", maxCount: 1 },
    { name: "model", maxCount: 1 },
  ]),
  updateCar
);

carRoutes.delete(
  "/delete_car/:id",
  authorization,
  deleteCar
);

module.exports = carRoutes;