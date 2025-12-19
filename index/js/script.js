/**
 * IBDAA AL-KHAYAL - COMPLETE COMPREHENSIVE SCRIPT (2025)
 * MERGED: Original UI Logic + Supabase Cloud Integration
 */

// ==========================================
// 1. DATABASE & CLOUD CONFIGURATION
// ==========================================
const SUPABASE_URL = "https://jylrrjmhiuuwsjxrichq.supabase.co";
const SUPABASE_KEY = "sb_publishable_pFHbQlUaFBMCvJ9Et-w87Q_mq7Tej5H"; // Replace with your actual key
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ==========================================
// 2. PROJECT DATA (Original Fallback Data)
// ==========================================
const projects = [
  {
    id: 1,
    title: "فيلا سكنية فاخرة",
    image:
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80",
    description:
      "تصميم وتنفيذ فيلا سكنية فاخرة بمساحة 550 متر مربع. تم تنفيذ المشروع بأحدث التقنيات وأجود المواد مع الاهتمام بكل التفاصيل الداخلية والخارجية.",
    details:
      "المشروع يتكون من 3 طوابق: الدور الأرضي يحتوي على صالة استقبال واسعة، غرفة معيشة، مطعم، مطبخ رئيسي وغرفة خدمة. الدور الأول يحتوي على 4 غرف نوم رئيسية مع حمامات ملحقة. الدور الثاني صالة عائلية وغرفة سينما منزلية.",
    area: "550 م²",
    duration: "12 شهر",
    location: "الرياض، حي النخيل",
    type: "بناء وتشطيب كامل",
    year: "2023",
  },
  {
    id: 2,
    title: "مبنى تجاري متعدد الطوابق",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?ixlib=rb-4.0.3&auto=format&fit=crop&w=1469&q=80",
    description:
      "تنفيذ مبنى تجاري متعدد الطوابق بمساحة إجمالية 1200 متر مربع. تم تصميم المبنى ليكون مركزاً تجارياً متكاملاً يضم محلات تجارية ومكاتب إدارية.",
    details:
      "المبنى يتكون من 8 طوابق: الطابق الأرضي والطابق الأول مخصصان للمحلات التجارية، والطوابق من الثاني إلى السابع مخصصة للمكاتب الإدارية، والطابق الثامن مخصص للخدمات والمعدات.",
    area: "1200 م²",
    duration: "18 شهر",
    location: "جدة، حي الصفا",
    type: "إنشاء وتشطيب تجاري",
    year: "2022",
  },
  {
    id: 3,
    title: "مصنع صناعي متكامل",
    image:
      "https://images.unsplash.com/photo-1600566752355-35792bedcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80",
    description:
      "تصميم وتنفيذ مصنع صناعي متكامل بمساحة 2500 متر مربع. تم تنفيذ الهياكل المعدنية مع مراعاة أعلى معايير السلامة الصناعية.",
    details:
      "المصنع يتكون من 3 أقسام رئيسية: قسم الإنتاج الرئيسي بمساحة 1500 م²، قسم التخزين والمستودعات بمساحة 700 م²، وقسم المكاتب الإدارية والخدمات بمساحة 300 م².",
    area: "2500 م²",
    duration: "10 شهر",
    location: "الدمام، المدينة الصناعية الثانية",
    type: "هياكل معدنية صناعية",
    year: "2024",
  },
  {
    id: 4,
    title: "مجمع سكني راقي",
    image:
      "https://images.unsplash.com/photo-1613977257363-707ba9348227?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80",
    description:
      "تنفيذ مجمع سكني راقي يتكون من 6 فلل بمساحة إجمالية 3200 متر مربع. تم تصميم المجمع بأسلوب عصري مع مراعاة الخصوصية.",
    details:
      "كل فيلا في المجمع تتكون من 4 غرف نوم رئيسية، 4 حمامات، صالة معيشة، مطبخ راقي، وحديقة خاصة. المجمع يحتوي أيضاً على حديقة مركزية ومنطقة ألعاب للأطفال ومواقف سيارات مغطاة.",
    area: "3200 م²",
    duration: "15 شهر",
    location: "الرياض، حي الياسمين",
    type: "مجمع فلل سكنية",
    year: "2023",
  },
  {
    id: 5,
    title: "مركز تسوق تجاري",
    image:
      "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80",
    description:
      "بناء وتشطيب مركز تسوق حديث بمساحة 1800 متر مربع. تم تصميم المركز ليواكب أحدث التصاميم العالمية للمراكز التجارية.",
    details:
      "يحتوي المركز على 35 محلاً تجارياً، 4 مطاعم، سينما، منطقة ترفيهية للأطفال، ومواقف سيارات تتسع لـ 200 سيارة. التصميم الداخلي تم بأسلوب عصري مع إضاءة ذكية وأنظمة تبريد مركزية.",
    area: "1800 م²",
    duration: "14 شهر",
    location: "الخبر، حي الراكة",
    type: "مركز تسوق تجاري",
    year: "2022",
  },
  {
    id: 6,
    title: "مبنى إداري فاخر",
    image:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1470&q=80",
    description:
      "تصميم وتنفيذ مبنى إداري فاخر بمساحة 900 متر مربع. تم تنفيذ المشروع بأعلى معايير الجودة والأناقة ليكون مقراً مميزاً للشركات.",
    details:
      "المبنى يتكون من 5 طوابق: الطابق الأرضي صالة استقبال وخدمات، الطوابق من الأول إلى الرابع مكاتب إدارية، الطابق الخامس قاعة مؤتمرات ومكتبة. التصميم الداخلي تم بتنسيق محترف مع استخدام أجود أنواع الأرضيات والأثاث.",
    area: "900 م²",
    duration: "11 شهر",
    location: "الرياض، حي العليا",
    type: "مبنى إداري وتشطيب داخلي",
    year: "2024",
  },
];
window.projects = projects;

