import { getAllUsers, getUserById, createSampleUsers } from '../services/dbService.mjs'

const getUserHandler = async (req, res) => {
  try {
    const theme = req.cookies.user_theme || 'light'
    const users = await getAllUsers()
    
    res.render('users/index', { 
      users, 
      title: 'Список користувачів',
      user: req.user,
      theme: theme
    })
  } catch (error) {
    console.error('Помилка отримання користувачів:', error)
    const theme = req.cookies.user_theme || 'light'
    res.render('users/index', { 
      users: [], 
      title: 'Список користувачів',
      user: req.user,
      theme: theme,
      error: 'Помилка завантаження даних'
    })
  }
}

const postUserHandler = (req, res) => {
  res.status(201).end('Post users route')
}

const getUserByIdHandler = async (req, res) => {
  try {
    const { userId } = req.params
    const theme = req.cookies.user_theme || 'light'
    const userDetail = await getUserById(userId)
    
    if (!userDetail) {
      return res.status(404).render('users/not-found', { 
        title: 'Користувач не знайдений',
        user: req.user,
        theme: theme
      })
    }
    
    res.render('users/detail', { 
      userDetail, 
      title: `Користувач: ${userDetail.name}`,
      user: req.user,
      theme: theme
    })
  } catch (error) {
    console.error('Помилка отримання користувача:', error)
    const theme = req.cookies.user_theme || 'light'
    res.status(404).render('users/not-found', { 
      title: 'Користувач не знайдений',
      user: req.user,
      theme: theme
    })
  }
}

const deleteUserByIdHandler = (req, res) => {
  const { userId } = req.params
  res.status(204).end()
}

const putUserByIdHandler = (req, res) => {
  const { userId } = req.params
  res.end(`Put user by id route: ${userId}`)
}

const patchUserByIdHandler = (req, res) => {
  const { userId } = req.params
  res.end(`Patch user by id route: ${userId}`)
}

export {
  getUserHandler,
  postUserHandler,
  getUserByIdHandler,
  deleteUserByIdHandler,
  putUserByIdHandler,
  patchUserByIdHandler
}