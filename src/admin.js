// ═══════════════════════════════════════════════════
//  Jakinsights Admin Controller
// ═══════════════════════════════════════════════════

// ── Local state ──────────────────────────────────
let siteConfig = {
  profile: {
    OwnerName: '',
    PageTitle: '',
    backgroundColor: '#04012B',
    cardBg: '#B7B7C4',
    CardtextColor: '#04012B',
    OwnerTextColor: '#ffffff',
    FontSize: '24px',
    FontWeight: '300',
    attachment: [{ server_media_path: '' }]
  },
  items: []
};

const DEFAULT_PASSWORD = 'admin123';

// ── DOM refs ──────────────────────────────────────
const loginContainer   = document.getElementById('login-container');
const dashboardContainer = document.getElementById('dashboard-container');
const loginForm        = document.getElementById('login-form');
const passwordInput    = document.getElementById('password-input');
const loginError       = document.getElementById('login-error');
const loginBtn         = document.getElementById('login-btn');

const tabProfileBtn    = document.getElementById('tab-profile-btn');
const tabCardsBtn      = document.getElementById('tab-cards-btn');
const tabGithubBtn     = document.getElementById('tab-github-btn');
const profileTab       = document.getElementById('profile-tab');
const cardsTab         = document.getElementById('cards-tab');
const githubTab        = document.getElementById('github-tab');
const cardsCount       = document.getElementById('cards-count');

const githubSyncEnable = document.getElementById('github-sync-enable');
const githubTokenInput = document.getElementById('github-token-input');
const githubRepoInput = document.getElementById('github-repo-input');
const githubBranchInput = document.getElementById('github-branch-input');

const ownerNameInput   = document.getElementById('owner-name-input');
const pageTitleInput   = document.getElementById('page-title-input');
const fontWeightSelect = document.getElementById('font-weight-select');
const fontSizeInput    = document.getElementById('font-size-input');

const bgColorPicker    = document.getElementById('bg-color-picker');
const bgColorText      = document.getElementById('bg-color-text');
const ownerColorPicker = document.getElementById('owner-color-picker');
const ownerColorText   = document.getElementById('owner-color-text');
const cardBgPicker     = document.getElementById('card-bg-picker');
const cardBgText       = document.getElementById('card-bg-text');
const cardTextPicker   = document.getElementById('card-text-picker');
const cardTextText     = document.getElementById('card-text-text');

const profileImageUpload   = document.getElementById('profile-image-upload');
const profileImageUrlInput = document.getElementById('profile-image-url-input');
const profileImgPreview    = document.getElementById('profile-img-preview');

const adminCardsList   = document.getElementById('admin-cards-list');
const addCardBtn       = document.getElementById('add-card-btn');
const cardModal        = document.getElementById('card-modal');
const cardForm         = document.getElementById('card-form');
const modalTitle       = document.getElementById('modal-title');
const modalCloseBtn    = document.getElementById('modal-close-btn');
const cardFormCancel   = document.getElementById('card-form-cancel');

const cardIndexInput       = document.getElementById('card-index-input');
const cardIdInput          = document.getElementById('card-id-input');
const cardTitleInput       = document.getElementById('card-title-input');
const cardLinkInput        = document.getElementById('card-link-input');
const cardDescriptionInput = document.getElementById('card-description-input');
const cardImageUpload      = document.getElementById('card-image-upload');
const cardImageUrlInput    = document.getElementById('card-image-url-input');
const cardThumbPreview     = document.getElementById('card-thumb-preview');
const removeCardImageBtn   = document.getElementById('remove-card-image-btn');

const saveBtn     = document.getElementById('save-btn');
const downloadBtn = document.getElementById('download-btn');
const logoutBtn   = document.getElementById('logout-btn');

const toast    = document.getElementById('toast');
const toastMsg = document.getElementById('toast-msg');
const toastIcon = document.getElementById('toast-icon');

