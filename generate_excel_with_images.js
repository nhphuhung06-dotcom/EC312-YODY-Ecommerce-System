const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const sharp = require('sharp');

async function downloadAndGenerateExcel() {
  console.log('Loading products_500.json...');
  const products = JSON.parse(fs.readFileSync('C:/Users/COMPUTER/Downloads/gym-manager-main/products_500.json', 'utf8'));
  console.log(`Loaded ${products.length} products.`);

  const imgDir = 'C:/Users/COMPUTER/Downloads/gym-manager-main/images';
  const thumbDir = 'C:/Users/COMPUTER/Downloads/gym-manager-main/images/thumbnails';
  if (!fs.existsSync(imgDir)) fs.mkdirSync(imgDir, { recursive: true });
  if (!fs.existsSync(thumbDir)) fs.mkdirSync(thumbDir, { recursive: true });

  // Get unique image URLs
  const uniqueUrls = [...new Set(products.map(p => p.imgUrl).filter(Boolean))];
  console.log(`Downloading ${uniqueUrls.length} unique product images from YODY CDN...`);

  const urlToLocalThumb = new Map();
  let downloadedCount = 0;

  // Concurrency pool of 15
  const poolSize = 15;
  for (let i = 0; i < uniqueUrls.length; i += poolSize) {
    const chunk = uniqueUrls.slice(i, i + poolSize);
    await Promise.all(chunk.map(async (url, idx) => {
      const globalIdx = i + idx + 1;
      const filename = `yody_prod_${String(globalIdx).padStart(3, '0')}`;
      const origPath = path.join(imgDir, `${filename}.webp`);
      const thumbPath = path.join(thumbDir, `${filename}.jpg`);

      try {
        if (!fs.existsSync(thumbPath)) {
          const res = await fetch(url, {
            headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' }
          });
          if (res.ok) {
            const buf = Buffer.from(await res.arrayBuffer());
            fs.writeFileSync(origPath, buf);
            // Convert to JPEG thumbnail for Excel (80x100)
            await sharp(buf)
              .resize(80, 100, { fit: 'cover' })
              .jpeg({ quality: 80 })
              .toFile(thumbPath);
          }
        }
        if (fs.existsSync(thumbPath)) {
          urlToLocalThumb.set(url, thumbPath);
          downloadedCount++;
        }
      } catch (err) {
        console.error(`Error downloading ${url}:`, err.message);
      }
    }));
    process.stdout.write(`\rDownloaded & processed ${downloadedCount}/${uniqueUrls.length} images...`);
  }
  console.log(`\nImage processing finished. Total ready: ${urlToLocalThumb.size}`);

  // Create Excel Workbook
  console.log('Creating Excel workbook...');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'EC312 - YODY Omnichannel Fashion';
  workbook.lastModifiedBy = 'Trường ĐH Công nghệ Thông tin - UIT';
  workbook.created = new Date();
  workbook.modified = new Date();

  const worksheet = workbook.addWorksheet('Danh Sách 500 Sản Phẩm YODY', {
    views: [{ showGridLines: true }]
  });

  // Setup Columns
  worksheet.columns = [
    { header: 'STT', key: 'stt', width: 8 },
    { header: 'HÌNH ẢNH SẢN PHẨM', key: 'image', width: 16 },
    { header: 'MÃ SKU', key: 'sku', width: 14 },
    { header: 'TÊN SẢN PHẨM', key: 'name', width: 44 },
    { header: 'DANH MỤC', key: 'category', width: 18 },
    { header: 'NHÓM HÀNG', key: 'group', width: 16 },
    { header: 'GIÁ NIÊM YẾT (VNĐ)', key: 'origPrice', width: 20 },
    { header: 'GIÁ KHUYẾN MÃI (VNĐ)', key: 'price', width: 22 },
    { header: 'GIẢM GIÁ', key: 'discount', width: 12 },
    { header: 'MÀU SẮC', key: 'color', width: 15 },
    { header: 'KÍCH CỠ (SIZE)', key: 'sizes', width: 18 },
    { header: 'CHẤT LIỆU CÔNG NGHỆ', key: 'material', width: 40 },
    { header: 'TỒN KHO', key: 'stock', width: 12 },
    { header: 'ĐÃ BÁN', key: 'sold', width: 12 },
    { header: 'ĐÁNH GIÁ', key: 'rating', width: 12 },
    { header: 'LINK SẢN PHẨM YODY.VN', key: 'yodyUrl', width: 45 }
  ];

  // Title Banner Rows
  worksheet.spliceRows(1, 0,
    ['BỘ SƯU TẬP 500 SẢN PHẨM THỜI TRANG YODY - ĐỒ ÁN TMĐT EC312 (UIT)'],
    ['Thương hiệu: YODY Fashion | Giảng viên hướng dẫn: ThS. Trình Trọng Tín | Ngày xuất dữ liệu: ' + new Date().toLocaleDateString('vi-VN')],
    []
  );

  // Merge & Style Title
  worksheet.mergeCells('A1:P1');
  const titleCell = worksheet.getCell('A1');
  titleCell.font = { name: 'Arial', size: 16, bold: true, color: { argb: 'FFFFFFFF' } };
  titleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF102A43' } // Dark Navy
  };
  titleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(1).height = 35;

  worksheet.mergeCells('A2:P2');
  const subTitleCell = worksheet.getCell('A2');
  subTitleCell.font = { name: 'Arial', size: 11, italic: true, color: { argb: 'FFFFFFFF' } };
  subTitleCell.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FFFCAF17' } // Yody Orange
  };
  subTitleCell.alignment = { vertical: 'middle', horizontal: 'center' };
  worksheet.getRow(2).height = 24;

  worksheet.getRow(3).height = 10;

  // Header Row (Row 4)
  const headerRow = worksheet.getRow(4);
  headerRow.height = 30;
  headerRow.eachCell((cell) => {
    cell.font = { name: 'Arial', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF003B71' } // UIT / Yody Navy
    };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      left: { style: 'thin', color: { argb: 'FFCCCCCC' } },
      bottom: { style: 'medium', color: { argb: 'FFFFFFFF' } },
      right: { style: 'thin', color: { argb: 'FFCCCCCC' } }
    };
  });

  // Populate Data Rows starting at Row 5
  console.log('Writing rows and embedding product images into Excel...');
  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const rowNum = 5 + i;
    const row = worksheet.getRow(rowNum);
    row.height = 80; // height in points for image thumbnail

    row.getCell(1).value = i + 1; // STT
    row.getCell(2).value = '';    // Image column (image will overlay)
    row.getCell(3).value = p.sku;
    row.getCell(4).value = p.name;
    row.getCell(5).value = p.category;
    row.getCell(6).value = p.group;
    row.getCell(7).value = p.originalPrice;
    row.getCell(8).value = p.price;
    row.getCell(9).value = `-${p.discount}%`;
    row.getCell(10).value = p.color;
    row.getCell(11).value = p.sizes.join(', ');
    row.getCell(12).value = p.material;
    row.getCell(13).value = p.stock;
    row.getCell(14).value = p.sold;
    row.getCell(15).value = `${p.rating} ★ (${p.reviewCount})`;
    row.getCell(16).value = { text: p.yodyUrl, hyperlink: p.yodyUrl };

    // Format numbers
    row.getCell(7).numFmt = '#,##0 "₫"';
    row.getCell(8).numFmt = '#,##0 "₫"';

    // Alignments
    row.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(3).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(4).alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    row.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(6).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(7).alignment = { vertical: 'middle', horizontal: 'right' };
    row.getCell(8).alignment = { vertical: 'middle', horizontal: 'right' };
    row.getCell(9).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(10).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(11).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(12).alignment = { vertical: 'middle', horizontal: 'left', wrapText: true };
    row.getCell(13).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(14).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(15).alignment = { vertical: 'middle', horizontal: 'center' };
    row.getCell(16).alignment = { vertical: 'middle', horizontal: 'left' };

    // Row styling zebra
    const bg = i % 2 === 0 ? 'FFFFFFFF' : 'FFF9FAFB';
    row.eachCell({ includeEmpty: true }, (cell) => {
      if (!cell.fill) {
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
      }
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        bottom: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        left: { style: 'thin', color: { argb: 'FFE5E7EB' } },
        right: { style: 'thin', color: { argb: 'FFE5E7EB' } }
      };
    });

    // Embed Image into Column B (col index 1)
    const localImg = urlToLocalThumb.get(p.imgUrl);
    if (localImg && fs.existsSync(localImg)) {
      try {
        const imageId = workbook.addImage({
          filename: localImg,
          extension: 'jpeg'
        });
        worksheet.addImage(imageId, {
          tl: { col: 1.15, row: rowNum - 0.95 },
          ext: { width: 70, height: 95 }
        });
      } catch (e) {
        console.error(`Failed to add image for row ${rowNum}:`, e.message);
      }
    }
  }

  // Summary Row at the end
  const summaryRowNum = 5 + products.length;
  const summaryRow = worksheet.getRow(summaryRowNum);
  summaryRow.height = 30;
  worksheet.mergeCells(`A${summaryRowNum}:F${summaryRowNum}`);
  summaryRow.getCell(1).value = 'TỔNG CỘNG 500 SẢN PHẨM:';
  summaryRow.getCell(1).alignment = { vertical: 'middle', horizontal: 'right' };
  summaryRow.getCell(1).font = { name: 'Arial', size: 12, bold: true, color: { argb: 'FFFFFFFF' } };
  summaryRow.getCell(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A43' } };

  summaryRow.getCell(7).value = { formula: `AVERAGE(G5:G${summaryRowNum - 1})` };
  summaryRow.getCell(7).numFmt = '#,##0 "₫"';
  summaryRow.getCell(7).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summaryRow.getCell(7).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A43' } };
  summaryRow.getCell(7).alignment = { vertical: 'middle', horizontal: 'right' };

  summaryRow.getCell(8).value = { formula: `AVERAGE(H5:H${summaryRowNum - 1})` };
  summaryRow.getCell(8).numFmt = '#,##0 "₫"';
  summaryRow.getCell(8).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summaryRow.getCell(8).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A43' } };
  summaryRow.getCell(8).alignment = { vertical: 'middle', horizontal: 'right' };

  summaryRow.getCell(13).value = { formula: `SUM(M5:M${summaryRowNum - 1})` };
  summaryRow.getCell(13).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summaryRow.getCell(13).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A43' } };
  summaryRow.getCell(13).alignment = { vertical: 'middle', horizontal: 'center' };

  summaryRow.getCell(14).value = { formula: `SUM(N5:N${summaryRowNum - 1})` };
  summaryRow.getCell(14).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  summaryRow.getCell(14).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF102A43' } };
  summaryRow.getCell(14).alignment = { vertical: 'middle', horizontal: 'center' };

  const excelPath = 'C:/Users/COMPUTER/Downloads/gym-manager-main/YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx';
  console.log(`Saving Excel file to ${excelPath}...`);
  await workbook.xlsx.writeFile(excelPath);
  console.log('Successfully created YODY_500_SAN_PHAM_CO_HINH_ANH.xlsx with embedded images!');
}

downloadAndGenerateExcel().catch(console.error);
