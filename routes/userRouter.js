const router = require('express').Router();

const { signUp, verifyEmail, login, forgotPassword, resetPassword, onboardUser, retrieveUserProfile, updateUser, deleteUser, resendOtp, changePassword } = require('../controller/userController');

const uploads = require('../middleware/malter');

const {authenticate} = require('../middleware/authenticate')

router.post('/signUp', signUp)

router.post('/verifyEmail', verifyEmail)

router.post('/login', login)

router.post('/forgotPassword', forgotPassword)

router.post('/resendOtp', resendOtp)

router.post('/resetPassword', resetPassword)

router.patch('/onboardUser',authenticate, uploads.single('profilePicture'), onboardUser)

router.get('/api/auth/me',authenticate, retrieveUserProfile)

router.get('/userProfile',authenticate, retrieveUserProfile)

router.patch('/updateUser',authenticate, updateUser)

router.delete('/deleteUser', authenticate, deleteUser);

router.post('/changePassword', authenticate, changePassword);


module.exports = router