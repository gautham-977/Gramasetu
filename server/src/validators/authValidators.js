const { check } = require('express-validator');
const { ROLES } = require('../utils/roles');

const registerValidator = [
    check('name', 'Name is required').not().isEmpty(),
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Please enter a password with 6 or more characters').isLength({ min: 6 }),
    check('phone', 'Phone is required').not().isEmpty(),
    check('role', 'Invalid role').optional().isIn(Object.values(ROLES))
];

const loginValidator = [
    check('email', 'Please include a valid email').isEmail(),
    check('password', 'Password is required').exists(),
    check('role', 'Role is required').not().isEmpty(),
    check('role', 'Invalid role').isIn(Object.values(ROLES))
];

module.exports = {
    registerValidator,
    loginValidator
};