// ==========================================
// 3. MOBILE MENU LOGIC (Original)
// ==========================================
const mobileMenuBtn = document.getElementById("mobileMenuBtn");
const navLinks = document.getElementById("navLinks");

mobileMenuBtn.addEventListener("click", () => {
  navLinks.classList.toggle("active");
  mobileMenuBtn.innerHTML = navLinks.classList.contains("active")
    ? '<i class="fas fa-times"></i>'
    : '<i class="fas fa-bars"></i>';
});

document.querySelectorAll(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("active");
    mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
  });
});

// ==========================================
// 4. THEME TOGGLE (Original)
// ==========================================
const themeToggle = document.getElementById("themeToggle");
const body = document.body;

if (localStorage.getItem("darkMode") === "enabled") {
  body.classList.add("dark-mode");
}

themeToggle.addEventListener("click", () => {
  body.classList.toggle("dark-mode");
  localStorage.setItem(
    "darkMode",
    body.classList.contains("dark-mode") ? "enabled" : "disabled"
  );
});

// ==========================================
// 5. SERVICE REQUEST LOGIC (Original + Cloud)
// ==========================================
const serviceRequestButtons = document.querySelectorAll(".request-service-btn");
const serviceSelect = document.getElementById("service");
const nameInput = document.getElementById("name");
const serviceRequestForm = document.getElementById("serviceRequestForm");

serviceRequestButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const service = button.getAttribute("data-service");
    if (serviceSelect) serviceSelect.value = service;
    document
      .querySelector("#form")
      .scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => {
      if (nameInput) nameInput.focus();
    }, 500);
  });
});

serviceRequestForm.addEventListener("submit", async function (e) {
  e.preventDefault();
  const submitBtn = this.querySelector('button[type="submit"]');

  const name = document.getElementById("name").value;
  const phone = document.getElementById("phone").value;
  const service = document.getElementById("service").value;
  const description =
    document.getElementById("description").value || "لا يوجد وصف";

  if (!phone.match(/^05\d{8}$/)) {
    alert("الرجاء إدخال رقم جوال صحيح (يبدأ بـ 05 ويتكون من 10 أرقام)");
    return;
  }

  try {
    submitBtn.disabled = true;
    submitBtn.textContent = "جارٍ الإرسال...";

    // CLOUD INSERTION
    const { error } = await _supabase.from("orders").insert([
      {
        name: name,
        phone: phone,
        service: service,
        description: description,
        status: "new",
        created_at: new Date(),
      },
    ]);

    if (error) throw error;

    alert(
      `تم إرسال طلبك بنجاح!\n\nسيتم التواصل معك قريباً.\n\nالاسم: ${name}\nالخدمة: ${service}`
    );
    serviceRequestForm.reset();
  } catch (err) {
    console.error("Error:", err);
    alert("عذراً، حدث خطأ أثناء الاتصال بالسيرفر. يرجى المحاولة لاحقاً.");
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "إرسال الطلب";
  }
});

