const getStorage = (key) => JSON.parse(localStorage.getItem(key)) || [];
const setStorage = (key, data) => localStorage.setItem(key, JSON.stringify(data));

document.addEventListener("DOMContentLoaded", () => {
  // Navigation Dropdown
  const menuBtn = document.getElementById('menu-btn');
  const menuDropdown = document.getElementById('menu-dropdown');
  if (menuBtn && menuDropdown) {
    menuBtn.addEventListener('click', (e) => { e.stopPropagation(); menuDropdown.classList.toggle('active'); });
    document.addEventListener('click', () => menuDropdown.classList.remove('active'));
  }

  // Forms Logic
  const subForm = document.getElementById('sub-form');
  if (subForm) {
    subForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const email = document.getElementById('sub-email').value;
      const subs = getStorage('victoz_subscribers');
      subs.push({ email, date: new Date().toLocaleDateString() });
      setStorage('victoz_subscribers', subs);
      subForm.reset();
      document.getElementById('sub-msg').style.display = 'block';
      setTimeout(() => document.getElementById('sub-msg').style.display = 'none', 3000);
    });
  }

  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const msgs = getStorage('victoz_messages');
      msgs.push({
        name: document.getElementById('c-name').value,
        email: document.getElementById('c-email').value,
        message: document.getElementById('c-msg').value,
        date: new Date().toLocaleDateString()
      });
      setStorage('victoz_messages', msgs);
      contactForm.reset();
      document.getElementById('contact-success').style.display = 'block';
    });
  }

  // Render Products
  const products = getStorage('victoz_products');
  const renderProducts = (containerId, limit = null) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = "";
    const displayItems = limit ? products.slice(-limit).reverse() : products.reverse();
    
    displayItems.forEach(p => {
      container.innerHTML += `
        <div class="glow-card">
          <img src="${p.img}" style="width:100%; height:180px; object-fit:cover; border-radius:8px;">
          <h3 style="margin-top:10px;">${p.name}</h3>
          <p style="color:var(--text-muted); font-size:0.85rem;">${p.desc}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:15px;">
            <span style="font-weight:bold; color:var(--cyan); font-size:1.2rem;">${p.currency}${p.price}</span>
            <a href="${p.link || '#'}" target="_blank" class="btn-primary" style="padding:6px 12px; display:inline-block; text-align:center;">Buy Now</a>
          </div>
        </div>
      `;
    });
  };
  renderProducts('recent-products', 3);
  renderProducts('all-products');

  // Gallery & Modal
  const gallery = getStorage('victoz_gallery');
  const slider = document.getElementById('gallery-slider');
  const modal = document.getElementById('gallery-modal');
  
  if (slider) {
    if (gallery.length === 0) { slider.innerHTML = "<p style='color:#fff;'>Gallery empty.</p>"; } 
    else {
      let angle = 0; const theta = 360 / gallery.length;
      const radius = Math.max(150, Math.round((220 / 2) / Math.tan(Math.PI / gallery.length)));

      gallery.forEach((item, index) => {
        const div = document.createElement('div');
        div.className = 'gallery-item';
        div.style.transform = `rotateY(${index * theta}deg) translateZ(${radius}px)`;
        div.innerHTML = `<img src="${item.img}" alt="${item.name}">`;
        
        div.addEventListener('click', () => {
          document.getElementById('modal-img').src = item.img;
          document.getElementById('modal-title').innerText = item.name;
          document.getElementById('modal-desc').innerText = item.desc;
          modal.style.display = 'flex';
        });
        slider.appendChild(div);
      });
      setInterval(() => { angle -= theta; slider.style.transform = `translateZ(-${radius}px) rotateY(${angle}deg)`; }, 3000);
    }
  }

  if (modal) {
    document.getElementById('close-modal').addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (e) => { if (e.target === modal) modal.style.display = 'none'; });
  } // <-- THIS WAS THE FIX! The modal block is now properly closed here.

  // ==========================================
  // ADVANCED REVIEW & REPLY SYSTEM
  // ==========================================
  const reviewsFeed = document.getElementById('reviews-feed');
  const reviewForm = document.getElementById('review-form');

  // Load reviews or empty array
  const loadReviews = () => {
    const reviews = getStorage('victoz_reviews');
    if (!reviewsFeed) return;

    if (reviews.length === 0) {
      reviewsFeed.innerHTML = "<p style='color: var(--text-muted);'>No reviews yet. Be the first!</p>";
      return;
    }

    reviewsFeed.innerHTML = "";
    // Reverse so newest is on top
    [...reviews].reverse().forEach((review, index) => {
      // Calculate original index to ensure replies go to the right parent
      const originalIndex = reviews.length - 1 - index; 
      
      let stars = "⭐".repeat(review.rating);
      
      // Build HTML for nested replies
      let repliesHTML = "";
      if (review.replies && review.replies.length > 0) {
        review.replies.forEach(reply => {
          repliesHTML += `
            <div class="reply-card">
              <div class="review-header">
                <span class="review-name">↳ ${reply.name}</span>
                <span class="review-date">${reply.date}</span>
              </div>
              <p style="color: var(--text-muted); font-size: 0.95rem; margin-top:5px;">${reply.text}</p>
            </div>
          `;
        });
      }

      // Build the main review card
      reviewsFeed.innerHTML += `
        <div class="review-card">
          <div class="review-header">
            <span class="review-name">${review.name} <span style="font-size:0.9rem; margin-left:10px;">${stars}</span></span>
            <span class="review-date">${review.date}</span>
          </div>
          <p style="color: var(--text-muted); line-height: 1.5;">${review.comment}</p>
          
          <button class="reply-btn" onclick="toggleReplyForm(${originalIndex})">↩ Reply to this</button>
          
          <div id="reply-form-${originalIndex}" class="reply-form-container">
            <input type="text" id="reply-name-${originalIndex}" placeholder="Your Name" style="margin-bottom:10px; padding:8px;" required>
            <textarea id="reply-text-${originalIndex}" placeholder="Write a reply..." rows="2" style="margin-bottom:10px; padding:8px;" required></textarea>
            <button class="btn-primary btn-sm" onclick="submitReply(${originalIndex})" style="padding: 5px 15px;">Post Reply</button>
          </div>

          ${repliesHTML}
        </div>
      `;
    });
  };

  // Submit a Main Review
  if (reviewForm) {
    reviewForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const reviews = getStorage('victoz_reviews');
      
      const newReview = {
        name: document.getElementById('r-name').value,
        rating: parseInt(document.getElementById('r-rating').value),
        comment: document.getElementById('r-comment').value,
        date: new Date().toLocaleDateString(),
        replies: [] // Array to hold future replies
      };

      reviews.push(newReview);
      setStorage('victoz_reviews', reviews);
      reviewForm.reset();
      loadReviews();
    });
  }

  // Global functions so they can be triggered by inline HTML onclick
  window.toggleReplyForm = (index) => {
    const form = document.getElementById(`reply-form-${index}`);
    form.style.display = form.style.display === "block" ? "none" : "block";
  };

  window.submitReply = (parentIndex) => {
    const nameInput = document.getElementById(`reply-name-${parentIndex}`).value;
    const textInput = document.getElementById(`reply-text-${parentIndex}`).value;
    
    if (!nameInput || !textInput) return alert("Please fill in both name and reply text.");

    const reviews = getStorage('victoz_reviews');
    
    // Add the new reply to the specific review's replies array
    reviews[parentIndex].replies.push({
      name: nameInput,
      text: textInput,
      date: new Date().toLocaleDateString()
    });

    setStorage('victoz_reviews', reviews);
    loadReviews(); // Refresh the UI
  };

  // Initialize
  loadReviews();
});