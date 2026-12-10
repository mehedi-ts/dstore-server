const express = require("express");
const uploadImage = require("../services/upload.service");
const upload = require("../middlewares/upload.middleware");
const testRouter = express.Router();

testRouter.post("/upload", upload.single("image"), async (req, res, next) => {
  try {
    const result = await uploadImage(req.file.buffer);

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      payload: {
        url: result.secure_url,
        public_id: result.public_id,
      },
    });
  } catch (error) {
    next(error);
  }
});

module.exports = testRouter;
