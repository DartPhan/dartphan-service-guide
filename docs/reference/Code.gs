const ADMIN_PIN = '1123';

function doGet(e) {
  const params = (e && e.parameter) ? e.parameter : {};
  const template = HtmlService.createTemplateFromFile('Index');
  template.initialCat = String(params.cat || '').trim();
  template.isEditMode = (String(params.edit || '').trim() === '1') ? 'true' : 'false';
  return template.evaluate()
    .setTitle('d.artphan — Hồ sơ Dịch vụ & Khung đầu tư')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1.0')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function verifyPin(pin) {
  return String(pin || '').trim() === ADMIN_PIN;
}

function assertPin_(pin) {
  if (!verifyPin(pin)) {
    throw new Error('Mã PIN không chính xác hoặc phiên chỉnh sửa chưa được mở khóa.');
  }
}

function getOrCreateShowcaseSheet_(ss) {
  let sheet = ss.getSheetByName('DB_Showcase');
  if (!sheet) {
    sheet = ss.insertSheet('DB_Showcase');
    sheet.appendRow(['showcase_id', 'category_name', 'title', 'description', 'image_url']);
    const seeds = [
      ['SHW-001', 'Branding & Visual Identity', 'Dự án Nhận diện Thương hiệu 01', 'Logo System, Guideline & Bộ ấn phẩm văn phòng đồng bộ.', 'https://images.unsplash.com/photo-1626785774573-4b799315345d?auto=format&fit=crop&w=600&q=80'],
      ['SHW-002', 'Branding & Visual Identity', 'Dự án Rebranding 02', 'Tái định vị hệ thống thị giác cho thương hiệu thời trang.', 'https://images.unsplash.com/photo-1634942537034-2531766767d1?auto=format&fit=crop&w=600&q=80'],
      ['SHW-003', 'Branding & Visual Identity', 'Brandbook & Packaging 03', 'Xây dựng Visual Direction & hệ thống ứng dụng đa điểm chạm.', 'https://images.unsplash.com/photo-1600607686527-6fb886090705?auto=format&fit=crop&w=600&q=80'],
      ['SHW-004', 'Social Media & Digital', 'Campaign Key Visual 01', 'Định hướng thị giác chiến dịch ra mắt bộ sưu tập mới.', 'https://images.unsplash.com/photo-1611162617213-7d7a39e9b1d7?auto=format&fit=crop&w=600&q=80'],
      ['SHW-005', 'Social Media & Digital', 'Social Template System 02', 'Hệ thống layout đồng bộ giúp đội ngũ vận hành nhanh.', 'https://images.unsplash.com/photo-1611162616305-c69b3fa7fbe0?auto=format&fit=crop&w=600&q=80'],
      ['SHW-006', 'Event & Exhibition', 'Triển lãm Trùng Trùng Điệp Điệp', 'Nhận diện không gian, sân khấu, rèm Noren & ấn phẩm triển lãm.', 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=600&q=80']
    ];
    seeds.forEach(r => sheet.appendRow(r));
  }
  return sheet;
}

function getOrCreateBriefLogSheet_(ss) {
  let sheet = ss.getSheetByName('DB_Brief_Logs');
  if (!sheet) {
    sheet = ss.insertSheet('DB_Brief_Logs');
    sheet.appendRow([
      'lead_id', 'submitted_at', 'client_name', 'contact_handle',
      'brand_name', 'email', 'selected_categories', 'selected_items',
      'timeline_range', 'budget', 'notes', 'message_template'
    ]);
  }
  return sheet;
}

function getInitialData() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) throw new Error('Không tìm thấy Google Sheet liên kết.');
  const showcaseSheet = getOrCreateShowcaseSheet_(ss);

  return JSON.stringify({
    settings: sheetToObjects_(ss.getSheetByName('DB_Settings')),
    services: sheetToObjects_(ss.getSheetByName('DB_Services')),
    packages: sheetToObjects_(ss.getSheetByName('DB_Packages')),
    showcases: sheetToObjects_(showcaseSheet)
  });
}

/* ==================== CRUD EDIT ENDPOINTS (PIN PROTECTED) ==================== */

