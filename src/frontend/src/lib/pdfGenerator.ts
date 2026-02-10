import type { Invoice } from '../backend';

export function generateInvoicePDF(invoice: Invoice) {
  const formatCurrency = (amount: bigint) => {
    return `$${(Number(amount) / 100).toFixed(2)}`;
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp) / 1_000_000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const itemsHTML = invoice.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb;">${item.description}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${item.quantity.toString()}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right;">${formatCurrency(item.rate)}</td>
      <td style="padding: 12px; border-bottom: 1px solid #e5e7eb; text-align: right; font-weight: 600;">${formatCurrency(item.total)}</td>
    </tr>
  `
    )
    .join('');

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Invoice ${invoice.invoiceNumber}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
          line-height: 1.6;
          color: #1f2937;
          max-width: 800px;
          margin: 0 auto;
          padding: 40px 20px;
        }
        .header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 40px;
        }
        .invoice-title {
          font-size: 32px;
          font-weight: bold;
          margin: 0;
        }
        .invoice-number {
          color: #6b7280;
          margin-top: 4px;
        }
        .date-section {
          text-align: right;
        }
        .date-label {
          color: #6b7280;
          font-size: 14px;
        }
        .date-value {
          font-weight: 600;
        }
        .separator {
          border: none;
          border-top: 2px solid #e5e7eb;
          margin: 30px 0;
        }
        .bill-to {
          margin-bottom: 30px;
        }
        .bill-to-label {
          color: #6b7280;
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .client-name {
          font-size: 18px;
          font-weight: 600;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        th {
          background-color: #f9fafb;
          padding: 12px;
          text-align: left;
          font-weight: 600;
          border-bottom: 2px solid #e5e7eb;
        }
        th:last-child, td:last-child {
          text-align: right;
        }
        .totals {
          margin-left: auto;
          width: 300px;
        }
        .totals-row {
          display: flex;
          justify-content: space-between;
          padding: 8px 0;
        }
        .totals-label {
          color: #6b7280;
        }
        .totals-value {
          font-weight: 600;
        }
        .total-row {
          border-top: 2px solid #e5e7eb;
          padding-top: 12px;
          margin-top: 12px;
          font-size: 18px;
          font-weight: bold;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <h1 class="invoice-title">INVOICE</h1>
          <p class="invoice-number">#${invoice.invoiceNumber}</p>
        </div>
        <div class="date-section">
          <p class="date-label">Date</p>
          <p class="date-value">${formatDate(invoice.date)}</p>
        </div>
      </div>

      <hr class="separator">

      <div class="bill-to">
        <p class="bill-to-label">BILL TO</p>
        <p class="client-name">${invoice.clientName}</p>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th style="text-align: right;">Quantity</th>
            <th style="text-align: right;">Rate</th>
            <th style="text-align: right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHTML}
        </tbody>
      </table>

      <div class="totals">
        <div class="totals-row">
          <span class="totals-label">Subtotal</span>
          <span class="totals-value">${formatCurrency(invoice.subtotal)}</span>
        </div>
        <div class="totals-row">
          <span class="totals-label">Tax (${invoice.taxPercentage.toString()}%)</span>
          <span class="totals-value">${formatCurrency(invoice.taxAmount)}</span>
        </div>
        <div class="totals-row total-row">
          <span>Total</span>
          <span>${formatCurrency(invoice.total)}</span>
        </div>
      </div>
    </body>
    </html>
  `;

  const blob = new Blob([htmlContent], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `invoice-${invoice.invoiceNumber}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
