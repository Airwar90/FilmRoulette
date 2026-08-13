const express = require('express')
require('dotenv').config()
const cors = require('cors')


const app = express()
const port = 5000
require('./database/db')

app.get('/health', (req, res) => {
  res.json({status: 'ok'});
})

//GET
app.get('/watchlist', (req, res) => {

})

//POST
app.post('/watchlist', (req, res) => {
    
})

//DELETE
app.delete('/watchlist/:id', (req, res) => {
    
})

//PATCH
app.patch('/watchlist/:id', (req, res) => {
    
})

app.listen(port, () => console.log(`Server started on port: ${port}`))