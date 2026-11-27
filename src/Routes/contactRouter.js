const express = require("express");
const {
  postContactDetails,
  getContactsDetails,
  deleteContactDetails,
} = require("../controllers/contactController");
const { authorizeUser } = require("../utils/helper");
const requireDatabase = require("../db/connection");
const router = express.Router();

router.post("/upload", requireDatabase, postContactDetails);
router.get("/all", authorizeUser, requireDatabase, getContactsDetails);
router.delete("/:id", authorizeUser, requireDatabase, deleteContactDetails);

module.exports = router;