// ── Toast helper ──────────────────────────────────
let toastTimer;
function showToast(msg, type = 'success') {
  toastMsg.textContent = msg;
  toast.className = `show ${type}`;
  if (type === 'success') {
    toastIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>`;
  } else {
    toastIcon.innerHTML = `<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>`;
  }
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = ''; }, 3500);
}

// ── Helpers ───────────────────────────────────────
function sanitizeHex(color, def = '#000000') {
  if (!color || typeof color !== 'string') return def;
  color = color.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
  if (/^#[0-9a-fA-F]{3}$/.test(color)) {
    return '#' + color[1]+color[1]+color[2]+color[2]+color[3]+color[3];
  }
  if (/^[0-9a-fA-F]{6}$/.test(color)) return '#' + color;
  return def;
}

function validImg(path, fallback = '') {
  if (!path || typeof path !== 'string' || path.trim() === '' || path.startsWith('Error:')) return fallback;
  return path;
}

function fileToBase64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.readAsDataURL(file);
    r.onload  = () => res(r.result);
    r.onerror = rej;
  });
}

// ── Auth ──────────────────────────────────────────
function checkAuth() {
  if (sessionStorage.getItem('isAdmin') === 'true') {
    loginContainer.style.display = 'none';
    dashboardContainer.classList.add('active');
    loadSiteConfig();
  } else {
    loginContainer.style.display = 'flex';
    dashboardContainer.classList.remove('active');
  }
}

loginForm.addEventListener('submit', e => {
  e.preventDefault();
  if (passwordInput.value === DEFAULT_PASSWORD) {
    sessionStorage.setItem('isAdmin', 'true');
    loginError.classList.remove('show');
    loginBtn.textContent = 'Signing in…';
    setTimeout(checkAuth, 400);
  } else {
    loginError.classList.add('show');
    passwordInput.value = '';
    passwordInput.focus();
  }
});

logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('isAdmin');
  location.reload();
});

// ── Load config ───────────────────────────────────
async function loadSiteConfig() {
  try {
    const r = await fetch('/site-data.json');
    if (!r.ok) throw new Error('not found');
    siteConfig = await r.json();
  } catch {
    const cached = localStorage.getItem('jakinsights_config');
    if (cached) {
      try { siteConfig = JSON.parse(cached); } catch { /* keep default */ }
    }
  }
  populateProfileForm();
  renderAdminCards();
  loadGitHubConfig();
}

// ── Populate form ─────────────────────────────────
function populateProfileForm() {
  const p = siteConfig.profile;
  ownerNameInput.value   = p.OwnerName   || '';
  pageTitleInput.value   = p.PageTitle   || '';
  fontWeightSelect.value = p.FontWeight  || '300';
  fontSizeInput.value    = p.FontSize    || '24px';

  const imgPath = p.attachment?.[0]?.server_media_path || '';
  const imgUrl  = validImg(imgPath, '/assets/images/profile.webp');
  profileImgPreview.src        = imgUrl;
  profileImageUrlInput.value   = imgPath.startsWith('Error:') ? '' : imgPath;

  const setColor = (picker, textEl, raw, def) => {
    const clean = sanitizeHex(raw, def);
    picker.value  = clean;
    textEl.value  = clean.toUpperCase();
  };
  setColor(bgColorPicker,    bgColorText,    p.backgroundColor, '#04012B');
  setColor(ownerColorPicker, ownerColorText, p.OwnerTextColor,  '#FFFFFF');
  setColor(cardBgPicker,     cardBgText,     p.cardBg,          '#B7B7C4');
  setColor(cardTextPicker,   cardTextText,   p.CardtextColor,   '#04012B');
}

// ── Color pair sync ───────────────────────────────
function syncColor(picker, textEl) {
  picker.addEventListener('input', () => { textEl.value = picker.value.toUpperCase(); });
  textEl.addEventListener('change', () => {
    const clean = sanitizeHex(textEl.value, picker.value);
    picker.value = clean;
    textEl.value = clean.toUpperCase();
  });
}
syncColor(bgColorPicker,    bgColorText);
syncColor(ownerColorPicker, ownerColorText);
syncColor(cardBgPicker,     cardBgText);
syncColor(cardTextPicker,   cardTextText);

// ── Profile image uploads ─────────────────────────
profileImageUrlInput.addEventListener('change', () => {
  const url = profileImageUrlInput.value.trim();
  profileImgPreview.src = url || '/assets/images/profile.webp';
});
profileImageUpload.addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const b64 = await fileToBase64(file);
    profileImgPreview.src      = b64;
    profileImageUrlInput.value = b64;
  } catch { showToast('Failed to read image file', 'error'); }
});

// ── Card image thumb preview helper ──────────────
function setCardThumb(url) {
  cardThumbPreview.innerHTML = url
    ? `<img src="${url}" style="width:100%;height:100%;object-fit:cover;">`
    : `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01"/></svg>`;
  removeCardImageBtn.style.display = url ? 'flex' : 'none';
}

cardImageUrlInput.addEventListener('change', () => setCardThumb(validImg(cardImageUrlInput.value.trim())));
cardImageUpload.addEventListener('change', async e => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const b64 = await fileToBase64(file);
    cardImageUrlInput.value = b64;
    setCardThumb(b64);
  } catch { showToast('Failed to read image', 'error'); }
});
removeCardImageBtn.addEventListener('click', () => {
  cardImageUrlInput.value = '';
  cardImageUpload.value   = '';
  setCardThumb('');
});

