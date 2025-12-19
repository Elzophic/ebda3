/**
 * IBDAA AL-KHAYAL - OFFICIAL MANAGEMENT DASHBOARD v4.0 (ULTIMATE VERSION)
 * Full Integration: Supabase Cloud SQL + ALL Original UI/UX Features
 *
 * This file replaces the entire content of dashboard_2/js/dashboard.js.
 * - All data (Orders, Services, Projects, Partners, Settings) now syncs with Supabase.
 * - Secure Authentication via Supabase.
 * - Preserves all original UI/UX: Modals, Image Previews, Search/Sort, Infinite Scroll logic, Notifications.
 */

// 1. SUPABASE CONNECTION (Replace with your actual keys)
const SUPABASE_URL = "https://jylrrjmhiuuwsjxrichq.supabase.co"; // Your Project URL
const SUPABASE_KEY = "sb_publishable_pFHbQlUaFBMCvJ9Et-w87Q_mq7Tej5H"; // Your Anon Public Key
const _supabase = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 2. APP DATA STATE (Centralized management, now loaded from cloud)
let appData = {
  user: null,
  services: [], // Initial data will be fetched from Supabase
  projects: [], // Initial data will be fetched from Supabase
  partners: [], // Initial data will be fetched from Supabase
  orders: [], // Initial data will be fetched from Supabase
  settings: {
    // Default settings, will be overwritten by cloud data
    siteName: "إبداع الخيال للمقاولات",
    siteSlogan: "ننفذ رؤيتك على أرض الواقع",
    copyrightText: "جميع الحقوق محفوظة © 2025 شركة إبداع الخيال للمقاولات",
    contactPhone: "01118215616",
    contactEmail: "info@ibdaa-alkhayal.com",
    contactAddress: "الرياض، المملكة العربية السعودية",
    whatsappNumber: "01118215616",
    facebookUrl: "",
    twitterUrl: "",
    instagramUrl: "",
    linkedinUrl: "",
  },
};

// These were originally used for local data management. Now dynamically set from cloud.
const baseServiceIds = new Set(); // Will be populated from Supabase `services` table.

// 3. CORE INITIALIZATION
document.addEventListener("DOMContentLoaded", async function () {
  // Initial Auth Check
  const {
    data: { session },
  } = await _supabase.auth.getSession();
  if (session) {
    appData.user = session.user;
    await startDashboard();
  } else {
    showLoginPage();
  }

  // AUTHENTICATION HANDLERS
  const loginForm = document.getElementById("loginForm");
  if (loginForm) {
    loginForm.addEventListener("submit", async function (e) {
      e.preventDefault();
      const email = document.getElementById("username").value; // Use email from Supabase Auth
      const password = document.getElementById("password").value;

      showLoading();
      const { data, error } = await _supabase.auth.signInWithPassword({
        email,
        password,
      });
      hideLoading();

      if (error) {
        showNotification("خطأ في تسجيل الدخول: " + error.message, "error");
      } else {
        appData.user = data.user;
        showNotification("تم تسجيل الدخول بنجاح!", "success");
        await startDashboard();
      }
    });
  }

  const logoutBtn = document.getElementById("logoutBtn");
  if (logoutBtn) {
    logoutBtn.addEventListener("click", async function () {
      await _supabase.auth.signOut();
      showLoginPage();
      document.getElementById("username").value = ""; // Clear login fields
      document.getElementById("password").value = "";
    });
  }

  // UI EVENT LISTENERS
  initTabNavigation();
  initCrudButtons();
  initModalCloseButtons();
  initFormSubmissions();
  initSearchAndFilterHandlers();
  initSettingsTabNavigation();
  initOrderActionButtons();
  initConfirmModalHandlers();
  initImagePreviews();

  // Original Infinite Scroll setup (now adapted for cloud data)
  setupOrdersInfiniteScroll();

  // Original 'Show All' / 'Show Less' buttons
  const showAllBtn = document.querySelector(
    '#dashboardTab .card-header a.btn[data-tab="ordersTab"]'
  );
  if (showAllBtn) {
    showAllBtn.addEventListener("click", async function (e) {
      e.preventDefault();
      ordersDisplayMode = "all"; // Global state from original code
      await switchTabAndRefresh(
        "ordersTab",
        "طلبات الخدمة",
        "عرض جميع طلبات الخدمة"
      );
      const showLessBtn = document.getElementById("showLessBtn");
      if (showLessBtn) showLessBtn.style.display = "inline-block";
    });
  }

  const showLessBtn = document.getElementById("showLessBtn");
  if (showLessBtn) {
    showLessBtn.addEventListener("click", async function (e) {
      e.preventDefault();
      ordersDisplayMode = "limited"; // Global state from original code
      await switchTabAndRefresh(
        "dashboardTab",
        "لوحة التحكم",
        "نظرة عامة على إحصائيات الموقع"
      );
      showLessBtn.style.display = "none";
    });
  }
});

// --- DASHBOARD STARTUP & DATA LOADING ---

async function startDashboard() {
  document.getElementById("loginPage").style.display = "none";
  document.getElementById("dashboard").style.display = "flex";
  await fetchAllCloudData(); // Load all data from Supabase
  updateUI(); // Render the UI
}

function showLoginPage() {
  document.getElementById("dashboard").style.display = "none";
  document.getElementById("loginPage").style.display = "flex";
}

