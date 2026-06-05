(function(){
    let database = {
        memos: [],
        groups: [],
        darkTheme: false
    };

    let activeMemoId = null;

    const STORAGE_KEY = "SmartNotebookV2";

    const titleField = document.getElementById('memoTitleField');
    const contentArea = document.getElementById('memoRawContent');
    const previewDiv = document.getElementById('liveMarkdownPreview');
    const groupSelect = document.getElementById('categorySelector');
    const searchInput = document.getElementById('globalSearch');
    const sortSelect = document.getElementById('orderSelect');
    const pinnedContainer = document.getElementById('pinnedMemosList');
    const groupsContainer = document.getElementById('groupsContainer');
    const looseContainer = document.getElementById('looseMemosList');
    const pinBtn = document.getElementById('pinCurrentMemoBtn');
    const deleteMemoBtn = document.getElementById('deleteCurrentMemoBtn');
    const newMemo = document.getElementById('newMemoBtn');
    const newGroup = document.getElementById('newGroupBtn');
    const exportBtn = document.getElementById('exportAllData');
    const importFileInput = document.getElementById('jsonImportFile');
    const darkToggle = document.getElementById('darkToggle');
    const insertHighlightBtn = document.getElementById('insertHighlightBtn');
    const highlightColorPicker = document.getElementById('highlightColorPicker');

    function persistToLocal() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(database));
    }

    function loadFromStorage() {
        const raw = localStorage.getItem(STORAGE_KEY);
        if(raw) {
            try {
                const parsed = JSON.parse(raw);
                if(parsed.memos && parsed.groups !== undefined) database = parsed;
                if(database.darkTheme === undefined) database.darkTheme = false;
            } catch(e) {}
        }
        if(!database.memos) database.memos = [];
        if(!database.groups) database.groups = [];
        if(database.memos.length === 0) {
            const sampleId = Date.now().toString();
            database.memos.push({ id: sampleId, title: "خوش آمدید ✨", content: "## اولین یادداشت\nاز **مارکداون** و ابزار رنگ استفاده کنید.\n- لیست\n- پشتیبانی از ++زیرخط++", groupId: "", pinned: false, updatedAt: Date.now() });
            activeMemoId = sampleId;
        }
        if(database.darkTheme) document.body.setAttribute('data-theme', 'dark');
        else document.body.removeAttribute('data-theme');
    }

    function escapeHtml(str) {
        return str.replace(/[&<>]/g, function(m){
            if(m==='&') return '&amp;';
            if(m==='<') return '&lt;';
            if(m==='>') return '&gt;';
            return m;
        });
    }

    function renderMarkdownPreview(mdText) {
        let processed = mdText.replace(/```([\s\S]*?)```/g, '<pre dir="ltr" style="background:#2d2f36; padding:12px; border-radius:12px; overflow-x:auto;"><code>$1</code></pre>');
        processed = processed.replace(/==(.*?):(#[a-fA-F0-9]{6}|#[a-fA-F0-9]{3})==/g, (match, content, colorCode) => `<mark style="background-color: ${colorCode}; border-radius: 6px; padding: 0 4px;">${content}</mark>`);
        processed = processed.replace(/==(.*?)==/g, '<mark style="background-color: #fde047; border-radius: 6px; padding:0 4px;">$1</mark>');
        processed = processed.replace(/\+\+(.*?)\+\+/g, '<u>$1</u>');
        processed = processed.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        processed = processed.replace(/__(.*?)__/g, '<strong>$1</strong>');
        processed = processed.replace(/\*(.*?)\*/g, '<em>$1</em>');
        processed = processed.replace(/_(.*?)_/g, '<em>$1</em>');
        processed = processed.replace(/`(.*?)`/g, '<code style="background:#333; padding:2px 6px; border-radius:8px;">$1</code>');
        processed = processed.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (match, text, url) => {
            let finalUrl = url;
            if(!url.startsWith('http')) finalUrl = 'https://' + url;
            return `<a href="${finalUrl}" target="_blank" style="color:var(--accent); text-decoration:underline;">${text}</a>`;
        });
        processed = processed.replace(/^###### (.*$)/gm, '<h6>$1</h6>');
        processed = processed.replace(/^##### (.*$)/gm, '<h5>$1</h5>');
        processed = processed.replace(/^#### (.*$)/gm, '<h4>$1</h4>');
        processed = processed.replace(/^### (.*$)/gm, '<h3>$1</h3>');
        processed = processed.replace(/^## (.*$)/gm, '<h2>$1</h2>');
        processed = processed.replace(/^# (.*$)/gm, '<h1>$1</h1>');
        const lines = processed.split('\n');
        let inList = false;
        let listType = '';
        let result = [];
        for(let i=0; i<lines.length; i++) {
            let line = lines[i];
            if(line.match(/^- \s*(.*)/)) {
                let content = line.replace(/^- \s*/, '');
                if(!inList || listType !== 'ul') { if(inList) result.push(`</${listType}>`); result.push('<ul style="margin:8px 0; padding-right:24px;">'); inList=true; listType='ul'; }
                result.push(`<li>${content}</li>`);
            } else if(line.match(/^[0-9]+\.\s*(.*)/)) {
                let content = line.replace(/^[0-9]+\.\s*/, '');
                if(!inList || listType !== 'ol') { if(inList) result.push(`</${listType}>`); result.push('<ol style="margin:8px 0; padding-right:24px;">'); inList=true; listType='ol'; }
                result.push(`<li>${content}</li>`);
            } else {
                if(inList) { result.push(`</${listType}>`); inList=false; listType=''; }
                if(line.trim() === '') result.push('<br>');
                else result.push(`<p style="margin:0.5rem 0;">${line}</p>`);
            }
        }
        if(inList) result.push(`</${listType}>`);
        previewDiv.innerHTML = result.join('');
    }

    function createMemoListItem(memo, isSub = false) {
        const li = document.createElement('li');
        li.className = `list-item ${activeMemoId === memo.id ? 'active' : ''} ${isSub ? 'sub-note' : ''}`;
        li.innerHTML = `
            <span>📄 ${escapeHtml(memo.title.length > 25 ? memo.title.slice(0,25)+'...' : memo.title)}</span>
            <span class="item-actions">
                <button class="moveMemoToGroup" data-id="${memo.id}" title="انتقال به پوشه">📂</button>
            </span>
        `;
        li.addEventListener('click', (e) => {
            if(!e.target.closest('.item-actions')) selectMemoById(memo.id);
        });
        const moveBtn = li.querySelector('.moveMemoToGroup');
        if(moveBtn) {
            moveBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                const targetId = memo.id;
                const newGroupId = prompt("شناسه پوشه مقصد (برای بدون پوشه خالی بگذارید) : \nپوشه‌های موجود:\n"+database.groups.map(g=>`- ${g.name} (کد: ${g.id})`).join('\n'));
                if(newGroupId === "") updateMemoGroup(targetId, "");
                else if(database.groups.some(g=>g.id === newGroupId)) updateMemoGroup(targetId, newGroupId);
                else if(newGroupId) alert("پوشه نامعتبر");
            });
        }
        return li;
    }

    function updateMemoGroup(memoId, groupId) {
        const memo = database.memos.find(m => m.id === memoId);
        if(memo) { memo.groupId = groupId; memo.updatedAt = Date.now(); fullRender(); }
    }

    function selectMemoById(id) {
        activeMemoId = id;
        fullRender();
    }

    function renderSidebarLists() {
        const query = searchInput.value.toLowerCase();
        const sortType = sortSelect.value;

        let filteredMemos = database.memos.filter(m => 
            m.title.toLowerCase().includes(query) || m.content.toLowerCase().includes(query)
        );

        if(sortType === 'alpha') filteredMemos.sort((a,b) => a.title.localeCompare(b.title));
        else filteredMemos.sort((a,b) => (b.updatedAt || 0) - (a.updatedAt || 0));

        const pinned = filteredMemos.filter(m => m.pinned === true);
        const notPinned = filteredMemos.filter(m => !m.pinned);

        pinnedContainer.innerHTML = '';
        pinned.forEach(memo => pinnedContainer.appendChild(createMemoListItem(memo)));

        groupsContainer.innerHTML = '';
        database.groups.forEach(group => {
            const groupLi = document.createElement('li');
            groupLi.className = 'list-item';
            groupLi.style.flexDirection = 'column';
            groupLi.style.alignItems = 'stretch';
            groupLi.innerHTML = `
                <div style="display: flex; justify-content: space-between; width: 100%;">
                    <span>📁 <strong>${escapeHtml(group.name)}</strong></span>
                    <span class="category-controls">
                        <button class="addNoteInGroup" data-group="${group.id}" title="ایجاد یادداشت در این پوشه">➕</button>
                        <button class="renameGroupBtn" data-group="${group.id}" title="تغییر نام">✏️</button>
                        <button class="deleteGroupBtn" data-group="${group.id}" title="حذف پوشه">❌</button>
                    </span>
                </div>
            `;
            const subUl = document.createElement('ul');
            subUl.style.listStyle = 'none';
            subUl.style.paddingRight = '28px';
            const groupMemos = notPinned.filter(m => m.groupId === group.id);
            groupMemos.forEach(memo => subUl.appendChild(createMemoListItem(memo, true)));
            groupLi.appendChild(subUl);
            groupsContainer.appendChild(groupLi);
        });

        looseContainer.innerHTML = '';
        const orphanMemos = notPinned.filter(m => !m.groupId || m.groupId === "");
        orphanMemos.forEach(memo => looseContainer.appendChild(createMemoListItem(memo)));

        document.querySelectorAll('.addNoteInGroup').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const gid = btn.getAttribute('data-group');
                createNewMemoWithGroup(gid);
            });
        });
        document.querySelectorAll('.renameGroupBtn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const gid = btn.getAttribute('data-group');
                renameGroupById(gid);
            });
        });
        document.querySelectorAll('.deleteGroupBtn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const gid = btn.getAttribute('data-group');
                deleteGroupById(gid);
            });
        });
    }

    function populateGroupDropdown() {
        groupSelect.innerHTML = '<option value="">📂 بدون پوشه</option>';
        database.groups.forEach(g => {
            groupSelect.innerHTML += `<option value="${g.id}">📁 ${escapeHtml(g.name)}</option>`;
        });
        if(activeMemoId) {
            const current = database.memos.find(m => m.id === activeMemoId);
            if(current) groupSelect.value = current.groupId || "";
        }
    }

    function createNewMemoWithGroup(groupId = "") {
        const newId = Date.now() + Math.random().toString(36);
        const newMemoObj = {
            id: newId,
            title: "یادداشت جدید",
            content: "",
            groupId: groupId,
            pinned: false,
            updatedAt: Date.now()
        };
        database.memos.push(newMemoObj);
        activeMemoId = newId;
        fullRender();
    }

    function renameGroupById(groupId) {
        const grp = database.groups.find(g => g.id === groupId);
        if(grp) {
            const newName = prompt("نام جدید پوشه:", grp.name);
            if(newName && newName.trim()) { grp.name = newName.trim(); fullRender(); }
        }
    }

    function deleteGroupById(groupId) {
        if(confirm("حذف پوشه ➕ یادداشت‌های داخل آن بدون پوشه می‌شوند. ادامه؟")){
            database.groups = database.groups.filter(g => g.id !== groupId);
            database.memos.forEach(m => { if(m.groupId === groupId) m.groupId = ""; });
            fullRender();
        }
    }

    function togglePinCurrent() {
        if(activeMemoId) {
            const memo = database.memos.find(m => m.id === activeMemoId);
            if(memo) { memo.pinned = !memo.pinned; memo.updatedAt = Date.now(); fullRender(); }
        }
    }

    function deleteCurrentMemo() {
        if(!activeMemoId) return;
        if(confirm("یادداشت حذف شود؟")) {
            database.memos = database.memos.filter(m => m.id !== activeMemoId);
            if(database.memos.length === 0) {
                const fallbackId = Date.now().toString();
                database.memos.push({ id: fallbackId, title: "یادداشت پیش‌فرض", content: "", groupId: "", pinned: false, updatedAt: Date.now() });
                activeMemoId = fallbackId;
            } else activeMemoId = database.memos[0].id;
            fullRender();
        }
    }

    function updateCurrentMemoAuto() {
        if(activeMemoId) {
            const target = database.memos.find(m => m.id === activeMemoId);
            if(target) {
                target.title = titleField.value.trim() || "بدون عنوان";
                target.content = contentArea.value;
                target.groupId = groupSelect.value;
                target.updatedAt = Date.now();
                renderMarkdownPreview(contentArea.value);
                persistToLocal();
                renderSidebarLists();
                populateGroupDropdown();
            }
        }
    }

    function fullRender() {
        renderSidebarLists();
        populateGroupDropdown();
        if(activeMemoId && database.memos.find(m => m.id === activeMemoId)) {
            const active = database.memos.find(m => m.id === activeMemoId);
            titleField.value = active.title;
            contentArea.value = active.content;
            groupSelect.value = active.groupId || "";
            pinBtn.innerText = active.pinned ? "📌 رفع پین" : "📌 پین کردن";
            renderMarkdownPreview(active.content);
        } else if(database.memos.length > 0) {
            activeMemoId = database.memos[0].id;
            fullRender();
        }
        persistToLocal();
    }

    function createNewGroup() {
        const name = prompt("نام پوشه جدید:");
        if(name && name.trim()) {
            database.groups.push({ id: "grp_" + Date.now(), name: name.trim() });
            fullRender();
        }
    }

    function exportJson() {
        const dataStr = JSON.stringify(database, null, 2);
        const blob = new Blob([dataStr], {type: "application/json"});
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = "knowledge_base.json";
        a.click();
        URL.revokeObjectURL(a.href);
    }

    function importJson(file) {
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const imported = JSON.parse(ev.target.result);
                if(imported.memos && imported.groups !== undefined) {
                    database = imported;
                    if(!database.darkTheme) database.darkTheme = false;
                    if(database.memos.length) activeMemoId = database.memos[0].id;
                    else createNewMemoWithGroup();
                    fullRender();
                    alert("اطلاعات با موفقیت بازیابی شدند.");
                } else alert("فرمت فایل معتبر نیست.");
            } catch(e) { alert("خطا در تحلیل فایل"); }
        };
        reader.readAsText(file);
    }

    function insertSyntax(prefix, suffix = '') {
        const start = contentArea.selectionStart;
        const end = contentArea.selectionEnd;
        const selected = contentArea.value.substring(start, end);
        const newVal = contentArea.value.substring(0, start) + prefix + selected + suffix + contentArea.value.substring(end);
        contentArea.value = newVal;
        contentArea.focus();
        if(selected.length === 0) contentArea.selectionStart = contentArea.selectionEnd = start + prefix.length;
        else contentArea.selectionStart = start + prefix.length + selected.length + suffix.length;
        updateCurrentMemoAuto();
    }

    function applyHighlightWithColor() {
        const color = highlightColorPicker.value;
        insertSyntax(`==`, `:${color}==`);
    }

    // Event Listeners
    newMemo.addEventListener('click', () => createNewMemoWithGroup(""));
    newGroup.addEventListener('click', createNewGroup);
    pinBtn.addEventListener('click', togglePinCurrent);
    deleteMemoBtn.addEventListener('click', deleteCurrentMemo);
    titleField.addEventListener('input', updateCurrentMemoAuto);
    contentArea.addEventListener('input', updateCurrentMemoAuto);
    groupSelect.addEventListener('change', updateCurrentMemoAuto);
    searchInput.addEventListener('input', () => renderSidebarLists());
    sortSelect.addEventListener('change', () => renderSidebarLists());
    exportBtn.addEventListener('click', exportJson);
    importFileInput.addEventListener('change', (e) => { if(e.target.files[0]) importJson(e.target.files[0]); e.target.value=''; });
    darkToggle.addEventListener('click', () => { database.darkTheme = !database.darkTheme; if(database.darkTheme) document.body.setAttribute('data-theme','dark'); else document.body.removeAttribute('data-theme'); persistToLocal(); });
    insertHighlightBtn.addEventListener('click', applyHighlightWithColor);
    document.getElementById('boldAction').addEventListener('click', () => insertSyntax('**', '**'));
    document.getElementById('italicAction').addEventListener('click', () => insertSyntax('*', '*'));
    document.getElementById('underlineAction').addEventListener('click', () => insertSyntax('++', '++'));
    document.getElementById('heading1Action').addEventListener('click', () => insertSyntax('# ', ''));
    document.getElementById('heading2Action').addEventListener('click', () => insertSyntax('## ', ''));
    document.getElementById('heading3Action').addEventListener('click', () => insertSyntax('### ', ''));
    document.getElementById('bulletListBtn').addEventListener('click', () => insertSyntax('- ', ''));
    document.getElementById('numberListBtn').addEventListener('click', () => insertSyntax('1. ', ''));
    document.getElementById('linkBtn').addEventListener('click', () => insertSyntax('[متن لینک](', 'https://example.com)'));
    document.getElementById('inlineCodeBtn').addEventListener('click', () => insertSyntax('`', '`'));
    document.getElementById('codeBlockBtn').addEventListener('click', () => insertSyntax('```\n', '\n```'));

    loadFromStorage();
    if(!database.memos.length) createNewMemoWithGroup();
    if(!activeMemoId && database.memos.length) activeMemoId = database.memos[0].id;
    fullRender();
})();