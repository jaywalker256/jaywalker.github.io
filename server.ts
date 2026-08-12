import express from 'express';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { createServer as createViteServer } from 'vite';
import nodemailer from 'nodemailer';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

const BUSINESS_EMAIL = 'jayw18239@gmail.com';

// API routes to download standalone single-file index.html
app.get(['/download-index', '/api/download-index', '/download-singlefile', '/api/download-singlefile'], (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  
  const distHtmlPath = path.join(process.cwd(), 'dist', 'index.html');
  if (fs.existsSync(distHtmlPath)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
    return res.sendFile(distHtmlPath);
  }

  // Fallback if dist/index.html doesn't exist yet: build on the fly
  try {
    console.log('[Download API] dist/index.html not found, building...');
    execSync('npm run build', { stdio: 'inherit' });
  } catch (err) {
    console.error('[Download API Error]: Build failed', err);
  }

  if (fs.existsSync(distHtmlPath)) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="index.html"');
    return res.sendFile(distHtmlPath);
  }

  const fallbackPath = path.join(process.cwd(), 'index.html');
  res.download(fallbackPath, 'index.html');
});

// API route for Yo! Payments (Mobile Money USSD Push)
app.post('/api/yo-payment', async (req, res) => {
  try {
    const { phone, amount, narrative, orderId } = req.body;
    const username = process.env.YO_PAYMENTS_USERNAME;
    const password = process.env.YO_PAYMENTS_PASSWORD;

    console.log(`[Yo! Payments API] Initiating deposit for ${phone}, Amount: ${amount}...`);

    if (!username || !password) {
      // Sandbox fallback mode when Yo! credentials are not added yet
      return res.json({
        success: true,
        mode: 'sandbox',
        status: 'PENDING_PIN_CONFIRMATION',
        transactionRef: `YO-SANDBOX-${Date.now()}`,
        message: 'Sandbox USSD prompt sent to handset. Please confirm PIN.',
      });
    }

    // Format phone number to international format without + (e.g., 256771234567)
    let formattedPhone = phone.replace(/\D/g, '');
    if (formattedPhone.startsWith('0')) {
      formattedPhone = '256' + formattedPhone.substring(1);
    } else if (!formattedPhone.startsWith('256') && formattedPhone.length === 9) {
      formattedPhone = '256' + formattedPhone;
    }

    const xmlRequest = `<?xml version="1.0" encoding="UTF-8"?>
<AutoCreate>
  <Request>
    <APIUsername>${username}</APIUsername>
    <APIPassword>${password}</APIPassword>
    <Method>acdepositpayments</Method>
    <NonBlocking>FALSE</NonBlocking>
    <Amount>${amount}</Amount>
    <Account>${formattedPhone}</Account>
    <Narrative>${narrative || 'Order payment to Jay Walker Shopmart'}</Narrative>
    <ExternalReference>${orderId || 'JWS-' + Date.now()}</ExternalReference>
  </Request>
</AutoCreate>`;

    const response = await fetch('https://payments1.yosamint.com/api/acdeposit.php', {
      method: 'POST',
      headers: {
        'Content-Type': 'text/xml',
        'Content-Length': String(Buffer.byteLength(xmlRequest)),
      },
      body: xmlRequest,
    });

    const xmlText = await response.text();
    console.log('[Yo! Payments Response]:', xmlText);

    if (xmlText.includes('<Status>OK</Status>')) {
      const statusMessageMatch = xmlText.match(/<StatusMessage>(.*?)<\/StatusMessage>/);
      const transactionRefMatch = xmlText.match(/<TransactionReference>(.*?)<\/TransactionReference>/);

      return res.json({
        success: true,
        mode: 'live',
        status: 'OK',
        transactionRef: transactionRefMatch ? transactionRefMatch[1] : `YO-${Date.now()}`,
        message: statusMessageMatch ? statusMessageMatch[1] : 'USSD prompt sent to handset',
      });
    } else {
      const errorMsgMatch = xmlText.match(/<StatusMessage>(.*?)<\/StatusMessage>/);
      return res.status(400).json({
        success: false,
        error: errorMsgMatch ? errorMsgMatch[1] : 'Failed to trigger Mobile Money prompt via Yo! Payments.',
      });
    }
  } catch (err: any) {
    console.error('[Yo! Payments Exception]:', err);
    return res.status(500).json({ success: false, error: err.message });
  }
});

