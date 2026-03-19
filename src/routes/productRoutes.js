const express = require('express');
const router = express.Router();
const multer = require('multer');
const productController = require('../controllers/productController');

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, './public/uploads'),
    filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname)
});
const upload = multer({ storage });

router.get('/', productController.getAll);
router.get('/add', (req, res) => res.render('add', { msg: req.query.msg }));
router.post('/add', upload.single('image'), productController.add);
router.get('/edit/:id', productController.getEdit);
router.post('/edit', upload.single('image'), productController.update);
router.post('/delete', productController.delete);
router.get('/product/:id', productController.getDetail);

module.exports = router;