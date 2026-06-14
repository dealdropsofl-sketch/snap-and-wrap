// ============================================================
//  SNAP & WRAP — MAIN SCRIPT
// ============================================================

// ---- NAV SCROLL EFFECT ----
window.addEventListener('scroll', () => {
  const nav = document.querySelector('.nav');
  nav.style.boxShadow = window.scrollY > 40
    ? '0 2px 20px rgba(0,0,0,0.08)'
    : 'none';
});

// ---- DRAG & DROP UPLOAD BOXES ----
function setupUploadBox(boxId, inputId, previewId, type) {
  const box     = document.getElementById(boxId);
  const input   = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  if (!box) return;

  ['dragenter', 'dragover'].forEach(e => {
    box.addEventListener(e, ev => { ev.preventDefault(); box.classList.add('dragover'); });
  });
  ['dragleave', 'drop'].forEach(e => {
    box.addEventListener(e, () => box.classList.remove('dragover'));
  });
  box.addEventListener('drop', ev => {
    ev.preventDefault();
    const files = ev.dataTransfer.files;
    if (files.length) setFile(input, files[0], preview, type);
  });
  input.addEventListener('change', () => {
    if (input.files[0]) setFile(input, input.files[0], preview, type);
  });
}

function setFile(input, file, previewEl, type) {
  const label = previewEl.previousElementSibling; // .upload-label

  if (type === 'image') {
    const reader = new FileReader();
    reader.onload = e => {
      previewEl.innerHTML = `
        <img src="${e.target.result}" alt="Preview" />
        <button class="preview-remove" onclick="clearUpload('${input.id}', '${previewEl.id}')" title="Remove">✕</button>`;
      previewEl.classList.add('active');
      label.style.display = 'none';
    };
    reader.readAsDataURL(file);
  } else {
    previewEl.innerHTML = `
      <div class="file-name">🎬 ${file.name}<br/><small>${(file.size / 1024 / 1024).toFixed(1)} MB</small></div>
      <button class="preview-remove" onclick="clearUpload('${input.id}', '${previewEl.id}')" title="Remove">✕</button>`;
    previewEl.classList.add('active');
    label.style.display = 'none';
  }
}

function clearUpload(inputId, previewId) {
  const input   = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  const label   = preview.previousElementSibling;
  input.value   = '';
  preview.innerHTML = '';
  preview.classList.remove('active');
  label.style.display = 'flex';
}

setupUploadBox('photoBox', 'photoUpload', 'photoPreview', 'image');
setupUploadBox('videoBox', 'videoUpload', 'videoPreview', 'video');

// ---- FORM VALIDATION ----
function validateForm(form) {
  let valid = true;
  const required = form.querySelectorAll('[required]');

  required.forEach(field => {
    field.classList.remove('error');
    if (!field.value.trim()) {
      field.classList.add('error');
      valid = false;
    }
  });

  // Phone
  const phone = form.querySelector('#phone');
  if (phone && phone.value && !/^\+?[\d\s\-]{10,15}$/.test(phone.value)) {
    phone.classList.add('error');
    valid = false;
  }

  // Email
  const email = form.querySelector('#email');
  if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    email.classList.add('error');
    valid = false;
  }

  // Photo
  const photo = document.getElementById('photoUpload');
  if (!photo.files[0]) {
    document.getElementById('photoBox').style.borderColor = 'var(--error)';
    valid = false;
  } else {
    document.getElementById('photoBox').style.borderColor = '';
  }

  // Video
  const video = document.getElementById('videoUpload');
  if (!video.files[0]) {
    document.getElementById('videoBox').style.borderColor = 'var(--error)';
    valid = false;
  } else {
    document.getElementById('videoBox').style.borderColor = '';
  }

  return valid;
}

// ---- UPLOAD PHOTO TO IMGBB ----
async function uploadPhoto(file) {
  if (CONFIG.IMGBB.API_KEY === 'YOUR_IMGBB_API_KEY') {
    // Demo mode — return placeholder
    return { url: 'DEMO_PHOTO_URL', deleteUrl: null };
  }
  const fd = new FormData();
  fd.append('image', file);
  const res = await fetch(`${CONFIG.IMGBB.UPLOAD_URL}?key=${CONFIG.IMGBB.API_KEY}`, {
    method: 'POST', body: fd,
  });
  const data = await res.json();
  if (!data.success) throw new Error('Photo upload failed');
  return { url: data.data.url, deleteUrl: data.data.delete_url };
}

