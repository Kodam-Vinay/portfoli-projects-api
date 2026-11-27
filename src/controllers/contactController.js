const { sendToPerson, sendToMe } = require("../utils/helper");
const ContactModel = require("../db/models/contactModel");
const validator = require("validator");

const postContactDetails = async (req, res) => {
  try {
    const { name, email, title, message } = req.body;

    if (!name || !email || !title || !message) {
      return res
        .status(400)
        .send({ status: false, message: "Please fill in all fields" });
    }

    if (!validator.isEmail(email)) {
      return res
        .status(400)
        .send({ status: false, message: "Please Enter a Valid Email" });
    }

    const newContactDetails = new ContactModel({
      name: name,
      message: message,
      title: title,
      email: email,
    });
    const saveProjectToDb = await newContactDetails.save();
    await sendToPerson(saveProjectToDb);
    await sendToMe(saveProjectToDb);
    res
      .status(201)
      .send({ status: true, message: "Successfully Sent a Message" });
  } catch (error) {
    res.status(400).send({ status: false, message: "Something went wrong" });
  }
};

const getContactsDetails = async (req, res) => {
  try {
    const getDetails = await ContactModel.find();
    res.status(201).send({
      status: true,
      message: "Cotact Details Retrieved Successfully",
      data: getDetails,
    });
  } catch (error) {
    res.status(400).send({ status: false, message: "Something went wrong" });
  }
};

const deleteContactDetails = async (req, res) => {
  try {
    const id = req.params.id;
    if (!id) {
      return res
        .status(404)
        .send({ status: false, message: "Contact Id Not Found" });
    }
    const findContactDetails = await ContactModel.findOne({ _id: id });
    if (!findContactDetails) {
      return res
        .status(404)
        .send({ status: false, message: "Contact Details Not Found" });
    }
    await ContactModel.findByIdAndDelete({ _id: id });
    return res
      .status(201)
      .send({ status: true, message: "Contact Deleted Successfully" });
  } catch (error) {
    res.status(400).send({ status: false, message: "Something went wrong" });
  }
};

// Admin entries are stored directly. Email delivery belongs to the public form.
const saveAdminContact = async (req, res) => {
  const fields = {};
  for (const key of ["name", "email", "title", "message"]) {
    if (typeof req.body?.[key] !== "string" || !req.body[key].trim()) {
      return res.status(400).json({ message: "Complete all contact fields." });
    }
    fields[key] = req.body[key].trim();
  }
  if (!validator.isEmail(fields.email)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  try {
    if (!req.params.id) {
      const data = await ContactModel.create(fields);
      return res.status(201).json({ status: true, data });
    }
    const data = await ContactModel.findByIdAndUpdate(req.params.id, fields, {
      new: true, runValidators: true,
    });
    if (!data) return res.status(404).json({ message: "Contact not found." });
    return res.json({ status: true, data });
  } catch (error) {
    return res.status(error.name === "CastError" ? 400 : 500).json({ message: "Unable to save contact." });
  }
};

module.exports = {
  saveAdminContact,
  postContactDetails,
  getContactsDetails,
  deleteContactDetails,
};
