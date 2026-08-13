const sqlite = require('better-sqlite3')
const path = require('path')

const db = sqlite(path.join(__dirname, 'watchlist.db'))

db.exec(`
    CREATE TABLE IF NOT EXISTS  watchlist (
        id INTEGER PRIMARY KEY,
        title TEXT,
        year TEXT,
        poster_path TEXT,
        rating INTEGER
    )
`)

console.log('Db ready')

module.exports = db