const mongoose = require('mongoose')

const URI = process.env.MONGODB_URI

mongoose.connect(URI)
.then(()=>{
    console.log('Connection To Database Established Successful');
})
.catch((error)=>{
    console.log('Connection To Database Failed ', error.message)
})