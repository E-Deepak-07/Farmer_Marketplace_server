const express = require('express');
const router = express.Router();
const upload = require('../config/multer');
const { protect } = require('../middleware/authMiddleware');

router.post('/', protect, upload.single('image'), (req, res) => {
    if(!req.file) return res.status(400).json({ message: "No file uploaded" });
    res.json({ url: `/${req.file.path}`.replace(/\\/g, '/') });
});

module.exports = router;
