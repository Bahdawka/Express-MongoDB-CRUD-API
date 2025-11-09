# Express.js + MongoDB CRUD API

## Основна мета проекту

Це навчальний веб-додаток на **Express.js**, який демонструє **повний набір CRUD операцій** (Create, Read, Update, Delete) для роботи з **MongoDB Atlas**.

### Що демонструє проект:
- Підключення до хмарної бази даних MongoDB Atlas
- Повний набір CRUD операцій через REST API
- Роботу з колекціями, документами, фільтрами та проекціями
- Архітектуру з розділенням на шари (Routes → Controllers → Services)
- Обробку помилок та валідацію даних
- Використання шаблонізаторів PUG та EJS для відображення даних

---

## Детальний опис нових маршрутів

### Базова URL для всіх API запитів:
```
http://localhost:3000/api
```

---

## 1 CREATE - Створення даних

### 1.1. POST `/api/insertOne` - Додати один документ

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/insertOne', apiController.insertOne)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function insertOne(req, res) {
  try {
    const { collection, document } = req.body
    
    // Валідація обов'язкових параметрів
    if (!collection || !document) {
      return res.status(400).json({ 
        error: 'Collection та document є обов\'язковими' 
      })
    }
    
    // Виклик сервісу для роботи з БД
    const result = await dbService.insertOneDocument(collection, document)
    
    // Відповідь з інформацією про створений документ
    res.status(201).json({
      success: true,
      message: 'Документ успішно створено',
      insertedId: result.insertedId,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при створенні документа',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function insertOneDocument(collectionName, document) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertOne(document)
  return result
}
```

**Приклад запиту:**
```bash
POST http://localhost:3000/api/insertOne
Content-Type: application/json

{
  "collection": "users",
  "document": {
    "name": "Іван Франко",
    "email": "ivan.franko@example.com",
    "age": 35,
    "city": "Львів"
  }
}
```
---

### 1.2. POST `/api/insertMany` - Додати багато документів

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/insertMany', apiController.insertMany)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function insertMany(req, res) {
  try {
    const { collection, documents } = req.body
    
    // Валідація: перевірка що documents це масив
    if (!collection || !documents || !Array.isArray(documents)) {
      return res.status(400).json({ 
        error: 'Collection та documents (масив) є обов\'язковими' 
      })
    }
    
    const result = await dbService.insertManyDocuments(collection, documents)
    
    // Відповідь з кількістю та ID всіх доданих документів
    res.status(201).json({
      success: true,
      message: `Створено ${result.insertedCount} документів`,
      insertedIds: result.insertedIds,
      insertedCount: result.insertedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при створенні документів',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function insertManyDocuments(collectionName, documents) {
  const db = await getDb()
  const result = await db.collection(collectionName).insertMany(documents)
  return result
}
```

**Приклад запиту:**
```bash
POST http://localhost:3000/api/insertMany
Content-Type: application/json

{
  "collection": "posts",
  "documents": [
    {
      "title": "MongoDB для початківців",
      "content": "Вступ до NoSQL баз даних...",
      "author": "Іван Франко",
      "publishDate": "2024-11-09",
      "category": "Бази даних",
      "tags": ["MongoDB", "NoSQL"]
    },
    {
      "title": "REST API з Express",
      "content": "Створення RESTful сервісів...",
      "author": "Леся Українка",
      "publishDate": "2024-11-10",
      "category": "Backend",
      "tags": ["Express", "REST", "API"]
    }
  ]
}
```

---

## 2️ READ - Читання даних з проекцією

### 2.1. POST `/api/find/:collection` - Знайти документи з фільтром та проекцією

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/find/:collection', apiController.find)
```
*Використовує URL параметр `:collection` для назви колекції*

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function find(req, res) {
  try {
    const { collection } = req.params  // Назва колекції з URL
    const filter = req.body.filter || {}  // Фільтр з тіла запиту
    const projection = req.body.projection || {}  // Проекція з тіла запиту
    
    // Автоматична конвертація _id зі string в ObjectId
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const documents = await dbService.findDocuments(collection, filter, projection)
    
    res.json({
      success: true,
      count: documents.length,
      documents
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при читанні документів',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function findDocuments(collectionName, filter = {}, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName)
    .find(filter)           // Фільтрація документів
    .project(projection)    // Вибір полів для відображення
    .toArray()
}
```

**Приклад 1: Знайти всіх користувачів**
```bash
POST http://localhost:3000/api/find/users
Content-Type: application/json

{
  "filter": {}
}
```

**Приклад 2: Знайти користувачів з Києва (тільки ім'я та email)**
```bash
POST http://localhost:3000/api/find/users
Content-Type: application/json

{
  "filter": {
    "city": "Київ"
  },
  "projection": {
    "name": 1,
    "email": 1,
    "_id": 0
  }
}
```

**Пояснення проекції:**
- `"name": 1` або `"name": true` - **включити** поле name
- `"name": 0` або `"name": false` - **виключити** поле name
- `"_id": 0` - приховати ID (за замовчуванням завжди показується)

**Приклад 3: Складний фільтр - користувачі від 25 до 30 років**
```bash
POST http://localhost:3000/api/find/users
Content-Type: application/json

{
  "filter": {
    "age": {
      "$gte": 25,
      "$lte": 30
    }
  },
  "projection": {
    "name": 1,
    "age": 1,
    "city": 1
  }
}
```

**Підтримувані MongoDB оператори:**
- `$eq` - дорівнює
- `$ne` - не дорівнює
- `$gt` - більше
- `$gte` - більше або дорівнює
- `$lt` - менше
- `$lte` - менше або дорівнює
- `$in` - значення в масиві
- `$nin` - значення не в масиві
- `$regex` - регулярний вираз

---

### 2.2. POST `/api/findOne/:collection` - Знайти один документ

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/findOne/:collection', apiController.findOne)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function findOne(req, res) {
  try {
    const { collection } = req.params
    const filter = req.body.filter || {}
    const projection = req.body.projection || {}
    
    // Конвертація _id
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const document = await dbService.findOneDocument(collection, filter, projection)
    
    // Обробка випадку коли документ не знайдено
    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Документ не знайдено'
      })
    }
    
    res.json({
      success: true,
      document
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при читанні документа',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function findOneDocument(collectionName, filter, projection = {}) {
  const db = await getDb()
  return await db.collection(collectionName).findOne(filter, { projection })
}
```

**Приклад запиту:**
```bash
POST http://localhost:3000/api/findOne/users
Content-Type: application/json

{
  "filter": {
    "email": "oleksandr@example.com"
  },
  "projection": {
    "name": 1,
    "email": 1,
    "age": 1,
    "city": 1
  }
}

```

## 3️ UPDATE - Оновлення даних

### 3.1. POST `/api/updateOne` - Оновити один документ

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/updateOne', apiController.updateOne)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function updateOne(req, res) {
  try {
    const { collection, filter, update } = req.body
    
    // Валідація всіх обов'язкових параметрів
    if (!collection || !filter || !update) {
      return res.status(400).json({ 
        error: 'Collection, filter та update є обов\'язковими' 
      })
    }
    
    // Конвертація _id у ObjectId
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const result = await dbService.updateOneDocument(collection, filter, update)
    
    res.json({
      success: true,
      message: result.matchedCount > 0 ? 'Документ оновлено' : 'Документ не знайдено',
      matchedCount: result.matchedCount,    // Кількість знайдених
      modifiedCount: result.modifiedCount,  // Кількість змінених
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при оновленні документа',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function updateOneDocument(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateOne(filter, update)
  return result
}
```

**Приклад 1: Оновити вік та місто користувача**
```bash
POST http://localhost:3000/api/updateOne
Content-Type: application/json

{
  "collection": "users",
  "filter": {
    "email": "oleksandr@example.com"
  },
  "update": {
    "$set": {
      "age": 26,
      "city": "Одеса"
    }
  }
}
```

**Приклад 2: Додати тег до статті**
```bash
POST http://localhost:3000/api/updateOne
Content-Type: application/json

{
  "collection": "posts",
  "filter": {
    "title": "Вступ до Node.js"
  },
  "update": {
    "$push": {
      "tags": "Tutorial"
    }
  }
}
```

**🔧 Підтримувані MongoDB Update Operators:**
- `$set` - встановити значення поля
- `$unset` - видалити поле
- `$inc` - збільшити числове значення
- `$mul` - помножити числове значення
- `$rename` - перейменувати поле
- `$push` - додати елемент до масиву
- `$pull` - видалити елемент з масиву
- `$addToSet` - додати унікальний елемент до масиву

---

### 3.2. POST `/api/updateMany` - Оновити багато документів

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/updateMany', apiController.updateMany)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function updateMany(req, res) {
  try {
    const { collection, filter, update } = req.body
    
    if (!collection || !filter || !update) {
      return res.status(400).json({ 
        error: 'Collection, filter та update є обов\'язковими' 
      })
    }
    
    const result = await dbService.updateManyDocuments(collection, filter, update)
    
    res.json({
      success: true,
      message: `Оновлено ${result.modifiedCount} документів`,
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при оновленні документів',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function updateManyDocuments(collectionName, filter, update) {
  const db = await getDb()
  const result = await db.collection(collectionName).updateMany(filter, update)
  return result
}
```

**Приклад 1: Додати поле "verified" всім статтям категорії "Backend"**
```bash
POST http://localhost:3000/api/updateMany
Content-Type: application/json

{
  "collection": "posts",
  "filter": {
    "category": "Backend"
  },
  "update": {
    "$set": {
      "verified": true,
      "status": "published"
    }
  }
}
```

**Приклад 2: Збільшити вік всім користувачам з Києва**
```bash
POST http://localhost:3000/api/updateMany
Content-Type: application/json

{
  "collection": "users",
  "filter": {
    "city": "Київ"
  },
  "update": {
    "$inc": {
      "age": 1
    }
  }
}
```

---

### 3.3. POST `/api/replaceOne` - Замінити документ повністю

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/replaceOne', apiController.replaceOne)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function replaceOne(req, res) {
  try {
    const { collection, filter, replacement } = req.body
    
    if (!collection || !filter || !replacement) {
      return res.status(400).json({ 
        error: 'Collection, filter та replacement є обов\'язковими' 
      })
    }
    
    // Конвертація _id
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const result = await dbService.replaceOneDocument(collection, filter, replacement)
    
    res.json({
      success: true,
      message: result.matchedCount > 0 ? 'Документ замінено' : 'Документ не знайдено',
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при заміні документа',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function replaceOneDocument(collectionName, filter, replacement) {
  const db = await getDb()
  const result = await db.collection(collectionName).replaceOne(filter, replacement)
  return result
}
```
**Приклад запиту:**
```bash
POST http://localhost:3000/api/replaceOne
Content-Type: application/json

{
  "collection": "users",
  "filter": {
    "email": "oleksandr@example.com"
  },
  "replacement": {
    "name": "Олександр Петренко",
    "email": "oleksandr.new@example.com",
    "age": 27,
    "city": "Дніпро",
    "profession": "Full Stack Developer",
    "skills": ["JavaScript", "Node.js", "MongoDB"]
  }
}
```

---

## 4️ DELETE - Видалення даних

### 4.1. POST `/api/deleteOne` - Видалити один документ

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/deleteOne', apiController.deleteOne)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function deleteOne(req, res) {
  try {
    const { collection, filter } = req.body
    
    if (!collection || !filter) {
      return res.status(400).json({ 
        error: 'Collection та filter є обов\'язковими' 
      })
    }
    
    // Конвертація _id
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const result = await dbService.deleteOneDocument(collection, filter)
    
    res.json({
      success: true,
      message: result.deletedCount > 0 ? 'Документ видалено' : 'Документ не знайдено',
      deletedCount: result.deletedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при видаленні документа',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function deleteOneDocument(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteOne(filter)
  return result
}
```

**📝 Приклад 1: Видалити користувача за email**
```bash
POST http://localhost:3000/api/deleteOne
Content-Type: application/json

{
  "collection": "users",
  "filter": {
    "email": "test@example.com"
  }
}
```

**Приклад 2: Видалити статтю за ID**
```bash
POST http://localhost:3000/api/deleteOne
Content-Type: application/json

{
  "collection": "posts",
  "filter": {
    "_id": "673f8a1b2c3d4e5f6a7b8c9d"
  }
}
```

---

### 4.2. POST `/api/deleteMany` - Видалити багато документів

**Реалізація:**

**Маршрут** (`src/routes/api.mjs`):
```javascript
router.post('/deleteMany', apiController.deleteMany)
```

**Контролер** (`src/controllers/api.mjs`):
```javascript
export async function deleteMany(req, res) {
  try {
    const { collection, filter } = req.body
    
    if (!collection || !filter) {
      return res.status(400).json({ 
        error: 'Collection та filter є обов\'язковими' 
      })
    }
    
    const result = await dbService.deleteManyDocuments(collection, filter)
    
    res.json({
      success: true,
      message: `Видалено ${result.deletedCount} документів`,
      deletedCount: result.deletedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при видаленні документів',
      details: error.message 
    })
  }
}
```

**Сервіс** (`src/services/dbService.mjs`):
```javascript
export async function deleteManyDocuments(collectionName, filter) {
  const db = await getDb()
  const result = await db.collection(collectionName).deleteMany(filter)
  return result
}
```

**Приклад 1: Видалити всі тестові статті**
```bash
POST http://localhost:3000/api/deleteMany
Content-Type: application/json

{
  "collection": "posts",
  "filter": {
    "category": "Test"
  }
}
```

**Приклад 2: Видалити користувачів старших 50 років**
```bash
POST http://localhost:3000/api/deleteMany
Content-Type: application/json

{
  "collection": "users",
  "filter": {
    "age": {
      "$gt": 50
    }
  }
}
```

## Тестування API

### Варіант 1: Thunder Client (VS Code розширення)

1. Встановіть розширення "Thunder Client"
2. Створіть новий запит
3. Оберіть метод POST
4. Вкажіть URL (наприклад: `http://localhost:3000/api/insertOne`)
5. Перейдіть на вкладку **Body**
6. Оберіть тип **JSON**
7. Вставте JSON з прикладів вище
8. Натисніть **Send**

### Варіант 2: Postman

1. Завантажте Postman
2. Створіть новий запит
3. Налаштуйте як у Thunder Client
---

## 🔍 Як перевірити результати

### Спосіб: MongoDB Compass
1. Відкрийте MongoDB Compass
2. Підключіться до вашої бази даних
3. Оберіть колекцію (users, posts)
4. Натисніть кнопку оновлення (🔄)
5. Побачите зміни у реальному часі
---

## Встановлення та запуск

### 1. Клонування репозиторію
```bash
git clone <repository-url>
cd express-mongodb-extension
```

### 2. Встановлення залежностей
```bash
npm install
```

### 3. Запуск проекту
```bash
npm run dev
```
---