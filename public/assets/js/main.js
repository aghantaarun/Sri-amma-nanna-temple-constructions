const menuToggle = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
if (menuToggle && navLinks) {
  menuToggle.addEventListener('click', () => {
    const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
    menuToggle.setAttribute('aria-expanded', String(!expanded));
    navLinks.classList.toggle('show');
  });
}

const form = document.querySelector('[data-contact-form]');
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const note = document.querySelector('.form-note');
    const submitButton = form.querySelector('button[type="submit"]');
    const formData = Object.fromEntries(new FormData(form).entries());

    if (note) {
      note.style.display = 'block';
      note.textContent = 'Submitting your enquiry...';
    }
    if (submitButton) submitButton.disabled = true;

    try {
      const response = await fetch('/api/enquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok || !result.ok) {
        const message = result.errors ? result.errors.join(' ') : 'Unable to submit enquiry.';
        throw new Error(message);
      }

      if (note) note.textContent = result.message || 'Thank you. Your enquiry has been submitted successfully.';
      form.reset();
    } catch (error) {
      if (note) note.textContent = error.message || 'Something went wrong. Please try again.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}

const adminForm = document.querySelector('[data-admin-form]');
const adminResults = document.querySelector('[data-admin-results]');
if (adminForm && adminResults) {
  adminForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const password = adminForm.querySelector('[name="password"]').value;
    adminResults.innerHTML = '<p class="form-note" style="display:block">Loading enquiries...</p>';

    try {
      const response = await fetch('/api/admin/enquiries', {
        headers: { 'x-admin-password': password }
      });
      const result = await response.json();
      if (!response.ok || !result.ok) {
        throw new Error(result.errors ? result.errors.join(' ') : 'Unable to load enquiries.');
      }

      if (!result.enquiries.length) {
        adminResults.innerHTML = '<p class="form-note" style="display:block">No enquiries found yet.</p>';
        return;
      }

      adminResults.innerHTML = `
        <div class="table-wrap">
          <table class="admin-table">
            <thead>
              <tr>
                <th>Date</th><th>Name</th><th>Phone</th><th>Email</th><th>Service</th><th>Message</th>
              </tr>
            </thead>
            <tbody>
              ${result.enquiries.map((item) => `
                <tr>
                  <td>${escapeHtml(item.created_at || '')}</td>
                  <td>${escapeHtml(item.name || '')}</td>
                  <td>${escapeHtml(item.phone || '')}</td>
                  <td>${escapeHtml(item.email || '')}</td>
                  <td>${escapeHtml(item.service || '')}</td>
                  <td>${escapeHtml(item.message || '')}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
    } catch (error) {
      adminResults.innerHTML = `<p class="form-note" style="display:block">${escapeHtml(error.message)}</p>`;
    }
  });
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    "'": '&#039;',
    '"': '&quot;'
  }[char]));
}

const year = document.querySelector('[data-year]');
if (year) year.textContent = new Date().getFullYear();