async function fetchAllCloudData() {
  showLoading();
  try {
    const [ordersRes, servicesRes, projectsRes, partnersRes, settingsRes] =
      await Promise.all([
        _supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false }),
        _supabase.from("services").select("*").order("id", { ascending: true }),
        _supabase
          .from("projects")
          .select("*")
          .order("id", { ascending: false }),
        _supabase.from("partners").select("*").order("id", { ascending: true }),
        _supabase.from("settings").select("*").single(),
      ]);

    appData.orders = ordersRes.data || [];
    appData.services = servicesRes.data || [];
    appData.projects = projectsRes.data || [];
    appData.partners = partnersRes.data || [];
    appData.settings = settingsRes.data || {};

    // Populate baseServiceIds for original logic
    appData.services.forEach((s) => baseServiceIds.add(s.id));
  } catch (err) {
    showNotification(
      "خطأ في مزامنة البيانات السحابية: " + err.message,
      "error"
    );
  } finally {
    hideLoading();
  }
}

// --- UI RENDERING (Preserving original `updateUI` structure) ---

function updateUI() {
  // Original Statistics Update
  document.getElementById("totalOrders").textContent = appData.orders.length;
  document.getElementById("totalServices").textContent =
    appData.services.length;
  document.getElementById("totalProjects").textContent =
    appData.projects.length;
  document.getElementById("totalPartners").textContent =
    appData.partners.length;

  // Original Table Refresh Calls
  updateRecentOrders();
  updateServicesTable();
  updateProjectsTable();
  updatePartnersTable();
  updateOrdersTable(); // This handles rendering based on ordersDisplayMode
  updateSettingsForm(); // Populates settings forms
}

// Original helper for getting status badge HTML
function getStatusBadge(status) {
  let badgeClass = "";
  let badgeText = "";

  switch (status) {
    case "new":
      badgeClass = "status-new";
      badgeText = "جديد";
      break;
    case "in-progress":
      badgeClass = "status-in-progress";
      badgeText = "قيد المعالجة";
      break;
    case "completed":
      badgeClass = "status-completed";
      badgeText = "مكتمل";
      break;
    case "cancelled":
      badgeClass = "status-cancelled";
      badgeText = "ملغي";
      break;
    default:
      badgeClass = "status-new"; // Fallback
      badgeText = status;
  }
  return `<span class="status-badge ${badgeClass}">${badgeText}</span>`;
}

// Original `updatePageTitle` logic
function updatePageTitle(menuItem) {
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const menuText = menuItem.querySelector(".menu-text").textContent;

  pageTitle.textContent = menuText;

  switch (menuItem.getAttribute("data-tab")) {
    case "dashboardTab":
      pageSubtitle.textContent = "نظرة عامة على إحصائيات الموقع";
      break;
    case "servicesTab":
      pageSubtitle.textContent = "إدارة الخدمات المقدمة";
      break;
    case "projectsTab":
      pageSubtitle.textContent = "إدارة المشاريع المنفذة";
      break;
    case "partnersTab":
      pageSubtitle.textContent = "إدارة الشركاء والعملاء";
      break;
    case "ordersTab":
      pageSubtitle.textContent = "إدارة طلبات الخدمة الواردة";
      break;
    case "settingsTab":
      pageSubtitle.textContent = "إعدادات وتخصيص الموقع";
      break;
  }
}

// Original `updateTabData` logic (now calls render functions)
function updateTabData(tabId) {
  switch (tabId) {
    case "servicesTab":
      updateServicesTable();
      break;
    case "projectsTab":
      updateProjectsTable();
      break;
    case "partnersTab":
      updatePartnersTable();
      break;
    case "ordersTab":
      updateOrdersTable();
      break;
  }
}

// --- SPECIFIC TABLE RENDERING (Cloud Data + Original UI) ---

// Original `updateRecentOrders` logic
function updateRecentOrders() {
  const recentOrdersContainer = document.getElementById("recentOrders");
  const noRecentOrders = document.getElementById("noRecentOrders");

  // Sort and slice for recent orders
  const recentOrders = [...appData.orders]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5);

  if (recentOrders.length === 0) {
    recentOrdersContainer.innerHTML = "";
    noRecentOrders.style.display = "block";
    return;
  }

  noRecentOrders.style.display = "none";

  let html = "";
  recentOrders.forEach((order) => {
    const statusBadge = getStatusBadge(order.status);

    html += `
            <tr>
                <td>#${order.id}</td>
                <td>${order.name}</td>
                <td>${order.phone}</td>
                <td>${order.service}</td>
                <td>${new Date(order.created_at).toLocaleDateString(
                  "ar-SA"
                )}</td>
                <td>${statusBadge}</td>
                <td class="actions">
                    <button class="action-btn view-btn" onclick="openOrderDetails(${
                      order.id
                    })">
                        <i class="fas fa-eye"></i>
                    </button>
                </td>
            </tr>
        `;
  });

  recentOrdersContainer.innerHTML = html;
}

