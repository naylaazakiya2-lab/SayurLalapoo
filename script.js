// =============================================
//  TOKO SAYUR LALAPOO — script.js
//  Fitur:
//  1. Keranjang Belanja (cart) — btn-tambah
//  2. Badge counter keranjang di navbar
//  3. Notifikasi toast saat produk ditambah
//  4. Highlight baris tabel produk aktif
//  5. Form kontak validasi & pesan sukses
//  6. Navbar shrink saat scroll
//  7. Animasi scroll masuk (IntersectionObserver)
//  8. Smooth active link navbar (scroll spy)
// =============================================

/* ──────────────────────────────────────────
   1. STATE KERANJANG
────────────────────────────────────────── */
const cart = {}; // { "nama produk": { nama, harga, qty } }

/* ──────────────────────────────────────────
   2. INISIALISASI BADGE KERANJANG DI NAVBAR
────────────────────────────────────────── */
function initCartBadge() {
  const navbar = document.querySelector(".navbar");
  const badge = document.createElement("button");
  badge.id = "cart-btn";
  badge.innerHTML = `🛒 Keranjang <span id="cart-count" class="cart-badge">0</span>`;
  badge.setAttribute("aria-label", "Lihat keranjang belanja");
  badge.style.cssText = `
    background: #16a34a;
    color: #fff;
    border: none;
    border-radius: 50px;
    padding: 8px 18px;
    font-size: 0.88rem;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 6px;
    transition: background 0.2s, transform 0.1s;
    font-family: inherit;
    position: relative;
  `;
  badge.addEventListener("mouseenter", () => badge.style.background = "#15803d");
  badge.addEventListener("mouseleave", () => (badge.style.background = "#16a34a"));
  badge.addEventListener("click", toggleCartPanel);
  navbar.appendChild(badge);

  // Style badge count
  const style = document.createElement("style");
  style.textContent = `
    .cart-badge {
      background: #fff;
      color: #16a34a;
      border-radius: 50px;
      padding: 1px 8px;
      font-size: 0.8rem;
      font-weight: 700;
      min-width: 22px;
      text-align: center;
      transition: transform 0.2s;
    }
    .cart-badge.bump {
      transform: scale(1.4);
    }
    /* ── Panel Keranjang ── */
    #cart-panel {
      position: fixed;
      top: 0; right: -380px;
      width: 360px;
      height: 100vh;
      background: #fff;
      box-shadow: -4px 0 24px rgba(0,0,0,0.13);
      z-index: 999;
      display: flex;
      flex-direction: column;
      transition: right 0.32s cubic-bezier(.4,0,.2,1);
      font-family: "Segoe UI", Arial, sans-serif;
    }
    #cart-panel.open { right: 0; }
    #cart-overlay {
      display: none;
      position: fixed; inset: 0;
      background: rgba(0,0,0,0.35);
      z-index: 998;
    }
    #cart-overlay.open { display: block; }
    .cart-header {
      background: #16a34a;
      color: #fff;
      padding: 18px 20px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .cart-header h3 { font-size: 1rem; }
    .cart-close {
      background: none; border: none;
      color: #fff; font-size: 1.4rem;
      cursor: pointer; line-height: 1;
    }
    .cart-items {
      flex: 1; overflow-y: auto;
      padding: 16px 20px;
    }
    .cart-empty {
      text-align: center; color: #9ca3af;
      margin-top: 48px; font-size: 0.95rem;
    }
    .cart-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 12px 0;
      border-bottom: 1px solid #f3f4f6;
      gap: 8px;
    }
    .cart-item-info { flex: 1; }
    .cart-item-name { font-weight: 600; font-size: 0.88rem; color: #1f2937; }
    .cart-item-price { font-size: 0.82rem; color: #6b7280; margin-top: 2px; }
    .cart-qty-wrap {
      display: flex; align-items: center; gap: 6px;
    }
    .qty-btn {
      width: 28px; height: 28px;
      border: 1.5px solid #d1d5db;
      background: #fff; border-radius: 6px;
      font-size: 1rem; font-weight: 700;
      cursor: pointer; color: #16a34a;
      transition: background 0.15s;
      display: flex; align-items: center; justify-content: center;
    }
    .qty-btn:hover { background: #f0fdf4; }
    .qty-num { min-width: 22px; text-align: center; font-weight: 700; font-size: 0.9rem; }
    .cart-footer {
      padding: 16px 20px;
      border-top: 1px solid #e5e7eb;
      background: #f9fafb;
    }
    .cart-total {
      display: flex; justify-content: space-between;
      font-weight: 700; font-size: 1rem;
      margin-bottom: 14px; color: #1f2937;
    }
    .cart-whatsapp {
      display: block; width: 100%;
      background: #25d366; color: #fff;
      text-align: center; padding: 12px;
      border-radius: 50px; font-weight: 700;
      font-size: 0.95rem; text-decoration: none;
      transition: background 0.2s, transform 0.1s;
      border: none; cursor: pointer; font-family: inherit;
    }
    .cart-whatsapp:hover { background: #1ebe5c; transform: translateY(-1px); }
    .cart-clear {
      display: block; width: 100%;
      background: none; border: none;
      color: #ef4444; font-size: 0.82rem;
      margin-top: 10px; cursor: pointer;
      font-family: inherit;
    }
    /* ── Toast Notifikasi ── */
    #toast-container {
      position: fixed; bottom: 28px; left: 50%;
      transform: translateX(-50%);
      z-index: 1100;
      display: flex; flex-direction: column;
      align-items: center; gap: 8px;
      pointer-events: none;
    }
    .toast {
      background: #14532d;
      color: #d1fae5;
      padding: 10px 22px;
      border-radius: 50px;
      font-size: 0.88rem;
      font-weight: 600;
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
      opacity: 0;
      transform: translateY(20px);
      transition: opacity 0.3s, transform 0.3s;
      white-space: nowrap;
    }
    .toast.show {
      opacity: 1; transform: translateY(0);
    }
    /* ── Navbar Shrink ── */
    .navbar.shrink {
      height: 50px;
      box-shadow: 0 2px 12px rgba(0,0,0,0.1);
    }
    /* ── Scroll Reveal ── */
    .reveal {
      opacity: 0;
      transform: translateY(32px);
      transition: opacity 0.55s ease, transform 0.55s ease;
    }
    .reveal.visible {
      opacity: 1; transform: none;
    }
    /* ── Active nav link ── */
    .nav-links a.active-link {
      color: #16a34a;
      border-bottom: 2px solid #16a34a;
      padding-bottom: 2px;
    }
    /* ── Highlight baris tabel ── */
    tbody tr.added-row td {
      background: #f0fdf4;
      transition: background 0.4s;
    }
    /* ── Responsive panel ── */
    @media (max-width: 400px) {
      #cart-panel { width: 100%; }
    }
  `;
  document.head.appendChild(style);
}

