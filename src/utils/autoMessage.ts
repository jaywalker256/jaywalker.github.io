import { Order, OrderUpdateMessage } from '../types';

/**
 * Generates an automatic message addressed to the customer whenever an order status update is made by an admin.
 */
export function generateAutoCustomerMessage(
  orderId: string,
  customerName: string,
  status: Order['status'],
  note?: string,
  riderPlate?: string,
  riderName?: string,
  riderPhone?: string,
  address?: string
): { title: string; message: string } {
  const nameGreeting = customerName ? `Hello ${customerName}` : 'Hello Valued Customer';
  const cleanId = orderId.startsWith('#') ? orderId : `#${orderId}`;

  let title = '';
  let message = '';

  switch (status) {
    case 'Processing':
      title = 'Order Status Updated: Processing 📦';
      message = `${nameGreeting}! Your order ${cleanId} is currently being processed and prepared by our store team.`;
      if (note) message += ` Dispatch note: "${note}".`;
      message += ` Thank you for your patience!`;
      break;

    case 'Dispatched':
      title = 'Order Status Updated: Dispatched 🛵';
      message = `${nameGreeting}! Great news! Your order ${cleanId} has been dispatched from our store and assigned to a delivery driver.`;
      if (riderName || riderPlate) {
        message += ` Assigned Courier: ${riderName || 'Express Rider'}${riderPlate ? ` (Vehicle Plate: ${riderPlate})` : ''}.`;
      }
      if (riderPhone) {
        message += ` Rider Phone: ${riderPhone}.`;
      }
      if (note) {
        message += ` Dispatch Note: "${note}".`;
      }
      break;

    case 'Out for Delivery':
      title = 'Order Status Updated: 🚚 Out for Delivery';
      message = `${nameGreeting}! Your order ${cleanId} is OUT FOR DELIVERY and heading to your location right now!`;
      if (address) {
        message += ` Destination: ${address}.`;
      }
      if (riderName || riderPlate) {
        message += ` Courier: ${riderName || 'Delivery Driver'}${riderPlate ? ` (Plate: ${riderPlate})` : ''}.`;
      }
      if (riderPhone) {
        message += ` Driver Phone: ${riderPhone}.`;
      }
      if (note) {
        message += ` Courier Note: "${note}".`;
      }
      message += ` Please keep your phone accessible so the driver can reach you smoothly upon arrival.`;
      break;

    case 'Delivered':
      title = 'Order Status Updated: 🎉 Delivered';
      message = `${nameGreeting}! Your order ${cleanId} has been successfully delivered and handed over. Thank you for shopping with us! We hope to serve you again soon.`;
      if (note) message += ` Delivery Confirmation: "${note}".`;
      break;

    case 'Cancelled':
      title = 'Order Status Updated: Cancelled ⚠️';
      message = `${nameGreeting}, your order ${cleanId} has been marked as cancelled by our store admin.`;
      if (note) message += ` Reason: "${note}".`;
      message += ` If you have any questions or require assistance, please contact our support team.`;
      break;

    default:
      title = `Order Status Updated: ${status}`;
      message = `${nameGreeting}! Your order ${cleanId} status has been updated to "${status}".`;
      if (note) message += ` Details: "${note}".`;
      break;
  }

  return { title, message };
}

/**
 * Normalizes phone numbers to standard international format for WhatsApp (e.g., 256700000000)
 */
export function formatPhoneForWhatsApp(phone: string): string {
  let cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('0') && cleaned.length === 10) {
    // Default to Uganda 256 prefix for local numbers starting with 0
    cleaned = '256' + cleaned.slice(1);
  }
  return cleaned;
}

/**
 * Creates a new OrderUpdateMessage object
 */
export function createOrderUpdateMessageRecord(
  status: Order['status'],
  title: string,
  message: string,
  sender: 'Store Admin' | 'System' = 'Store Admin',
  riderName?: string,
  riderPlate?: string,
  riderPhone?: string,
  note?: string
): OrderUpdateMessage {
  return {
    id: `MSG-${Date.now().toString(36).toUpperCase()}`,
    timestamp: new Date().toISOString(),
    status: status || 'Processing',
    title,
    message,
    sender,
    riderName,
    riderPlate,
    riderPhone,
    note,
  };
}
