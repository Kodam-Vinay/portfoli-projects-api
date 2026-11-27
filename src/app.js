require("dotenv").config();
const express = require("express");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const projectRouter = require("./Routes/projectRouter");
const contactRouter = require("./Routes/contactRouter");
const contentRouter = require("./Routes/contentRouter");
const mediaRouter = require("./Routes/mediaRouter");

const logRequest = require("./middleware/logRequest");

const app = express();
app.use(logRequest);

app.use(
  cors({
    origin: "*",
  })
);
app.use("/api/media", mediaRouter);
app.use(express.json());
const port = process.env.PORT || 8001;

app.get("/", (req, res) => res.json({ status: "ok" }));

app.use("/api/projects", projectRouter);
app.use("/api/contacts", contactRouter);
app.use("/api/content", contentRouter);

app.post("/api/users/login", async (req, res) => {
  try {
    const userDetails = req.body;
    const { user_name, password } = userDetails;
    if (
      user_name && password &&
      user_name === process.env.USER_NAME &&
      password === process.env.PASSWORD
    ) {
      const jwtToken = await jwt.sign({ user_name }, process.env.SECRET_KEY);
      res.status(200).send({
        status: true,
        message: "Login SuccessFul",
        data: { token: jwtToken },
      });
    } else {
      res.status(404).send({
        status: false,
        message: "Only Admins Can Access to this Section",
      });
    }
  } catch (error) {
    res.status(500).send({ status: false, message: "Something went wrong" });
  }
});

if (require.main === module) {
  app.listen(port, () => {
    console.log(`server running at port ${port}`);
  });
}

module.exports = app;
