const { docClient } = require('../models/db');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const TableName = "Products";

// 1. Hiển thị danh sách & Tìm kiếm (Tiêu chí 3 & Điểm cộng 12)
exports.getAll = async (req, res) => {
    try {
        const { search } = req.query;
        const data = await docClient.scan({ TableName }).promise();
        let products = data.Items;
        
        if (search) {
            products = products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
        }
        res.render('index', { products, msg: req.query.msg });
    } catch (err) { res.send("Lỗi: " + err); }
};

// 2. Thêm sản phẩm (Tiêu chí 4 & Điểm cộng 10, 11)
exports.add = async (req, res) => {
    const { name, price, unit_in_stock } = req.body;
    if (!name || isNaN(price)) return res.redirect('/add?msg=Dữ liệu không hợp lệ');

    const newItem = {
        id: uuidv4(),
        name,
        price: Number(price),
        unit_in_stock: Number(unit_in_stock),
        url_image: req.file ? `/uploads/${req.file.filename}` : ''
    };
    await docClient.put({ TableName, Item: newItem }).promise();
    res.redirect('/?msg=Thêm sản phẩm thành công');
};

// 3. Xóa sản phẩm (Tiêu chí 6 & Điểm cộng 13)
exports.delete = async (req, res) => {
    const { id, url_image } = req.body;
    if (url_image) {
        const path = `./public${url_image}`;
        if (fs.existsSync(path)) fs.unlinkSync(path); // Xóa ảnh cũ
    }
    await docClient.delete({ TableName, Key: { id } }).promise();
    res.redirect('/?msg=Xóa thành công');
};

// 4. Xem chi tiết (Tiêu chí 7)
exports.getDetail = async (req, res) => {
    const data = await docClient.get({ TableName, Key: { id: req.params.id } }).promise();
    res.render('detail', { product: data.Item });
};

// 5. Cập nhật sản phẩm (Tiêu chí 5)
exports.getEdit = async (req, res) => {
    const data = await docClient.get({ TableName, Key: { id: req.params.id } }).promise();
    res.render('edit', { product: data.Item });
};

exports.update = async (req, res) => {
    const { id, name, price, unit_in_stock, old_image } = req.body;
    let url_image = old_image;

    if (req.file) {
        url_image = `/uploads/${req.file.filename}`;
        const oldPath = `./public${old_image}`;
        if (fs.existsSync(oldPath) && old_image) fs.unlinkSync(oldPath);
    }

    const params = {
        TableName,
        Key: { id },
        UpdateExpression: "set #n=:n, price=:p, unit_in_stock=:u, url_image=:i",
        ExpressionAttributeNames: { "#n": "name" },
        ExpressionAttributeValues: {
            ":n": name, ":p": Number(price), ":u": Number(unit_in_stock), ":i": url_image
        }
    };
    await docClient.update(params).promise();
    res.redirect('/?msg=Cập nhật thành công');
};