function saveSiteSettings(pin, jsonPayload) {
  assertPin_(pin);
  const updates = JSON.parse(jsonPayload);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('DB_Settings');
  if (!sheet) throw new Error('Không tìm thấy bảng DB_Settings.');

  const data = sheet.getDataRange().getDisplayValues();
  const rowMap = {};
  for (let i = 1; i < data.length; i++) {
    const k = String(data[i][0] || '').trim();
    if (k) rowMap[k] = i + 1;
  }

  Object.keys(updates).forEach(key => {
    if (rowMap[key]) {
      sheet.getRange(rowMap[key], 3).setValue(updates[key]);
    } else {
      sheet.appendRow([key, 'WebUI', updates[key], 'Cập nhật từ Edit Mode']);
      rowMap[key] = sheet.getLastRow();
    }
  });
  return JSON.stringify({ success: true });
}

function savePackage(pin, jsonPayload) {
  assertPin_(pin);
  const item = JSON.parse(jsonPayload);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('DB_Packages');
  if (!sheet) throw new Error('Không tìm thấy bảng DB_Packages.');

  const data = sheet.getDataRange().getDisplayValues();
  let rowIdx = -1;
  if (item.package_id) {
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === item.package_id) { rowIdx = i + 1; break; }
    }
  } else {
    item.package_id = nextId_(data, 'PKG-', 2);
  }

  const rowValues = [
    item.package_id, item.category_name, item.package_name,
    item.target_client, item.base_price_vnd, item.scope_rules, item.status || 'Active'
  ];

  if (rowIdx > 0) sheet.getRange(rowIdx, 1, 1, 7).setValues([rowValues]);
  else sheet.appendRow(rowValues);

  return JSON.stringify({ success: true, item });
}

function deletePackage(pin, packageId) {
  assertPin_(pin);
  deleteRowById_('DB_Packages', packageId);
  return JSON.stringify({ success: true });
}

function saveService(pin, jsonPayload) {
  assertPin_(pin);
  const item = JSON.parse(jsonPayload);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('DB_Services');
  if (!sheet) throw new Error('Không tìm thấy bảng DB_Services.');

  const data = sheet.getDataRange().getDisplayValues();
  let rowIdx = -1;
  if (item.service_id) {
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === item.service_id) { rowIdx = i + 1; break; }
    }
  } else {
    item.service_id = nextId_(data, 'SRV-', 3);
  }

  const rowValues = [
    item.service_id, item.category_id || 'CAT-00', item.category_name,
    item.service_name, item.unit, item.my_rate_vnd, item.ref_price_vnd || '',
    item.client_explanation, item.scope_notes || '', item.status || 'Active'
  ];

  if (rowIdx > 0) sheet.getRange(rowIdx, 1, 1, 10).setValues([rowValues]);
  else sheet.appendRow(rowValues);

  return JSON.stringify({ success: true, item });
}

function deleteService(pin, serviceId) {
  assertPin_(pin);
  deleteRowById_('DB_Services', serviceId);
  return JSON.stringify({ success: true });
}

function saveShowcase(pin, jsonPayload) {
  assertPin_(pin);
  const item = JSON.parse(jsonPayload);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getOrCreateShowcaseSheet_(ss);
  const data = sheet.getDataRange().getDisplayValues();

  let rowIdx = -1;
  if (item.showcase_id) {
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][0]).trim() === item.showcase_id) { rowIdx = i + 1; break; }
    }
  } else {
    item.showcase_id = nextId_(data, 'SHW-', 3);
  }

  const rowValues = [item.showcase_id, item.category_name, item.title, item.description, item.image_url];
  if (rowIdx > 0) sheet.getRange(rowIdx, 1, 1, 5).setValues([rowValues]);
  else sheet.appendRow(rowValues);

  return JSON.stringify({ success: true, item });
}

function deleteShowcase(pin, showcaseId) {
  assertPin_(pin);
  deleteRowById_('DB_Showcase', showcaseId);
  return JSON.stringify({ success: true });
}

function deleteRowById_(sheetName, id) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName(sheetName);
  if (!sheet) return;
  const data = sheet.getDataRange().getDisplayValues();
  for (let i = 1; i < data.length; i++) {
    if (String(data[i][0]).trim() === String(id).trim()) {
      sheet.deleteRow(i + 1);
      return;
    }
  }
}

/* ==================== CLIENT BRIEF SUBMISSION ==================== */

