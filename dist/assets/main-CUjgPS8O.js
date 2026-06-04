import"./modulepreload-polyfill-B5Qt9EMX.js";function k(o,r){return!o||typeof o!="string"||o.trim()===""||o.startsWith("Error:")?r:o}window.clickTitle=function(o){o&&window.open(o,"_blank")};async function L(){var m,g;const o=document.getElementById("loader"),r=document.getElementById("app");try{let e,l;try{const t=await fetch("/site-data.json");if(t.ok){const n=await t.json();e=n.profile,l=n.items,console.log("[jakinsights] Loaded from /site-data.json")}else throw new Error("not found")}catch{const t=localStorage.getItem("jakinsights_config");if(t)try{const n=JSON.parse(t);e=n.profile,l=n.items,console.log("[jakinsights] Loaded from localStorage")}catch{}}if(!e||!l)throw new Error("No configuration found. Place site-data.json in the /public folder.");document.documentElement.style.setProperty("--body-bg",e.backgroundColor||"#fff"),document.documentElement.style.setProperty("--owner-text-color",e.OwnerTextColor||"#000"),document.documentElement.style.setProperty("--card-bg",e.cardBg||"#BEBEBE"),document.documentElement.style.setProperty("--card-text",e.CardtextColor||"#000");const p=k((g=(m=e.attachment)==null?void 0:m[0])==null?void 0:g.server_media_path,"/assets/images/profile.webp");document.getElementById("desktop-profile-img").src=p,document.getElementById("mobile-profile-img").src=p;const f=document.getElementById("desktop-owner-name"),u=document.getElementById("mobile-owner-name"),a=document.getElementById("desktop-page-title"),c=document.getElementById("mobile-page-title");f.textContent=e.OwnerName||"",u.textContent=e.OwnerName||"",a.textContent=e.PageTitle||"",c.textContent=e.PageTitle||"",e.FontWeight&&(f.style.fontWeight=e.FontWeight,u.style.fontWeight=e.FontWeight,a.style.fontWeight=e.FontWeight,c.style.fontWeight=e.FontWeight),e.FontSize&&(a.style.fontSize=e.FontSize,c.style.fontSize=e.FontSize);const h=document.getElementById("cards-grid");h.innerHTML="",l.forEach(t=>{var w,b;const n=document.createElement("div");n.className="card-item shadow-3xl rounded group/edit overflow-hidden relative flex justify-between items-stretch w-full md:w-[calc(50%_-_10px)] lg:w-[calc(33.33%_-_15px)] xl:w-[calc(25%_-_15px)] h-[80px] md:h-[100px] cursor-pointer";const y=(b=(w=t.attachment)==null?void 0:w[0])==null?void 0:b.server_media_path,d=y?k(y,""):"";let x="";d&&(x=`<div class="w-[50px] justify-center h-[50px] overflow-hidden flex-shrink-0" style="min-width:0">
            <img src="${d}" style="width:100%;height:100%;object-fit:cotain;display:block;" alt="${t.Title||""}">
          </div>`);const B=d?"flex-1 min-w-0":"w-full";let v="";if(t.DescriptionText&&(v=`
          <div class="group/icon absolute inset-0 pointer-events-none">
            <div class="absolute bottom-2 right-1 cursor-pointer pointer-events-auto md:group-hover/edit:flex md:hidden z-20 description-toggle">
              <svg xmlns="http://www.w3.org/2000/svg" width="1em" height="1.5em" viewBox="0 0 24 24">
                <path fill="none" stroke="#04012B" stroke-linejoin="round" stroke-width="3.75" d="M12 12h.01v.01H12zm0-7h.01v.01H12zm0 14h.01v.01H12z"/>
              </svg>
            </div>
            <div class="absolute overflow-y-scroll scroll top-0 left-0 pointer-events-auto group-hover/icon:translate-y-0 ease-in-out transition-all duration-500 translate-y-full w-full bg-[#ecf0f1] h-full z-10 description-overlay">
              <div class="py-2 pl-5 text-sm text-[#04012B]">
                <div class="text-lg font-medium">Description</div>
                <div class="text-sm">${t.DescriptionText}</div>
              </div>
            </div>
          </div>`),n.innerHTML=`
        <a href="javascript:void(0)" onclick="clickTitle('${(t.Link||"").replace(/'/g,"\\'")}')"
           title="${t.Title||""}"
           class="w-full h-full flex items-center z-0 no-underline" style="text-decoration:none;">
          ${x}
          <p class="text-xs md:text-base px-3 text-center font-medium ${B} truncate">${t.Title||""}</p>
        </a>
        ${v}`,t.DescriptionText){const E=n.querySelector(".description-toggle"),i=n.querySelector(".description-overlay");E&&i&&(E.addEventListener("click",s=>{s.stopPropagation(),s.preventDefault(),i.classList.toggle("translate-y-full"),i.classList.toggle("translate-y-0")}),i.addEventListener("click",s=>{s.stopPropagation(),i.classList.add("translate-y-full"),i.classList.remove("translate-y-0")}))}h.appendChild(n)}),o.classList.add("hidden"),r.classList.remove("hidden")}catch(e){console.error("[jakinsights] Error:",e),o.innerHTML=`
      <div class="text-center text-red-400 p-5 bg-[#04012B] h-screen flex flex-col justify-center items-center">
        <p class="text-xl font-bold">Failed to load content.</p>
        <p class="text-sm mt-2 text-gray-300 max-w-md">${e.message}</p>
        <button onclick="location.reload()" class="mt-6 px-4 py-2 bg-white text-[#04012B] rounded hover:bg-gray-200 transition-colors font-medium">Retry</button>
      </div>`}}document.addEventListener("DOMContentLoaded",L);