// Original `updateServicesTable` logic (now uses cloud data)
function updateServicesTable() {
  const servicesTable = document.getElementById("servicesTable");
  const noServices = document.getElementById("noServices");
  const searchQuery = document.getElementById("serviceSearch")
    ? document.getElementById("serviceSearch").value.trim().toLowerCase()
    : "";

  let list = appData.services;
  if (searchQuery) {
    list = list.filter(
      (s) => s.name && s.name.toLowerCase().includes(searchQuery)
    );
  }

  // Original logic for base vs added services (if IDs need to be managed separately)
  const base = list.filter((s) => baseServiceIds.has(s.id));
  const added = list.filter((s) => !baseServiceIds.has(s.id));
  const baseSorted = [...base].sort((a, b) => a.id - b.id); // Simple ID sort
  const addedSorted = [...added].sort((a, b) => a.id - b.id); // Simple ID sort
  list = baseSorted.concat(addedSorted);

  if (list.length === 0) {
    servicesTable.innerHTML = "";
    noServices.style.display = "block";
    return;
  }

  noServices.style.display = "none";

  let html = "";
  list.forEach((service) => {
    const shortDescription =
      service.description && service.description.length > 80
        ? service.description.substring(0, 80) + "..."
        : service.description || "";

    html += `
            <tr>
                <td>${service.id}</td>
                <td>${service.name}</td>
                <td>
                    <img src="${service.image}" alt="${service.name}" style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;">
                </td>
                <td>${shortDescription}</td>
                <td class="actions">
                    <button class="action-btn edit-btn" onclick="openServiceModal(${service.id})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="action-btn delete-btn" onclick="showConfirmModal('الخدمة', ${service.id}, 'services')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
  });

  servicesTable.innerHTML = html;
}

// Original `updateProjectsTable` logic (now uses cloud data)
function updateProjectsTable() {
  const projectsTable = document.getElementById("projectsTable");
  const noProjects = document.getElementById("noProjects");
  const searchQuery = document.getElementById("projectSearch")
    ? document.getElementById("projectSearch").value.trim().toLowerCase()
    : "";
  const sortValue = document.getElementById("projectSort")
    ? document.getElementById("projectSort").value
    : "year_desc"; // Default sort

  let list = appData.projects;
  if (searchQuery) {
    list = list.filter(
      (p) => p.title && p.title.toLowerCase().includes(searchQuery)
    );
  }

  // Apply sorting
  if (sortValue === "year_desc") {
    list.sort((a, b) => (b.year || 0) - (a.year || 0));
  } else if (sortValue === "year_asc") {
    list.sort((a, b) => (a.year || 0) - (b.year || 0));
  } else {
    list.sort((a, b) => (a.id || 0) - (b.id || 0)); // Default ID sort if no year is set
  }

  if (list.length === 0) {
    projectsTable.innerHTML = "";
    noProjects.style.display = "block";
    return;
  }

  noProjects.style.display = "none";

  let html = "";
  list.forEach((project) => {
    html += `
            <tr>
                <td>${project.id}</td>
                <td>${project.title}</td>
                <td>
                    <img src="${project.image_url}" alt="${
      project.title
    }" style="width: 80px; height: 60px; object-fit: cover; border-radius: 4px;">
                </td>
                <td>${project.area || "N/A"}</td>
                <td>${project.year || "N/A"}</td>
                <td class="actions">
                    <button class="action-btn edit-btn" onclick="openProjectModal(${
                      project.id
                    })">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="action-btn delete-btn" onclick="showConfirmModal('المشروع', ${
                      project.id
                    }, 'projects')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
  });

  projectsTable.innerHTML = html;
}

