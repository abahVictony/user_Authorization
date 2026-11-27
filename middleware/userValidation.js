const Joi = require('joi')

const signUpValidation = (req, res, next) => {
    const signUpSchema = Joi.object({
        firstName: Joi.string().trim().pattern(new RegExp("^[A-Za-z]{3,}$")).required().messages({
            "any.required": "First Name is Required",
            "string.empty": "PLease input your FirstNAme",
            "string.pattern.base": "First name must be Alphabets and must be 3 characters long",
        }),
         lastName: Joi.string().trim().pattern(new RegExp("^[A-Za-z]{3,}$")).required().messages({
            "any.required": "Last Name is Required",
            "string.empty": "PLease input your FirstNAme",
            "string.pattern.base": "Last name must be Alphabets and must be 3 characters long",
        }),
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        }),
        password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/).required()
        .messages({
        "string.base": "Password must be a text string.",
        "string.empty": "Password cannot be empty.",
        "string.min": "Password must be at least {#limit} characters long.",
        "string.pattern.base": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        "any.required": "Password is required."
        }),

        confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
        "any.only": "Passwords do not match.",
        "any.required": "Confirm password is required."
        })
    })

    const { error } = signUpSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const verifyEmailValidation = (req, res, next) => {
    const verifyEmailSchema = Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        }),
        otp: Joi.string().pattern(/^\d{6}$/).required().messages({
        "string.base": "OTP must be a string.",
        "string.empty": "OTP cannot be empty.",
        "string.pattern.base": "OTP must be a valid 6-digit number.",
        "any.required": "OTP is required."
        })
    })

    const { error } = verifyEmailSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const loginValidation = (req, res, next) => {
    const loginSchema = Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        }),
        password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/).required()
        .messages({
        "string.base": "Password must be a text string.",
        "string.empty": "Password cannot be empty.",
        "string.min": "Password must be at least {#limit} characters long.",
        "string.pattern.base": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        "any.required": "Password is required."
        }),
    })

    const { error } = loginSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const forgotPasswordValidation = (req, res, next) => {
    const forgotPasswordSchema = Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        })
    })

    const { error } = forgotPasswordSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const resetPasswordValidation = (req, res, next) => {
    const resetPasswordSchema = Joi.object({
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        }),
        password: Joi.string().min(8).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).{8,}$/).required()
        .messages({
        "string.base": "Password must be a text string.",
        "string.empty": "Password cannot be empty.",
        "string.min": "Password must be at least {#limit} characters long.",
        "string.pattern.base": "Password must include at least one uppercase letter, one lowercase letter, one number, and one special character.",
        "any.required": "Password is required."
        }),

        confirmPassword: Joi.string().valid(Joi.ref('password')).required().messages({
        "any.only": "Passwords do not match.",
        "any.required": "Confirm password is required."
        }),
        otp: Joi.string().pattern(/^\d{6}$/).required().messages({
        "string.base": "OTP must be a string.",
        "string.empty": "OTP cannot be empty.",
        "string.pattern.base": "OTP must be a valid 6-digit number.",
        "any.required": "OTP is required."
    })
    })

    const { error } = resetPasswordSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const onboardUserValidation = (req, res, next) => {
    const onboardUserSchema = Joi.object({
        phoneNo: Joi.string().trim().pattern(new RegExp("^(\\+234|0)[789][01]\\d{8}$")).required().messages({
        "any.required": "Phone number is required",
        "string.empty": "Please input your phone number",
        "string.pattern.base": "Please enter a valid Nigerian phone number (e.g., 08012345678 or +2348012345678)"
        }),

        dateOfBirth: Joi.date().less("now").required().messages({
        "any.required": "Date of birth is required",
        "date.base": "Please enter a valid date of birth",
        "date.less": "Date of birth cannot be in the future"
        }),

        gender: Joi.string().trim().lowercase().valid("male", "female", "other").required().messages({
        "any.required": "Gender is required",
        "string.empty": "Please select your gender",
        "any.only": "Gender must be either male, female, or other"
        })
    })

    const { error } = onboardUserSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

const updatedUserValidation = (req, res, next) => {
    const updateUserSchema = Joi.object({
        firstName: Joi.string().trim().pattern(new RegExp("^[A-Za-z]{3,}$")).required().messages({
            "any.required": "First Name is Required",
            "string.empty": "PLease input your FirstNAme",
            "string.pattern.base": "First name must be Alphabets and must be 3 characters long",
        }),
         lastName: Joi.string().trim().pattern(new RegExp("^[A-Za-z]{3,}$")).required().messages({
            "any.required": "Last Name is Required",
            "string.empty": "PLease input your FirstNAme",
            "string.pattern.base": "Last name must be Alphabets and must be 3 characters long",
        }),
        email: Joi.string().email().required().messages({
            "string.email": "Please enter a valid email address",
            "string.empty": "Please enter your email address",
            "any.required": "The email field is required",
        }),
        phoneNo: Joi.string().trim().pattern(new RegExp("^(\\+234|0)[789][01]\\d{8}$")).required().messages({
        "any.required": "Phone number is required",
        "string.empty": "Please input your phone number",
        "string.pattern.base": "Please enter a valid Nigerian phone number (e.g., 08012345678 or +2348012345678)"
        }),

        dateOfBirth: Joi.date().less("now").required().messages({
        "any.required": "Date of birth is required",
        "date.base": "Please enter a valid date of birth",
        "date.less": "Date of birth cannot be in the future"
        }),

        gender: Joi.string().trim().lowercase().valid("male", "female", "other").required().messages({
        "any.required": "Gender is required",
        "string.empty": "Please select your gender",
        "any.only": "Gender must be either male, female, or other"
        })
    })

    const { error } = updateUserSchema.validate(req.body);
    
  if (error) {
    return res.status(400).json({
      message: error.details[0].message
    })
  }
next()
}

module.exports = {
    signUpValidation,
    verifyEmailValidation,
    loginValidation,
    forgotPasswordValidation,
    resetPasswordValidation,
    onboardUserValidation,
    updatedUserValidation
}