// ── Render cards in admin ─────────────────────────
function renderAdminCards() {
  cardsCount.textContent = siteConfig.items.length;
  adminCardsList.innerHTML = '';

  if (!siteConfig.items.length) {
    adminCardsList.innerHTML = `
      <div class="empty-state">
        <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg>
        <p>No link cards yet</p>
        <span>Click "Add Card" to get started.</span>
      </div>`;
    return;
  }

  siteConfig.items.forEach((item, i) => {
    const path   = item.attachment?.[0]?.server_media_path || '';
    const imgUrl = validImg(path, '');
    const thumb  = imgUrl
      ? `<img src="${imgUrl}" style="width:100%;height:100%;object-fit:cover;">`
      : `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"/></svg>`;

    const el = document.createElement('div');
    el.className = 'card-item';
    el.innerHTML = `
      <div class="card-item-header">
        <div class="card-thumb">${thumb}</div>
        <div class="card-info">
          <div class="card-title" title="${item.Title||''}">${item.Title || 'Untitled'}</div>
          <div class="card-link" title="${item.Link||''}">${item.Link || '—'}</div>
          ${item.DescriptionText ? `<div class="card-desc" style="margin-top:6px;">${item.DescriptionText}</div>` : ''}
        </div>
      </div>
      <div class="card-item-footer">
        <div class="card-reorder">
          <button class="btn-icon" onclick="moveCard(${i},-1)" title="Move Up" ${i===0?'disabled':''}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 15l7-7 7 7"/></svg>
          </button>
          <button class="btn-icon" onclick="moveCard(${i},1)" title="Move Down" ${i===siteConfig.items.length-1?'disabled':''}>
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/></svg>
          </button>
        </div>
        <div class="card-actions">
          <button class="btn-edit" onclick="editCard(${i})">Edit</button>
          <button class="btn-delete" onclick="deleteCard(${i})">Delete</button>
        </div>
      </div>`;
    adminCardsList.appendChild(el);
  });
}

// ── Card CRUD ─────────────────────────────────────
window.deleteCard = i => {
  if (!confirm(`Delete "${siteConfig.items[i].Title}"?`)) return;
  siteConfig.items.splice(i, 1);
  renderAdminCards();
  showToast('Card deleted');
};

window.moveCard = (i, dir) => {
  const t = i + dir;
  if (t < 0 || t >= siteConfig.items.length) return;
  [siteConfig.items[i], siteConfig.items[t]] = [siteConfig.items[t], siteConfig.items[i]];
  renderAdminCards();
};

window.editCard = i => {
  const item = siteConfig.items[i];
  modalTitle.textContent      = 'Edit Link Card';
  cardIndexInput.value        = i;
  cardIdInput.value           = item.id || '';
  cardTitleInput.value        = item.Title || '';
  cardLinkInput.value         = item.Link  || '';
  cardDescriptionInput.value  = item.DescriptionText || '';
  const path = item.attachment?.[0]?.server_media_path || '';
  cardImageUrlInput.value = path.startsWith('Error:') ? '' : path;
  setCardThumb(validImg(path, ''));
  openModal();
};

addCardBtn.addEventListener('click', () => {
  modalTitle.textContent     = 'Add Link Card';
  cardIndexInput.value       = '';
  cardIdInput.value          = 'card_' + Date.now();
  cardTitleInput.value       = '';
  cardLinkInput.value        = '';
  cardDescriptionInput.value = '';
  cardImageUrlInput.value    = '';
  cardImageUpload.value      = '';
  setCardThumb('');
  openModal();
});