/* ──────────────────────────────────────────
   3. PANEL KERANJANG
────────────────────────────────────────── */
function buildCartPanel() {
  // Overlay
  const overlay = document.createElement("div");
  overlay.id = "cart-overlay";
  overlay.addEventListener("click", toggleCartPanel);
  document.body.appendChild(overlay);

  // Panel
  const panel = document.createElement("div");
  panel.id = "cart-panel";
  panel.innerHTML = `
    <div class="cart-header">
      <h3>🛒 Keranjang Belanja</h3>
      <button class="cart-close" aria-label="Tutup keranjang">✕</button>
    </div>
    <div class="cart-items" id="cart-items-list">
      <p class="cart-empty">Keranjang masih kosong 🥬</p>
    </div>
    <div class="cart-footer">
      <div class="cart-total">
        <span>Total</span>
        <span id="cart-total-price">Rp 0</span>
      </div>
      <button class="cart-whatsapp" id="wa-order-btn">
        💬 Pesan via WhatsApp
      </button>
      <button class="cart-clear" id="cart-clear-btn">Kosongkan keranjang</button>
    </div>
  `;
  document.body.appendChild(panel);

  panel.querySelector(".cart-close").addEventListener("click", toggleCartPanel);
  panel.querySelector("#cart-clear-btn").addEventListener("click", clearCart);
  panel.querySelector("#wa-order-btn").addEventListener("click", orderViaWhatsApp);
}

function toggleCartPanel() {
  document.getElementById("cart-panel").classList.toggle("open");
  document.getElementById("cart-overlay").classList.toggle("open");
}

