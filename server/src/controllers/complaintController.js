const Complaint = require('../models/Complaint');
const path = require('path');
const { USER_ROLES, OFFICIAL_ROLES, ADMIN_ROLES } = require('../utils/roles');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create a new complaint
// @route   POST /api/complaints
// @access  Private (User)
exports.createComplaint = asyncHandler(async (req, res) => {
  const { title, description, category, priority, location } = req.body;
  let imagePath = '';

  if (req.file) {
    imagePath = `/uploads/${req.file.filename}`;
  }

  const complaint = await Complaint.create({
    title,
    description,
    category,
    priority,
    location,
    image: imagePath,
    user: req.user.id,
    timeline: [{
      action: 'CREATED',
      message: 'Complaint submitted successfully',
      performedBy: req.user.id,
      role: req.user.role
    }]
  });

  res.status(201).json(new ApiResponse(201, complaint, 'Complaint created successfully'));
});

// @desc    Get all complaints (Admin/Official) or User's complaints
// @route   GET /api/complaints
// @access  Private
exports.getComplaints = asyncHandler(async (req, res) => {
  let query;

  if (USER_ROLES.includes(req.user.role)) {
    // Citizen sees only their complaints
    query = Complaint.find({ user: req.user.id });
  } else if (OFFICIAL_ROLES.includes(req.user.role)) {
    // Official sees assigned complaints
    query = Complaint.find({ assignedOfficial: req.user.id });
  } else if (ADMIN_ROLES.includes(req.user.role)) {
    // Admin sees all complaints
    query = Complaint.find();
  } else {
    // Safe fallback
    query = Complaint.find({ _id: null });
  }

  // Populate user and assigned official
  query = query.populate({
    path: 'user',
    select: 'name email phone'
  }).populate({
    path: 'assignedOfficial',
    select: 'name'
  }).sort('-createdAt');

  const complaints = await query;

  res.status(200).json(new ApiResponse(200, complaints, 'Complaints fetched successfully'));
});

// @desc    Get single complaint
// @route   GET /api/complaints/:id
// @access  Private
exports.getComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('assignedOfficial', 'name')
    .populate('remarks.addedBy', 'name role')
    .populate('timeline.performedBy', 'name role');

  if (!complaint) {
    throw new ApiError(404, 'Complaint not found');
  }

  // Ensure user owns complaint or is admin/official
  if (complaint.user._id.toString() !== req.user.id && USER_ROLES.includes(req.user.role)) {
    throw new ApiError(401, 'Not authorized to view this complaint');
  }

  // Sort timeline newest-first
  if (complaint.timeline && complaint.timeline.length > 0) {
    complaint.timeline.sort((a, b) => b.createdAt - a.createdAt);
  }

  res.status(200).json(new ApiResponse(200, complaint, 'Complaint fetched successfully'));
});

// @desc    Update complaint status/assign (Admin/Official)
// @route   PUT /api/complaints/:id
// @access  Private (Admin, Official)
exports.updateComplaint = asyncHandler(async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);

  if (!complaint) {
    throw new ApiError(404, 'Complaint not found');
  }

  const { status, assignedOfficial, remark } = req.body;
  let statusChanged = false;
  let assigned = false;

  // Only admin can assign
  if (ADMIN_ROLES.includes(req.user.role) && assignedOfficial) {
    if (complaint.assignedOfficial?.toString() !== assignedOfficial) {
      complaint.assignedOfficial = assignedOfficial;
      assigned = true;
    }
    if (complaint.status === 'Submitted' || complaint.status === 'Pending') {
      if (complaint.status !== 'Assigned') {
        complaint.status = 'Assigned';
        statusChanged = true;
      }
    }
  }

  // Both Admin and Official can update status
  if (status && complaint.status !== status) {
    complaint.status = status;
    statusChanged = true;
  }

  if (assigned) {
    complaint.timeline.push({
      action: 'ASSIGNED',
      message: 'Complaint assigned to an official',
      performedBy: req.user.id,
      role: req.user.role
    });
  }

  if (statusChanged) {
    const action = complaint.status === 'Resolved' ? 'RESOLVED' : 'STATUS_UPDATE';
    complaint.timeline.push({
      action: action,
      message: `Status updated to ${complaint.status}`,
      performedBy: req.user.id,
      role: req.user.role
    });
  }

  // Add remark if provided
  if (remark) {
    complaint.remarks.push({
      text: remark,
      addedBy: req.user.id
    });
    complaint.timeline.push({
      action: 'REMARK_ADDED',
      message: 'A new remark was added',
      performedBy: req.user.id,
      role: req.user.role
    });
  }

  await complaint.save();

  res.status(200).json(new ApiResponse(200, complaint, 'Complaint updated successfully'));
});

// @desc    Get complaint statistics (Admin)
// @route   GET /api/complaints/stats
// @access  Private (Admin)
exports.getComplaintStats = asyncHandler(async (req, res) => {
  const total = await Complaint.countDocuments();
  const pending = await Complaint.countDocuments({ status: { $in: ['Submitted', 'Pending'] } });
  const assigned = await Complaint.countDocuments({ status: 'Assigned' });
  const resolved = await Complaint.countDocuments({ status: 'Resolved' });
  const inProgress = await Complaint.countDocuments({ status: 'In Progress' });

  res.status(200).json(new ApiResponse(200, {
    total,
    pending,
    assigned,
    inProgress,
    resolved
  }, 'Complaint statistics fetched successfully'));
});
