// =====================================================
// KONFIGURASI
// Ganti URL di bawah dengan URL Apps Script kamu
// =====================================================
const API_URL = "https://script.google.com/macros/s/AKfycbyf4IswUjiWXzQI0qZeBP99c2Cc_AANdtO0ZPcfEXrw_xDMJ7JJYsG67lM_0D19YUstyg/exec";

let productsData = [];

// =====================================================
// MUAT PRODUK SAAT HALAMAN DIBUKA
// =====================================================
async function loadProducts() {
  try {
    const response = await fetch(`${API_URL}?action=getProducts`);
    const data = await response.json();

    if (!data.success) throw new Error(data.error);

    productsData = data.products;
    renderProducts(productsData);
    populateProductDropdown(productsData);

  } catch (err) {
    document.getElementById("loading-msg").textContent =
      "⚠️ Gagal memuat produk. Silakan refresh halaman.";
    console.error("Error memuat produk:", err);
  }
}

// =====================================================
// TAMPILKAN KARTU PRODUK
// =====================================================
function renderProducts(products) {
  const grid = document.getElementById("product-grid");
  grid.innerHTML = "";

  if (products.length === 0) {
    grid.innerHTML = "<p>Belum ada produk tersedia.</p>";
    return;
  }

  products.forEach(p => {
    const inStock = p.stock > 0;
    const card = document.createElement("div");
    card.className = "product-card";
    card.innerHTML = `
      <img
        src="${p.image_url || 'https://via.placeholder.com/300x180?text=Tidak+Ada+Gambar'}"
        alt="${p.name}"
        onerror="this.src='https://via.placeholder.com/300x180?text=Tidak+Ada+Gambar'"
      />
      <div class="product-card-body">
        <h3>${p.name}</h3>
        <p>${p.description || ""}</p>
        <div class="product-price">Rp ${parseInt(p.price).toLocaleString('id-ID')}</div>
        <div class="product-stock ${inStock ? "" : "out-of-stock"}">
          ${inStock ? `${p.stock} tersedia` : "Stok habis"}
        </div>
      </div>
    `;
    grid.appendChild(card);
  });
}

// =====================================================
// ISI DROPDOWN PRODUK DI FORM PESANAN
// =====================================================
function populateProductDropdown(products) {
  const select = document.getElementById("product-select");
  select.innerHTML = '<option value="">-- Pilih produk --</option>';

  products.forEach(p => {
    if (p.stock > 0) {
      const option = document.createElement("option");
      option.value = p.id;
      option.textContent = `${p.name} — Rp ${parseInt(p.price).toLocaleString('id-ID')}`;
      select.appendChild(option);
    }
  });
}

// =====================================================
// KIRIM PESANAN
// =====================================================
async function submitOrder() {
  const name      = document.getElementById("customer-name").value.trim();
  const email     = document.getElementById("customer-email").value.trim();
  const productId = document.getElementById("product-select").value;
  const quantity  = parseInt(document.getElementById("quantity").value);
  const btn       = document.getElementById("submit-btn");

  // Validasi dasar
  if (!name || !email || !productId || !quantity) {
    showMessage("Mohon isi semua kolom yang tersedia.", "error");
    return;
  }

  // Nonaktifkan tombol saat proses pengiriman
  btn.disabled = true;
  btn.textContent = "Memproses...";
  clearMessage();

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      body: JSON.stringify({
        action: "submitOrder",
        customer_name: name,
        email: email,
        product_id: productId,
        quantity: quantity
      })
    });

    const data = await response.json();

    if (data.success) {
      showMessage(
        `✅ Pesanan berhasil! ID pesanan kamu: ${data.order_id}. Kami akan segera menghubungi kamu.`,
        "success"
      );
      // Perbarui produk untuk menampilkan stok terbaru
      loadProducts();
      // Reset form
      document.getElementById("customer-name").value = "";
      document.getElementById("customer-email").value = "";
      document.getElementById("product-select").value = "";
      document.getElementById("quantity").value = "1";
    } else {
      showMessage(`❌ Error: ${data.error}`, "error");
    }

  } catch (err) {
    showMessage("❌ Terjadi kesalahan. Silakan coba lagi.", "error");
    console.error("Error kirim pesanan:", err);
  } finally {
    btn.disabled = false;
    btn.textContent = "Pesan Sekarang";
  }
}

// =====================================================
// HELPER: Tampilkan / hapus pesan
// =====================================================
function showMessage(text, type) {
  const msg = document.getElementById("form-message");
  msg.textContent = text;
  msg.className = type;
}

function clearMessage() {
  const msg = document.getElementById("form-message");
  msg.textContent = "";
  msg.style.display = "none";
}

// Muat produk saat halaman dibuka
loadProducts();
