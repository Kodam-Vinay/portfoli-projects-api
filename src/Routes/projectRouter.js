const express = require("express");
const {
  uploadProject,
  getAllProjects,
  getProject,
  deleteProject,
  updateProject,
} = require("../controllers/projectController");
const { authorizeUser, authorizeUserForProjects } = require("../utils/helper");
const requireDatabase = require("../db/connection");
const router = express.Router();

router.post("/upload", authorizeUser, requireDatabase, uploadProject);
router.put("/:id", authorizeUser, requireDatabase, updateProject);
router.get("/admin/all", authorizeUser, requireDatabase, getAllProjects);
router.get("/all", authorizeUserForProjects, requireDatabase, getAllProjects);
router.get("/:id", authorizeUserForProjects, requireDatabase, getProject);
router.delete("/:id", authorizeUser, requireDatabase, deleteProject);

module.exports = router;