// ---- UPLOAD VIDEO TO CLOUDINARY ----
async function uploadVideo(file) {
  if (CONFIG.CLOUDINARY.CLOUD_NAME === 'YOUR_CLOUDINARY_CLOUD_NAME') {
    // Demo mode — return placeholder
    return { url: 'DEMO_VIDEO_URL', publicId: null };
  }
  const fd = new FormData();
  fd.append('file', file);
  fd.append('upload_preset', CONFIG.CLOUDINARY.UPLOAD_PRESET);
  const res = await fetch(CONFIG.CLOUDINARY.UPLOAD_URL, { method: 'POST', body: fd });
  const data = await res.json();
  if (data.error) throw new Error(data.error.message);
  return { url: data.secure_url, publicId: data.public_id };
}

// ---- SAVE ORDER TO LOCALSTORAGE ----
function saveOrder(order) {
  const orders = JSON.parse(localStorage.getItem('snapwrap_orders') || '[]');
  orders.unshift(order); // newest first
  localStorage.setItem('snapwrap_orders', JSON.stringify(orders));
}

// ---- SEND WHATSAPP NOTIFICATION ----
function notifyWhatsApp(order) {
  const msg = encodeURIComponent(
    `🖼️ *New Snap & Wrap Order*\n\n` +
    `*Name:* ${order.fullName}\n` +
    `*Phone:* ${order.phone}\n` +
    `*Email:* ${order.email}\n` +
    `*Occasion:* ${order.occasion}\n` +
    `*Frame:* ${order.frameSize} × ${order.quantity} pc(s)\n` +
    `*Message:* ${order.message || '—'}\n` +
    `*Address:* ${order.address}, ${order.city} - ${order.pincode}\n` +
    `*Photo:* ${order.photoUrl}\n` +
    `*Video:* ${order.videoUrl}\n` +
    `*Order ID:* ${order.id}`
  );
  window.open(`https://wa.me/${CONFIG.BUSINESS.WHATSAPP}?text=${msg}`, '_blank');
}

// ---- FORM SUBMIT ----
const form       = document.getElementById('orderForm');
const submitBtn  = document.getElementById('submitBtn');
const submitText = document.getElementById('submitText');
const submitSpin = document.getElementById('submitSpinner');
const successDiv = document.getElementById('orderSuccess');

if (form) {
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm(form)) {
      form.querySelector('.error')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // UI: loading state
    submitBtn.disabled = true;
    submitText.textContent = 'Uploading files…';
    submitSpin.style.display = 'inline-block';

    try {
      const photoFile = document.getElementById('photoUpload').files[0];
      const videoFile = document.getElementById('videoUpload').files[0];

      submitText.textContent = 'Uploading photo…';
      const photo = await uploadPhoto(photoFile);

      submitText.textContent = 'Uploading video…';
      const video = await uploadVideo(videoFile);

      // Build order object
      const order = {
        id:        'SW' + Date.now(),
        createdAt: new Date().toISOString(),
        status:    'New',
        fullName:  document.getElementById('fullName').value.trim(),
        phone:     document.getElementById('phone').value.trim(),
        email:     document.getElementById('email').value.trim(),
        occasion:  document.getElementById('occasion').value,
        frameSize: document.getElementById('frameSize').value,
        quantity:  document.getElementById('quantity').value,
        message:   document.getElementById('message').value.trim(),
        address:   document.getElementById('address').value.trim(),
        city:      document.getElementById('city').value.trim(),
        pincode:   document.getElementById('pincode').value.trim(),
        photoUrl:  photo.url,
        videoUrl:  video.url,
        payment:   'Pending',
      };

      // Save locally + notify WhatsApp
      saveOrder(order);
      submitText.textContent = 'Finalising…';
      notifyWhatsApp(order);

      // Show success
      form.style.display = 'none';
      successDiv.style.display = 'block';
      successDiv.scrollIntoView({ behavior: 'smooth' });

    } catch (err) {
      console.error(err);
      alert('Something went wrong while uploading. Please try again or contact us on WhatsApp.');
      submitBtn.disabled = false;
      submitText.textContent = 'Place My Order';
      submitSpin.style.display = 'none';
    }
  });
}

function resetForm() {
  form.reset();
  form.style.display = 'block';
  successDiv.style.display = 'none';
  clearUpload('photoUpload', 'photoPreview');
  clearUpload('videoUpload', 'videoPreview');
  submitBtn.disabled = false;
  submitText.textContent = 'Place My Order';
  submitSpin.style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