// Original `updatePartnersTable` logic (now uses cloud data)
function updatePartnersTable() {
  const partnersTable = document.getElementById("partnersTable");
  const noPartners = document.getElementById("noPartners");
  const searchQuery = document.getElementById("partnerSearch")
    ? document.getElementById("partnerSearch").value.trim().toLowerCase()
    : "";
  let list = appData.partners;
  if (searchQuery) {
    list = list.filter(
      (p) => p.name && p.name.toLowerCase().includes(searchQuery)
    );
  }
  list.sort((a, b) => (a.id || 0) - (b.id || 0)); // Simple ID sort

  if (list.length === 0) {
    partnersTable.innerHTML = "";
    noPartners.style.display = "block";
    return;
  }

  noPartners.style.display = "none";

  let html = "";
  list.forEach((partner) => {
    html += `
            <tr>
                <td>${partner.id}</td>
                <td>${partner.name}</td>
                <td>
                    <img src="${partner.logo}" alt="${partner.name}" style="width: 120px; height: 60px; object-fit: contain; border-radius: 4px;">
                </td>
                <td class="actions">
                    <button class="action-btn edit-btn" onclick="openPartnerModal(${partner.id})">
                        <i class="fas fa-edit"></i> تعديل
                    </button>
                    <button class="action-btn delete-btn" onclick="showConfirmModal('الشريك', ${partner.id}, 'partners')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
  });

  partnersTable.innerHTML = html;
}

// Original `ordersView` and `ordersRenderCount` for infinite scroll (now with cloud data)
let ordersView = []; // This will hold filtered and sorted orders for display
let ordersRenderCount = 0; // How many orders are currently rendered in the table
const ordersChunkSize = 50; // How many orders to add per scroll
let ordersDisplayMode = "limited"; // 'limited' (dashboard home) or 'all' (orders tab)

// Original `updateOrdersTable` logic
function updateOrdersTable() {
  const ordersTable = document.getElementById("ordersTable");
  const noOrders = document.getElementById("noOrders");
  const filterValue = document.getElementById("orderFilter")
    ? document.getElementById("orderFilter").value
    : "all";
  const searchQuery = document.getElementById("orderSearch")
    ? document.getElementById("orderSearch").value.trim().toLowerCase()
    : "";
  const sortValue = document.getElementById("orderSort")
    ? document.getElementById("orderSort").value
    : "date_desc";

  // Apply filtering and searching
  let filteredOrders = appData.orders.filter((order) => {
    const matchesFilter =
      filterValue === "all" || (order.status && order.status === filterValue);
    const matchesSearch =
      (order.name && order.name.toLowerCase().includes(searchQuery)) ||
      (order.service && order.service.toLowerCase().includes(searchQuery));
    return matchesFilter && matchesSearch;
  });

  // Apply sorting
  filteredOrders.sort((a, b) => {
    const dateA = new Date(a.created_at || a.date);
    const dateB = new Date(b.created_at || b.date);
    switch (sortValue) {
      case "date_desc":
        return dateB - dateA;
      case "date_asc":
        return dateA - dateB;
      case "name_asc":
        return (a.name || "").localeCompare(b.name || "", "ar", {
          sensitivity: "base",
        });
      case "name_desc":
        return (b.name || "").localeCompare(a.name || "", "ar", {
          sensitivity: "base",
        });
      case "service_asc":
        return (a.service || "").localeCompare(b.service || "", "ar", {
          sensitivity: "base",
        });
      case "service_desc":
        return (b.service || "").localeCompare(a.service || "", "ar", {
          sensitivity: "base",
        });
      case "status_asc":
        return (a.status || "").localeCompare(b.status || "", "ar", {
          sensitivity: "base",
        });
      case "status_desc":
        return (b.status || "").localeCompare(a.status || "", "ar", {
          sensitivity: "base",
        });
      default:
        return 0;
    }
  });

  // Manage display for infinite scroll or limited view
  if (ordersDisplayMode === "limited") {
    // Dashboard homepage view: show only latest 5
    filteredOrders = filteredOrders.slice(0, 5);
    ordersTable.innerHTML = "";
    ordersView = []; // Clear for consistency
    ordersRenderCount = 0;
  } else {
    // Orders tab view: prepare for infinite scroll
    ordersView = filteredOrders;
    if (ordersRenderCount === 0 || ordersRenderCount > ordersView.length) {
      // Initial render or reset
      ordersRenderCount = Math.min(ordersChunkSize, ordersView.length);
    }
  }

  const itemsToRender = ordersView.slice(0, ordersRenderCount);

  if (itemsToRender.length === 0) {
    ordersTable.innerHTML = "";
    noOrders.style.display = "block";
    return;
  }

  noOrders.style.display = "none";
  let html = "";
  itemsToRender.forEach((order) => {
    const shortDescription =
      order.description && order.description.length > 50
        ? order.description.substring(0, 50) + "..."
        : order.description || "";

    const statusBadge = getStatusBadge(order.status);

    // WhatsApp Smart Link
    const waNum = (order.phone || "").replace(/^0/, "966"); // Ensure Saudi format if starting with 0
    const waLink = `https://wa.me/${waNum}?text=${encodeURIComponent(
      "مرحباً " +
        (order.name || "") +
        " بخصوص طلبك لخدمة " +
        (order.service || "")
    )}`;

    html += `
            <tr>
                <td>#${order.id}</td>
                <td>${order.name}</td>
                <td>
                    <a href="${waLink}" target="_blank" class="action-btn" style="background:#25D366; color:white; padding:5px 10px; border-radius:4px; text-decoration:none;">
                        <i class="fab fa-whatsapp"></i> ${order.phone}
                    </a>
                </td>
                <td>${order.service}</td>
                <td title="${order.description || ""}">${shortDescription}</td>
                <td>${new Date(
                  order.created_at || order.date
                ).toLocaleDateString("ar-SA")}</td>
                <td>${statusBadge}</td>
                <td class="actions">
                    <button class="action-btn view-btn" onclick="openOrderDetails(${
                      order.id
                    })">
                        <i class="fas fa-eye"></i> عرض
                    </button>
                    <button class="action-btn delete-btn" onclick="showConfirmModal('طلب الخدمة', ${
                      order.id
                    }, 'orders')">
                        <i class="fas fa-trash"></i> حذف
                    </button>
                </td>
            </tr>
        `;
  });

  ordersTable.innerHTML = html;
}

// Original `resetOrdersInfinite`
function resetOrdersInfinite() {
  ordersRenderCount = 0;
  ordersView = [];
  ordersDisplayMode = "all"; // Ensure this is consistent
}

// Original `setupOrdersInfiniteScroll`
function setupOrdersInfiniteScroll() {
  const sentinel = document.getElementById("ordersSentinel");
  if (!sentinel) return; // Sentinel is the invisible element at the end of the table

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && ordersDisplayMode === "all") {
          if (ordersRenderCount < ordersView.length) {
            showLoading();
            setTimeout(() => {
              // Small delay for visual effect
              ordersRenderCount = Math.min(
                ordersRenderCount + ordersChunkSize,
                ordersView.length
              );
              updateOrdersTable();
              hideLoading();
            }, 50);
          }
        }
      });
    },
    { root: null, threshold: 0.1 }
  ); // Observe when 10% of sentinel is visible
  observer.observe(sentinel);
}

// Original `filterOrders` (now just triggers table update)
function filterOrders() {
  updateOrdersTable();
}

// --- CLOUD CRUD OPERATIONS (Replacing local appData modifications) ---

async function saveItem(table, payload, itemId = null) {
  showLoading();
  let res;
  if (itemId) {
    res = await _supabase.from(table).update(payload).eq("id", itemId);
  } else {
    res = await _supabase.from(table).insert([payload]);
  }

  if (res.error) showNotification(res.error.message, "error");
  else {
    showNotification(`تم حفظ البيانات بنجاح في ${table}`, "success");
    await fetchAllCloudData(); // Re-fetch to update appData
    updateUI(); // Re-render all tables
  }
  hideLoading();
  return res;
}

async function handleDelete(table, id) {
  // Confirmation handled by `showConfirmModal`
  showLoading();
  const { error } = await _supabase.from(table).delete().eq("id", id);
  hideLoading();

  if (error) showNotification(error.message, "error");
  else {
    showNotification("تم الحذف بنجاح", "success");
    await fetchAllCloudData(); // Re-fetch to update appData
    updateUI(); // Re-render all tables
    // Original logic for closing related modals
    if (
      table === "orders" &&
      document.getElementById("orderModal").style.display === "flex"
    ) {
      document.getElementById("orderModal").style.display = "none";
    }
    closeConfirmModal(); // Close the confirmation modal
  }
}

// --- MODAL CONTROLLERS & DATA POPULATION ---

// Original `openServiceModal` (Create/Edit Service)
function openServiceModal(serviceId = null) {
  const modal = document.getElementById("serviceModal");
  const modalTitle = document.getElementById("serviceModalTitle");
  const form = document.getElementById("serviceForm");

  form.reset();
  document.getElementById("serviceId").value = "";
  document.getElementById("serviceImagePreview").style.display = "none";
  document.getElementById("serviceImageLabel").innerHTML =
    '<i class="fas fa-cloud-upload-alt"></i> اختر صورة للخدمة';

  if (serviceId) {
    modalTitle.textContent = "تعديل الخدمة";
    const service = appData.services.find((s) => s.id === serviceId);
    if (service) {
      document.getElementById("serviceId").value = service.id;
      document.getElementById("serviceName").value = service.name;
      document.getElementById("serviceDescription").value = service.description;
      if (service.image) {
        document.getElementById("serviceImagePreview").src = service.image;
        document.getElementById("serviceImagePreview").style.display = "block";
        document.getElementById("serviceImageLabel").innerHTML =
          '<i class="fas fa-sync-alt"></i> تغيير الصورة';
      }
    }
  } else {
    modalTitle.textContent = "إضافة خدمة جديدة";
  }
  modal.classList.add("active");
}

// Original `closeServiceModal`
function closeServiceModal() {
  document.getElementById("serviceModal").classList.remove("active");
}

// Original `saveService` (now uses `saveItem` for Supabase)
async function saveService(e) {
  e.preventDefault();
  const serviceId = document.getElementById("serviceId").value;
  const payload = {
    name: document.getElementById("serviceName").value,
    description: document.getElementById("serviceDescription").value,
    image: document.getElementById("serviceImagePreview").src, // Assumes image is already Data URL or public URL
  };

  if (!payload.name || !payload.description) {
    showNotification("يرجى ملء جميع الحقول المطلوبة!", "error");
    return;
  }

  const res = await saveItem(
    "services",
    payload,
    serviceId ? parseInt(serviceId) : null
  );
  if (!res.error) closeServiceModal();
}

// Original `openProjectModal` (Create/Edit Project)
function openProjectModal(projectId = null) {
  const modal = document.getElementById("projectModal");
  const modalTitle = document.getElementById("projectModalTitle");
  const form = document.getElementById("projectForm");

  form.reset();
  document.getElementById("projectId").value = "";
  document.getElementById("projectImagePreview").style.display = "none";
  document.getElementById("projectImageLabel").innerHTML =
    '<i class="fas fa-cloud-upload-alt"></i> اختر صورة للمشروع';

  if (projectId) {
    modalTitle.textContent = "تعديل المشروع";
    const project = appData.projects.find((p) => p.id === projectId);
    if (project) {
      document.getElementById("projectId").value = project.id;
      document.getElementById("projectTitle").value = project.title;
      document.getElementById("projectDescription").value = project.description;
      document.getElementById("projectDetails").value = project.details;
      document.getElementById("projectArea").value = project.area;
      document.getElementById("projectDuration").value = project.duration;
      document.getElementById("projectLocation").value = project.location;
      document.getElementById("projectYear").value = project.year;
      document.getElementById("projectType").value = project.type;
      if (project.image_url) {
        document.getElementById("projectImagePreview").src = project.image_url;
        document.getElementById("projectImagePreview").style.display = "block";
        document.getElementById("projectImageLabel").innerHTML =
          '<i class="fas fa-sync-alt"></i> تغيير الصورة';
      }
    }
  } else {
    modalTitle.textContent = "إضافة مشروع جديد";
  }
  modal.classList.add("active");
}

// Original `closeProjectModal`
function closeProjectModal() {
  document.getElementById("projectModal").classList.remove("active");
}

// Original `saveProject` (now uses `saveItem` for Supabase)
async function saveProject(e) {
  e.preventDefault();
  const projectId = document.getElementById("projectId").value;
  const payload = {
    title: document.getElementById("projectTitle").value,
    description: document.getElementById("projectDescription").value,
    details: document.getElementById("projectDetails").value,
    area: document.getElementById("projectArea").value,
    duration: document.getElementById("projectDuration").value,
    location: document.getElementById("projectLocation").value,
    year: document.getElementById("projectYear").value,
    type: document.getElementById("projectType").value,
    image_url: document.getElementById("projectImagePreview").src, // Assumes image is already Data URL or public URL
  };

  if (!payload.title || !payload.description) {
    showNotification("يرجى ملء الحقول المطلوبة!", "error");
    return;
  }

  const res = await saveItem(
    "projects",
    payload,
    projectId ? parseInt(projectId) : null
  );
  if (!res.error) closeProjectModal();
}

// Original `openPartnerModal` (Create/Edit Partner)
function openPartnerModal(partnerId = null) {
  const modal = document.getElementById("partnerModal");
  const modalTitle = document.getElementById("partnerModalTitle");
  const form = document.getElementById("partnerForm");

  form.reset();
  document.getElementById("partnerId").value = "";
  document.getElementById("partnerLogoPreview").style.display = "none";
  document.getElementById("partnerLogoLabel").innerHTML =
    '<i class="fas fa-cloud-upload-alt"></i> اختر شعار الشريك';

  if (partnerId) {
    modalTitle.textContent = "تعديل الشريك";
    const partner = appData.partners.find((p) => p.id === partnerId);
    if (partner) {
      document.getElementById("partnerId").value = partner.id;
      document.getElementById("partnerName").value = partner.name;
      if (partner.logo) {
        document.getElementById("partnerLogoPreview").src = partner.logo;
        document.getElementById("partnerLogoPreview").style.display = "block";
        document.getElementById("partnerLogoLabel").innerHTML =
          '<i class="fas fa-sync-alt"></i> تغيير الشعار';
      }
    }
  } else {
    modalTitle.textContent = "إضافة شريك جديد";
  }
  modal.classList.add("active");
}

// Original `closePartnerModal`
function closePartnerModal() {
  document.getElementById("partnerModal").classList.remove("active");
}

// Original `savePartner` (now uses `saveItem` for Supabase)
async function savePartner(e) {
  e.preventDefault();
  const partnerId = document.getElementById("partnerId").value;
  const payload = {
    name: document.getElementById("partnerName").value,
    logo: document.getElementById("partnerLogoPreview").src, // Assumes logo is already Data URL or public URL
  };

  if (!payload.name) {
    showNotification("يرجى إدخال اسم الشريك!", "error");
    return;
  }

  const res = await saveItem(
    "partners",
    payload,
    partnerId ? parseInt(partnerId) : null
  );
  if (!res.error) closePartnerModal();
}

// Original `viewOrderDetails` (renamed to `openOrderDetails` for consistency)
function openOrderDetails(orderId) {
  const modal = document.getElementById("orderModal"); // Original ID was `orderModal`
  const order = appData.orders.find((o) => o.id === orderId);

  if (order) {
    document.getElementById("orderIdText").textContent = "#" + order.id;
    document.getElementById("detailName").textContent = order.name;
    document.getElementById("detailPhone").textContent = order.phone;
    document.getElementById("detailService").textContent = order.service;
    document.getElementById("detailDescription").textContent =
      order.description;
    document.getElementById("detailDate").textContent = new Date(
      order.created_at || order.date
    ).toLocaleString("ar-SA");
    document.getElementById("orderStatusSelect").value = order.status;

    modal.classList.add("active");
  }
}

// Original `closeOrderModal` (for order details modal)
function closeOrderModal() {
  document.getElementById("orderModal").classList.remove("active");
}

// Original `updateOrderStatus` (now uses `saveItem` for Supabase)
async function updateOrderStatus() {
  const orderId = parseInt(
    document.getElementById("orderIdText").textContent.replace("#", "")
  );
  const newStatus = document.getElementById("orderStatusSelect").value;

  const payload = { status: newStatus };
  const res = await saveItem("orders", payload, orderId);

  if (!res.error) {
    showNotification("تم تحديث حالة الطلب بنجاح!", "success");
    closeOrderModal();
  }
}

// Original `showConfirmModal`
function showConfirmModal(itemType, itemId, itemCategory) {
  const modal = document.getElementById("confirmModal");
  const message = document.getElementById("confirmMessage");

  message.textContent = `هل أنت متأكد من حذف ${itemType} رقم ${itemId}؟`;

  document
    .getElementById("confirmDeleteBtn")
    .setAttribute("data-item-id", itemId);
  document
    .getElementById("confirmDeleteBtn")
    .setAttribute("data-item-category", itemCategory);

  modal.classList.add("active");
}

// Original `closeConfirmModal`
function closeConfirmModal() {
  document.getElementById("confirmModal").classList.remove("active");
}

// Original `confirmDelete` (now calls `handleDelete` for Supabase)
async function confirmDelete() {
  const itemId = parseInt(this.getAttribute("data-item-id"));
  const itemCategory = this.getAttribute("data-item-category"); // e.g., 'services', 'projects', 'orders'

  await handleDelete(itemCategory, itemId); // `handleDelete` already updates UI and closes modal
}

// --- SETTINGS MANAGEMENT (Cloud Integration) ---

// Original `updateSettingsForm` (renamed to populate for clarity, populates from appData)
function updateSettingsForm() {
  const s = appData.settings;

  // General Settings
  document.getElementById("siteName").value = s.site_name || "";
  document.getElementById("siteSlogan").value = s.site_slogan || "";
  document.getElementById("copyrightText").value = s.copyright_text || "";

  // Contact Settings
  document.getElementById("contactPhone").value = s.phone || "";
  document.getElementById("contactEmail").value = s.email || "";
  document.getElementById("contactAddress").value = s.address || "";
  document.getElementById("whatsappNumber").value = s.phone || ""; // Matches contactPhone for consistency

  // Social Settings
  document.getElementById("facebookUrl").value = s.facebook_url || "";
  document.getElementById("twitterUrl").value = s.twitter_url || "";
  document.getElementById("instagramUrl").value = s.instagram_url || "";
  document.getElementById("linkedinUrl").value = s.linkedin_url || "";
}

// Original `saveGeneralSettings` (now uses `updateCloudSettings` for Supabase)
async function saveGeneralSettings(e) {
  e.preventDefault();
  const payload = {
    site_name: document.getElementById("siteName").value,
    site_slogan: document.getElementById("siteSlogan").value,
    copyright_text: document.getElementById("copyrightText").value,
  };
  await updateCloudSettings(payload);
}

// Original `saveContactSettings` (now uses `updateCloudSettings` for Supabase)
async function saveContactSettings(e) {
  e.preventDefault();
  const payload = {
    phone: document.getElementById("contactPhone").value,
    email: document.getElementById("contactEmail").value,
    address: document.getElementById("contactAddress").value,
  };
  await updateCloudSettings(payload);
}

// Original `saveSocialSettings` (now uses `updateCloudSettings` for Supabase)
async function saveSocialSettings(e) {
  e.preventDefault();
  const payload = {
    facebook_url: document.getElementById("facebookUrl").value,
    twitter_url: document.getElementById("twitterUrl").value,
    instagram_url: document.getElementById("instagramUrl").value,
    linkedin_url: document.getElementById("linkedinUrl").value,
  };
  await updateCloudSettings(payload);
}

// Helper to update settings in Supabase
async function updateCloudSettings(payload) {
  showLoading();
  const { error } = await _supabase
    .from("settings")
    .update(payload)
    .eq("id", 1); // Assuming 'id' 1 for single settings row
  hideLoading();
  if (error) showNotification(error.message, "error");
  else {
    showNotification("تم تحديث الإعدادات بنجاح", "success");
    await fetchAllCloudData(); // Re-fetch to update appData and UI
  }
}

// --- UTILITIES & HELPERS (Original + Minor Enhancements) ---

// Original `getNextId` (Still useful for new items before DB returns ID, but Supabase assigns primary key)
function getNextId(items) {
  if (items.length === 0) return 1;
  return Math.max(...items.map((item) => item.id || 0)) + 1; // Handle potential null/undefined IDs
}

// Original `setupImagePreview`
function setupImagePreview(inputId, previewId, labelId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  const label = document.getElementById(labelId);

  if (!input || !preview || !label) {
    console.warn(
      `Image preview setup failed for IDs: ${inputId}, ${previewId}, ${labelId}`
    );
    return;
  }

  input.addEventListener("change", function () {
    if (this.files && this.files[0]) {
      const reader = new FileReader();
      reader.onload = function (e) {
        preview.src = e.target.result;
        preview.style.display = "block";
        label.innerHTML = '<i class="fas fa-sync-alt"></i> تغيير الصورة';
      };
      reader.readAsDataURL(this.files[0]);
    } else {
      preview.src = "";
      preview.style.display = "none";
      label.innerHTML = '<i class="fas fa-cloud-upload-alt"></i> اختر صورة';
    }
  });
}

// Original `showNotification` (with minor enhancements)
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        right: 20px;
        background-color: ${
          type === "success"
            ? "#28a745"
            : type === "error"
            ? "#dc3545"
            : "#17a2b8"
        };
        color: white;
        padding: 15px 25px;
        border-radius: 5px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 3000;
        font-weight: 500;
        animation: slideIn 0.3s ease forwards;
        max-width: 300px; /* Adjusted for better appearance */
        opacity: 0;
    `;

  notification.textContent = message;
  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.opacity = "1";
  }, 10);

  // Animate out and remove
  setTimeout(() => {
    notification.style.animation = "slideOut 0.3s ease forwards";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);

  // Add CSS keyframes if not present (to ensure animations work)
  if (!document.getElementById("notification-keyframes")) {
    const style = document.createElement("style");
    style.id = "notification-keyframes";
    style.textContent = `
            @keyframes slideIn {
                from { transform: translateX(100%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(100%); opacity: 0; }
            }
        `;
    document.head.appendChild(style);
  }
}

