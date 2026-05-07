// ---------- БАЗА КНИГ (15 штук с обложками) ----------
const books = [
    { id: 1, title: "Мастер и Маргарита", author: "Михаил Булгаков", genre: "роман", rating: 4.8, description: "Классический роман о любви, дьяволе и силе искусства.", cover: "img/MM.jpg" },
    { id: 2, title: "Война и мир", author: "Лев Толстой", genre: "роман-эпопея", rating: 4.7, description: "История русских семей на фоне наполеоновских войн.", cover: "img/WIN.jpg" },
    { id: 3, title: "Преступление и наказание", author: "Фёдор Достоевский", genre: "роман", rating: 4.9, description: "Психологический роман о студенте Раскольникове.", cover: "img/PIN.jpg" },
    { id: 4, title: "1984", author: "Джордж Оруэлл", genre: "антиутопия", rating: 4.8, description: "Тоталитарное общество, Большой Брат следит за тобой.", cover: "img/1984.jpg" },
    { id: 5, title: "Маленький принц", author: "Антуан де Сент-Экзюпери", genre: "сказка", rating: 4.9, description: "Философская сказка о дружбе и смысле жизни.", cover: "img/MP.jpg" },
    { id: 6, title: "Анна Каренина", author: "Лев Толстой", genre: "роман", rating: 4.6, description: "Трагическая любовь замужней дамы.", cover: "img/AK.jpg" },
    { id: 7, title: "Три товарища", author: "Эрих Мария Ремарк", genre: "роман", rating: 4.8, description: "О дружбе, любви и потерях между войнами.", cover: "img/TT.jpg" },
    { id: 8, title: "Улисс", author: "Джеймс Джойс", genre: "модернизм", rating: 4.2, description: "Поток сознания, один день из жизни Леопольда Блума.", cover: "img/JJ.jpg" },
    { id: 9, title: "Гарри Поттер и философский камень", author: "Дж.К. Роулинг", genre: "фэнтези", rating: 4.9, description: "Мальчик-который-выжил поступает в Хогвартс.", cover: "img/GP.jpg" },
    { id: 10, title: "Граф Монте-Кристо", author: "Александр Дюма", genre: "приключения", rating: 4.7, description: "Месть, сокровища и невероятная судьба.", cover: "img/GMK.jpg" },
    { id: 11, title: "Над пропастью во ржи", author: "Дж.Д. Сэлинджер", genre: "роман", rating: 4.5, description: "Бунтарский дух подростка в Нью-Йорке.", cover: "img/NPVR.jpg" },
    { id: 12, title: "451 градус по Фаренгейту", author: "Рэй Брэдбери", genre: "антиутопия", rating: 4.7, description: "Мир, где книги сжигают, а знания под запретом.", cover: "img/451.jpg" },
    { id: 13, title: "Сто лет одиночества", author: "Габриэль Гарсиа Маркес", genre: "магический реализм", rating: 4.8, description: "Семейная сага Буэндиа.", cover: "img/SLO.jpg" },
    { id: 14, title: "Шантарам", author: "Грегори Дэвид Робертс", genre: "приключения", rating: 4.7, description: "Беглый преступник в Индии.", cover: "img/SH.jpg" },
    { id: 15, title: "Дюна", author: "Фрэнк Герберт", genre: "фантастика", rating: 4.9, description: "Эпическая сага о планете Арракис.", cover: "img/DUNA.jpg" }
];

let currentUser = null;
let searchResults = [];

// Пользователи
let users = [];
loadLocalData();

function loadLocalData() {
    const storedUsers = localStorage.getItem("libraryUsers");
    if (storedUsers) users = JSON.parse(storedUsers);
    const storedCurrent = localStorage.getItem("libraryCurrentUser");
    if (storedCurrent) currentUser = JSON.parse(storedCurrent);
    if (users.length === 0) {
        users.push({ username: "test", password: "123", favorites: [], reviews: [] });
        saveUsers();
    }
}
function saveUsers() { localStorage.setItem("libraryUsers", JSON.stringify(users)); }
function saveCurrentUser() {
    if (currentUser) localStorage.setItem("libraryCurrentUser", JSON.stringify(currentUser));
    else localStorage.removeItem("libraryCurrentUser");
}

