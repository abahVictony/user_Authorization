const multer = require('multer')

const storage = multer.diskStorage({
    destination: (req, file, cb) =>{
        cb(null, './uploads')
    },

    filename: (req, file, cb) => {
        const date = Date.now()
        const randomNumber = Math.floor(Math.random() * 1E8)
        const ext = file.originalname.split('.').pop()
        const filename = `IMG_${date}_${randomNumber}.${ext}`

        cb(null, filename)
    }
})

const fileFilter = (req, file, cb) =>{
    if (file.mimetype.startsWith('image/')) {
        cb(null, true)
    } else {
        cb(new Error('Only Images are allowed'))
    }
}

const limits = {
    fileSize: 1024 * 1024 * 10
}

const uploads = multer({
    storage,
    fileFilter,
    limits
})

module.exports = uploads