// Original `showLoading` / `hideLoading` (with minor enhancements)
function showLoading() {
  let overlay = document.getElementById("globalSpinner");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "globalSpinner";
    overlay.style.cssText =
      "position:fixed; top:0; left:0; width:100%; height:100%; background:rgba(0,0,0,0.5); display:flex; align-items:center; justify-content:center; z-index:9999;";
    overlay.innerHTML =
      '<div style="width:50px; height:50px; border:5px solid #f3f3f3; border-top:5px solid var(--primary-color); border-radius:50%; animation:spin 1s linear infinite;"></div><style>@keyframes spin {0%{transform:rotate(0deg)} 100%{transform:rotate(360deg)}}</style>';
    document.body.appendChild(overlay);
  }
  overlay.style.display = "flex";
}

function hideLoading() {
  const overlay = document.getElementById("globalSpinner");
  if (overlay) overlay.style.display = "none";
}

// --- EVENT REGISTRATION FUNCTIONS (Keeping original structure) ---

function initTabNavigation() {
  const menuItems = document.querySelectorAll(".menu-item");
  menuItems.forEach((item) => {
    item.addEventListener("click", async function (e) {
      e.preventDefault();

      menuItems.forEach((i) => i.classList.remove("active"));
      this.classList.add("active");

      const tabContents = document.querySelectorAll(".tab-content");
      tabContents.forEach((tab) => tab.classList.remove("active"));

      const tabId = this.getAttribute("data-tab");
      document.getElementById(tabId).classList.add("active");

      updatePageTitle(this); // Original `updatePageTitle`
      updateTabData(tabId); // Original `updateTabData`

      // Reset infinite scroll for orders tab if applicable
      if (tabId === "ordersTab") {
        resetOrdersInfinite();
        updateOrdersTable(); // Initial render for orders tab
      } else if (tabId === "dashboardTab") {
        ordersDisplayMode = "limited"; // Ensure dashboard shows limited orders
        updateOrdersTable(); // Render limited orders for dashboard
      }
    });
  });
}

