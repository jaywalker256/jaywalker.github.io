import jsPDF from 'jspdf';
import { Order } from '../types';

export const generateReceiptPDF = (order: Order, shopName: string, currency: string): jsPDF => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const formatMoney = (amount: number) => {
    return `${currency} ${Math.round(amount).toLocaleString('en-UG')}`;
  };

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const margin = 15;
  const contentWidth = pageWidth - margin * 2; // 180mm
  let y = 16;

  // Header Box
  doc.setFillColor(15, 23, 42); // slate-900 header
  doc.roundedRect(margin, y, contentWidth, 24, 3, 3, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.text(shopName.toUpperCase(), margin + 8, y + 11);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(203, 213, 225); // slate-300
  doc.text('OFFICIAL ORDER RECEIPT', margin + 8, y + 17);

  // Date and Order ID on right side of header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.text(`Order #${order.id}`, pageWidth - margin - 8, y + 11, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(203, 213, 225);
  const dateStr = new Date(order.placedAt).toLocaleString();
  doc.text(dateStr, pageWidth - margin - 8, y + 17, { align: 'right' });

  y += 30;

  // Order & Customer Summary Grid Box
  doc.setFillColor(248, 250, 252); // slate-50
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.roundedRect(margin, y, contentWidth, 42, 2, 2, 'FD');

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('CUSTOMER & ORDER DETAILS', margin + 6, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  const col1X = margin + 6;
  const col2X = margin + contentWidth / 2 + 4;

  // Row 1
  doc.text(`Customer Name: ${order.name}`, col1X, y + 16);
  doc.text(`Payment Method: ${order.paymentMethod || 'Pay on Delivery'}`, col2X, y + 16);

  // Row 2
  doc.text(`Contact: ${order.phone || order.email || 'N/A'}`, col1X, y + 23);
  doc.text(`Payment Status: ${order.isPaid ? 'PAID ONLINE' : 'PAY ON DELIVERY'}`, col2X, y + 23);

  // Row 3
  doc.text(`Delivery Location: ${order.address || 'Standard Delivery'}`, col1X, y + 30);
  doc.text(`Order Status: ${order.status || 'Processing'}`, col2X, y + 30);

  // Row 4
  const extraDetails: string[] = [];
  if (order.paymentTxRef) extraDetails.push(`TxRef: ${order.paymentTxRef}`);
  if (order.riderPlate) extraDetails.push(`Rider Plate: ${order.riderPlate}`);
  if (order.promoCodeApplied) extraDetails.push(`Promo Code: ${order.promoCodeApplied}`);

  if (extraDetails.length > 0) {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(99, 102, 241); // indigo-600
    doc.text(extraDetails.join(' | '), col1X, y + 37);
  }

  y += 48;

  // Table Header
  doc.setFillColor(241, 245, 249); // slate-100
  doc.setDrawColor(203, 213, 225);
  doc.rect(margin, y, contentWidth, 8, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('ITEM DESCRIPTION', margin + 4, y + 5.5);
  doc.text('QTY', margin + 110, y + 5.5, { align: 'center' });
  doc.text('UNIT PRICE', margin + 140, y + 5.5, { align: 'right' });
  doc.text('TOTAL', pageWidth - margin - 4, y + 5.5, { align: 'right' });

  y += 8;

  // Items Rows
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);

  order.items.forEach((item) => {
    if (y > 255) {
      doc.addPage();
      y = 20;
    }

    doc.setDrawColor(241, 245, 249);
    doc.line(margin, y + 8, pageWidth - margin, y + 8);

    doc.setTextColor(15, 23, 42);
    const itemTitle = item.size ? `${item.name} (${item.size})` : item.name;
    // Truncate title if too long
    const truncatedTitle = itemTitle.length > 55 ? itemTitle.substring(0, 52) + '...' : itemTitle;
    doc.text(truncatedTitle, margin + 4, y + 5.5);

    doc.setTextColor(71, 85, 105);
    doc.text(String(item.qty), margin + 110, y + 5.5, { align: 'center' });

    const unitPrice = item.qty > 0 ? item.lineTotal / item.qty : item.lineTotal;
    doc.text(formatMoney(unitPrice), margin + 140, y + 5.5, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(formatMoney(item.lineTotal), pageWidth - margin - 4, y + 5.5, { align: 'right' });
    doc.setFont('helvetica', 'normal');

    y += 8;
  });

  y += 6;

  // Totals Box
  const totalsWidth = 85;
  const totalsX = pageWidth - margin - totalsWidth;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(totalsX, y, totalsWidth, 32, 2, 2, 'FD');

  let ty = y + 6;
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  doc.text('Subtotal:', totalsX + 4, ty);
  doc.text(formatMoney(order.subtotal), pageWidth - margin - 4, ty, { align: 'right' });
  ty += 6;

  if (order.discountAmount && order.discountAmount > 0) {
    doc.setTextColor(5, 150, 105); // emerald-600
    doc.text(`Discount (${order.promoCodeApplied || 'Promo'}):`, totalsX + 4, ty);
    doc.text(`-${formatMoney(order.discountAmount)}`, pageWidth - margin - 4, ty, { align: 'right' });
    ty += 6;
    doc.setTextColor(71, 85, 105);
  }

  doc.text(`Delivery (${order.deliveryLabel || 'Standard'}):`, totalsX + 4, ty);
  doc.text(formatMoney(order.deliveryFee), pageWidth - margin - 4, ty, { align: 'right' });
  ty += 7;

  // Total Divider
  doc.setDrawColor(15, 23, 42);
  doc.line(totalsX + 4, ty - 2, pageWidth - margin - 4, ty - 2);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('Grand Total:', totalsX + 4, ty + 2);
  doc.text(formatMoney(order.total), pageWidth - margin - 4, ty + 2, { align: 'right' });

  y += 42;

  // Footer
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Thank you for shopping with ${shopName}!`, pageWidth / 2, y, { align: 'center' });
  doc.text('For order support or inquiries, please contact our store team.', pageWidth / 2, y + 4.5, { align: 'center' });

  return doc;
};

export const downloadReceiptPDF = (order: Order, shopName: string, currency: string) => {
  try {
    const pdf = generateReceiptPDF(order, shopName, currency);
    pdf.save(`Receipt-${order.id}.pdf`);
  } catch (err) {
    console.error('Failed to download PDF receipt:', err);
    alert('Could not download PDF automatically. Attempting browser print instead...');
    window.print();
  }
};

export const printReceiptPDF = (order: Order, shopName: string, currency: string) => {
  try {
    const pdf = generateReceiptPDF(order, shopName, currency);
    const pdfBlobUrl = pdf.output('bloburl');

    // Create a hidden iframe to print the PDF clean directly
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.src = pdfBlobUrl.toString();

    document.body.appendChild(iframe);

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch {
        // Fallback to window.print if iframe cross-origin/sandbox prevents print
        window.print();
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 60000);
      }
    };
  } catch (err) {
    console.error('Failed to prepare PDF print:', err);
    window.print();
  }
};