/* ──────────────────────────────────────────
   4. UPDATE UI KERANJANG
────────────────────────────────────────── */
function updateCartUI() {
  const list = document.getElementById("cart-items-list");
  const totalEl = document.getElementById("cart-total-price");
  const countEl = document.getElementById("cart-count");

  const items = Object.values(cart);
  let total = 0;
  let totalQty = 0;

  if (items.length === 0) {
    list.innerHTML = `<p class="cart-empty">Keranjang masih kosong 🥬</p>`;
  } else {
    list.innerHTML = items.map(item => {
      const subtotal = item.hargaNum * item.qty;
      total += subtotal;
      totalQty += item.qty;
      return `
        <div class="cart-item">
          <div class="cart-item-info">
            <div class="cart-item-name">${item.nama}</div>
            <div class="cart-item-price">${item.satuan} × ${formatRupiah(item.hargaNum)}</div>
          </div>
          <div class="cart-qty-wrap">
            <button class="qty-btn" data-key="${item.key}" data-action="kurang">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" data-key="${item.key}" data-action="tambah">+</button>
          </div>
        </div>
      `;
    }).join("");

    // Event listener qty buttons
    list.querySelectorAll(".qty-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const key = btn.dataset.key;
        const action = btn.dataset.action;
        if (action === "tambah") {
          cart[key].qty++;
        } else {
          cart[key].qty--;
          if (cart[key].qty <= 0) delete cart[key];
        }
        updateCartUI();
      });
    });
  }

  totalEl.textContent = formatRupiah(total);

  // Badge
  countEl.textContent = totalQty;
  countEl.classList.add("bump");
  setTimeout(() => countEl.classList.remove("bump"), 250);
}

/* ──────────────────────────────────────────
   5. TOMBOL "+ TAMBAH" DI TABEL
────────────────────────────────────────── */
function initAddToCart() {
  document.querySelectorAll(".btn-tambah").forEach(btn => {
    btn.addEventListener("click", () => {
      const row = btn.closest("tr");
      const cells = row.querySelectorAll("td");
      const nama = cells[0].textContent.trim();
      const satuan = cells[1].textContent.trim();
      const hargaStr = cells[2].textContent.trim();
      const hargaNum = parseHarga(hargaStr);
      const key = nama;

      if (cart[key]) {
        cart[key].qty++;
      } else {
        cart[key] = { key, nama, satuan, hargaStr, hargaNum, qty: 1 };
      }

      updateCartUI();
      showToast(`${nama} ditambahkan ke keranjang ✅`);
      highlightRow(row);
    });
  });
}

/* ──────────────────────────────────────────
   6. HIGHLIGHT BARIS TABEL
────────────────────────────────────────── */
function highlightRow(row) {
  row.classList.add("added-row");
  setTimeout(() => row.classList.remove("added-row"), 1200);
}

/* ──────────────────────────────────────────
   7. TOAST NOTIFIKASI
────────────────────────────────────────── */
function initToastContainer() {
  const container = document.createElement("div");
  container.id = "toast-container";
  document.body.appendChild(container);
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => {
    requestAnimationFrame(() => toast.classList.add("show"));
  });

  setTimeout(() => {
    toast.classList.remove("show");
    setTimeout(() => toast.remove(), 350);
  }, 2500);
}

/* ──────────────────────────────────────────
   8. PESAN VIA WHATSAPP
────────────────────────────────────────── */
function orderViaWhatsApp() {
  const items = Object.values(cart);
  if (items.length === 0) {
    showToast("Keranjang masih kosong! 🥬");
    return;
  }

  const nomorWA = "6281234567890"; // Sesuaikan nomor
  let pesan = "Halo LalaPoo, saya ingin memesan:%0A%0A";
  let total = 0;

  items.forEach(item => {
    const subtotal = item.hargaNum * item.qty;
    total += subtotal;
    pesan += `• ${item.nama} x${item.qty} (${item.satuan}) = ${formatRupiah(subtotal)}%0A`;
  });

  pesan += `%0A*Total: ${formatRupiah(total)}*%0A%0ATerima kasih! 🙏`;

  window.open(`https://wa.me/${nomorWA}?text=${pesan}`, "_blank");
}

