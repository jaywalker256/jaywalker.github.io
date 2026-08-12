import { Order, Review } from '../types';

export const BUSINESS_EMAIL = 'jayw18239@gmail.com';

/**
 * Generates a mailto link to open in admin's email client addressed to customer's email.
 */
export function getCustomerUpdateMailtoUrl(
  customerEmail: string,
  title: string,
  messageText: string,
  orderId: string,
  shopName: string = 'Jay Walker Shopmart'
): string {
  const subject = encodeURIComponent(`[${shopName}] ${title} (${orderId})`);
  const body = encodeURIComponent(messageText);
  return `mailto:${customerEmail}?subject=${subject}&body=${body}`;
}

/**
 * Sends customer order status update email via Formspree API with mailto fallback
 */
export async function sendCustomerUpdateEmail(
  customerEmail: string,
  customerName: string,
  title: string,
  messageText: string,
  orderId: string,
  shopName: string = 'Jay Walker Shopmart'
): Promise<boolean> {
  if (!customerEmail) return false;

  // 1. First try server-side email endpoint
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: customerEmail,
        name: shopName,
        subject: `[${shopName}] ${title} (${orderId})`,
        message: messageText,
        type: 'CUSTOMER_UPDATE',
        details: { customerName, orderId },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        console.log(`Customer status update email sent to ${customerEmail}`);
        return true;
      }
    }
  } catch (e) {
    console.warn('Server email endpoint warning for customer update:', e);
  }

  // 2. Direct client fallback via FormSubmit
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${customerEmail}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        name: shopName,
        email: customerEmail,
        _subject: `[${shopName}] ${title} (${orderId})`,
        message: messageText,
        orderId,
      }),
    });

    if (response.ok) {
      console.log(`Customer status update email sent via FormSubmit to ${customerEmail}`);
      return true;
    }
  } catch (err) {
    console.warn('Direct POST customer email update failed:', err);
  }

  return false;
}


/**
 * Generates formatted text content for an order email.
 */
export function formatOrderEmailText(order: Order, shopName: string = 'Jay Walker Shopmart'): string {
  const itemsText = order.items
    .map(
      (item, idx) =>
        `${idx + 1}. ${item.name} ${item.size ? `(Size: ${item.size})` : ''} x${item.qty} - UGX ${item.lineTotal.toLocaleString('en-UG')}`
    )
    .join('\n');

  return `NEW ORDER RECEIVED - ${order.id}
----------------------------------------
Shop: ${shopName}
Order ID: ${order.id}
Date: ${new Date(order.placedAt).toLocaleString()}
Status: ${order.status || 'Processing'}

CUSTOMER DETAILS:
Name: ${order.name}
Email: ${order.email}
Phone: ${order.phone}
Delivery Location/Address: ${order.address || 'Pickup Point / Standard Address'}

PAYMENT & DELIVERY:
Payment Method: ${order.paymentMethod || 'Standard'} (${order.isPaid ? 'PAID ONLINE' : 'Pay on Delivery'})
${order.paymentTxRef ? `Transaction Ref: ${order.paymentTxRef}\n` : ''}Delivery Method: ${order.deliveryLabel}

ITEMS ORDERED:
${itemsText}

SUMMARY:
Subtotal: UGX ${order.subtotal.toLocaleString('en-UG')}
${order.discountAmount ? `Discount (${order.promoCodeApplied || 'Coupon'}): -UGX ${order.discountAmount.toLocaleString('en-UG')}\n` : ''}Delivery Fee: UGX ${order.deliveryFee.toLocaleString('en-UG')}
GRAND TOTAL: UGX ${order.total.toLocaleString('en-UG')}

${order.note ? `Customer Note: ${order.note}\n` : ''}
----------------------------------------
Sent automatically to business owner at ${BUSINESS_EMAIL}
`;
}

/**
 * Creates a mailto link to open in user's default mail client pre-addressed to jayw18239@gmail.com
 */
