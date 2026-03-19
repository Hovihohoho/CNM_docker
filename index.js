const express = require('express');
const app = express();
const productRoutes = require('./src/routes/productRoutes');

app.use(express.urlencoded({ extended: true }));
app.use(express.static('public')); // Để truy cập được ảnh trong uploads [cite: 6]
app.set('view engine', 'ejs');
app.set('views', './src/views');

app.use('/', productRoutes);

app.listen(3000, () => console.log('Server chạy tại http://localhost:3000'));