cardForm.addEventListener('submit', e => {
  e.preventDefault();
  const data = {
    id:             cardIdInput.value,
    Title:          cardTitleInput.value.trim(),
    Link:           cardLinkInput.value.trim(),
    DescriptionText: cardDescriptionInput.value.trim(),
    attachment:     [{ server_media_path: cardImageUrlInput.value.trim() }]
  };
  const idx = cardIndexInput.value;
  if (idx === '') {
    siteConfig.items.push(data);
    showToast('Card added successfully');
  } else {
    siteConfig.items[parseInt(idx)] = data;
    showToast('Card updated successfully');
  }
  closeModal();
  renderAdminCards();
});

// ── Modal ─────────────────────────────────────────
function openModal()  { cardModal.classList.add('show'); }
function closeModal() { cardModal.classList.remove('show'); }
modalCloseBtn.addEventListener('click', closeModal);
cardFormCancel.addEventListener('click', closeModal);
cardModal.addEventListener('click', e => { if (e.target === cardModal) closeModal(); });

// ── Tab switching ─────────────────────────────────
tabProfileBtn.addEventListener('click', () => {
  profileTab.style.display = 'block';
  cardsTab.style.display   = 'none';
  githubTab.style.display  = 'none';
  tabProfileBtn.classList.add('active');
  tabCardsBtn.classList.remove('active');
  tabGithubBtn.classList.remove('active');
});
tabCardsBtn.addEventListener('click', () => {
  cardsTab.style.display   = 'block';
  profileTab.style.display = 'none';
  githubTab.style.display  = 'none';
  tabCardsBtn.classList.add('active');
  tabProfileBtn.classList.remove('active');
  tabGithubBtn.classList.remove('active');
});
tabGithubBtn.addEventListener('click', () => {
  githubTab.style.display  = 'block';
  profileTab.style.display = 'none';
  cardsTab.style.display   = 'none';
  tabGithubBtn.classList.add('active');
  tabProfileBtn.classList.remove('active');
  tabCardsBtn.classList.remove('active');
});

// ── GitHub Sync Config Helpers ────────────────────
function loadGitHubConfig() {
  githubSyncEnable.checked = localStorage.getItem('github_sync_enable') === 'true';
  githubTokenInput.value   = localStorage.getItem('github_token') || '';
  githubRepoInput.value    = localStorage.getItem('github_repo') || 'SomasundarSivakumar/link';
  githubBranchInput.value  = localStorage.getItem('github_branch') || 'main';
}

function saveGitHubConfig() {
  localStorage.setItem('github_sync_enable', githubSyncEnable.checked);
  localStorage.setItem('github_token', githubTokenInput.value.trim());
  localStorage.setItem('github_repo', githubRepoInput.value.trim());
  localStorage.setItem('github_branch', githubBranchInput.value.trim() || 'main');
}

githubSyncEnable.addEventListener('change', saveGitHubConfig);
githubTokenInput.addEventListener('input',  saveGitHubConfig);
githubRepoInput.addEventListener('input',   saveGitHubConfig);
githubBranchInput.addEventListener('input', saveGitHubConfig);

// ── Collect profile from form ─────────────────────
function collectProfile() {
  siteConfig.profile.OwnerName       = ownerNameInput.value.trim();
  siteConfig.profile.PageTitle       = pageTitleInput.value.trim();
  siteConfig.profile.FontWeight      = fontWeightSelect.value;
  siteConfig.profile.FontSize        = fontSizeInput.value.trim();
  siteConfig.profile.backgroundColor = bgColorText.value.trim();
  siteConfig.profile.OwnerTextColor  = ownerColorText.value.trim();
  siteConfig.profile.cardBg          = cardBgText.value.trim();
  siteConfig.profile.CardtextColor   = cardTextText.value.trim();
  siteConfig.profile.attachment      = [{ server_media_path: profileImageUrlInput.value.trim() }];
}

