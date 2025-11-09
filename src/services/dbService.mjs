import { getDb } from '../config/database.mjs'
import { ObjectId } from 'mongodb'

// Функції для роботи з користувачами
export async function getAllUsers() {
  const db = await getDb()
  return await db.collection('users').find({}).toArray()
}

export async function getUserById(id) {
  const db = await getDb()
  
  // Перевіряємо валідність ObjectId
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid ObjectId format')
  }
  
  return await db.collection('users').findOne({ _id: new ObjectId(id) })
}

export async function createSampleUsers() {
  const db = await getDb()
  const collection = db.collection('users')
  
  const count = await collection.countDocuments()
  if (count === 0) {
    const users = [
      { name: 'Олександр Петров', email: 'oleksandr@example.com', age: 25, city: 'Київ' },
      { name: 'Марія Іванова', email: 'maria@example.com', age: 30, city: 'Львів' },
      { name: 'Дмитро Коваленко', email: 'dmytro@example.com', age: 28, city: 'Одеса' },
      { name: 'Анна Шевченко', email: 'anna@example.com', age: 22, city: 'Харків' }
    ]
    await collection.insertMany(users)
    console.log('Створено тестових користувачів')
  }
}

// Функції для роботи з постами/статтями
export async function getAllPosts() {
  const db = await getDb()
  return await db.collection('posts').find({}).toArray()
}

export async function getPostById(id) {
  const db = await getDb()
  
  // Перевіряємо валідність ObjectId
  if (!ObjectId.isValid(id)) {
    throw new Error('Invalid ObjectId format')
  }
  
  return await db.collection('posts').findOne({ _id: new ObjectId(id) })
}

export async function createSamplePosts() {
  const db = await getDb()
  const collection = db.collection('posts')
  
  // Перевіряємо чи вже є дані (замість видалення)
  const count = await collection.countDocuments()
  if (count === 0) {
    const posts = [
      {
        title: 'Вступ до Node.js',
        content: 'Node.js - це потужна платформа для розробки серверних додатків на JavaScript...',
        author: 'Олександр Петров',
        publishDate: '2024-01-15',
        category: 'Веб-розробка',
        tags: ['Node.js', 'JavaScript', 'Backend']
      },
      {
        title: 'Express.js Framework',
        content: 'Express.js є найпопулярнішим веб-фреймворком для Node.js...',
        author: 'Марія Іванова',
        publishDate: '2024-02-20',
        category: 'Backend',
        tags: ['Express.js', 'Node.js', 'Framework']
      },
      {
        title: 'Робота з базами даних',
        content: 'MongoDB та PostgreSQL - найпопулярніші варіанти для веб-додатків...',
        author: 'Дмитро Коваленко',
        publishDate: '2024-03-10',
        category: 'Бази даних',
        tags: ['MongoDB', 'PostgreSQL', 'Database']
      }
    ]
    await collection.insertMany(posts)
    console.log('Створено тестові пости')
  }
}

// === CRUD ОПЕРАЦІЇ ===

// CREATE операції
export async function insertOneDocument(collectionName, document) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertOne(document)
  return result
}

export async function insertManyDocuments(collectionName, documents) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertMany(documents)
  return result
}

// READ операції з проекцією
export async function findDocuments(collectionName, filter = {}, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName).find(filter).project(projection).toArray()
}

export async function findOneDocument(collectionName, filter, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName).findOne(filter, { projection })
}

// UPDATE операції
export async function updateOneDocument(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateOne(filter, update)
  return result
}

export async function updateManyDocuments(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateMany(filter, update)
  return result
}

export async function replaceOneDocument(collectionName, filter, replacement) {
  const db = await getDb()
  const result = await db.collection(collectionName).replaceOne(filter, replacement)
  return result
}

// DELETE операції
export async function deleteOneDocument(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteOne(filter)
  return result
}

export async function deleteManyDocuments(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteMany(filter)
  return result
}