function initCrudButtons() {
  document
    .getElementById("addServiceBtn")
    ?.addEventListener("click", () => openServiceModal());
  document
    .getElementById("addFirstServiceBtn")
    ?.addEventListener("click", () => openServiceModal());
  document
    .getElementById("addProjectBtn")
    ?.addEventListener("click", () => openProjectModal());
  document
    .getElementById("addFirstProjectBtn")
    ?.addEventListener("click", () => openProjectModal());
  document
    .getElementById("addPartnerBtn")
    ?.addEventListener("click", () => openPartnerModal());
  document
    .getElementById("addFirstPartnerBtn")
    ?.addEventListener("click", () => openPartnerModal());
}

function initModalCloseButtons() {
  document
    .getElementById("closeServiceModal")
    ?.addEventListener("click", closeServiceModal);
  document
    .getElementById("closeProjectModal")
    ?.addEventListener("click", closeProjectModal);
  document
    .getElementById("closePartnerModal")
    ?.addEventListener("click", closePartnerModal);
  document
    .getElementById("closeOrderModal")
    ?.addEventListener("click", closeOrderModal); // For order details modal
  document
    .getElementById("closeConfirmModal")
    ?.addEventListener("click", closeConfirmModal);

  // General modal close on backdrop click
  window.onclick = function (event) {
    if (event.target.classList.contains("modal")) {
      event.target.classList.remove("active");
      document.body.style.overflow = "auto"; // Restore scroll
    }
  };
}

