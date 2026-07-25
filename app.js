document.addEventListener('DOMContentLoaded', () => {
    // Canvas Particle Effect
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    const particleCount = 45;

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.radius = Math.random() * 2.2 + 0.5;
            this.color = `rgba(168, 85, 247, ${Math.random() * 0.4 + 0.1})`;
            this.vx = (Math.random() - 0.5) * 0.5;
            this.vy = (Math.random() - 0.5) * 0.5;
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#a855f7';
            ctx.fill();
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;
        }
    }

    for (let i = 0; i < particleCount; i++) {
        particles.push(new Particle());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animate);
    }
    animate();

    // DOM Elements
    const ideaInput = document.getElementById('ideaInput');
    const saveBtn = document.getElementById('saveBtn');
    const likeBtn = document.getElementById('likeBtn');
    const likeCountSpan = document.getElementById('likeCount');
    const copyBtn = document.getElementById('copyBtn');
    const randomInspirationsBtn = document.getElementById('randomInspirationsBtn');
    const addTagBtn = document.getElementById('addTagBtn');
    const tagsContainer = document.querySelector('.tags-container');
    const toast = document.getElementById('toast');
    const toastMsg = document.getElementById('toastMsg');

    // New DOM Elements for View Ideas Modal
    const viewIdeasBtn = document.getElementById('viewIdeasBtn');
    const ideasCountBadge = document.getElementById('ideasCountBadge');
    const ideasModal = document.getElementById('ideasModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalSearchInput = document.getElementById('modalSearchInput');
    const ideasList = document.getElementById('ideasList');

    // Ideas Data Store
    let ideasHistory = [];
    try {
        ideasHistory = JSON.parse(localStorage.getItem('my_ideas_history')) || [];
    } catch (e) {
        ideasHistory = [];
    }

    // Legacy Migration & Initial Load
    const savedIdea = localStorage.getItem('my_first_idea');
    if (savedIdea) {
        ideaInput.value = savedIdea;
        // If legacy single idea exists but history is empty, import it
        if (ideasHistory.length === 0) {
            ideasHistory.push({
                id: Date.now(),
                text: savedIdea,
                tags: ['혁신', '첫걸음'],
                createdAt: new Date().toISOString()
            });
            saveIdeasHistory();
        }
    }

    updateIdeasBadge();

    // Helper: Save ideas history array to LocalStorage
    function saveIdeasHistory() {
        localStorage.setItem('my_ideas_history', JSON.stringify(ideasHistory));
        updateIdeasBadge();
    }

    // Helper: Update badge count
    function updateIdeasBadge() {
        if (ideasCountBadge) {
            ideasCountBadge.textContent = ideasHistory.length;
        }
    }

    // Load likes
    let likeCount = parseInt(localStorage.getItem('my_first_idea_likes') || '0', 10);
    likeCountSpan.textContent = likeCount;

    // Helper: Collect current tags from container
    function getCurrentTags() {
        const tagElements = tagsContainer.querySelectorAll('.tag');
        const tags = [];
        tagElements.forEach(el => {
            const tagText = el.textContent.replace('#', '').trim();
            if (tagText) tags.push(tagText);
        });
        return tags;
    }

    // Save functionality
    saveBtn.addEventListener('click', () => {
        const text = ideaInput.value.trim();
        if (!text) {
            showToast('아이디어 내용을 입력해주세요!', 'fa-triangle-exclamation', 'rgba(239, 68, 68, 0.9)');
            return;
        }

        const tags = getCurrentTags();
        const newIdea = {
            id: Date.now(),
            text: text,
            tags: tags,
            createdAt: new Date().toISOString()
        };

        // Add to history (unshift to keep newest first)
        ideasHistory.unshift(newIdea);
        saveIdeasHistory();
        localStorage.setItem('my_first_idea', text);

        showToast('아이디어가 목록에 등록되었습니다! ✨', 'fa-circle-check', 'rgba(16, 185, 129, 0.9)');
    });

    // Like functionality
    likeBtn.addEventListener('click', () => {
        likeBtn.classList.toggle('liked');
        const isLiked = likeBtn.classList.contains('liked');
        const heartIcon = likeBtn.querySelector('i');
        
        if (isLiked) {
            likeCount++;
            heartIcon.className = 'fa-solid fa-heart';
            showToast('이 아이디어를 응원합니다! ❤️', 'fa-heart', 'rgba(236, 72, 153, 0.9)');
        } else {
            likeCount--;
            heartIcon.className = 'fa-regular fa-heart';
        }
        likeCountSpan.textContent = likeCount;
        localStorage.setItem('my_first_idea_likes', likeCount.toString());
    });

    // Copy functionality (Main editor)
    copyBtn.addEventListener('click', async () => {
        const textToCopy = `[내 아이디어]\n${ideaInput.value || '내 아이디어'}`;
        try {
            await navigator.clipboard.writeText(textToCopy);
            showToast('클립보드에 복사되었습니다! 📋', 'fa-copy', 'rgba(99, 102, 241, 0.9)');
        } catch (err) {
            showToast('복사에 실패했습니다.', 'fa-xmark', 'rgba(239, 68, 68, 0.9)');
        }
    });

    // Random Inspirations Generator
    const inspirations = [
        "누구나 쉽고 재미있게 접근할 수 있는 일상의 작은 자동화 서비스",
        "서로의 꿈과 생각을 나눌 수 있는 익명 창작 커뮤니티",
        "지구를 위한 작고 매일 실천 가능한 친환경 챌린지 앱",
        "개인화된 맞춤형 데일리 동기부여 AI 에이전트",
        "내가 만든 작은 노하우를 세상과 공유하는 미니 템플릿 마켓"
    ];

    randomInspirationsBtn.addEventListener('click', () => {
        const randomIndex = Math.floor(Math.random() * inspirations.length);
        ideaInput.value = inspirations[randomIndex];
        showToast('새로운 영감이 들어왔습니다! 💡', 'fa-lightbulb', 'rgba(168, 85, 247, 0.9)');
    });

    // Add Tag
    addTagBtn.addEventListener('click', () => {
        const newTag = prompt('새로운 태그 이름을 입력하세요:');
        if (newTag && newTag.trim()) {
            const tagSpan = document.createElement('span');
            tagSpan.className = 'tag';
            tagSpan.textContent = `#${newTag.trim()}`;
            tagsContainer.insertBefore(tagSpan, addTagBtn);
            showToast('태그가 추가되었습니다.', 'fa-tag', 'rgba(168, 85, 247, 0.9)');
        }
    });

    // --- Modal & Idea Viewing Functionality ---
    function openModal() {
        ideasModal.classList.add('open');
        ideasModal.setAttribute('aria-hidden', 'false');
        modalSearchInput.value = '';
        renderIdeasList();
    }

    function closeModal() {
        ideasModal.classList.remove('open');
        ideasModal.setAttribute('aria-hidden', 'true');
    }

    viewIdeasBtn.addEventListener('click', openModal);
    closeModalBtn.addEventListener('click', closeModal);

    ideasModal.addEventListener('click', (e) => {
        if (e.target === ideasModal) {
            closeModal();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && ideasModal.classList.contains('open')) {
            closeModal();
        }
    });

    modalSearchInput.addEventListener('input', (e) => {
        renderIdeasList(e.target.value.trim().toLowerCase());
    });

    // Date Formatter Helper
    function formatDate(isoString) {
        if (!isoString) return '';
        const d = new Date(isoString);
        if (isNaN(d.getTime())) return '';
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        const hours = String(d.getHours()).padStart(2, '0');
        const minutes = String(d.getMinutes()).padStart(2, '0');
        return `${year}.${month}.${day} ${hours}:${minutes}`;
    }

    // Render Ideas List inside Modal
    function renderIdeasList(keyword = '') {
        ideasList.innerHTML = '';

        const filtered = ideasHistory.filter(item => {
            if (!keyword) return true;
            const textMatch = item.text && item.text.toLowerCase().includes(keyword);
            const tagMatch = item.tags && item.tags.some(t => t.toLowerCase().includes(keyword));
            return textMatch || tagMatch;
        });

        if (filtered.length === 0) {
            ideasList.innerHTML = `
                <div class="empty-ideas-state">
                    <i class="fa-solid fa-folder-open"></i>
                    <p>${keyword ? '검색 결과에 맞는 아이디어가 없습니다.' : '저장된 아이디어가 없습니다. 새로 작성해보세요!'}</p>
                </div>
            `;
            return;
        }

        filtered.forEach(item => {
            const card = document.createElement('div');
            card.className = 'idea-item-card';

            const tagsHtml = (item.tags || []).map(t => `<span class="tag">#${t}</span>`).join(' ');
            const formattedTime = formatDate(item.createdAt);

            card.innerHTML = `
                <div class="idea-item-header">
                    <div class="idea-date">
                        <i class="fa-regular fa-clock"></i> ${formattedTime || '기록됨'}
                    </div>
                    <div class="idea-item-actions">
                        <button class="btn-item-action load-btn" data-id="${item.id}" title="워크스페이스로 불러오기">
                            <i class="fa-solid fa-file-import"></i> 불러오기
                        </button>
                        <button class="btn-item-action copy-btn" data-id="${item.id}" title="내용 복사">
                            <i class="fa-regular fa-copy"></i> 복사
                        </button>
                        <button class="btn-item-action delete-action delete-btn" data-id="${item.id}" title="삭제">
                            <i class="fa-regular fa-trash-can"></i>
                        </button>
                    </div>
                </div>
                <div class="idea-item-content">${escapeHtml(item.text)}</div>
                ${tagsHtml ? `<div class="idea-item-tags">${tagsHtml}</div>` : ''}
            `;

            // Action: Load idea to workspace
            const loadBtn = card.querySelector('.load-btn');
            loadBtn.addEventListener('click', () => {
                ideaInput.value = item.text;
                closeModal();
                showToast('아이디어를 불러왔습니다! 📝', 'fa-file-import', 'rgba(168, 85, 247, 0.9)');
            });

            // Action: Copy idea content
            const copyItemBtn = card.querySelector('.copy-btn');
            copyItemBtn.addEventListener('click', async () => {
                try {
                    await navigator.clipboard.writeText(item.text);
                    showToast('아이디어 내용이 복사되었습니다! 📋', 'fa-copy', 'rgba(99, 102, 241, 0.9)');
                } catch (err) {
                    showToast('복사에 실패했습니다.', 'fa-xmark', 'rgba(239, 68, 68, 0.9)');
                }
            });

            // Action: Delete idea item
            const deleteBtn = card.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => {
                if (confirm('이 아이디어를 삭제하시겠습니까?')) {
                    ideasHistory = ideasHistory.filter(i => i.id !== item.id);
                    saveIdeasHistory();
                    renderIdeasList(modalSearchInput.value.trim().toLowerCase());
                    showToast('아이디어가 삭제되었습니다.', 'fa-trash-can', 'rgba(239, 68, 68, 0.9)');
                }
            });

            ideasList.appendChild(card);
        });
    }

    // HTML Escape Helper
    function escapeHtml(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    // Toast helper
    function showToast(message, iconClass, bgColor) {
        toastMsg.textContent = message;
        const icon = toast.querySelector('i');
        icon.className = `fa-solid ${iconClass}`;
        toast.style.background = bgColor || 'rgba(16, 185, 129, 0.9)';
        
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
});
