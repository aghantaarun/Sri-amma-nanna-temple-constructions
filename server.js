require('dotenv').config();

const path = require('path');
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const nodemailer = require('nodemailer');
const { createEnquiry, listEnquiries } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;
const PUBLIC_DIR = path.join(__dirname, 'public');

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('dev'));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));

const validServices = new Set([
  'Temple Construction',
  'Temple Renovation',
  'Shrine Development',
  'Gopuram / Mandapam Works',
  'Charitable Trust Enquiry'
]);

function clean(value) {
  return String(value || '').trim();
}

function validateEnquiry(body) {
  const name = clean(body.name);
  const phone = clean(body.phone);
  const email = clean(body.email);
  const service = clean(body.service);
  const message = clean(body.message);

  const errors = [];

  if (name.length < 2) errors.push('Please enter a valid full name.');
  if (phone.length < 8) errors.push('Please enter a valid phone or WhatsApp number.');
  if (email && !/^\S+@\S+\.\S+$/.test(email)) errors.push('Please enter a valid email address.');
  if (service && !validServices.has(service)) errors.push('Please select a valid service.');
  if (message.length < 10) errors.push('Please enter project details with at least 10 characters.');

  return {
    isValid: errors.length === 0,
    errors,
    data: { name, phone, email, service, message }
  };
}

async function sendEmailNotification(enquiry) {
  const required = ['SMTP_HOST', 'SMTP_USER', 'SMTP_PASS', 'MAIL_TO'];
  const configured = required.every((key) => process.env[key]);
  if (!configured) return { skipped: true };

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });

  await transporter.sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to: process.env.MAIL_TO,
    subject: `New Website Enquiry - ${enquiry.service || 'Temple Project'}`,
    text: `New enquiry received from Sri Amma Nanna Temple Constructions website.\n\nName: ${enquiry.name}\nPhone: ${enquiry.phone}\nEmail: ${enquiry.email || 'Not provided'}\nService: ${enquiry.service || 'Not selected'}\n\nMessage:\n${enquiry.message}\n\nSubmitted: ${new Date().toLocaleString('en-IN')}`
  });

  return { sent: true };
}

app.get('/api/health', (req, res) => {
  res.json({ ok: true, service: 'Sri Amma Nanna Temple Constructions API' });
});

app.post('/api/enquiries', async (req, res) => {
  try {
    const validation = validateEnquiry(req.body);
    if (!validation.isValid) {
      return res.status(400).json({ ok: false, errors: validation.errors });
    }

    const enquiry = await createEnquiry({
      ...validation.data,
      source: 'website-contact-form',
      ip_address: req.headers['x-forwarded-for'] || req.socket.remoteAddress || '',
      user_agent: req.headers['user-agent'] || ''
    });

    try {
      await sendEmailNotification(enquiry);
    } catch (emailError) {
      console.error('Email notification failed:', emailError.message);
    }

    res.status(201).json({
      ok: true,
      message: 'Thank you. Your enquiry has been submitted successfully.',
      enquiryId: enquiry.id
    });
  } catch (error) {
    console.error('Enquiry submission failed:', error);
    res.status(500).json({ ok: false, errors: ['Something went wrong. Please try again later.'] });
  }
});

function requireAdmin(req, res, next) {
  const configuredPassword = process.env.ADMIN_PASSWORD || 'change-this-admin-password';
  const providedPassword = req.headers['x-admin-password'];

  if (!providedPassword || providedPassword !== configuredPassword) {
    return res.status(401).json({ ok: false, errors: ['Invalid admin password.'] });
  }

  next();
}

app.get('/api/admin/enquiries', requireAdmin, async (req, res) => {
  try {
    const enquiries = await listEnquiries(250);
    res.json({ ok: true, enquiries });
  } catch (error) {
    console.error('Admin enquiry list failed:', error);
    res.status(500).json({ ok: false, errors: ['Unable to load enquiries.'] });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(PUBLIC_DIR, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Sri Amma Nanna website running at http://localhost:${PORT}`);
});
