/**
 * hooks.js
 * Custom hooks tải dữ liệu từ Google Sheets.
 */

(function () {
  "use strict";

  const { useState, useEffect } = React;

  const filterNhanSu = (r) => !!(r.id || r.hoTen || r["Họ và tên"]);
  const filterDoanhNghiep = (r) =>
    !!(r["Tên người nộp thuế"] || r["Mã số thuế"] || r["Cán bộ quản lý"]);

  function useSheetData(gid, { filterEmpty, cacheMinutes = 5 }) {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      let cancelled = false;
      const cacheKey = `sheet_cache_${gid}`;
      let hasCache = false;

      // 1. Cache (stale-while-revalidate)
      try {
        const cached = sessionStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed.timestamp && Date.now() - parsed.timestamp < cacheMinutes * 60 * 1000) {
            setData(parsed.data);
            setLoading(false);
            hasCache = true;
          }
        }
      } catch (e) {}

      if (!hasCache) setLoading(true);
      setError(null);

      // 2. Fetch
      fetch(window.csvUrl(gid))
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status} – không tải được sheet`);
          return res.text();
        })
        .then((csv) => {
          if (cancelled) return;
          if (csv.trim().startsWith("<")) throw new Error("Sheet chưa public.");

          const { data: rows } = Papa.parse(csv, {
            header: true,
            skipEmptyLines: true,
            transformHeader: (h) => h.trim(),
          });

          const cleaned = rows
            .map((r) => {
              const o = {};
              Object.keys(r).forEach((k) => { o[k.trim()] = (r[k] ?? "").toString().trim(); });
              return o;
            })
            .filter(filterEmpty);

          if (cleaned.length === 0) throw new Error("Không có dữ liệu hợp lệ.");

          setData(cleaned);
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data: cleaned }));
          } catch (e) {}
        })
        .catch((e) => {
          if (cancelled) return;
          console.error(`[useSheetData] Lỗi gid=${gid}:`, e);
          if (!hasCache) setError(e);
        })
        .finally(() => { if (!cancelled) setLoading(false); });

      return () => { cancelled = true; };
    }, [gid, cacheMinutes]);

    return { data, loading, error };
  }

  window.useNhanSuData = () => useSheetData(window.GID_NHANSU, { filterEmpty: filterNhanSu });
  window.useDoanhNghiepData = () => useSheetData(window.GID_DOANHNGHIEP, { filterEmpty: filterDoanhNghiep });

  console.log("[hooks.js] ✅ Đã nạp custom hooks");
})();
