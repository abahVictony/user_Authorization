require('dotenv').config()
const express = require('express')
require('./database/database')


const PORT = process.env.PORT || 1789
const userRouter = require('./routes/userRouter')

const app = express()

app.use(express.json())
app.use(userRouter)

app.listen(PORT, ()=>{
    console.log(`Server Is Running On PORT: ${PORT}`);
})