export function getOrderMailtoUrl(order: Order, shopName: string = 'Jay Walker Shopmart'): string {
  const subject = encodeURIComponent(`[NEW ORDER ${order.id}] ${order.name} - UGX ${order.total.toLocaleString('en-UG')}`);
  const body = encodeURIComponent(formatOrderEmailText(order, shopName));
  return `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
}

/**
 * Generates formatted text content for a customer review email.
 */
export function formatReviewEmailText(review: Review, productName: string, shopName: string = 'Jay Walker Shopmart'): string {
  const stars = '★'.repeat(review.rating) + '☆'.repeat(5 - review.rating);

  return `NEW CUSTOMER REVIEW SUBMITTED
----------------------------------------
Shop: ${shopName}
Product: ${productName} (ID: ${review.productId})
Reviewer: ${review.author}
Rating: ${review.rating}/5 Stars (${stars})
Date: ${review.date}

COMMENT:
"${review.comment}"
----------------------------------------
Sent automatically to business owner at ${BUSINESS_EMAIL}
`;
}

/**
 * Creates a mailto link for a review pre-addressed to jayw18239@gmail.com
 */
export function getReviewMailtoUrl(review: Review, productName: string, shopName: string = 'Jay Walker Shopmart'): string {
  const subject = encodeURIComponent(`[NEW REVIEW] ${review.author} rated ${productName} (${review.rating}/5★)`);
  const body = encodeURIComponent(formatReviewEmailText(review, productName, shopName));
  return `mailto:${BUSINESS_EMAIL}?subject=${subject}&body=${body}`;
}

/**
 * Automatically triggers sending order email to jayw18239@gmail.com
 * Uses backend API endpoint or background FormSubmit.
 */
export async function sendOrderEmailToBusiness(order: Order, shopName: string = 'Jay Walker Shopmart'): Promise<boolean> {
  const emailText = formatOrderEmailText(order, shopName);
  
  // 1. First try backend email endpoint
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: BUSINESS_EMAIL,
        name: order.name,
        subject: `[NEW ORDER ${order.id}] ${order.name} - UGX ${order.total.toLocaleString('en-UG')}`,
        message: emailText,
        type: 'NEW_ORDER',
        details: {
          orderId: order.id,
          customerName: order.name,
          customerEmail: order.email,
          customerPhone: order.phone,
          total: order.total,
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        console.log('Order notification email sent successfully via backend endpoint!');
        return true;
      }
    }
  } catch (err) {
    console.warn('Backend order email endpoint error:', err);
  }

  // 2. Direct client fallback via FormSubmit
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        name: order.name,
        email: order.email || BUSINESS_EMAIL,
        _subject: `New Order ${order.id} from ${order.name} - UGX ${order.total.toLocaleString('en-UG')}`,
        orderId: order.id,
        phone: order.phone,
        total: `UGX ${order.total.toLocaleString('en-UG')}`,
        message: emailText,
      }),
    });

    if (response.ok) {
      console.log('Order notification email posted via FormSubmit!');
      return true;
    }
  } catch (err) {
    console.warn('FormSubmit order notification error:', err);
  }

  return false;
}

/**
 * Automatically triggers sending review email to jayw18239@gmail.com
 * Uses backend API endpoint or background FormSubmit.
 */
export async function sendReviewEmailToBusiness(review: Review, productName: string, shopName: string = 'Jay Walker Shopmart'): Promise<boolean> {
  const emailText = formatReviewEmailText(review, productName, shopName);

  // 1. First try backend email endpoint
  try {
    const res = await fetch('/api/send-email', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: BUSINESS_EMAIL,
        name: review.author,
        subject: `[NEW REVIEW] ${review.author} rated ${productName} (${review.rating}/5★)`,
        message: emailText,
        type: 'NEW_REVIEW',
        details: {
          productName,
          reviewer: review.author,
          rating: review.rating,
          comment: review.comment,
        },
      }),
    });
    if (res.ok) {
      const data = await res.json();
      if (data.success) {
        console.log('Review notification email sent successfully via backend endpoint!');
        return true;
      }
    }
  } catch (err) {
    console.warn('Backend review email endpoint error:', err);
  }

  // 2. Direct client fallback via FormSubmit
  try {
    const response = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        name: review.author,
        email: BUSINESS_EMAIL,
        _subject: `New Customer Review for ${productName} (${review.rating}/5★) - ${review.author}`,
        productName,
        rating: `${review.rating}/5 Stars`,
        comment: review.comment,
        message: emailText,
      }),
    });

    if (response.ok) {
      console.log('Review notification email posted via FormSubmit!');
      return true;
    }
  } catch (err) {
    console.warn('FormSubmit review notification error:', err);
  }

  return false;
}

/**
 * Triggers sending an activation email directly from FormSubmit to jayw18239@gmail.com
 */
export async function resendActivationEmail(): Promise<boolean> {
  try {
    const res = await fetch('/api/resend-activation', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    });
    if (res.ok) {
      const data = await res.json();
      console.log('Resend activation email triggered:', data);
      return true;
    }
  } catch (err) {
    console.warn('Error resending activation email:', err);
  }

  try {
    const res2 = await fetch(`https://formsubmit.co/ajax/${BUSINESS_EMAIL}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        name: 'Jay Walker Shopmart Admin',
        email: BUSINESS_EMAIL,
        _subject: 'Activate FormSubmit - Jay Walker Shopmart',
        message: 'Please activate FormSubmit notifications for Jay Walker Shopmart by clicking the Activate Form button.',
      }),
    });
    return res2.ok;
  } catch (err) {
    return false;
  }
}