// ==========================================
// 6. SMOOTH SCROLLING (Original Logic)
// ==========================================
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    if (this.closest(".social-links")) return;
    e.preventDefault();
    const targetId = this.getAttribute("href");
    if (targetId === "#") return;
    const targetElement = document.querySelector(targetId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: "smooth",
      });
    }
  });
});

window.addEventListener("scroll", () => {
  const header = document.querySelector("header");
  if (window.scrollY > 100) {
    header.style.boxShadow = "0 5px 15px rgba(0, 0, 0, 0.2)";
  } else {
    header.style.boxShadow = "0 2px 10px rgba(0, 0, 0, 0.2)";
  }
});

// ==========================================
// 7. PROJECT MODAL (Full Implementation)
// ==========================================
const projectModal = document.getElementById("projectModal");
const closeModal = document.getElementById("closeModal");
const prevBtn = document.getElementById("prevProject");
const nextBtn = document.getElementById("nextProject");
const portfolioItems = document.querySelectorAll(".portfolio-item");

let currentProjectIndex = 0;
window.currentProjectIndex = currentProjectIndex;

portfolioItems.forEach((item) => {
  item.addEventListener("click", () => {
    const projectId = parseInt(item.getAttribute("data-project-id"));
    currentProjectIndex = projectId - 1;
    window.currentProjectIndex = currentProjectIndex;
    openProjectModal(currentProjectIndex);
  });
});

function openProjectModal(index) {
  const source = window.projects || projects;
  const project = source[index];
  currentProjectIndex = index;
  window.currentProjectIndex = index;

  document.getElementById("modalProjectTitle").textContent = project.title;
  document.getElementById("modalProjectImage").src =
    project.image || project.image_url;
  document.getElementById("modalProjectImage").alt = project.title;
  document.getElementById("modalProjectDescription").textContent =
    project.description;
  document.getElementById("modalProjectDetails").textContent =
    project.details || project.description;
  document.getElementById("modalProjectArea").textContent =
    project.area || "غير محدد";
  document.getElementById("modalProjectDuration").textContent =
    project.duration || "غير محدد";
  document.getElementById("modalProjectLocation").textContent =
    project.location || "المملكة العربية السعودية";
  document.getElementById("modalProjectType").textContent =
    project.type || "مقاولات";
  document.getElementById("modalProjectYear").textContent =
    project.year || "2024";

  projectModal.classList.add("active");
  document.body.style.overflow = "hidden";
  updateNavButtons();
}

function updateNavButtons() {
  const source = window.projects || projects;
  prevBtn.disabled = currentProjectIndex === 0;
  nextBtn.disabled = currentProjectIndex === source.length - 1;

  prevBtn.style.opacity = prevBtn.disabled ? "0.5" : "1";
  prevBtn.style.cursor = prevBtn.disabled ? "not-allowed" : "pointer";
  nextBtn.style.opacity = nextBtn.disabled ? "0.5" : "1";
  nextBtn.style.cursor = nextBtn.disabled ? "not-allowed" : "pointer";
}

closeModal.addEventListener("click", () => {
  projectModal.classList.remove("active");
  document.body.style.overflow = "auto";
});

projectModal.addEventListener("click", (e) => {
  if (e.target === projectModal) {
    projectModal.classList.remove("active");
    document.body.style.overflow = "auto";
  }
});

prevBtn.addEventListener("click", () => {
  if (currentProjectIndex > 0) openProjectModal(currentProjectIndex - 1);
});

nextBtn.addEventListener("click", () => {
  const source = window.projects || projects;
  if (currentProjectIndex < source.length - 1)
    openProjectModal(currentProjectIndex + 1);
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && projectModal.classList.contains("active")) {
    projectModal.classList.remove("active");
    document.body.style.overflow = "auto";
  }
});

