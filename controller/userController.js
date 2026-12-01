const userModel = require('../model/users');
const bcrypt = require('bcrypt');
const otp_generator = require('otp-generator')
const sendEmail = require('../utils/email')
const jwt = require('jsonwebtoken')
const cloudinary = require('../config/cloudinary')
const fs = require('fs');
const { signUpTemplate } = require('../utils/emailTemplates');

exports.signUp = async(req, res) => {
    try {
        const {firstName, lastName, email, password, confirmPassword} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

        if (password !== confirmPassword) {
            return res.status(400).json({
                message: 'Confirm password Does not match'
            })
        }

        if (user) {
            return res.status(404).json({
                message: `User with email${email} already exist, please Login instead`
            })
        }

        const saltedRounds = await bcrypt.genSalt(12)
        const hashedPAssword = await bcrypt.hash(password, saltedRounds)

        const otp = otp_generator.generate(6, {lowerCaseAlphabets: false, upperCaseAlphabets: false, specialChars: false})

        const otpExpiresAt = new Date(Date.now() + 2 * 60 * 1000)

        const data = {
            firstName,
            lastName,
            email: email.toLowerCase(),
            password: hashedPAssword,
            otp,
            otpExpiresAt
        }

        const newUser = await userModel.create(data)
        const fullName = newUser.firstName + ' ' + newUser.lastName

        const emailContent = {
            name: fullName,
            email: newUser.email,
            subject: "Welcome To The Curve Africa",
            htmlContent: signUpTemplate(fullName, otp, otpExpiresAt.toLocaleString())

        }
        await sendEmail(emailContent)

        res.status(201).json({
            message: `User Created Successfully`,
            data: newUser
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
}

exports.verifyEmail = async(req, res) => {
    try {
        const {email, otp} = req.body;
        const user = await userModel.findOne({email: email.toLowerCase()})

        if (!user) {
            return res.status(404).json({
                message: `User with email${email} does not exist`
            })
        };
    // console.log({ dbOtp: user.otp, dbType: typeof user.otp, bodyOtp: otp, bodyType: typeof otp });

        if(user.otp !== otp || user.otpExpiresAt < new Date()){
            return res.status(400).json({
                message: 'Invalid or Expired OTP'
            })
        }
         if (user.isVerified = true) {
            return res.status(400).json({
                message: 'User Already Verified, please proceed to Login'
            })

         }
        user.isVerified = true;
        user.status = "Active";
        user.otp = null


        await user.save()

        res.status(200).json({
            message: 'Email verified successfully',
            data: user
        })


    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
}

exports.login = async(req, res) => {
    try {
        const {email, password} = req.body
        const user = await userModel.findOne({email:email.toLowerCase()})

        if (!user) {
           return res.status(400).json({
            message: `User with email: ${email} does not exist`
        })
        }

        const isPasswordCorrect = await bcrypt.compare(password, user.password);

        if (isPasswordCorrect == false) {
           return res.status(400).json({
            message: 'Invalid Password'
        })
        }


        if (user.isVerified == false) {
            return res.status(400).json({
                message: 'User email is not verified'
            })
        }

        const token = await jwt.sign({
            id: user._id, 
            email: user.email
        }, process.env.JWT_SECRET, {expiresIn: '30 minutes'})

        res.status(200).json({
            message: 'Login Successful',
            data: user,
            token: token
        })
    } catch (error) {
        res.status(500).json({
            error: error.message
        })
    }
}

exports.forgotPassword = async (req, res)=>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if(!user ){
            return res.status(200).json({
                message: `If user exist, an OTP will been sent to User with email: ${email}, please check your inbox`
            })
        }
        const otp = otp_generator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false})

        const fullName = user.firstName + ' ' + user.lastName
        const emailContent = {
            subject: 'Password Reset',
            email,
            name: fullName,
            htmlContent:`<html><head></head><body>
            <p>Hello ${fullName}.</p>Your password reset was initialized, below is your OTP. If you did not initiate this request, please disregard this email.<br><h1>${otp}</h1></p>
            </body></html>`
        }

        user.otp = otp;

        await sendEmail(emailContent)
        await user.save()

        res.status(200).json({
            message: `If user exist, an OTP will been sent to User with email: ${email}, please check your inbox`
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}

exports.resendOtp = async (req, res)=>{
    try {
        const {email} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})
        if(!user ){
            return res.status(200).json({
                message: `If user exist, an OTP will been sent to User with email: ${email}, please check your inbox`
            })
        }
        const otp = otp_generator.generate(6, {upperCaseAlphabets: false, lowerCaseAlphabets: false, specialChars: false})

        const fullName = user.firstName + ' ' + user.lastName
        const emailContent = {
            subject: 'Password Reset',
            email,
            name: fullName,
            htmlContent: signUpTemplate(fullName, otp, otpExpiresAt.toLocaleString())
        }

        user.otp = otp;
        user.otpExpiresAt = otpExpiresAt

        await sendEmail(emailContent)
        await user.save()

        res.status(200).json({
            message: `If user exist, an OTP will been sent to User with email: ${email}, please check your inbox`
        })
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}


exports.resetPassword = async (req, res)=>{
    try {
        const {email, otp, newPassword, confirmPassword} = req.body
        const user = await userModel.findOne({email: email.toLowerCase()})

        if (!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }

        if (user.otp !== otp){
            return res.status(401).json({
                message: 'Invalid OTP'
            })
        }

        if(newPassword !== confirmPassword){
            return res.status(400).json({
                message: 'Confirm password does not match'
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)
        user.password = hashedPassword
        user.otp = null

        await user.save()

        res.status(200).json({
            message: 'Password Reset Successfully'
        })

        
    } catch (error) {
         res.status(500).json({
            message: error.message
        })  
    }
}

exports.onboardUser = async (req, res) => {
    try {
        const userId = req.user.id
        const {phoneNo, dateOfBirth, gender} = req.body
        const user = await userModel.findById(userId)
        const file = req.file

        if (!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }
        
        if (user.isOnboarded) {
            return res.status(400).json({
                message: 'User has already completed onboarding'
            });
        }

        const data = {
            phoneNo,
            dateOfBirth,
            gender,
            isOnboarded: true
        }

        if (file) {
            if (user.profilePicture && user.profilePicture.imageId) {
                 await cloudinary.uploader.destroy(user.profilePicture.imageId);
            }

            const result = await cloudinary.uploader.upload(file.path);

            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }

            data.profilePicture = {
                imagePath: result.secure_url,
                imageId: result.public_id
            };
        }


        const onboardedUser = await userModel.findByIdAndUpdate(userId, data, {new: true}).select('-password');

        res.status(200).json({
            message: `User Onboarded Successfully`,
            data: onboardedUser
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        })  
    }
}

exports.retrieveUserProfile = async(req, res) =>{
    try {
        const userId = req.user.id
        const user = await userModel.findById(userId).select('-password -otp')

        if (!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }

        res.status(200).json({
            message: 'User Profile Retrieved Successfully',
            data: user
        })
    } catch (error) {
        res.status(500).json({
            message: error.message
        }) 
    }
}

exports.updateUser = async(req, res) => {
    try {
        const userId = req.user.id
        const {firstName, lastName, email, phoneNo, dateOfBirth, gender} = req.body
        const user = await userModel.findById(userId)
        const file = req.file

        if (!user){
            return res.status(404).json({
                message: 'User not found'
            })
        }

        const data = {
            firstName,
            lastName,
            email,
            phoneNo,
            dateOfBirth,
            gender,
        }

        if (file) {
            if (user.profilePicture && user.profilePicture.imageId) {
                 await cloudinary.uploader.destroy(user.profilePicture.imageId);
            }

            const result = await cloudinary.uploader.upload(file.path);

            if (fs.existsSync(file.path)) {
                fs.unlinkSync(file.path);
            }

            data.profilePicture = {
                imagePath: result.secure_url,
                imageId: result.public_id
            };
        }


        const updatedUser = await userModel.findByIdAndUpdate(userId, data, {new: true}).select('-password');

        res.status(200).json({
            message: `User Deleted Successfully`,
            data: updatedUser
        })

    } catch (error) {
       res.status(500).json({
            message: error.message
        }) 
    }
}

exports.deleteUser = async (req, res) => {
    try {
        const userId = req.user.id;
        const user = await userModel.findById(userId);

        if (!user) {
            return res.status(404).json({
                message: 'User not found'
            });
        }

        if (user.profilePicture && user.profilePicture.imageId) {
            await cloudinary.uploader.destroy(user.profilePicture.imageId);
        }

        await userModel.findByIdAndDelete(userId);

        return res.status(200).json({
            message: 'User deleted successfully'
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}

exports.changePassword = async(req, res) => {
    try {
        const {id} = req.user;
        const {oldPsssword, newPassword, confirmPassword} = req.body
        const user = await userModel.findById(id)

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                message: 'Password Does not Match'
            })
        }

        const verifyPassword = await bcrypt.compare(oldPassword, user.password) 
        if (!verifyPassword) {
            return res.status(400).json({
                message: 'Incorrect Password'
            })
        }

        const saltedRounds = await bcrypt.genSalt(10)
        const hashedPassword = await bcrypt.hash(newPassword, saltedRounds)
        user.password = hashedPassword

        res.status(200).json({
            message: 'Password Successfully Changed'
        })
    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
}