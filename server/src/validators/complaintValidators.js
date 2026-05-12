const { check } = require('express-validator');

const createComplaintValidator = [
    check('title', 'Title is required').not().isEmpty(),
    check('description', 'Description is required').not().isEmpty(),
    check('category', 'Category is required').not().isEmpty(),
    check('priority', 'Priority is required').not().isEmpty(),
    check('location', 'Location is required').not().isEmpty()
];

module.exports = {
    createComplaintValidator
};
