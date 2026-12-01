const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    firstName: {
        type: String,
        required: true
    },
    lastName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    phoneNumber: {
        type: String,
        required: false
    },
    dateOfBirth: {
        type: String,
        required: false
    },
    gender: {
        type: String,
        required: false,
        enum: ['Male', 'Female', 'Prefer Not To Say']
    },
    status: {
        type: String,
        enum: ['Active', 'Suspended', 'Deleted'],
        default: 'Active'
    },
    isVerified: {
        type: Boolean,
        default: false
        
    },
     isOnboarded: {
        type: Boolean,
        default: false
        
    },
    profilePicture: {
        imagePath: { type: String, default: '' },
        imageId: { type: String, default: '' }
    },
    otp: {
        type: String
    },
    otpExpiresAt:{
        type: Date
    }
},{
    timestamps: true
})

const userModel = mongoose.model('Users', userSchema)

module.exports = userModel
