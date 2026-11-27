const router = require('express').Router();

const { signUp, verifyEmail, login, forgotPassword, resetPassword, onboardUser, retrieveUserProfile, updateUser } = require('../controller/userController');

const uploads = require('../middleware/malter');

const {authenticate} = require('../middleware/authenticate')

router.post('/signUp', signUp)

router.post('/verifyEmail', verifyEmail)

router.post('/login', login)

router.post('/forgotPassword', forgotPassword)

router.post('/resetPassword', resetPassword)

router.patch('/onboardUser',authenticate, uploads.single('profilePicture'), onboardUser)

router.get('/userProfile',authenticate, retrieveUserProfile)

router.patch('/updateUser',authenticate, updateUser)

module.exports = router