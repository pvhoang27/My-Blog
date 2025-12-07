const express = require('express');
const bodyParser = require('body-parser');
const fs = require('fs'); // Thư viện đọc ghi file có sẵn của Node
const app = express();
const PORT = 3000;

// Cấu hình
app.set('view engine', 'ejs'); // Dùng EJS làm giao diện
app.use(bodyParser.urlencoded({ extended: true })); // Để đọc dữ liệu từ Form

// Hàm đọc dữ liệu từ file JSON
const getData = () => {
    const data = fs.readFileSync('data.json');
    return JSON.parse(data);
};

// Hàm lưu dữ liệu vào file JSON
const saveData = (data) => {
    fs.writeFileSync('data.json', JSON.stringify(data, null, 2));
};

// --- ROUTER (Đường dẫn) ---

// 1. Trang chủ: Hiển thị danh sách bài viết
app.get('/', (req, res) => {
    const posts = getData();
    res.render('index', { posts: posts }); // Truyền biến posts sang file index.ejs
});

// 2. Trang đăng bài: Hiển thị form
app.get('/create', (req, res) => {
    res.render('create');
});

// 3. Xử lý khi bấm nút "Đăng bài"
app.post('/create', (req, res) => {
    const { title, content } = req.body; // Lấy dữ liệu từ form
    const posts = getData();
    
    // Tạo bài viết mới
    const newPost = {
        id: Date.now(), // Dùng thời gian làm ID cho không trùng
        title: title,
        content: content,
        createdAt: new Date().toLocaleString()
    };

    posts.push(newPost); // Thêm vào mảng
    saveData(posts); // Lưu lại vào file JSON

    res.redirect('/'); // Quay về trang chủ
});
app.get('/delete/:id', (req, res) => {
    const idToDelete = parseInt(req.params.id); // Lấy ID từ đường dẫn và chuyển thành số
    let posts = getData(); // Lấy danh sách cũ
    
    // Lọc ra các bài KHÔNG trùng ID (nghĩa là bỏ bài có ID cần xóa)
    posts = posts.filter(post => post.id !== idToDelete);
    
    saveData(posts); // Lưu lại danh sách mới
    res.redirect('/'); // Quay về trang chủ
});

// --- CHỨC NĂNG SỬA ---
// 5. Hiển thị form Sửa bài viết (kèm dữ liệu cũ)
app.get('/edit/:id', (req, res) => {
    const idToEdit = parseInt(req.params.id);
    const posts = getData();
    
    // Tìm bài viết cần sửa
    const post = posts.find(p => p.id === idToEdit);
    
    if (!post) {
        return res.send('Không tìm thấy bài viết!');
    }
    
    res.render('edit', { post: post }); // Gửi bài viết đó sang trang edit.ejs
});

// 6. Xử lý lưu sau khi Sửa
app.post('/edit/:id', (req, res) => {
    const idToEdit = parseInt(req.params.id);
    const { title, content } = req.body;
    let posts = getData();

    // Tìm vị trí (index) của bài viết trong mảng
    const index = posts.findIndex(p => p.id === idToEdit);

    if (index !== -1) {
        // Cập nhật dữ liệu mới
        posts[index].title = title;
        posts[index].content = content;
        saveData(posts); // Lưu lại
    }

    res.redirect('/');
});
// Chạy server
app.listen(PORT, () => {
    console.log(`Server đang chạy tại: http://localhost:${PORT}`);
});