// ----- ОТРИСОВКА КАРТОЧЕК -----
function displayBooks(bookList, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    bookList.forEach(book => {
        const isFav = currentUser && currentUser.favorites.includes(book.id);
        const stars = "★".repeat(Math.floor(book.rating)) + "☆".repeat(5 - Math.floor(book.rating));
        const card = document.createElement("div");
        card.className = "book-card";
        card.innerHTML = `
            <div class="book-cover" style="background-image: url('${book.cover}'); background-size: cover;"></div>
            <div class="book-info">
                <div class="book-title">${book.title}</div>
                <div class="book-author">${book.author}</div>
                <div class="rating">${stars} ${book.rating}</div>
                <div class="book-description">${book.description.substring(0, 80)}...</div>
                <button class="fav-btn-card ${isFav ? 'active' : ''}" data-id="${book.id}">
                    <i class="fas ${isFav ? 'fa-heart' : 'fa-heart'}"></i>
                </button>
            </div>
        `;
        const favBtn = card.querySelector(".fav-btn-card");
        favBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleFavorite(book.id);
        });
        card.addEventListener("click", () => showBookModal(book.id));
        container.appendChild(card);
    });
}

function toggleFavorite(bookId) {
    if (!currentUser) { alert("Войдите, чтобы добавить в избранное"); return; }
    const idx = currentUser.favorites.indexOf(bookId);
    if (idx === -1) currentUser.favorites.push(bookId);
    else currentUser.favorites.splice(idx, 1);
    saveCurrentUser();
    // обновляем отображение
    if (searchResults.length) displayBooks(searchResults, "results");
    else displayBooks(books, "results");
    loadFavoritesSidebar();
}

function loadFavoritesSidebar() {
    const sidebar = document.getElementById("favorites-list");
    if (!sidebar) return;
    if (!currentUser || currentUser.favorites.length === 0) {
        sidebar.innerHTML = "<p>Нет избранных книг</p>";
        return;
    }
    const favBooks = books.filter(b => currentUser.favorites.includes(b.id));
    sidebar.innerHTML = "";
    favBooks.forEach(book => {
        const div = document.createElement("div");
        div.className = "fav-item";
        div.innerHTML = `
            <div class="fav-cover" style="background-image: url('${book.cover}');"></div>
            <div class="fav-info">
                <div class="fav-title">${book.title}</div>
                <div class="fav-author">${book.author}</div>
            </div>
        `;
        div.addEventListener("click", () => showBookModal(book.id));
        sidebar.appendChild(div);
    });
}

// ----- ПОИСК -----
function searchBooks() {
    const query = document.getElementById("search-input").value.toLowerCase().trim();
    if (query === "") {
        searchResults = [...books];
    } else {
        searchResults = books.filter(b =>
            b.title.toLowerCase().includes(query) ||
            b.author.toLowerCase().includes(query) ||
            b.genre.toLowerCase().includes(query)
        );
    }
    displayBooks(searchResults, "results");
}

