import { getAllPosts, getPostById, createSamplePosts } from '../services/dbService.mjs'

const getArticlesHandler = async (req, res) => {
  try {
    const theme = req.cookies.user_theme || 'light'
    const articles = await getAllPosts()
    
    res.render('articles/index.ejs', { 
      articles, 
      title: 'Список статей',
      user: req.user || null,
      theme: theme
    })
  } catch (error) {
    console.error('Помилка отримання статей:', error)
    const theme = req.cookies.user_theme || 'light'
    res.render('articles/index.ejs', { 
      articles: [], 
      title: 'Список статей',
      user: req.user || null,
      theme: theme,
      error: 'Помилка завантаження даних'
    })
  }
}

const postArticlesHandler = (req, res) => {
  res.status(201).end('Create article')
}

const getArticleByIdHandler = async (req, res) => {
  try {
    const { articleId } = req.params
    const theme = req.cookies.user_theme || 'light'
    const article = await getPostById(articleId)
    
    if (!article) {
      return res.status(404).render('articles/not-found.ejs', { 
        title: 'Стаття не знайдена',
        user: req.user || null,
        theme: theme
      })
    }
    
    res.render('articles/detail.ejs', { 
      article, 
      title: article.title,
      user: req.user || null,
      theme: theme
    })
  } catch (error) {
    console.error('Помилка отримання статті:', error)
    const theme = req.cookies.user_theme || 'light'
    res.status(404).render('articles/not-found.ejs', { 
      title: 'Стаття не знайдена',
      user: req.user || null,
      theme: theme
    })
  }
}

const deleteArticleByIdHandler = (req, res) => {
  const { articleId } = req.params
  res.status(204).end()
}

const putArticleByIdHandler = (req, res) => {
  const { articleId } = req.params
  res.end(`Update article by ID: ${articleId}`)
}

const patchArticleByIdHandler = (req, res) => {
  const { articleId } = req.params
  res.end(`Partially update article by ID: ${articleId}`)
}

export {
  getArticlesHandler,
  postArticlesHandler,
  getArticleByIdHandler,
  deleteArticleByIdHandler,
  putArticleByIdHandler,
  patchArticleByIdHandler
}