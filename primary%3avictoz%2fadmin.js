const getStorage = (key) => { try { return JSON.parse(localStorage.getItem(key)) || []; } catch (e) { return []; } };
const setStorage = (key, data) => { try { localStorage.setItem(key, JSON.stringify(data)); return true; } catch (e) { alert("⚠️ Storage Limit Reached!"); return false; } };

const compressImage = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader(); reader.readAsDataURL(file);
  reader.onload = (event) => {
    const img = new Image(); img.src = event.target.result;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const MAX_WIDTH = 800; let width = img.width; let height = img.height;
      if (width > MAX_WIDTH) { height = Math.round((height * MAX_WIDTH) / width); width = MAX_WIDTH; }
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d'); ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/webp', 0.8));
    };
  };
  reader.onerror = error => reject(error);
});

document.addEventListener("DOMContentLoaded", () => {
  const loadDashboard = () => {
    const gallery = getStorage('victoz_gallery'); const products = getStorage('victoz_products');
    const subs = getStorage('victoz_subscribers'); const msgs = getStorage('victoz_messages');

    document.getElementById('stat-prod').innerText = products.length;
    document.getElementById('stat-gal').innerText = gallery.length;
    document.getElementById('stat-leads').innerText = subs.length + msgs.length;

    document.getElementById('g-table-body').innerHTML = gallery.map((g, i) => `<tr><td><img src="${g.img}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;"></td><td>${g.name}</td><td><button class="btn-sm btn-edit" onclick="editG(${i})">Edit</button> <button class="btn-sm btn-delete" onclick="delG(${i})">Del</button></td></tr>`).join('') || '<tr><td colspan="3">Gallery is empty.</td></tr>';
    
    // Updated Product Table View
    document.getElementById('p-table-body').innerHTML = products.map((p, i) => `<tr><td><img src="${p.img}" style="width:50px; height:50px; object-fit:cover; border-radius:6px;"></td><td>${p.name}<br><span style="color:var(--cyan);">${p.currency}${p.price}</span><br><a href="${p.link}" target="_blank" style="font-size:0.8rem; color:var(--pink);">Test Link 🔗</a></td><td><button class="btn-sm btn-edit" onclick="editP(${i})">Edit</button> <button class="btn-sm btn-delete" onclick="delP(${i})">Del</button></td></tr>`).join('') || '<tr><td colspan="3">No products added.</td></tr>';
    
    document.getElementById('sub-table-body').innerHTML = subs.map(s => `<tr><td>${s.email}</td><td>${s.date}</td></tr>`).join('') || '<tr><td colspan="2">No subscribers yet.</td></tr>';
    document.getElementById('msg-table-body').innerHTML = msgs.map(m => `<tr><td><strong>${m.name}</strong><br><small style="color:var(--text-muted);">${m.email}</small></td><td>${m.message}</td></tr>`).join('') || '<tr><td colspan="2">No messages yet.</td></tr>';
  };
  
  loadDashboard();

  // GALLERY LOGIC
  document.getElementById('gallery-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const index = document.getElementById('g-edit-index').value;
    const file = document.getElementById('g-file').files[0];
    let imgData = document.getElementById('g-existing-img').value;
    
    if (file) imgData = await compressImage(file); else if (index === "-1") return alert("Please select an image file.");

    const data = { name: document.getElementById('g-name').value, desc: document.getElementById('g-desc').value, img: imgData };
    const arr = getStorage('victoz_gallery');
    if (index === "-1") arr.push(data); else arr[index] = data;
    
    if (setStorage('victoz_gallery', arr)) { e.target.reset(); document.getElementById('g-edit-index').value = "-1"; document.getElementById('g-existing-img').value = ""; document.getElementById('g-submit-btn').innerText = "Save Asset"; loadDashboard(); }
  });

  window.editG = (i) => {
    const g = getStorage('victoz_gallery')[i]; document.getElementById('g-edit-index').value = i; document.getElementById('g-name').value = g.name; document.getElementById('g-desc').value = g.desc; document.getElementById('g-existing-img').value = g.img; document.getElementById('g-submit-btn').innerText = "Update Asset"; window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  window.delG = (i) => { if(confirm("Delete this gallery image?")) { const arr = getStorage('victoz_gallery'); arr.splice(i, 1); setStorage('victoz_gallery', arr); loadDashboard(); } };

  // PRODUCT LOGIC (UPDATED WITH LINK)
  document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const index = document.getElementById('p-edit-index').value;
    const file = document.getElementById('p-file').files[0];
    let imgData = document.getElementById('p-existing-img').value;
    
    if (file) imgData = await compressImage(file); else if (index === "-1") return alert("Please select a product image.");

    // Grabbing the new link input
    const data = { 
      name: document.getElementById('p-name').value, 
      desc: document.getElementById('p-desc').value, 
      price: document.getElementById('p-price').value, 
      currency: document.getElementById('p-currency').value, 
      link: document.getElementById('p-link').value, // NEW
      img: imgData 
    };
    
    const arr = getStorage('victoz_products');
    if (index === "-1") arr.push(data); else arr[index] = data;
    
    if (setStorage('victoz_products', arr)) { e.target.reset(); document.getElementById('p-edit-index').value = "-1"; document.getElementById('p-existing-img').value = ""; document.getElementById('p-submit-btn').innerText = "Save Product"; loadDashboard(); }
  });

  window.editP = (i) => {
    const p = getStorage('victoz_products')[i];
    document.getElementById('p-edit-index').value = i;
    document.getElementById('p-name').value = p.name; 
    document.getElementById('p-desc').value = p.desc;
    document.getElementById('p-price').value = p.price; 
    document.getElementById('p-currency').value = p.currency;
    document.getElementById('p-link').value = p.link || ""; // NEW
    document.getElementById('p-existing-img').value = p.img;
    document.getElementById('p-submit-btn').innerText = "Update Product";
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  window.delP = (i) => { if(confirm("Delete this product?")) { const arr = getStorage('victoz_products'); arr.splice(i, 1); setStorage('victoz_products', arr); loadDashboard(); } };
});