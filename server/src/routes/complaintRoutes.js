const express = require('express');
const {
  createComplaint,
  getComplaints,
  getComplaint,
  updateComplaint,
  getComplaintStats
} = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { validate } = require('../middleware/validationMiddleware');
const { createComplaintValidator } = require('../validators/complaintValidators');
const multer = require('multer');
const path = require('path');
const { USER_ROLES, ADMIN_ROLES, OFFICIAL_ROLES } = require('../utils/roles');

const router = express.Router();

// Setup Multer for Image Uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, '../uploads/'));
  },
  filename: function(req, file, cb) {
    cb(null, `complaint-${Date.now()}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ 
  storage,
  fileFilter: function(req, file, cb) {
    const filetypes = /jpeg|jpg|png/;
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = filetypes.test(file.mimetype);
    if(mimetype && extname) {
      return cb(null, true);
    } else {
      cb('Error: Images Only!');
    }
  }
});

// Routes
router.route('/')
  .post(protect, authorize(...USER_ROLES), upload.single('image'), createComplaintValidator, validate, createComplaint)
  .get(protect, getComplaints);

router.route('/stats')
  .get(protect, authorize(...ADMIN_ROLES), getComplaintStats);

router.route('/:id')
  .get(protect, getComplaint)
  .put(protect, authorize(...ADMIN_ROLES, ...OFFICIAL_ROLES), updateComplaint);

module.exports = router;
