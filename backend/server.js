const express = require('express')
require('dotenv').config()
const cors = require('cors')


const app = express()
const port = 5000
const db = require('./database/db')
const rateLimit = require('express-rate-limit')


app.use(express.json({limit: '10kb'}))
app.use(cors({origin: process.env.CLIENT_URL}))


app.set('trust proxy', 1)

app.get('/health', (req, res) => {
  res.json({status: 'ok'});
})

function isWatchlistReqBodyValid(req){
  if(typeof(req.body.id) !== 'number') return false
  if(typeof(req.body.title) !== 'string') return false
  if(typeof(req.body.year) !== 'string') return false
  if(typeof(req.body.poster_path) !== 'string') return false
  if (req.body.rating !== null && (typeof req.body.rating !== 'number' || req.body.rating < 1 || req.body.rating > 5)) {
    return false
  }
  return true
}

function isUserReqBodyValid(req) {
  if(typeof(req.body.email) !== 'string') {
    console.log('email not a string')
    return false
  }
  if(req.body.email.length > 254) {
    console.log('email is too long')
    return false
  }
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  var valid = emailRegex.test(req.body.email)
  if (!valid) {
    console.log('invalid email')
    return false
  }  
  if(typeof(req.body.pwd_hash) !== 'string') {
    console.log('pwd_hash not a string')
    return false
  }
  if(typeof(req.body.username) !== 'string') {
    console.log('username not a string')
    return false
  }
  return true
}

const writeLimiter = rateLimit({
    windowMs: 5*60*1000, //5 minutes
    limit: 10, //number of requests per IP per time window
    standardHeaders: true,
    legacyHeaders: false,
    message: {error: 'Too many requests, try again later'},
})

//auth
app.post('/login', (req, res) => {})
app.post('/logout', (req, res) => {})

//user
app.get('/user/:id', (req, res) => {
    try{    
    const userId = req.params.id
    const query = db.prepare('SELECT * FROM users WHERE id = ?')
    const result = query.run(userId).get()
    res.json(result)
  } catch (err) {
    res.status(500).json({error: err.message})
  }
})

app.post('/createuser', writeLimiter, (req, res) => {
  
  if(!isUserReqBodyValid(req)) return res.status(400).json({message: "User: Bad request"})
  try{
    const insert = db.prepare("INSERT INTO users (email, pwd_hash, username) VALUES (?, ?, ?)")
    const info = insert.run(req.body.email, req.body.pwd_hash, req.body.username)
    res.status(201).json({username: req.body.username, changes: info.changes, message: "user created"})
  } catch (err) {
    res.status(500).json({error: err.message})
  }
})

app.patch('/user/:id', (req, res) => {
  try{
    const userId = req.params.id
    const patch = db.prepare('UPDATE users SET (email = ?, pwd_hash =?, username = ?) WHERE id = ?')
    const info = patch.run(req.body.email, req.body.pwd_hash, req.body.username, userId)
    res.status(201).json({username: req.body.username, changes: info.changes, message: "user info updated"})
  } catch (err){
    res.status(500).json({error: err.message})
  }
})

app.delete('/user/:id', (req, res) => {
    try{
    const id = req.params.id
    const del = db.prepare('DELETE FROM users WHERE id = ?')
    const info = del.run(id)
    if (info.changes === 0) {
      return res.status(404).json({ error: 'user not found' })
    }
    res.status(200).json({ id, changes: info.changes })
  } catch(err){
    res.status(500).json({error: err.message})
  }
})

//wathclist
//GET
app.get('/watchlist/:user_id', (req, res) => {    
  try{    
    const userId = req.params.user_id
    const query = db.prepare('SELECT * FROM watchlist  WHERE user_id = ?')
    const result = query.run(userId).all()
    res.json(result)
  } catch (err) {
    res.status(500).json({error: err.message})
  }
  
})

//POST
app.post('/watchlist', writeLimiter, (req, res) => {    
  if(!isWatchlistReqBodyValid(req)) return res.status(400).json({message: "Watchlist: Bad request"})
  try{
    const insert = db.prepare('INSERT INTO watchlist (id, title, year, poster_path, rating) VALUES (?, ?, ?, ?, ?)')
    const info = insert.run(req.body.id, req.body.title, req.body.year, req.body.poster_path, req.body.rating)
    res.status(201).json({id: req.body.id, changes: info.changes})
  } catch(err) {
    res.status(500).json({error: err.message})
  }

})

//DELETE
app.delete('/watchlist/:id', writeLimiter, (req, res) => {
  try{
    const id = req.params.id
    const del = db.prepare('DELETE FROM watchlist WHERE id = ?')
    const info = del.run(id)
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Not found' })
    }
    res.status(200).json({ id, changes: info.changes })
  } catch(err){
    res.status(500).json({error: err.message})
  }

})

//PATCH
app.patch('/watchlist/:id', writeLimiter, (req, res) => {
  if(typeof(req.body.rating) !== 'number' || req.body.rating < 1 || req.body.rating > 5) return res.status(400).json({message: "Bad request"})
  try{
    const id = req.params.id
    const update = db.prepare('UPDATE watchlist SET rating = ? WHERE id = ?')
    const info = update.run(req.body.rating, id)
    if (info.changes === 0) {
      return res.status(404).json({ error: 'Not found' })
    }
    res.status(200).json({ id, changes: info.changes })
  } catch(err){
    res.status(500).json({error: err.message})
  }
})

app.listen(port, () => console.log(`Server started on port: ${port}`))