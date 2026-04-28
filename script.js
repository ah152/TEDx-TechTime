    const db = new Dexie("TechTimeDB");
    db.version(1).stores({ leads: "++id, name, phone, timestamp" });

    async function saveLead(name, phone) {
        await db.leads.add({ name, phone, timestamp: new Date().toLocaleString('ar-IQ') });
        await loadAdminData();
    }
    
    async function loadAdminData() {
        const leads = await db.leads.toArray();
        const tbody = document.getElementById("adminTableBody");
        const countSpan = document.getElementById("adminCount");
        if(countSpan) countSpan.innerText = ` (${leads.length})`;
        if(tbody) {
            tbody.innerHTML = "";
            leads.forEach((lead, idx) => {
                const row = tbody.insertRow();
                row.insertCell(0).innerText = idx + 1;
                row.insertCell(1).innerText = lead.name;
                row.insertCell(2).innerText = lead.phone;
                row.insertCell(3).innerText = lead.timestamp;
            });
        }
        return leads;
    }
    
    async function exportToExcel() {
        const leads = await db.leads.toArray();
        if(leads.length === 0) return alert("لا توجد بيانات لتصديرها بعد!");
        const exportData = leads.map((lead, idx) => ({ "المسلسل": idx+1, "الاسم الكامل": lead.name, "رقم الهاتف": lead.phone, "تاريخ التسجيل": lead.timestamp }));
        const ws = XLSX.utils.json_to_sheet(exportData);
        ws['!cols'] = [{wch:8},{wch:25},{wch:20},{wch:25}];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "TechTime_Leads");
        XLSX.writeFile(wb, `TechTime_Leads_${new Date().toISOString().slice(0,19).replace(/:/g, '-')}.xlsx`);
        const toast = document.getElementById("toastMsg");
        toast.innerText = "✓ تم تصدير البيانات بنجاح!";
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2000);
    }

    const adminPanel = document.getElementById("adminPanel");
    adminPanel.style.display = "none";
    
    document.addEventListener('keydown', (e) => {
        if (e.altKey && e.shiftKey && e.key === 'A') {
            e.preventDefault();
            if(adminPanel.style.display === "none" || adminPanel.style.display === "") {
                adminPanel.style.display = "block";
                loadAdminData();
                const toast = document.getElementById("toastMsg");
                toast.innerText = "🔐 لوحة المسؤول ظاهرة الآن";
                toast.classList.add("show");
                setTimeout(() => toast.classList.remove("show"), 1500);
            } else {
                adminPanel.style.display = "none";
                const toast = document.getElementById("toastMsg");
                toast.innerText = "🔒 تم إخفاء لوحة المسؤول";
                toast.classList.add("show");
                setTimeout(() => toast.classList.remove("show"), 1500);
            }
        }
    });

    document.getElementById("exportExcelBtn").addEventListener("click", exportToExcel);
    
    const infoModal = document.getElementById("infoModal");
    const discountModal = document.getElementById("discountModal");
    const heroBtn = document.getElementById("heroCtaBtn");
    const closeInfoBtn = document.getElementById("closeInfoModalBtn");
    const closeDiscountBtn = document.getElementById("closeDiscountModalBtn");
    const closeDiscountOk = document.getElementById("closeDiscountOkBtn");
    const copyDiscountBtn = document.getElementById("copyDiscountBtn");
    
    function showModal(modal) { if(modal) modal.style.display = "flex"; }
    function hideModal(modal) { if(modal) modal.style.display = "none"; }
    
    heroBtn.addEventListener("click", () => showModal(infoModal));
    closeInfoBtn.addEventListener("click", () => hideModal(infoModal));
    
    function closeAllModals() { hideModal(discountModal); hideModal(infoModal); }
    closeDiscountBtn.addEventListener("click", closeAllModals);
    closeDiscountOk.addEventListener("click", closeAllModals);
    
    if(copyDiscountBtn) {
        copyDiscountBtn.addEventListener("click", function() {
            const discountCode = document.getElementById("discountCode").innerText;
            navigator.clipboard.writeText(discountCode).then(() => {
                const toast = document.getElementById("toastMsg");
                toast.innerText = "✓ تم نسخ الكود: " + discountCode;
                toast.classList.add("show");
                setTimeout(() => toast.classList.remove("show"), 2000);
            }).catch(() => {
                alert("حدث خطأ في نسخ الكود، يمكنك نسخه يدوياً");
            });
        });
    }
    
    window.addEventListener("click", (e) => { 
        if(e.target === infoModal) hideModal(infoModal); 
        if(e.target === discountModal) hideModal(discountModal); 
        if(e.target === document.getElementById("websiteModal")) { 
            document.getElementById("websiteModal").style.display = "none"; 
            previewIframe.src = "about:blank"; 
        } 
    });
    
    const viewOffersBtn = document.getElementById("viewOffersBtn");
    const modalPreview = document.getElementById("websiteModal");
    const previewIframe = document.getElementById("previewIframe");
    const pdfUrl = "tech time offers no price for posting in social  media.pdf";
    
    if(viewOffersBtn) {
        viewOffersBtn.addEventListener("click", function(e) {
            e.preventDefault();
            if(window.innerWidth <= 800) {
                window.open(pdfUrl, '_blank');
            } else {
                previewIframe.src = pdfUrl;
                modalPreview.style.display = "flex";
            }
        });
    }

    window.addEventListener('message', function(event) {
        if(event.origin === "https://docs.google.com") {
            console.log("تم إرسال النموذج!");
            hideModal(infoModal);
            showModal(discountModal);
            
            const toast = document.getElementById("toastMsg");
            toast.innerText = "✓ تم إرسال بياناتك بنجاح! مبروك حصلت على 20% خصم";
            toast.classList.add("show");
            setTimeout(() => toast.classList.remove("show"), 3000);
        }
    });
    
    const formIframe = document.querySelector('#infoModal iframe');
    let lastUrl = null;
    
    if(formIframe) {
        setInterval(function() {
            try {
                const currentUrl = formIframe.contentWindow.location.href;
                if(lastUrl && lastUrl !== currentUrl && currentUrl.includes("thankyou")) {
                    hideModal(infoModal);
                    showModal(discountModal);
                }
                lastUrl = currentUrl;
            } catch(e) {
            }
        }, 1000);
    }
    
    const categoriesLibrary = {
        "مقاولات وهندسة": { 
            examples: [
                { name: "شركة إبداع", url: "https://www.ebdaa-alaali.com/", desc: "مشاريع إنشائية" },
                { name: "Miayar", url: "https://www.miayar.com/", desc: "مقاولات" },
                { name: "Jabal Alkhaloud", url: "https://jabalalkhaloud.com/", desc: "شركة مقاولات" }
            ],
            variants: [
                { domainBase: "contracting", tld: ".com", emailPrefix: "info" },
                { domainBase: "construction", tld: ".iq", emailPrefix: "hello" }
            ]
        },
        "التجارة الإلكترونية والمتاجر": { 
            examples: [
                { name: "ashnan-sumer", url: "https://demo.techtime.me/ashnan-sumer/", desc: "متجر إلكتروني" },
                { name: "متجر إبداع", url: "https://www.techtime.me/", desc: "متجر إلكتروني" },
                { name: "Alabraj Almutahida", url: "https://alabrajalmutahida.com/", desc: "متجر خليجي" }
            ],
            variants: [
                { domainBase: "store", tld: ".com", emailPrefix: "sales" },
                { domainBase: "shop", tld: ".iq", emailPrefix: "shop" }
            ]
        },
        "الخدمات الطبية والعيادات": { 
            examples: [
                { name: "Al-Borooj Medical", url: "https://www.alboroojmedical.com", desc: "مركز طبي" },
                { name: "ashnan-sumer", url: "https://demo.techtime.me/ashnan-sumer/", desc: "خدمات صحية" }
            ],
            variants: [
                { domainBase: "medical", tld: ".com", emailPrefix: "clinic" },
                { domainBase: "healthcare", tld: ".iq", emailPrefix: "appointment" }
            ]
        },
        "التعليم والتدريب": { 
            examples: [
                { name: "مؤسسة جود", url: "https://daralasema.com", desc: "مؤسسة تعليمية" }
            ],
            variants: [
                { domainBase: "academy", tld: ".com", emailPrefix: "learn" },
                { domainBase: "training", tld: ".iq", emailPrefix: "admin" }
            ]
        },
        "مشروع خاص": { 
            examples: [
                { name: "Almaher", url: "https://esvar3metal.com/", desc: "ريادة أعمال" },
                { name: "manalroad", url: "https://manalroad.com.iq/", desc: "شركة تقنية" },
                { name: "jabal alkhaloud", url: "https://jabalalkhaloud.com/", desc: "متجر إلكتروني" }
            ],
            variants: [
                { domainBase: "business", tld: ".com", emailPrefix: "contact" },
                { domainBase: "official", tld: ".iq", emailPrefix: "info" }
            ]
        }
    };
    
    let activeCategory = "مشروع خاص";
    
    function updateActiveButton(cat) { 
        document.querySelectorAll('.category-btn').forEach(btn => {
            btn.classList.toggle('active', btn.getAttribute('data-cat') === cat);
        }); 
        activeCategory = cat; 
    }
    
    function buildSuggestions(category, projectRaw) {
        const data = categoriesLibrary[category]; 
        if(!data) return [];
        let cleanName = projectRaw && projectRaw.trim() !== "" ? projectRaw.trim().replace(/\s+/g, '').toLowerCase() : "mybusiness";
        if(cleanName.length > 15) cleanName = cleanName.slice(0, 15);
        const results = [];
        for(let v of data.variants) {
            let domainPart = cleanName + v.domainBase;
            if(domainPart.length > 28) domainPart = cleanName.slice(0, 12) + v.domainBase;
            const fullDomain = domainPart + v.tld;
            results.push({ 
                domain: fullDomain, 
                email: v.emailPrefix + "@" + fullDomain, 
                tld: v.tld.toUpperCase(),
                projectName: cleanName
            });
        }
        return results.slice(0, 4);
    }
    
    function showReferenceSites(category) {
        const data = categoriesLibrary[category];
        const areaDiv = document.getElementById("realExamplesArea");
        const container = document.getElementById("realExamplesList");
        const categorySpan = document.getElementById("matchedCategoryName");
        if(data && data.examples && data.examples.length) {
            areaDiv.style.display = "block";
            categorySpan.innerText = ` (${category})`;
            container.innerHTML = "";
            data.examples.forEach(ex => {
                const div = document.createElement("div"); 
                div.className = "example-site";
                div.innerHTML = `<i class="fas fa-desktop"></i><a href="#" data-url="${ex.url}" class="preview-link">${ex.name}</a><small style="display:block;font-size:10px;">${ex.desc}</small>`;
                container.appendChild(div);
            });
            document.querySelectorAll(".preview-link").forEach(link => {
                link.addEventListener("click", (e) => { 
                    e.preventDefault(); 
                    openPreviewWindow(link.getAttribute("data-url")); 
                });
            });
        } else {
            areaDiv.style.display = "none";
        }
    }
    
    function renderSuggestions(category, projectName) {
        const suggestionsList = buildSuggestions(category, projectName);
        const containerSuggest = document.getElementById("suggestionsList");
        if(!suggestionsList.length) { 
            containerSuggest.innerHTML = `<div class="empty-state">⚠️ لا توجد اقتراحات</div>`; 
            return; 
        }
        containerSuggest.innerHTML = "";
        suggestionsList.forEach(sug => {
            const card = document.createElement("div"); 
            card.className = "suggestion-card";
            card.innerHTML = `<div style="display:flex;justify-content:space-between;"><strong style="color:#EA580C;">🏷️ ${sug.projectName}</strong><span class="domain-badge">${sug.tld}</span></div><div style="margin:8px 0;"><span class="domain-badge">🌍 ${sug.domain}</span><br><span class="domain-badge">✉️ ${sug.email}</span></div><p style="font-size:0.75rem; margin-top:6px;">📦 نطاق احترافي + بريد شركة + استضافة</p><div style="margin-top:8px; border-top:1px solid rgba(249,115,22,0.2); padding-top:6px; font-size:0.7rem;">✅ استضافة + تصميم متجاوب + بريد مخصص</div>`;
            card.addEventListener("click", () => { 
                const toast = document.getElementById("toastMsg"); 
                toast.classList.add("show"); 
                setTimeout(()=>toast.classList.remove("show"),2000); 
            });
            containerSuggest.appendChild(card);
        });
    }
    
    const closeModalBtn = document.getElementById("closeModalBtn");
    
    function openPreviewWindow(url) { 
        previewIframe.src = url; 
        modalPreview.style.display = "flex"; 
    }
    
    if(closeModalBtn) {
        closeModalBtn.addEventListener("click", () => { 
            modalPreview.style.display = "none"; 
            previewIframe.src = "about:blank"; 
        });
    }
    
    function refreshAll() { 
        renderSuggestions(activeCategory, document.getElementById("projectNameInput").value.trim()); 
        showReferenceSites(activeCategory); 
    }
    
    document.querySelectorAll('.category-btn').forEach(btn => {
        btn.addEventListener('click', () => { 
            updateActiveButton(btn.getAttribute('data-cat')); 
            refreshAll(); 
        });
    });
    
    const generateBtn = document.getElementById("generateBtn");
    if(generateBtn) {
        generateBtn.addEventListener("click", refreshAll);
    }
    
    const projectNameInput = document.getElementById("projectNameInput");
    if(projectNameInput) {
        projectNameInput.addEventListener("keypress", (e) => { 
            if(e.key === "Enter") refreshAll(); 
        });
    }
    
    updateActiveButton("مشروع خاص"); 
    refreshAll();
    loadAdminData();