// ── Save ──────────────────────────────────────────
saveBtn.addEventListener('click', async () => {
  collectProfile();
  saveBtn.disabled = true;
  const orig = saveBtn.innerHTML;
  saveBtn.innerHTML = `<svg style="width:14px;height:14px;animation:spin 0.8s linear infinite" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg> Saving…`;

  // If live sync is enabled, commit to GitHub
  if (githubSyncEnable && githubSyncEnable.checked) {
    const token = githubTokenInput.value.trim();
    const repo = githubRepoInput.value.trim();
    const branch = githubBranchInput.value.trim() || 'main';

    if (!token || !repo) {
      showToast('Set GitHub Token & Repo in GitHub Sync tab', 'error');
      saveBtn.disabled = false;
      saveBtn.innerHTML = orig;
      return;
    }

    try {
      const url = `https://api.github.com/repos/${repo}/contents/public/site-data.json`;
      
      // Step 1: Get the current file's SHA (required by GitHub API to update an existing file)
      let sha = null;
      try {
        const getRes = await fetch(url, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/vnd.github.v3+json'
          }
        });
        if (getRes.ok) {
          const fileData = await getRes.json();
          sha = fileData.sha;
        } else if (getRes.status !== 404) {
          throw new Error(`Failed to access file info (Status ${getRes.status})`);
        }
      } catch (err) {
        throw new Error(`Could not access repository: ${err.message}`);
      }

      // Step 2: Commit the new content
      const jsonContent = JSON.stringify(siteConfig, null, 2);
      const base64Content = btoa(unescape(encodeURIComponent(jsonContent)));

      const putRes = await fetch(url, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
          'Accept': 'application/vnd.github.v3+json'
        },
        body: JSON.stringify({
          message: 'chore: update site-data.json from live admin panel',
          content: base64Content,
          sha: sha || undefined,
          branch: branch
        })
      });

      if (!putRes.ok) {
        const errData = await putRes.json();
        throw new Error(errData.message || `Git commit request failed (Status ${putRes.status})`);
      }

      showToast('Changes pushed to GitHub successfully! ✓');
      localStorage.setItem('jakinsights_config', JSON.stringify(siteConfig));
    } catch (err) {
      console.error(err);
      showToast(`GitHub Sync Error: ${err.message}`, 'error');
    } finally {
      saveBtn.disabled = false;
      saveBtn.innerHTML = orig;
    }
    return;
  }

  // Fallback to local save-data endpoint (dev server)
  try {
    const res = await fetch('/api/save-data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(siteConfig)
    });
    if (res.ok) {
      showToast('Changes saved to site-data.json ✓');
    } else {
      throw new Error('server error');
    }
  } catch {
    localStorage.setItem('jakinsights_config', JSON.stringify(siteConfig));
    showToast('Saved to browser storage (dev server offline)', 'error');
  } finally {
    saveBtn.disabled  = false;
    saveBtn.innerHTML = orig;
  }
});

// ── Download ──────────────────────────────────────
downloadBtn.addEventListener('click', () => {
  collectProfile();
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(siteConfig, null, 2));
  const a = document.createElement('a');
  a.href     = dataStr;
  a.download = 'site-data.json';
  a.click();
  showToast('site-data.json downloaded');
});

// ── Spin keyframe for save button ─────────────────
const styleEl = document.createElement('style');
styleEl.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleEl);

// ── Mobile Sidebar and Header Logic ───────────────
document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('.sidebar');
  const sidebarToggle = document.getElementById('sidebar-toggle');
  const sidebarClose = document.getElementById('sidebar-close');
  const sidebarOverlay = document.getElementById('sidebar-overlay');
  const mobileSaveBtn = document.getElementById('mobile-save-btn');

  if (sidebarToggle && sidebar && sidebarOverlay) {
    sidebarToggle.addEventListener('click', () => {
      sidebar.classList.add('open');
      sidebarOverlay.classList.add('active');
    });
  }

  const closeSidebar = () => {
    if (sidebar) sidebar.classList.remove('open');
    if (sidebarOverlay) sidebarOverlay.classList.remove('active');
  };

  if (sidebarClose) sidebarClose.addEventListener('click', closeSidebar);
  if (sidebarOverlay) sidebarOverlay.addEventListener('click', closeSidebar);

  // Close sidebar when clicking a nav item (tab selector) on mobile
  document.querySelectorAll('.sidebar .nav-item').forEach(item => {
    item.addEventListener('click', closeSidebar);
  });

  // Link mobile save button to main save button
  if (mobileSaveBtn) {
    mobileSaveBtn.addEventListener('click', () => {
      saveBtn.click();
    });
  }
});

// ── Boot ──────────────────────────────────────────
document.addEventListener('DOMContentLoaded', checkAuth);