function initFormSubmissions() {
  document
    .getElementById("serviceForm")
    ?.addEventListener("submit", saveService);
  document
    .getElementById("projectForm")
    ?.addEventListener("submit", saveProject);
  document
    .getElementById("partnerForm")
    ?.addEventListener("submit", savePartner);

  document
    .getElementById("generalSettingsForm")
    ?.addEventListener("submit", saveGeneralSettings);
  document
    .getElementById("contactSettingsForm")
    ?.addEventListener("submit", saveContactSettings);
  document
    .getElementById("socialSettingsForm")
    ?.addEventListener("submit", saveSocialSettings);
}

function initSearchAndFilterHandlers() {
  document
    .getElementById("orderFilter")
    ?.addEventListener("change", filterOrders);
  document
    .getElementById("orderSearch")
    ?.addEventListener("input", filterOrders);
  document
    .getElementById("orderSort")
    ?.addEventListener("change", updateOrdersTable); // Original `orderSortEl`

  document
    .getElementById("serviceSearch")
    ?.addEventListener("input", updateServicesTable); // Original `serviceSearchEl`

  document
    .getElementById("projectSearch")
    ?.addEventListener("input", updateProjectsTable); // Original `projectSearchEl`
  document
    .getElementById("projectSort")
    ?.addEventListener("change", updateProjectsTable); // Original `projectSortEl`

  document
    .getElementById("partnerSearch")
    ?.addEventListener("input", updatePartnersTable); // Original `partnerSearchEl`
}