// API route for Flutterwave Payment Initialization
app.post('/api/flutterwave-init', async (req, res) => {
  try {
    const { email, phone, name, amount, currency, orderId } = req.body;
    const secretKey = process.env.FLUTTERWAVE_SECRET_KEY;

    if (!secretKey) {
      return res.json({
        status: 'success',
        mode: 'sandbox',
        message: 'Flutterwave Sandbox initialized. Add FLUTTERWAVE_SECRET_KEY for live transactions.',
        data: {
          link: `${req.headers.origin || 'https://ais-dev-r4sq5vh77mug4mueiqtrf5-611809136694.europe-west2.run.app'}/?orderId=${orderId}&status=successful`,
        },
      });
    }

    const txRef = orderId || `JWS-FLW-${Date.now()}`;
    const flwRes = await fetch('https://api.flutterwave.com/v3/payments', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        tx_ref: txRef,
        amount: Math.round(amount),
        currency: currency || 'UGX',
        redirect_url: `${req.headers.origin || 'https://ais-dev-r4sq5vh77mug4mueiqtrf5-611809136694.europe-west2.run.app'}/?orderId=${orderId}`,
        customer: {
          email: email || 'customer@jaywalkershopmart.com',
          phonenumber: phone || '',
          name: name || 'Valued Customer',
        },
        customizations: {
          title: 'Jay Walker Shopmart',
          description: `Order Payment for ${txRef}`,
          logo: 'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=200&q=80',
        },
      }),
    });

    const data = await flwRes.json();
    return res.json(data);
  } catch (err: any) {
    console.error('[Flutterwave API Error]:', err);
    return res.status(500).json({ status: 'error', error: err.message });
  }
});

// API route for sending automated emails
app.post('/api/send-email', async (req, res) => {
  try {
    const { to, subject, message, name, type, details } = req.body;
    const recipientEmail = to || BUSINESS_EMAIL;

    console.log(`[Email API] Processing ${type || 'notification'} email for ${recipientEmail}...`);

    // Option A: If SMTP environment variables are configured
    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: process.env.SMTP_SECURE === 'true',
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      });

      await transporter.sendMail({
        from: `"${name || 'Jay Walker Shopmart'}" <${process.env.SMTP_USER}>`,
        to: recipientEmail,
        subject: subject,
        text: message,
      });

      console.log(`[Email API] Sent successfully via SMTP to ${recipientEmail}`);
      return res.json({ success: true, provider: 'smtp' });
    }

    // Option B: If Resend API Key is configured
    if (process.env.RESEND_API_KEY) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: 'Jay Walker Shopmart <onboarding@resend.dev>',
          to: [recipientEmail],
          subject: subject,
          text: message,
        }),
      });

      if (resendRes.ok) {
        console.log(`[Email API] Sent successfully via Resend to ${recipientEmail}`);
        return res.json({ success: true, provider: 'resend' });
      }
    }

    // Option C: FormSubmit server-side background relay (Direct to jayw18239@gmail.com)
    const formSubmitRes = await fetch(`https://formsubmit.co/ajax/${recipientEmail}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Referer': req.headers.referer || 'https://ais-dev-r4sq5vh77mug4mueiqtrf5-611809136694.europe-west2.run.app/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        name: name || 'Jay Walker Shopmart Notification',
        email: recipientEmail,
        _subject: subject,
        _captcha: 'false',
        _template: 'table',
        message: message,
        ...(details || {}),
      }),
    });

    if (formSubmitRes.ok) {
      const fsData = await formSubmitRes.json();
      console.log(`[Email API] Sent successfully via FormSubmit to ${recipientEmail}:`, fsData);
      return res.json({ success: true, provider: 'formsubmit', data: fsData });
    } else {
      const fsData = await formSubmitRes.json().catch(() => ({}));
      console.warn(`[Email API] FormSubmit status (${formSubmitRes.status}):`, fsData);
      return res.status(200).json({ success: true, provider: 'formsubmit-pending', data: fsData });
    }
  } catch (error: any) {
    console.error('[Email API Error]:', error);
    return res.status(500).json({ success: false, error: error.message });
  }
});

// Explicit endpoint to trigger FormSubmit activation email to jayw18239@gmail.com
app.post('/api/resend-activation', async (req, res) => {
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'Referer': req.headers.referer || 'https://ais-dev-r4sq5vh77mug4mueiqtrf5-611809136694.europe-west2.run.app/',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      },
      body: JSON.stringify({
        name: 'Jay Walker Shopmart',
        email: BUSINESS_EMAIL,
        _subject: 'Activate FormSubmit - Jay Walker Shopmart Notifications',
        message: 'Please click the Activate Form button in this email to activate notifications.',
      }),
    });

    const data = await response.json();
    return res.json({ success: true, response: data });
  } catch (err: any) {
    return res.status(500).json({ success: false, error: err.message });
  }
});


async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
