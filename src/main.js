// Helper to validate image URLs
function getValidImageUrl(path, fallback) {
  if (!path || typeof path !== 'string' || path.trim() === '' || path.startsWith('Error:')) {
    return fallback;
  }
  return path;
}

// Open links in new tab
window.clickTitle = function (link) {
  if (link) window.open(link, '_blank');
};

async function init() {
  const loader = document.getElementById('loader');
  const app = document.getElementById('app');

  try {
    let profile, items;

    // 1. Try local site-data.json first
    try {
      const localRes = await fetch('/site-data.json');
      if (localRes.ok) {
        const localData = await localRes.json();
        profile = localData.profile;
        items = localData.items;
        console.log('[jakinsights] Loaded from /site-data.json');
      } else {
        throw new Error('not found');
      }
    } catch {
      // 2. Fallback: try localStorage (set by admin panel)
      const cached = localStorage.getItem('jakinsights_config');
      if (cached) {
        try {
          const data = JSON.parse(cached);
          profile = data.profile;
          items = data.items;
          console.log('[jakinsights] Loaded from localStorage');
        } catch { /* ignore */ }
      }
    }

    if (!profile || !items) {
      throw new Error('No configuration found. Place site-data.json in the /public folder.');
    }

    // Apply CSS variables from profile
    document.documentElement.style.setProperty('--body-bg', profile.backgroundColor || '#fff');
    document.documentElement.style.setProperty('--owner-text-color', profile.OwnerTextColor || '#000');
    document.documentElement.style.setProperty('--card-bg', profile.cardBg || '#BEBEBE');
    document.documentElement.style.setProperty('--card-text', profile.CardtextColor || '#000');

    // Profile image
    const profileImgUrl = getValidImageUrl(
      profile.attachment?.[0]?.server_media_path,
      '/assets/images/profile.webp'
    );

    // Populate header elements
    document.getElementById('desktop-profile-img').src = profileImgUrl;
    document.getElementById('mobile-profile-img').src = profileImgUrl;

    const desktopOwnerName = document.getElementById('desktop-owner-name');
    const mobileOwnerName = document.getElementById('mobile-owner-name');
    const desktopPageTitle = document.getElementById('desktop-page-title');
    const mobilePageTitle = document.getElementById('mobile-page-title');

    desktopOwnerName.textContent = profile.OwnerName || '';
    mobileOwnerName.textContent = profile.OwnerName || '';
    desktopPageTitle.textContent = profile.PageTitle || '';
    mobilePageTitle.textContent = profile.PageTitle || '';

    if (profile.FontWeight) {
      desktopOwnerName.style.fontWeight = profile.FontWeight;
      mobileOwnerName.style.fontWeight = profile.FontWeight;
      desktopPageTitle.style.fontWeight = profile.FontWeight;
      mobilePageTitle.style.fontWeight = profile.FontWeight;
    }
    if (profile.FontSize) {
      desktopPageTitle.style.fontSize = profile.FontSize;
      mobilePageTitle.style.fontSize = profile.FontSize;
    }

    // Render cards
    const cardsGrid = document.getElementById('cards-grid');
    cardsGrid.innerHTML = '';

    items.forEach(item => {
      const cardEl = document.createElement('div');
      cardEl.className = 'card-item shadow-3xl rounded group/edit overflow-hidden relative flex justify-between items-stretch w-full md:w-[calc(50%_-_10px)] lg:w-[calc(33.33%_-_15px)] xl:w-[calc(25%_-_15px)] h-[80px] md:h-[100px] cursor-pointer';

      const hasImage = item.attachment?.[0]?.server_media_path;
      const cardImgUrl = hasImage ? getValidImageUrl(hasImage, '') : '';

      let imgHtml = '';
      if (cardImgUrl) {
        imgHtml = `<div class="w-[50px] justify-center h-[50px] overflow-hidden flex-shrink-0" style="min-width:0">
            <img src="${cardImgUrl}" style="width:100%;height:100%;object-fit:cotain;display:block;" alt="${item.Title || ''}">
          </div>`;
      }

      const pWidthClass = cardImgUrl ? 'flex-1 min-w-0' : 'w-full';

      let descHtml = '';
      if (item.DescriptionText) {
        descHtml = `
          <div class="group/icon absolute inset-0 pointer-events-none">
            <div class="absolute bottom-2 right-1 cursor-pointer pointer-events-auto md:group-hover/edit:flex md:hidden z-20 description-toggle">
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1.5em" viewBox="0 0 24 24">
                <path fill="none" stroke="#04012B" stroke-linejoin="round" stroke-width="3.75" d="M12 12h.01v.01H12zm0-7h.01v.01H12zm0 14h.01v.01H12z"/>
              </svg>
            </div>
            <div class="absolute overflow-y-scroll scroll top-0 left-0 pointer-events-auto group-hover/icon:translate-y-0 ease-in-out transition-all duration-500 translate-y-full w-full bg-[#ecf0f1] h-full z-10 description-overlay">
              <div class="py-2 pl-5 text-sm text-[#04012B]">
                <div class="text-lg font-medium">Description</div>
                <div class="text-sm">${item.DescriptionText}</div>
              </div>
            </div>
          </div>`;
      }

      cardEl.innerHTML = `
        <a href="javascript:void(0)" onclick="clickTitle('${(item.Link || '').replace(/'/g, "\\'")}')"
           title="${item.Title || ''}"
           class="w-full h-full flex items-center z-0 no-underline" style="text-decoration:none;">
          ${imgHtml}
          <p class="text-xs md:text-base px-3 text-center font-medium ${pWidthClass} truncate">${item.Title || ''}</p>
        </a>
        ${descHtml}`;

      // Mobile description toggle
      if (item.DescriptionText) {
        const toggleBtn = cardEl.querySelector('.description-toggle');
        const overlay = cardEl.querySelector('.description-overlay');
        if (toggleBtn && overlay) {
          toggleBtn.addEventListener('click', e => {
            e.stopPropagation(); e.preventDefault();
            overlay.classList.toggle('translate-y-full');
            overlay.classList.toggle('translate-y-0');
          });
          overlay.addEventListener('click', e => {
            e.stopPropagation();
            overlay.classList.add('translate-y-full');
            overlay.classList.remove('translate-y-0');
          });
        }
      }

      cardsGrid.appendChild(cardEl);
    });

    // Show page
    loader.classList.add('hidden');
    app.classList.remove('hidden');

  } catch (err) {
    console.error('[jakinsights] Error:', err);
    loader.innerHTML = `
      <div class="text-center text-red-400 p-5 bg-[#04012B] h-screen flex flex-col justify-center items-center">
        <p class="text-xl font-bold">Failed to load content.</p>
        <p class="text-sm mt-2 text-gray-300 max-w-md">${err.message}</p>
        <button onclick="location.reload()" class="mt-6 px-4 py-2 bg-white text-[#04012B] rounded hover:bg-gray-200 transition-colors font-medium">Retry</button>
      </div>`;
  }
}

document.addEventListener('DOMContentLoaded', init);