function initSettingsTabNavigation() {
  const settingsTabs = document.querySelectorAll(".tab-btn[data-settings-tab]");
  settingsTabs.forEach((tab) => {
    tab.addEventListener("click", function () {
      const tabId = this.getAttribute("data-settings-tab");

      settingsTabs.forEach((t) => t.classList.remove("active"));
      this.classList.add("active");

      const settingsContents = document.querySelectorAll(
        "#settingsTab .tab-content"
      );
      settingsContents.forEach((content) => content.classList.remove("active"));

      document.getElementById(tabId + "Settings").classList.add("active");
    });
  });
}

function initOrderActionButtons() {
  document
    .getElementById("updateOrderStatusBtn")
    ?.addEventListener("click", updateOrderStatus);
  document
    .getElementById("deleteOrderBtn")
    ?.addEventListener("click", function () {
      const orderId = parseInt(
        document.getElementById("orderIdText").textContent.replace("#", "")
      );
      showConfirmModal("طلب الخدمة", orderId, "orders"); // Ensure category matches table name
    });
}

function initConfirmModalHandlers() {
  document
    .getElementById("confirmDeleteBtn")
    ?.addEventListener("click", confirmDelete);
  document
    .getElementById("cancelDeleteBtn")
    ?.addEventListener("click", closeConfirmModal);
}

function initImagePreviews() {
  setupImagePreview("serviceImage", "serviceImagePreview", "serviceImageLabel");
  setupImagePreview("projectImage", "projectImagePreview", "projectImageLabel");
  setupImagePreview("partnerLogo", "partnerLogoPreview", "partnerLogoLabel"); // Original `partnerLogo`
}

// END OF FILE
