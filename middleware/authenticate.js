const jwt = require('jsonwebtoken');
const userModel = require('../model/users')



exports.authenticate = async (req, res, next) => {
    try {
        const auth = req.headers.authorization
        if (!auth) {
            return res.status(401).json({
                message: "Auth not Found"
            })
        }
        
        const token = auth.split(' ')[1]

        const decodedToken = await jwt.verify(token, process.env.JWT_SECRET)

        const user = await userModel.findById(decodedToken.id)
        if (!user) {
            return res.status(401).json({
                message: "Auth Failed: User not Found"
            })
        }

        req.user = decodedToken
        next()
    } catch (error) {
        
        if (error instanceof jwt.TokenExpiredError || error instanceof jwt.JsonWebTokenError) {
            return res.status(401).json({
            message: 'Session Expired: Please Login'
        })
        }
        res.status(500).json({
            message: error.message
        })
    }
}