/**
 * ========================================
 * موقع رفع ومشاركة الملفات — Application Logic
 * ========================================
 */

// === التهيئة الأولية — Initialization ===
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initNavbar();
  initUpload();
  initGeolocation();
  initScrollAnimations();
  checkForDownloadPage();
});

// === إدارة قاعدة البيانات المحلية — Local Storage DB ===
const DB = {
  get(key) {
    try {
      return JSON.parse(localStorage.getItem(key));
    } catch {
      return null;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

// === نظام الإشعارات — Toast Notification System ===
function showToast(message, type = 'info', duration = 3500) {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;

  // أيقونات لكل نوع
  const icons = {
    success: '✅',
    error: '❌',
    info: 'ℹ️',
    warning: '⚠️'
  };

  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${message}</span>`;
  container.appendChild(toast);

  // إزالة الإشعار بعد المدة المحددة
  setTimeout(() => {
    toast.classList.add('hide');
    setTimeout(() => toast.remove(), 300);
  }, duration);
}

// === الوضع الداكن — Dark Mode Toggle ===
function initTheme() {
  const toggle = document.getElementById('theme-toggle');
  const savedTheme = DB.get('theme') || 'light';

  // تطبيق الثيم المحفوظ
  document.documentElement.setAttribute('data-theme', savedTheme);
  updateThemeIcon(savedTheme);

  toggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', next);
    DB.set('theme', next);
    updateThemeIcon(next);
    showToast(
      next === 'dark' ? 'تم تفعيل الوضع الداكن 🌙' : 'تم تفعيل الوضع الفاتح ☀️',
      'info'
    );
  });
}

function updateThemeIcon(theme) {
  const toggle = document.getElementById('theme-toggle');
  toggle.textContent = theme === 'dark' ? '☀️' : '🌙';
}

// === شريط التنقل — Navbar Scroll Effect ===
function initNavbar() {
  const navbar = document.querySelector('.navbar');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });
}

// === نظام رفع الملفات — File Upload System ===
let selectedFile = null;

function initUpload() {
  const uploadArea = document.getElementById('upload-area');
  const fileInput = document.getElementById('file-input');
  const browseBtn = document.getElementById('browse-btn');
  const uploadBtn = document.getElementById('upload-btn');
  const removeBtn = document.getElementById('remove-file');

  if (!uploadArea || !fileInput || !browseBtn || !uploadBtn || !removeBtn) return;

  // النقر على زر الاختيار
  browseBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    fileInput.click();
  });

  // النقر على منطقة الرفع
  uploadArea.addEventListener('click', () => {
    fileInput.click();
  });

  // اختيار ملف
  fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  });

  // السحب والإفلات — Drag & Drop
  uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    uploadArea.classList.add('drag-over');
  });

  uploadArea.addEventListener('dragleave', () => {
    uploadArea.classList.remove('drag-over');
  });

  uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.classList.remove('drag-over');
    if (e.dataTransfer.files.length > 0) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  });

  // إزالة الملف
  removeBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    clearFileSelection();
  });

  // بدء الرفع
  uploadBtn.addEventListener('click', () => {
    if (selectedFile) {
      startUpload();
    }
  });
}

function handleFileSelect(file) {
  selectedFile = file;

  // عرض معلومات الملف
  const fileInfo = document.getElementById('file-info');
  const fileName = document.getElementById('file-name');
  const fileSize = document.getElementById('file-size');
  const uploadBtnContainer = document.getElementById('upload-btn-container');

  fileName.textContent = file.name;
  fileSize.textContent = formatFileSize(file.size);
  fileInfo.classList.add('visible');
  uploadBtnContainer.classList.add('visible');

  // إخفاء النتيجة السابقة
  const uploadResult = document.getElementById('upload-result');
  if (uploadResult) uploadResult.classList.remove('visible');

  showToast(`تم اختيار: ${file.name}`, 'info');
}

function clearFileSelection() {
  selectedFile = null;
  document.getElementById('file-input').value = '';
  document.getElementById('file-info').classList.remove('visible');
  document.getElementById('upload-btn-container').classList.remove('visible');
  document.getElementById('upload-result').classList.remove('visible');
  resetProgress();
}

function formatFileSize(bytes) {
  if (bytes === 0) return '0 بايت';
  const units = ['بايت', 'كيلوبايت', 'ميجابايت', 'جيجابايت'];
  const k = 1024;
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + units[i];
}

// === محاكاة الرفع — Simulated Upload ===
function startUpload() {
  const progressContainer = document.getElementById('progress-container');
  const progressFill = document.getElementById('progress-fill');
  const progressPercent = document.getElementById('progress-percent');
  const progressStatus = document.getElementById('progress-status');
  const uploadBtn = document.getElementById('upload-btn');

  // تعطيل زر الرفع
  uploadBtn.disabled = true;
  uploadBtn.innerHTML = '<span class="spinner"></span> جاري الرفع...';

  // إظهار شريط التقدم
  progressContainer.classList.add('visible');
  progressFill.style.width = '0%';

  let progress = 0;
  const interval = setInterval(() => {
    // زيادة عشوائية لمحاكاة واقعية
    progress += Math.random() * 12 + 3;
    if (progress > 100) progress = 100;

    progressFill.style.width = progress + '%';
    progressPercent.textContent = Math.floor(progress) + '%';

    // حالات التقدم
    if (progress < 30) {
      progressStatus.textContent = 'جاري الرفع...';
    } else if (progress < 70) {
      progressStatus.textContent = 'جاري المعالجة...';
    } else if (progress < 100) {
      progressStatus.textContent = 'اكتمال قريب...';
    }

    if (progress >= 100) {
      clearInterval(interval);
      progressStatus.textContent = 'تم الرفع بنجاح!';
      onUploadComplete();
    }
  }, 200);
}

function onUploadComplete() {
  const uploadBtn = document.getElementById('upload-btn');
  uploadBtn.disabled = false;
  uploadBtn.innerHTML = '📤 رفع الملف';

  // إنشاء معرف فريد للملف
  const fileId = generateFileId();

  // حفظ بيانات الملف في التخزين المحلي
  const fileData = {
    id: fileId,
    name: selectedFile.name,
    size: selectedFile.size,
    type: selectedFile.type,
    uploadDate: new Date().toISOString(),
    downloads: 0
  };
  DB.set(`file_${fileId}`, fileData);

  // إنشاء رابط التحميل لصفحة download.html
  const currentUrl = window.location.href;
  const baseUrl = currentUrl.substring(0, currentUrl.lastIndexOf('/') + 1);
  const downloadLink = `${baseUrl}download.html?file=${fileId}`;

  // عرض النتيجة
  const uploadResult = document.getElementById('upload-result');
  const linkInput = document.getElementById('download-link');
  linkInput.value = downloadLink;
  uploadResult.classList.add('visible');

  showToast('تم رفع الملف بنجاح! 🎉', 'success');
}

function generateFileId() {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let id = '';
  for (let i = 0; i < 8; i++) {
    id += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return id;
}

function resetProgress() {
  const progressContainer = document.getElementById('progress-container');
  if (!progressContainer) return;
  
  progressContainer.classList.remove('visible');
  document.getElementById('progress-fill').style.width = '0%';
  document.getElementById('progress-percent').textContent = '0%';
  document.getElementById('progress-status').textContent = '';
}

// === نسخ الرابط — Copy Link ===
function copyLink() {
  const linkInput = document.getElementById('download-link');
  if (!linkInput) return;

  linkInput.select();
  linkInput.setSelectionRange(0, 99999);

  navigator.clipboard.writeText(linkInput.value).then(() => {
    showToast('تم نسخ الرابط بنجاح! 📋', 'success');
    const btn = document.querySelector('.copy-btn');
    const original = btn.textContent;
    btn.textContent = '✓ تم النسخ';
    setTimeout(() => btn.textContent = original, 2000);
  }).catch(() => {
    // Fallback
    document.execCommand('copy');
    showToast('تم نسخ الرابط! 📋', 'success');
  });
}

// === صفحة التحميل — Download Page ===
function checkForDownloadPage() {
  // التحقق من أننا في صفحة التحميل
  const downloadSection = document.getElementById('download-section');
  if (!downloadSection) return;

  const urlParams = new URLSearchParams(window.location.search);
  const fileId = urlParams.get('file');

  if (fileId) {
    showDownloadPage(fileId);
  } else {
    // لم يتم تحديد ملف
    downloadSection.innerHTML = `
      <div class="download-card">
        <div class="download-file-icon">❌</div>
        <h2>لا يوجد ملف</h2>
        <p style="color:var(--text-secondary); margin: 16px 0 28px;">
          الرجاء توفير رابط تحميل صحيح.
        </p>
        <div style="margin-top: 16px; display: flex; gap: 12px; justify-content: center;">
          <a href="index.html" class="btn btn-primary">🏠 الرئيسية</a>
        </div>
      </div>
    `;
  }
}

function showDownloadPage(fileId) {
  const fileData = DB.get(`file_${fileId}`);
  const downloadSection = document.getElementById('download-section');

  if (!fileData) {
    // الملف غير موجود
    downloadSection.innerHTML = `
      <div class="download-card">
        <div class="download-file-icon">❌</div>
        <h2>الملف غير موجود</h2>
        <p style="color:var(--text-secondary); margin: 16px 0 28px;">
          الرابط الذي تحاول الوصول إليه غير صالح أو انتهت صلاحيته.
        </p>
        <div style="margin-top: 16px; display: flex; gap: 12px; justify-content: center;">
          <a href="index.html" class="btn btn-primary">🏠 الرئيسية</a>
        </div>
      </div>
    `;
    return;
  }

  // زيادة عداد التحميل
  fileData.downloads = (fileData.downloads || 0);
  DB.set(`file_${fileId}`, fileData);

  // عرض صفحة التحميل
  document.getElementById('dl-file-name').textContent = fileData.name;
  document.getElementById('dl-file-size').textContent = formatFileSize(fileData.size);
  document.getElementById('dl-file-date').textContent = new Date(fileData.uploadDate).toLocaleDateString('ar');
  document.getElementById('dl-download-count').textContent = `${fileData.downloads} مرة تحميل`;

  // تحديث عنوان الصفحة
  document.title = `تحميل: ${fileData.name} — رفع الملفات`;
}

function downloadFile() {
  const urlParams = new URLSearchParams(window.location.search);
  const fileId = urlParams.get('file');
  const fileData = DB.get(`file_${fileId}`);

  if (fileData) {
    // زيادة عداد التحميل
    fileData.downloads += 1;
    DB.set(`file_${fileId}`, fileData);
    const downloadCountElem = document.getElementById('dl-download-count');
    if (downloadCountElem) downloadCountElem.textContent = `${fileData.downloads} مرة تحميل`;

    showToast('جاري تحضير التحميل... 📥', 'info');

    // محاكاة تحميل (في بيئة حقيقية سيتم تحميل الملف من الخادم)
    setTimeout(() => {
      showToast('تم بدء التحميل! ✅', 'success');
    }, 1500);
  }
}

// === الموقع الجغرافي — Geolocation ===
function initGeolocation() {
  const geoSection = document.getElementById('geo-section');
  if (geoSection) {
    geoSection.classList.remove('hidden');
  }
}

function requestLocation() {
  if (!navigator.geolocation) {
    showToast('متصفحك لا يدعم خدمة تحديد الموقع', 'error');
    return;
  }

  showToast('جاري تحديد موقعك... 📍', 'info');

  navigator.geolocation.getCurrentPosition(
    (position) => onLocationSuccess(position),
    (error) => onLocationError(error),
    { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
  );
}

async function onLocationSuccess(position) {
  const { latitude, longitude } = position.coords;

  try {
    // الحصول على اسم المدينة عبر Nominatim API
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&accept-language=ar`
    );
    const data = await response.json();

    const city = data.address?.city || data.address?.town || data.address?.village || data.address?.state || 'موقعك';
    const country = data.address?.country || '';

    // تحديث واجهة الموقع الجغرافي
    const geoCard = document.querySelector('.geo-card');
    if (geoCard) {
      geoCard.innerHTML = `
        <div class="geo-welcome">
          <h3>📍 أهلاً بك من ${city}!</h3>
          <p>سعداء بزيارتك من ${country}</p>
        </div>
        <div class="geo-details">
          <span class="geo-chip">🏙️ ${city}</span>
          <span class="geo-chip">🌍 ${country}</span>
          <span class="geo-chip">📐 ${latitude.toFixed(4)}, ${longitude.toFixed(4)}</span>
        </div>
        <div id="geo-map"></div>
      `;
    }

    // تهيئة الخريطة بـ Leaflet.js
    initMap(latitude, longitude, city);

    showToast(`مرحباً بك من ${city}! 🎉`, 'success');

  } catch (err) {
    // في حال فشل Nominatim، نعرض الإحداثيات فقط
    const geoCard = document.querySelector('.geo-card');
    if (geoCard) {
      geoCard.innerHTML = `
        <div class="geo-welcome">
          <h3>📍 تم تحديد موقعك!</h3>
          <p>الإحداثيات: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}</p>
        </div>
        <div class="geo-details">
          <span class="geo-chip">📐 ${latitude.toFixed(4)}, ${longitude.toFixed(4)}</span>
        </div>
        <div id="geo-map"></div>
      `;
    }

    initMap(latitude, longitude, 'موقعك');
  }
}

function initMap(lat, lng, label) {
  const mapElement = document.getElementById('geo-map');
  if (!mapElement) return;

  const map = L.map('geo-map').setView([lat, lng], 13);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '&copy; OpenStreetMap'
  }).addTo(map);

  L.marker([lat, lng])
    .addTo(map)
    .bindPopup(`<b>${label}</b>`)
    .openPopup();
}

function onLocationError(error) {
  const messages = {
    1: 'تم رفض إذن الوصول للموقع',
    2: 'لا يمكن تحديد الموقع حالياً',
    3: 'انتهت مهلة تحديد الموقع'
  };

  showToast(messages[error.code] || 'حدث خطأ في تحديد الموقع', 'error');
}

// === حركات التمرير — Scroll Animations ===
function initScrollAnimations() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
  );

  document.querySelectorAll('.animate-on-scroll').forEach((el) => {
    observer.observe(el);
  });
}

// === التنقل السلس — Smooth Scroll ===
function scrollToUpload() {
  const uploadSection = document.getElementById('upload-section');
  if (uploadSection) {
    uploadSection.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  } else {
    // Redirect to upload page if not on it
    window.location.href = 'upload.html';
  }
}