/* ──────────────────────────────────────────
   9. KOSONGKAN KERANJANG
────────────────────────────────────────── */
function clearCart() {
  Object.keys(cart).forEach(k => delete cart[k]);
  updateCartUI();
  showToast("Keranjang dikosongkan 🗑️");
}

/* ──────────────────────────────────────────
   10. FORM KONTAK — VALIDASI & PESAN SUKSES
────────────────────────────────────────── */
function initFormKontak() {
  const form = document.getElementById("form-kontak");
  const pesanSukses = document.getElementById("pesan-sukses");

  if (!form) return;

  // Validasi input real-time — border merah/hijau
  form.querySelectorAll("input, textarea").forEach(field => {
    field.addEventListener("blur", () => validateField(field));
    field.addEventListener("input", () => {
      if (field.style.borderColor === "rgb(239, 68, 68)") validateField(field);
    });
  });

  form.addEventListener("submit", e => {
    e.preventDefault();

    const fields = [...form.querySelectorAll("input, textarea")];
    const allValid = fields.every(f => validateField(f));

    if (!allValid) {
      showToast("Mohon lengkapi semua kolom dengan benar ⚠️");
      return;
    }

    // Simulasi pengiriman
    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.textContent = "⏳ Mengirim...";
    submitBtn.disabled = true;

    setTimeout(() => {
      pesanSukses.style.display = "block";
      form.reset();
      fields.forEach(f => {
        f.style.borderColor = "#e5e7eb";
        f.style.backgroundColor = "#ffffff";
      });
      submitBtn.textContent = "📨 Kirim Pesan";
      submitBtn.disabled = false;

      // Sembunyikan pesan sukses setelah 5 detik
      setTimeout(() => (pesanSukses.style.display = "none"), 5000);
    }, 1200);
  });
}

function validateField(field) {
  const val = field.value.trim();
  let valid = true;

  if (field.type === "tel") {
    valid = /^[0-9]{9,15}$/.test(val.replace(/[-\s]/g, ""));
  } else {
    valid = val.length >= 2;
  }

  field.style.borderColor = valid ? "#16a34a" : "#ef4444";
  field.style.backgroundColor = valid ? "#f0fdf4" : "#fff5f5";
  return valid;
}

/* ──────────────────────────────────────────
   11. NAVBAR SHRINK SAAT SCROLL
────────────────────────────────────────── */
function initNavbarShrink() {
  const navbar = document.querySelector(".navbar");
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("shrink", window.scrollY > 60);
  }, { passive: true });
}

/* ──────────────────────────────────────────
   12. SCROLL REVEAL (IntersectionObserver)
────────────────────────────────────────── */
function initScrollReveal() {
  // Tambahkan class .reveal ke elemen-elemen section
  const targets = document.querySelectorAll(
    ".section-produk table, .langkah-list li, .kontak-wrap, .hero-teks, .hero-img"
  );

  targets.forEach((el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = `${(i % 4) * 80}ms`;
  });

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  targets.forEach(el => observer.observe(el));
}

/* ──────────────────────────────────────────
   13. SCROLL SPY — ACTIVE NAV LINK
────────────────────────────────────────── */
function initScrollSpy() {
  const sections = document.querySelectorAll("section[id]");
  const links = document.querySelectorAll(".nav-links a");

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(a => {
          a.classList.toggle(
            "active-link",
            a.getAttribute("href") === `#${entry.target.id}`
          );
        });
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sections.forEach(s => observer.observe(s));
}

/* ──────────────────────────────────────────
   14. HELPER: FORMAT RUPIAH & PARSE HARGA
────────────────────────────────────────── */
function formatRupiah(num) {
  return "Rp " + num.toLocaleString("id-ID");
}

function parseHarga(str) {
  // "Rp 3.000" → 3000
  return parseInt(str.replace(/[^0-9]/g, ""), 10) || 0;
}

/* ──────────────────────────────────────────
   INIT SEMUA FITUR
────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {
  initCartBadge();
  buildCartPanel();
  initToastContainer();
  initAddToCart();
  initFormKontak();
  initNavbarShrink();
  initScrollReveal();
  initScrollSpy();
  updateCartUI();
});
