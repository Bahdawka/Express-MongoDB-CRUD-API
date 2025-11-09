import { Router } from 'express'
import * as apiController from '../controllers/api.mjs'

const router = Router()

// CREATE операції
router.post('/insertOne', apiController.insertOne)
router.post('/insertMany', apiController.insertMany)

// READ операції
router.post('/find/:collection', apiController.find)
router.post('/findOne/:collection', apiController.findOne)

// UPDATE операції
router.post('/updateOne', apiController.updateOne)
router.post('/updateMany', apiController.updateMany)
router.post('/replaceOne', apiController.replaceOne)

// DELETE операції
router.post('/deleteOne', apiController.deleteOne)
router.post('/deleteMany', apiController.deleteMany)

export default router