function submitBriefRequest(jsonPayload) {
  const data = JSON.parse(jsonPayload);
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const cSheet = ss.getSheetByName('DB_Contacts');
  const qSheet = ss.getSheetByName('DB_Quotations');
  const logSheet = getOrCreateBriefLogSheet_(ss);

  const now = new Date();
  const y = now.getFullYear();
  const dateStr = Utilities.formatDate(now, 'GMT+7', 'yyyy-MM-dd');
  const timestampStr = Utilities.formatDate(now, 'GMT+7', 'yyyy-MM-dd HH:mm:ss');

  const contactId = cSheet
    ? nextId_(cSheet.getDataRange().getDisplayValues(), 'CON-', 3)
    : 'CON-001';

  const quoteId = qSheet
    ? nextId_(qSheet.getDataRange().getDisplayValues(), `LEAD-${y}-`, 3)
    : nextId_(logSheet.getDataRange().getDisplayValues(), `LEAD-${y}-`, 3);

  const selectedItemsStr = data.interested_service || 'Tư vấn chung';
  const timelineAndBudget = [
    data.timeline_range ? `Thời gian: ${data.timeline_range}` : '',
    data.budget ? `Ngân sách: ${data.budget}` : ''
  ].filter(Boolean).join(' | ') || 'Chưa rõ';

  // 1. Lưu DB_Contacts
  if (cSheet) {
    cSheet.appendRow([
      contactId, data.client_name || '', data.brand_name || 'Khách hàng mới',
      data.phone_zalo || '', data.email || '', '', 'Gửi từ Digital Service Guide'
    ]);
  }

  // 2. Lưu DB_Quotations
  if (qSheet) {
    qSheet.appendRow([
      quoteId, quoteId, 'V1', 'BRIEF', dateStr, '',
      data.brand_name || data.client_name, data.brand_name || '',
      contactId, selectedItemsStr,
      'Project-based', 'Brief Request', 0, 0, '0% (NET)', 0, 0, 0, 0,
      'Lead / Requested',
      `${timelineAndBudget} | Ghi chú: ${data.notes || ''}`
    ]);
  }

  // 3. Lưu bảng truy soát riêng DB_Brief_Logs (đầy đủ cột rõ ràng)
  const finalMsg = buildBriefMessage_(quoteId, data);
  logSheet.appendRow([
    quoteId,
    timestampStr,
    data.client_name || '',
    data.phone_zalo || '',
    data.brand_name || '',
    data.email || '',
    data.selected_categories || '',
    selectedItemsStr,
    data.timeline_range || '',
    data.budget || '',
    data.notes || '',
    finalMsg
  ]);

  // 4. Thông báo qua Email
  try {
    const ownerEmail = Session.getEffectiveUser().getEmail();
    if (ownerEmail) {
      MailApp.sendEmail(
        ownerEmail,
        `[d.artphan] Brief mới (${quoteId}): ${data.client_name || 'Khách hàng'}`,
        `${finalMsg}\n\n---\nKênh liên hệ khách để lại: ${data.phone_zalo || ''}\nEmail: ${data.email || ''}`
      );
    }
  } catch (err) {}

  return JSON.stringify({
    success: true,
    lead_id: quoteId,
    message_template: finalMsg
  });
}

function buildBriefMessage_(leadId, data) {
  const lines = [`Chào Đạt, mình vừa gửi Brief (${leadId}):`];
  const sender = [data.client_name, data.brand_name ? `(${data.brand_name})` : ''].filter(Boolean).join(' ');
  if (sender) lines.push(`• Khách hàng: ${sender}`);
  if (data.interested_service) lines.push(`• Hạng mục đã chọn: ${data.interested_service}`);
  if (data.timeline_range) lines.push(`• Thời gian dự kiến: ${data.timeline_range}`);
  if (data.budget) lines.push(`• Ngân sách tham khảo: ${data.budget}`);
  if (data.notes) lines.push(`• Ghi chú: ${data.notes}`);
  return lines.join('\n');
}

/* ==================== INTERNAL HELPERS ==================== */

function nextId_(data, prefix, padLen) {
  let maxNum = 0;
  for (let i = 1; i < data.length; i++) {
    const val = String(data[i][0] || '').trim();
    if (val.indexOf(prefix) === 0) {
      const n = parseInt(val.slice(prefix.length), 10);
      if (!isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return prefix + String(maxNum + 1).padStart(padLen, '0');
}

function sheetToObjects_(sheet) {
  if (!sheet || sheet.getLastRow() < 2) return [];
  const data = sheet.getDataRange().getDisplayValues();
  const headers = data[0].map(h => String(h).trim());
  return data.slice(1)
    .filter(row => row.some(cell => String(cell).trim() !== ''))
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => { obj[h] = row[i]; });
      return obj;
    });
}