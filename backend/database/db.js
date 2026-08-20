const sqlite = require('better-sqlite3')
const path = require('path')

const db = sqlite(path.join(__dirname, 'watchlist.db'))
db.pragma('foreign_keys = ON')
db.exec(`
    CREATE TABLE IF NOT EXISTS  users (
        id INTEGER PRIMARY KEY,
        email TEXT NOT NULL UNIQUE,
        pwd_hash TEXT NOT NULL,
        username TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS  watchlist (
        id INTEGER PRIMARY KEY,
        movie_id INTEGER NOT NULL,
        title TEXT NOT NULL,
        year TEXT NOT NULL,
        poster_path TEXT NOT NULL,
        rating INTEGER,
        user_id INTEGER NOT NULL,
        FOREIGN KEY(user_id) REFERENCES users(id)    
        UNIQUE(movie_id, user_id)    
    );
    
`)

console.log('Db ready')

module.exports = db