// ==========================================
// 8. PNG ICON GENERATOR (Original Logic)
// ==========================================
const iconPngSizes = [16, 24, 32, 48, 64];
function generatePngSizes(name, svgUrl) {
  fetch(svgUrl)
    .then((r) => r.text())
    .then((text) => {
      const src =
        "data:image/svg+xml;charset=utf-8," + encodeURIComponent(text);
      const img = new Image();
      img.onload = function () {
        iconPngSizes.forEach((size) => {
          const canvas = document.createElement("canvas");
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, size, size);
          canvas.toBlob((blob) => {
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `${name}-${size}.png`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          }, "image/png");
        });
      };
      img.src = src;
    });
}

document.getElementById("dlFacebookPng")?.addEventListener("click", (e) => {
  e.preventDefault();
  generatePngSizes("facebook", "assets/social/facebook.svg");
});
document.getElementById("dlTwitterPng")?.addEventListener("click", (e) => {
  e.preventDefault();
  generatePngSizes("twitter", "assets/social/twitter.svg");
});
document.getElementById("dlInstagramPng")?.addEventListener("click", (e) => {
  e.preventDefault();
  generatePngSizes("instagram", "assets/social/instagram.svg");
});
document.getElementById("dlLinkedinPng")?.addEventListener("click", (e) => {
  e.preventDefault();
  generatePngSizes("linkedin", "assets/social/linkedin.svg");
});

// ==========================================
// 9. CLOUD SETTINGS SYNC (Replaces LocalStorage Sync)
// ==========================================
async function applySettingsFromCloud() {
  try {
    const { data: s, error } = await _supabase
      .from("settings")
      .select("*")
      .single();
    if (error || !s) return;

    const normalize = (url) => {
      const u = (url || "").trim();
      if (!u) return "";
      return /^https?:\/\//i.test(u) ? u : "https://" + u;
    };

    if (s.site_name) {
      document.getElementById("brandText").innerHTML = `${
        s.site_name.split(" ")[0]
      } <span>${s.site_name.split(" ").slice(1).join(" ")}</span>`;
      document.getElementById("footerLogo").innerHTML = `${
        s.site_name.split(" ")[0]
      } <span>${s.site_name.split(" ").slice(1).join(" ")}</span>`;
    }
    if (s.site_slogan)
      document.getElementById("siteSlogan").textContent = s.site_slogan;
    if (s.phone) document.getElementById("contactPhone").textContent = s.phone;
    if (s.email) document.getElementById("contactEmail").textContent = s.email;
    if (s.phone) {
      const num = s.phone.replace(/[^\d]/g, "");
      document.getElementById("whatsappLink").href = `https://wa.me/${num}`;
    }
    // Social links
    if (s.facebook_url)
      document.getElementById("socialFacebook").href = normalize(
        s.facebook_url
      );
    if (s.twitter_url)
      document.getElementById("socialTwitter").href = normalize(s.twitter_url);
    if (s.instagram_url)
      document.getElementById("socialInstagram").href = normalize(
        s.instagram_url
      );
    if (s.linkedin_url)
      document.getElementById("socialLinkedin").href = normalize(
        s.linkedin_url
      );
  } catch (e) {
    console.error("Settings sync failed", e);
  }
}

document.addEventListener("DOMContentLoaded", applySettingsFromCloud);

// ==========================================
// 10. CHARACTER BOOST (DOM Walker Logic)
// ==========================================
function boostFCharacters() {
  try {
    const root = document.body;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        const p = node.parentNode && node.parentNode.nodeName.toLowerCase();
        if (["script", "style", "svg", "textarea", "input"].includes(p))
          return NodeFilter.FILTER_REJECT;
        return /[فf]/.test(node.nodeValue || "")
          ? NodeFilter.FILTER_ACCEPT
          : NodeFilter.FILTER_SKIP;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const parts = node.nodeValue.split(/(ف|f)/);
      if (parts.length <= 1) return;
      const frag = document.createDocumentFragment();
      parts.forEach((part) => {
        if (part === "ف" || part === "f") {
          const span = document.createElement("span");
          span.className = "char-f-boost";
          span.textContent = part;
          frag.appendChild(span);
        } else if (part) frag.appendChild(document.createTextNode(part));
      });
      node.parentNode.replaceChild(frag, node);
    });
  } catch (e) {}
}

document.addEventListener("DOMContentLoaded", boostFCharacters);
