import PDFDocument from 'pdfkit';

export const generateInvoicePDF = (saleData) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });

      // Header
      doc.fontSize(24)
         .fillColor('#D4AF37')
         .text('INVOICE', 50, 50);

      doc.fontSize(10)
         .fillColor('#000000')
         .text(`Invoice #: ${saleData.id.substring(0, 8).toUpperCase()}`, 50, 85)
         .text(`Date: ${new Date(saleData.sale_date).toLocaleDateString()}`, 50, 100);

      // Company Info (left side)
      doc.fontSize(12)
         .fillColor('#D4AF37')
         .text('Gem Business Management', 50, 140);

      doc.fontSize(10)
         .fillColor('#000000')
         .text('Luxury Gem Dealer', 50, 160)
         .text('contact@gembusiness.com', 50, 175);

      // Customer Info (right side)
      if (saleData.customers) {
        doc.fontSize(12)
           .fillColor('#D4AF37')
           .text('Bill To:', 350, 140);

        doc.fontSize(10)
           .fillColor('#000000')
           .text(saleData.customers.name || 'N/A', 350, 160)
           .text(saleData.customers.email || '', 350, 175)
           .text(saleData.customers.phone || '', 350, 190)
           .text(saleData.customers.country || '', 350, 205);
      }

      // Line separator
      doc.moveTo(50, 240)
         .lineTo(550, 240)
         .strokeColor('#D4AF37')
         .stroke();

      // Table Header
      const tableTop = 260;
      doc.fontSize(10)
         .fillColor('#D4AF37')
         .text('Item', 50, tableTop)
         .text('Qty', 300, tableTop)
         .text('Unit Price', 350, tableTop)
         .text('Total', 450, tableTop);

      // Table Items
      let yPosition = tableTop + 25;
      doc.fillColor('#000000');

      saleData.sale_items.forEach((item, index) => {
        doc.fontSize(9)
           .text(item.gem_name, 50, yPosition)
           .text(item.quantity.toString(), 300, yPosition)
           .text(`${saleData.currency} ${parseFloat(item.unit_price).toFixed(2)}`, 350, yPosition)
           .text(`${saleData.currency} ${parseFloat(item.total_price).toFixed(2)}`, 450, yPosition);

        yPosition += 20;
      });

      // Line separator before totals
      yPosition += 10;
      doc.moveTo(50, yPosition)
         .lineTo(550, yPosition)
         .strokeColor('#D4AF37')
         .stroke();

      // Totals
      yPosition += 20;
      doc.fontSize(10)
         .fillColor('#000000')
         .text('Subtotal:', 350, yPosition)
         .text(`${saleData.currency} ${parseFloat(saleData.subtotal).toFixed(2)}`, 450, yPosition);

      if (saleData.tax > 0) {
        yPosition += 20;
        doc.text('Tax:', 350, yPosition)
           .text(`${saleData.currency} ${parseFloat(saleData.tax).toFixed(2)}`, 450, yPosition);
      }

      yPosition += 20;
      doc.fontSize(12)
         .fillColor('#D4AF37')
         .text('Total:', 350, yPosition)
         .text(`${saleData.currency} ${parseFloat(saleData.total).toFixed(2)}`, 450, yPosition);

      // Footer
      doc.fontSize(8)
         .fillColor('#666666')
         .text(
           'Thank you for your business!',
           50,
           700,
           { align: 'center', width: 500 }
         );

      doc.end();
    } catch (error) {
      reject(error);
    }
  });
};