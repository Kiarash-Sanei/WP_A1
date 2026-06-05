# 📘 دفترچه‌ی دانش — Knowledge Notebook

A Persian-first, RTL-aware Markdown note-taking web app built with vanilla HTML, CSS, and JavaScript. Supports rich text editing, folder organisation, pinning, dark mode, and JSON import/export — all in the browser with no backend required.

---

## ✨ Features

- **Live Markdown preview** — write in raw Markdown on the left, see the rendered result on the right in real time
- **Rich formatting toolbar** — bold, italic, underline, H1/H2/H3 headings, bullet & numbered lists, inline code, code blocks, and hyperlinks
- **Highlight colour picker** — apply custom background highlights to selected text
- **Folder (group) organisation** — create named folders and assign notes to them
- **Pinned notes** — pin important notes to keep them at the top of the sidebar
- **Global search** — filter notes by title or content instantly
- **Sort options** — order notes by newest first or alphabetically
- **Dark mode toggle** — switch between light and night themes
- **JSON export / import** — back up all notes to a `.json` file and restore them later

---

## 🗂 Project Structure

```
WP_A1/
├── index.html        # App shell and layout (RTL, lang="fa")
├── style.css         # All styling including dark mode and responsive layout
├── script.js         # App logic: note management, Markdown rendering, search, storage
└── تمرین اول.pdf     # Original assignment specification (in Persian)
```

---

## 🚀 Getting Started

No build step or server required — just open the file directly in a browser.

```bash
git clone https://github.com/Kiarash-Sanei/WP_A1.git
cd WP_A1
# Open index.html in your browser
open index.html        # macOS
xdg-open index.html    # Linux
start index.html       # Windows
```

Or serve it locally for a smoother experience:

```bash
npx serve .
# then visit http://localhost:3000
```

---

## 🖥 Usage

1. Click **➕ یادداشت جدید** (New Note) in the sidebar to create a note.
2. Type a title in the title field and write Markdown content in the left editor pane.
3. Use the toolbar buttons for quick formatting, or write Markdown syntax directly.
4. Click **📂 پوشه نو** (New Folder) to create a folder and assign notes to it via the category selector.
5. Click **📌** to pin a note — it will appear in the *Pinned* section at the top of the sidebar.
6. Use **📤 خروجی JSON** (Export JSON) to save all notes, and **📥 ورود JSON** (Import JSON) to restore them.

---

## 🛠 Tech Stack

| Layer      | Technology              |
|------------|-------------------------|
| Markup     | HTML5 (RTL, `lang="fa"`) |
| Styling    | CSS3 (custom properties, dark mode) |
| Logic      | Vanilla JavaScript (ES6+) |
| Storage    | Browser `localStorage`  |

No frameworks, no dependencies, no bundler.

---

## 📋 Assignment Context

This project was submitted as **Assignment 1** for a Web Programming course. The original specification is included in the repository as `تمرین اول.pdf`.

---

## 📄 License

This repository is part of a university assignment. Feel free to reference or learn from the code with attribution.
