const express = require("express");
const {
  postContactDetails,
  saveAdminContact,
  getContactsDetails,
  deleteContactDetails,
} = require("../controllers/contactController");
const { authorizeUser } = require("../utils/helper");
const requireDatabase = require("../db/connection");
const router = express.Router();

router.post("/upload", requireDatabase, postContactDetails);
router.get("/all", authorizeUser, requireDatabase, getContactsDetails);
router.post("/admin", authorizeUser, requireDatabase, saveAdminContact);
router.put("/:id", authorizeUser, requireDatabase, saveAdminContact);
router.delete("/:id", authorizeUser, requireDatabase, deleteContactDetails);

module.exports = router;
