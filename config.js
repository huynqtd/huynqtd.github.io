/**
 * config.js
 * Cấu hình và tiện ích dùng chung.
 */

(function () {
  "use strict";

  const SHEET_ID = "1wH_rQwpF2jRO_8s277hq_kmuN-i79JMzKqNx43XAK0Y";
  const GID_NHANSU = "557275852";
  const GID_DOANHNGHIEP = "869158415";
  const APP_NAME = "Phòng QLHTDN số 2";
  const APP_SUB = "Nhân sự & Doanh nghiệp";

  const csvUrl = (gid) =>
    `https://docs.google.com/spreadsheets/d/${SHEET_ID}/export?format=csv&gid=${gid}`;

  // ----- Tiện ích ngày tháng -----
  function formatDate(iso) {
    if (!iso) return "—";
    if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) {
      const [y, m, d] = iso.split("-");
      return `${d}/${m}/${y}`;
    }
    return iso;
  }

  // ----- Tiện ích chuỗi -----
  function normalizeMST(s) {
    return (s || "").replace(/[\s\-\.]/g, "").trim();
  }

  function normalizeTen(s) {
    return (s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/Đ/g, "D")
      .replace(/\s+/g, " ")
      .trim()
      .toLowerCase();
  }

  function getVal(obj, ...keys) {
    for (const k of keys) {
      if (obj[k] !== undefined && obj[k] !== "") return obj[k];
    }
    return "";
  }

  // ----- Lấy MST linh hoạt -----
  function getMST(d) {
    const candidates = [
      "Mã số thuế", "MST", "Mã Số Thuế", "Ma so thue",
      "Mã số thuế (MST)", "Số thuế", "Tax Code",
    ];
    for (const k of candidates) {
      if (d[k] !== undefined && d[k] !== "") return d[k];
    }
    const key = Object.keys(d).find((k) => {
      const kl = k.toLowerCase();
      return kl.includes("thuế") || kl.includes("thue") || kl.includes("mst");
    });
    return key ? d[key] : "";
  }

  // ----- Xếp hạng chức vụ (fix "Phó trưởng phòng") -----
  function getChucVuRank(chucVu) {
    const cv = String(chucVu || "").toLowerCase().replace(/\s+/g, " ").trim();
    if (cv.includes("phó")) return 2;
    if (cv.includes("trưởng phòng") || cv === "trưởng") return 1;
    if (cv.includes("chuyên viên chính")) return 3;
    if (cv.includes("kiểm tra viên chính")) return 4;
    if (cv.includes("chuyên viên")) return 5;
    if (cv.includes("kiểm tra viên")) return 6;
    return 99;
  }

  // ----- Xử lý ngày sinh -----
  function parseBirthday(raw) {
    if (!raw) return null;
    const s = String(raw).trim();
    let m = s.match(/^(\d{4})[-\/](\d{1,2})[-\/](\d{1,2})$/);
    if (m) return { d: parseInt(m[3], 10), m: parseInt(m[2], 10), y: parseInt(m[1], 10) };
    m = s.match(/^(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})$/);
    if (m) return { d: parseInt(m[1], 10), m: parseInt(m[2], 10), y: parseInt(m[3], 10) };
    m = s.match(/^(\d{1,2})[-\/](\d{1,2})$/);
    if (m) return { d: parseInt(m[1], 10), m: parseInt(m[2], 10), y: null };
    return null;
  }

  function getTodayParts() {
    const t = new Date();
    return { d: t.getDate(), m: t.getMonth() + 1, y: t.getFullYear() };
  }

  function isBirthdayToday(raw) {
    const b = parseBirthday(raw);
    if (!b) return false;
    const t = getTodayParts();
    return b.d === t.d && b.m === t.m;
  }

  function getDaysUntilBirthday(raw) {
    const b = parseBirthday(raw);
    if (!b) return null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let nextBday = new Date(today.getFullYear(), b.m - 1, b.d);
    if (nextBday < today) nextBday.setFullYear(today.getFullYear() + 1);
    return Math.ceil(Math.abs(nextBday - today) / (1000 * 60 * 60 * 24));
  }

  // ----- Gắn window -----
  Object.assign(window, {
    SHEET_ID, GID_NHANSU, GID_DOANHNGHIEP, APP_NAME, APP_SUB,
    csvUrl, formatDate, normalizeMST, normalizeTen, getVal, getMST,
    getChucVuRank, parseBirthday, getTodayParts, isBirthdayToday, getDaysUntilBirthday,
  });

  console.log("[config.js] ✅ Đã nạp cấu hình");
})();
