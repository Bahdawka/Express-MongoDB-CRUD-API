import { ObjectId } from 'mongodb'
import * as dbService from '../services/dbService.mjs'

// CREATE - insertOne
export async function insertOne(req, res) {
  try {
    const { collection, document } = req.body
    
    if (!collection || !document) {
      return res.status(400).json({ 
        error: 'Collection та document є обов\'язковими' 
      })
    }
    
    const result = await dbService.insertOneDocument(collection, document)
    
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

// CREATE - insertMany
export async function insertMany(req, res) {
  try {
    const { collection, documents } = req.body
    
    if (!collection || !documents || !Array.isArray(documents)) {
      return res.status(400).json({ 
        error: 'Collection та documents (масив) є обов\'язковими' 
      })
    }
    
    const result = await dbService.insertManyDocuments(collection, documents)
    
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

// READ - find з projection
export async function find(req, res) {
  try {
    const { collection } = req.params
    const filter = req.body.filter || {}
    const projection = req.body.projection || {}
    
    // Конвертуємо _id у ObjectId якщо він є у фільтрі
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

// READ - findOne
export async function findOne(req, res) {
  try {
    const { collection } = req.params
    const filter = req.body.filter || {}
    const projection = req.body.projection || {}
    
    // Конвертуємо _id у ObjectId якщо він є у фільтрі
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const document = await dbService.findOneDocument(collection, filter, projection)
    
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

// UPDATE - updateOne
export async function updateOne(req, res) {
  try {
    const { collection, filter, update } = req.body
    
    if (!collection || !filter || !update) {
      return res.status(400).json({ 
        error: 'Collection, filter та update є обов\'язковими' 
      })
    }
    
    // Конвертуємо _id у ObjectId якщо він є у фільтрі
    if (filter._id && typeof filter._id === 'string') {
      filter._id = new ObjectId(filter._id)
    }
    
    const result = await dbService.updateOneDocument(collection, filter, update)
    
    res.json({
      success: true,
      message: result.matchedCount > 0 ? 'Документ оновлено' : 'Документ не знайдено',
      matchedCount: result.matchedCount,
      modifiedCount: result.modifiedCount,
      acknowledged: result.acknowledged
    })
  } catch (error) {
    res.status(500).json({ 
      error: 'Помилка при оновленні документа',
      details: error.message 
    })
  }
}

// UPDATE - updateMany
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

// UPDATE - replaceOne
export async function replaceOne(req, res) {
  try {
    const { collection, filter, replacement } = req.body
    
    if (!collection || !filter || !replacement) {
      return res.status(400).json({ 
        error: 'Collection, filter та replacement є обов\'язковими' 
      })
    }
    
    // Конвертуємо _id у ObjectId якщо він є у фільтрі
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

// DELETE - deleteOne
export async function deleteOne(req, res) {
  try {
    const { collection, filter } = req.body
    
    if (!collection || !filter) {
      return res.status(400).json({ 
        error: 'Collection та filter є обов\'язковими' 
      })
    }
    
    // Конвертуємо _id у ObjectId якщо він є у фільтрі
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

// DELETE - deleteMany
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