// ----- МОДАЛКА КНИГИ С ОТЗЫВАМИ -----
function showBookModal(bookId) {
    const book = books.find(b => b.id === bookId);
    if (!book) return;
    const modal = document.getElementById("book-modal");
    const detailsDiv = document.getElementById("book-details");
    let reviewHtml = "";
    if (currentUser) {
        const userReview = currentUser.reviews.find(r => r.bookId === bookId);
        reviewHtml = `
            <hr>
            <h4>Ваш отзыв</h4>
            <textarea id="review-text" rows="2" placeholder="Поделитесь впечатлениями...">${userReview ? userReview.text : ""}</textarea>
            <select id="review-rating">
                ${[5,4,3,2,1].map(s => `<option value="${s}" ${userReview?.rating === s ? "selected" : ""}>${s} ★</option>`).join('')}
            </select>
            <button id="save-review-btn" style="background:#1e4a2a; color:white; border:none; padding:10px 20px; border-radius:40px; cursor:pointer;">Сохранить</button>
        `;
    }
    detailsDiv.innerHTML = `
        <div style="display:flex; gap:20px; flex-wrap:wrap;">
            <img src="${book.cover}" style="width:140px; border-radius:16px; object-fit:cover;">
            <div style="flex:1">
                <h2>${book.title}</h2>
                <p><strong>${book.author}</strong></p>
                <p>⭐ ${book.rating} / 5</p>
                <p>Жанр: ${book.genre}</p>
                <p>${book.description}</p>
            </div>
        </div>
        ${reviewHtml}
    `;
    modal.style.display = "flex";
    if (currentUser) {
        document.getElementById("save-review-btn")?.addEventListener("click", () => {
            const text = document.getElementById("review-text").value;
            const rating = parseInt(document.getElementById("review-rating").value);
            const existingIndex = currentUser.reviews.findIndex(r => r.bookId === bookId);
            const newReview = { bookId, text, rating };
            if (existingIndex !== -1) currentUser.reviews[existingIndex] = newReview;
            else currentUser.reviews.push(newReview);
            saveCurrentUser();
            alert("Отзыв сохранён");
            showBookModal(bookId); // обновим
        });
    }
}

// ----- АВТОРИЗАЦИЯ -----
function openAuthModal(mode) {
    const modal = document.getElementById("auth-modal");
    const title = document.getElementById("modal-title");
    const submitBtn = document.getElementById("auth-submit");
    title.innerText = mode === "register" ? "Регистрация" : "Вход";
    submitBtn.innerText = mode === "register" ? "Зарегистрироваться" : "Войти";
    modal.style.display = "flex";
    const oldHandler = submitBtn.onclick;
    submitBtn.onclick = () => {
        const username = document.getElementById("auth-username").value.trim();
        const password = document.getElementById("auth-password").value.trim();
        if (!username || !password) { alert("Заполните поля"); return; }
        if (mode === "register") {
            if (users.find(u => u.username === username)) { alert("Пользователь уже есть"); return; }
            users.push({ username, password, favorites: [], reviews: [] });
            saveUsers();
            alert("Регистрация успешна! Войдите.");
            openAuthModal("login");
        } else {
            const user = users.find(u => u.username === username && u.password === password);
            if (!user) { alert("Неверный логин/пароль"); return; }
            currentUser = { ...user };
            saveCurrentUser();
            alert(`Добро пожаловать, ${username}`);
            modal.style.display = "none";
            updateUI();
        }
    };
}
function logout() {
    currentUser = null;
    saveCurrentUser();
    updateUI();
    alert("Вы вышли");
}
function updateUI() {
    const registerBtn = document.getElementById("register-btn");
    const loginBtn = document.getElementById("login-btn");
    const logoutBtn = document.getElementById("logout-btn");
    if (currentUser) {
        registerBtn.style.display = "none";
        loginBtn.style.display = "none";
        logoutBtn.style.display = "inline-block";
    } else {
        registerBtn.style.display = "inline-block";
        loginBtn.style.display = "inline-block";
        logoutBtn.style.display = "none";
    }
    searchBooks();
    loadFavoritesSidebar();
}

// ----- ИНИЦИАЛИЗАЦИЯ -----
window.onload = () => {
    document.getElementById("register-btn").onclick = () => openAuthModal("register");
    document.getElementById("login-btn").onclick = () => openAuthModal("login");
    document.getElementById("logout-btn").onclick = () => logout();
    document.getElementById("search-btn").onclick = () => searchBooks();
    document.getElementById("search-input").addEventListener("keypress", (e) => {
        if (e.key === "Enter") searchBooks();
    });
    document.querySelectorAll(".close").forEach(el => {
        el.onclick = () => el.closest(".modal").style.display = "none";
    });
    window.onclick = (e) => {
        if (e.target.classList.contains("modal")) e.target.style.display = "none";
    };
    updateUI();
};