import { MongoClient } from 'mongodb'

const uri = 'mongodb+srv://Admin:Admin@bahdawka.ycbigvs.mongodb.net/?appName=Bahdawka'
const dbName = 'express_app'

let client = null
let db = null

export async function connectToDatabase() {
  if (db) {
    return db
  }
  
  try {
    console.log('Підключаємося до MongoDB Atlas...')
    client = new MongoClient(uri)
    await client.connect()
    
    db = client.db(dbName)
    console.log('Успішно підключено до MongoDB Atlas!')
    
    return db
  } catch (error) {
    console.error('Помилка підключення до MongoDB:', error)
    throw error
  }
}

export async function getDb() {
  if (!db) {
    await connectToDatabase()
  }
  return db
}
