/**
 * components.js
 * Chứa toàn bộ UI component React.
 */
(function () {
  "use strict";

  const { useState, useEffect, useMemo } = React;
  const h = React.createElement;

  const {
    formatDate, normalizeTen, getMST, getChucVuRank,
    normalizeMST, isBirthdayToday, getDaysUntilBirthday,
    getTodayParts, APP_NAME,
  } = window;

  // ============================================================
  // 1. UI PRIMITIVES
  // ============================================================
  const Badge = ({ children, color = "slate" }) => {
    const map = {
      slate: "bg-slate-100 text-slate-700 ring-slate-200",
      blue: "bg-brand-50 text-brand-700 ring-brand-200",
      green: "bg-emerald-50 text-emerald-700 ring-emerald-200",
      amber: "bg-amber-50 text-amber-700 ring-amber-200",
      rose: "bg-rose-50 text-rose-700 ring-rose-200",
    };
    return h("span", {
      className: `inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-medium ring-1 ring-inset whitespace-nowrap ${map[color] || map.slate}`,
    }, children);
  };

  // Helper xác định trạng thái DN dựa trên cột "Trạng thái ĐKT tổ chức"
  const getStatusBadge = (statusStr) => {
    const s = (statusStr || "").toLowerCase();
    if (s.includes("đang hoạt động") || s.includes("hoạt động")) return h(Badge, { color: "green" }, "🟢 Đang hoạt động");
    if (s.includes("tạm nghỉ") || s.includes("ngừng")) return h(Badge, { color: "rose" }, "🔴 Tạm nghỉ/Ngừng");
    if (s.includes("đóng")) return h(Badge, { color: "slate" }, "⚫ Đã đóng MST");
    if (!statusStr) return h(Badge, { color: "slate" }, "— Chưa rõ");
    return h(Badge, { color: "amber" }, statusStr);
  };

  const Avatar = ({ src, name, size = 40 }) => {
    const [err, setErr] = useState(false);
    const initial = (name || "?").trim().charAt(0).toUpperCase();
    if (!src || err) {
      return h("div", {
        style: { width: size, height: size },
        className: "rounded-full bg-gradient-to-br from-brand-400 to-brand-600 text-white flex items-center justify-center font-semibold shrink-0",
      }, initial);
    }
    return h("img", {
      src, alt: name,
      style: { width: size, height: size },
      className: "rounded-full object-cover ring-2 ring-white shadow-card shrink-0",
      onError: () => setErr(true),
    });
  };

  const Skeleton = ({ className = "" }) => h("div", { className: `skeleton rounded ${className}` });

  function TableSkeleton() {
    return h("div", { className: "bg-white rounded-xl shadow-card p-4 sm:p-5" },
      h("div", { className: "space-y-3" },
        Array.from({ length: 6 }).map((_, i) =>
          h("div", { key: i, className: "flex items-center gap-3 sm:gap-4" },
            h(Skeleton, { className: "h-10 w-10 rounded-full" }),
            h(Skeleton, { className: "h-3 flex-1" }),
            h(Skeleton, { className: "h-3 w-20 sm:w-40" })
          )
        )
      )
    );
  }

  function ErrorBox({ error }) {
    return h("div", { className: "max-w-lg mx-auto mt-10 sm:mt-20 px-4" },
      h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-rose-100 p-5 sm:p-6" },
        h("div", { className: "flex items-start gap-3" },
          h("div", { className: "w-10 h-10 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 font-bold" }, "!"),
          h("div", null,
            h("h3", { className: "font-semibold text-slate-800" }, "Không tải được dữ liệu"),
            h("p", { className: "text-sm text-slate-600 mt-1" }, error.message)
          )
        )
      )
    );
  }

  // ============================================================
  // 2. BANNER SINH NHẬT
  // ============================================================
  function BirthdayBanner({ nhanSu }) {
    const [dismissed, setDismissed] = useState(false);
    const todayList = useMemo(() => nhanSu.filter((n) => isBirthdayToday(n.ngaySinh)), [nhanSu]);
    const upcomingList = useMemo(() => {
      return nhanSu
        .map((n) => ({ ...n, daysLeft: getDaysUntilBirthday(n.ngaySinh) }))
        .filter((n) => n.daysLeft !== null && n.daysLeft > 0 && n.daysLeft <= 7)
        .sort((a, b) => a.daysLeft - b.daysLeft);
    }, [nhanSu]);

    useEffect(() => { setDismissed(false); }, [todayList.length]);

    if (todayList.length === 0 && upcomingList.length === 0) return null;
    const today = getTodayParts();

    if (todayList.length > 0 && !dismissed) {
      return h("div", {
        className: "relative overflow-hidden rounded-2xl mb-5 p-4 sm:p-5 bg-gradient-to-r from-pink-500 via-rose-500 to-amber-400 text-white shadow-pop animate-bounceIn",
      },
        h("div", { className: "absolute -right-6 -top-6 text-[100px] sm:text-[120px] opacity-20 select-none pointer-events-none" }, "🎂"),
        h("div", { className: "relative flex items-start gap-3 sm:gap-4" },
          h("div", { className: "w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center text-xl sm:text-2xl shrink-0" }, "🎂"),
          h("div", { className: "flex-1 min-w-0" },
            h("div", { className: "flex items-center gap-2 flex-wrap" },
              h("h2", { className: "text-base sm:text-lg font-bold" }, "Chúc mừng sinh nhật!"),
              h("span", { className: "text-[10px] sm:text-xs bg-white/20 px-2 py-0.5 rounded-full" }, `Hôm nay ${today.d}/${today.m}`)
            ),
            h("p", { className: "text-xs sm:text-sm text-white/90 mt-0.5" },
              todayList.length === 1 ? "Hôm nay có 1 đồng nghiệp kỷ niệm ngày sinh:" : `Hôm nay có ${todayList.length} đồng nghiệp kỷ niệm ngày sinh:`
            ),
            h("div", { className: "mt-3 flex flex-wrap gap-2" },
              todayList.map((n, i) =>
                h("div", { key: i, className: "flex items-center gap-2 bg-white/15 rounded-full pl-1 pr-3 py-1" },
                  h(Avatar, { src: n.avatar, name: n.hoTen, size: 24 }),
                  h("div", { className: "leading-tight" },
                    h("p", { className: "text-xs sm:text-sm font-semibold" }, n.hoTen || "—"),
                    h("p", { className: "text-[10px] sm:text-[11px] text-white/80 hidden sm:block" }, n.chucVu || n.donVi || "")
                  )
                )
              )
            )
          ),
          h("button", {
            onClick: () => setDismissed(true),
            className: "w-8 h-8 rounded-full hover:bg-white/20 text-white/90 flex items-center justify-center text-xl shrink-0 -mt-1 -mr-1",
          }, "×")
        )
      );
    }

    if (upcomingList.length > 0) {
      return h("div", { className: "bg-blue-50 border border-blue-100 rounded-xl p-3 mb-4 flex items-center gap-3 text-sm text-blue-800 shadow-sm" },
        h("span", { className: "text-lg" }, "🗓️"),
        h("div", { className: "flex-1" },
          h("span", { className: "font-semibold" }, "Sinh nhật sắp tới: "),
          upcomingList.map((n, i) =>
            h("span", { key: i, className: "inline-block mr-1" },
              n.hoTen,
              h("span", { className: "text-blue-600 font-medium ml-1" }, `(${n.daysLeft === 1 ? "Mai" : n.daysLeft + " ngày nữa"})`),
              i < upcomingList.length - 1 ? ", " : ""
            )
          )
        )
      );
    }
    return null;
  }

  // ============================================================
  // 3. MODAL CÁN BỘ
  // ============================================================
  function CanBoDetail({ tenCanBo, data, onClose }) {
    const dsQuanLy = useMemo(() => {
      return data.filter((d) => normalizeTen(d["Cán bộ quản lý"]) === normalizeTen(tenCanBo));
    }, [data, tenCanBo]);

    useEffect(() => {
      const onKey = (e) => { if (e.key === "Escape") onClose(); };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return h("div", {
      className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn",
      onClick: onClose,
    },
      h("div", {
        className: "bg-white w-full sm:max-w-4xl max-h-[90vh] sm:max-h-[85vh] rounded-t-2xl sm:rounded-2xl shadow-pop overflow-hidden flex flex-col animate-slideUp",
        onClick: (e) => e.stopPropagation(),
      },
        h("div", { className: "px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3" },
          h("div", { className: "flex items-center gap-3" },
            h(Avatar, { name: tenCanBo, size: 44 }),
            h("div", null,
              h("h2", { className: "text-base sm:text-lg font-semibold text-slate-800" }, tenCanBo || "—"),
              h("p", { className: "text-xs sm:text-sm text-slate-500" },
                "Đang quản lý ", h("span", { className: "font-semibold text-brand-700" }, dsQuanLy.length), " DN"
              )
            )
          ),
          h("button", {
            onClick: onClose,
            className: "w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-lg shrink-0",
          }, "×")
        ),
        h("div", { className: "overflow-auto p-1" },
          dsQuanLy.length === 0
            ? h("div", { className: "text-center py-12" },
                h("div", { className: "text-3xl mb-2" }, "📭"),
                h("p", { className: "text-sm text-slate-500" }, "Chưa phân công doanh nghiệp nào.")
              )
            : h("table", { className: "w-full text-sm" },
                h("thead", { className: "bg-slate-50 text-slate-500 text-[11px] sm:text-xs uppercase tracking-wide sticky top-0" },
                  h("tr", null,
                    ["Mã số thuế", "Tên người nộp thuế", "Phòng"].map((x) =>
                      h("th", { key: x, className: "px-3 sm:px-4 py-3 text-left font-medium whitespace-nowrap" }, x)
                    )
                  )
                ),
                h("tbody", { className: "divide-y divide-slate-100" },
                  dsQuanLy.map((d, i) =>
                    h("tr", { key: i, className: "hover:bg-slate-50/70" },
                      h("td", { className: "px-3 sm:px-4 py-3 font-mono text-[11px] sm:text-xs text-slate-700 whitespace-nowrap" }, getMST(d) || "—"),
                      h("td", { className: "px-3 sm:px-4 py-3 text-slate-800 font-medium" }, d["Tên người nộp thuế"] || "—"),
                      h("td", { className: "px-3 sm:px-4 py-3 text-slate-600 whitespace-nowrap" }, d["Tên phòng"] || "—")
                    )
                  )
                )
              )
        )
      )
    );
  }

  function CanBoActionModal({ nhanSu, onClose, onViewDN }) {
    if (!nhanSu) return null;
    const handleCall = (phone) => {
      if (phone) {
        window.location.href = `tel:${String(phone).replace(/[\s\-\.]/g, "")}`;
      } else {
        alert("Chưa có số điện thoại!");
      }
      onClose();
    };
    useEffect(() => {
      const onKey = (e) => { if (e.key === "Escape") onClose(); };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    return h("div", { className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn", onClick: onClose },
      h("div", { className: "bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-2xl shadow-pop overflow-hidden animate-slideUp", onClick: (e) => e.stopPropagation() },
        h("div", { className: "px-5 py-4 flex flex-col items-center border-b border-slate-100 relative" },
          h("button", { onClick: onClose, className: "absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-lg" }, "×"),
          h(Avatar, { src: nhanSu.avatar, name: nhanSu.hoTen, size: 64 }),
          h("h3", { className: "text-lg font-bold text-slate-800 mt-3 text-center" }, nhanSu.hoTen || "—"),
          h("p", { className: "text-sm text-slate-500 text-center" }, nhanSu.chucVu || "—")
        ),
        h("div", { className: "p-4 space-y-3" },
          h("button", { onClick: () => handleCall(nhanSu.soDienThoai), className: "w-full flex items-center justify-center gap-2 py-3 bg-brand-50 text-brand-700 font-semibold rounded-xl hover:bg-brand-100 transition" },
            h("span", { className: "text-lg" }, "📞"), nhanSu.soDienThoai ? `Gọi: ${nhanSu.soDienThoai}` : "Chưa có SĐT"
          ),
          h("button", { onClick: () => { onClose(); onViewDN(nhanSu.hoTen); }, className: "w-full flex items-center justify-center gap-2 py-3 bg-slate-50 text-slate-700 font-semibold rounded-xl hover:bg-slate-100 transition border border-slate-200" },
            h("span", { className: "text-lg" }, "🏢"), "Xem doanh nghiệp quản lý"
          )
        )
      )
    );
  }

  // ============================================================
  // 4. DOANH NGHIỆP - MODAL CHI TIẾT
  // ============================================================
  function DoanhNghiepDetailModal({ dn, onClose }) {
    if (!dn) return null;
    useEffect(() => {
      const onKey = (e) => { if (e.key === "Escape") onClose(); };
      window.addEventListener("keydown", onKey);
      return () => window.removeEventListener("keydown", onKey);
    }, [onClose]);

    // Xây dựng địa chỉ đầy đủ
    const fullAddress = [
      dn["Số nhà/Đường phố"],
      dn["Tên Phường Xã"],
      dn["Tên Quận/Huyện"],
      dn["Tên Tỉnh/Thành Phố"]
    ].filter(Boolean).join(", ");

    return h("div", {
      className: "fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/50 backdrop-blur-sm animate-fadeIn",
      onClick: onClose,
    },
      h("div", {
        className: "bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl shadow-pop overflow-hidden animate-slideUp flex flex-col max-h-[90vh]",
        onClick: (e) => e.stopPropagation(),
      },
        h("div", { className: "px-5 py-4 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50" },
          h("div", null,
            h("h2", { className: "text-base sm:text-lg font-bold text-brand-700" }, dn["Tên người nộp thuế"] || "—"),
            h("p", { className: "text-xs sm:text-sm text-slate-500 font-mono" }, "MST: ", getMST(dn) || "—")
          ),
          h("button", {
            onClick: onClose,
            className: "w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-600 flex items-center justify-center text-lg shrink-0 shadow-sm",
          }, "×")
        ),
        h("div", { className: "p-5 overflow-auto space-y-4 text-sm" },
          // Trạng thái
          h("div", { className: "grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded-lg border border-slate-100" },
            h("div", null,
              h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold mb-1" }, "Trạng thái ĐKT"),
              getStatusBadge(dn["Trạng thái ĐKT tổ chức"])
            ),
            h("div", null,
              h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold mb-1" }, "Cơ quan thuế"),
              h("p", { className: "font-medium text-slate-800" }, dn["Cơ quan thuế"] || "—")
            )
          ),

          // Địa chỉ
          h("div", null,
            h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold mb-1" }, "Địa chỉ"),
            h("p", { className: "text-slate-700" }, fullAddress || "Chưa cập nhật địa chỉ")
          ),
          
          // Ngành nghề
          h("div", null,
            h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold mb-1" }, "Ngành nghề KD chính"),
            h("p", { className: "text-slate-700" }, dn["Tên ngành nghề KD chính"] || "—")
          ),

          // Thông tin liên hệ
          h("div", { className: "grid grid-cols-2 gap-4" },
            h("div", null,
              h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold" }, "Giám đốc"),
              h("p", { className: "font-medium text-slate-800" }, dn["Tên giám đốc"] || "—"),
              dn["Điện thoại giám đốc"] ? h("p", { className: "text-brand-600 font-medium text-xs mt-0.5" }, "SĐT: ", dn["Điện thoại giám đốc"]) : null
            ),
            h("div", null,
              h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold" }, "Kế toán trưởng"),
              h("p", { className: "font-medium text-slate-800" }, dn["Tên kế toán trưởng"] || "—"),
              dn["Điện thoại kế toán trưởng"] ? h("p", { className: "text-brand-600 font-medium text-xs mt-0.5" }, "SĐT: ", dn["Điện thoại kế toán trưởng"]) : null
            )
          ),

          // Cán bộ phụ trách
          h("div", { className: "border-t border-slate-100 pt-3" },
            h("p", { className: "text-[11px] text-slate-500 uppercase font-semibold mb-2" }, "Cán bộ phụ trách"),
            h("div", { className: "flex items-center gap-3" },
              h(Avatar, { name: dn["Cán bộ quản lý"], size: 36 }),
              h("div", null,
                h("p", { className: "font-medium text-slate-800" }, dn["Cán bộ quản lý"] || "Chưa phân công")
              )
            )
          ),

          // Thông tin thêm
          h("div", { className: "border-t border-slate-100 pt-3 grid grid-cols-2 gap-4 text-xs" },
            h("div", null,
              h("p", { className: "text-slate-500" }, "Ngày bắt đầu HĐ: ", h("span", { className: "font-medium text-slate-800" }, formatDate(dn["Ngày bắt đầu kinh doanh"])))
            ),
            h("div", null,
              h("p", { className: "text-slate-500" }, "Tổng số lao động: ", h("span", { className: "font-medium text-slate-800" }, dn["Tổng số lao động"] || "—"))
            )
          )
        )
      )
    );
  }

  // ============================================================
  // 5. DOANH NGHIỆP VIEW (Cập nhật cột mới)
  // ============================================================
  function DoanhNghiepView({ dnData, dnLoading, dnError }) {
    const data = dnData;
    const [keyword, setKeyword] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [cqtFilter, setCqtFilter] = useState("");
    const [selectedDN, setSelectedDN] = useState(null); 

    // Thống kê
    const stats = useMemo(() => {
      let active = 0, inactive = 0, unassigned = 0;
      data.forEach((d) => {
        const st = (d["Trạng thái ĐKT tổ chức"] || "").toLowerCase();
        if (st.includes("đang hoạt động")) active++;
        else if (st.includes("tạm nghỉ") || st.includes("đóng")) inactive++;
        
        if (!d["Cán bộ quản lý"]) unassigned++;
      });
      return { total: data.length, active, inactive, unassigned };
    }, [data]);

    const danhSachCQT = useMemo(() => [...new Set(data.map((d) => d["Cơ quan thuế"]).filter(Boolean))].sort(), [data]);

    const filtered = useMemo(() => {
      const kw = keyword.toLowerCase();
      return data.filter((d) => {
        const okKw = 
          (d["Tên người nộp thuế"] || "").toLowerCase().includes(kw) || 
          (getMST(d) || "").toLowerCase().includes(kw) || 
          (d["Cán bộ quản lý"] || "").toLowerCase().includes(kw);
        
        const okCQT = cqtFilter ? d["Cơ quan thuế"] === cqtFilter : true;
        
        let okStatus = true;
        if (statusFilter) {
          const st = (d["Trạng thái ĐKT tổ chức"] || "").toLowerCase();
          if (statusFilter === "active") okStatus = st.includes("đang hoạt động");
          else if (statusFilter === "inactive") okStatus = st.includes("tạm nghỉ") || st.includes("đóng");
          else if (statusFilter === "unassigned") okStatus = !d["Cán bộ quản lý"];
        }
        
        return okKw && okCQT && okStatus;
      });
    }, [data, keyword, cqtFilter, statusFilter]);

    if (dnLoading) return h(TableSkeleton);
    if (dnError) return h(ErrorBox, { error: dnError });

    return h("div", null,
      // Dashboard
      h("div", { className: "grid grid-cols-2 md:grid-cols-4 gap-3 mb-5" },
        h("div", { className: "bg-white p-3 sm:p-4 rounded-xl shadow-card border border-slate-100" },
          h("p", { className: "text-xs text-slate-500 font-medium" }, "Tổng số DN"),
          h("p", { className: "text-xl sm:text-2xl font-bold text-brand-700" }, stats.total)
        ),
        h("div", { className: "bg-emerald-50 p-3 sm:p-4 rounded-xl shadow-card border border-emerald-100" },
          h("p", { className: "text-xs text-emerald-600 font-medium" }, "Đang hoạt động"),
          h("p", { className: "text-xl sm:text-2xl font-bold text-emerald-700" }, stats.active)
        ),
        h("div", { className: "bg-rose-50 p-3 sm:p-4 rounded-xl shadow-card border border-rose-100" },
          h("p", { className: "text-xs text-rose-600 font-medium" }, "Ngừng/Tạm nghỉ"),
          h("p", { className: "text-xl sm:text-2xl font-bold text-rose-700" }, stats.inactive)
        ),
        h("div", { className: "bg-amber-50 p-3 sm:p-4 rounded-xl shadow-card border border-amber-100" },
          h("p", { className: "text-xs text-amber-700 font-medium" }, "Chưa phân công"),
          h("p", { className: "text-xl sm:text-2xl font-bold text-amber-700" }, stats.unassigned)
        )
      ),

      // Bộ lọc
      h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-slate-100 p-2.5 mb-4 flex flex-col sm:flex-row gap-2" },
        h("div", { className: "relative flex-1" },
          h("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" }, "🔎"),
          h("input", {
            type: "text",
            placeholder: "Tìm tên NNT, MST, cán bộ...",
            value: keyword,
            onChange: (e) => setKeyword(e.target.value),
            className: "w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-brand-400 outline-none text-sm",
          })
        ),
        h("select", {
          value: statusFilter,
          onChange: (e) => setStatusFilter(e.target.value),
          className: "px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:border-brand-400 outline-none",
        },
          h("option", { value: "" }, "Mọi trạng thái"),
          h("option", { value: "active" }, "Đang hoạt động"),
          h("option", { value: "inactive" }, "Tạm nghỉ / Đóng"),
          h("option", { value: "unassigned" }, "Chưa phân công")
        ),
        h("select", {
          value: cqtFilter,
          onChange: (e) => setCqtFilter(e.target.value),
          className: "px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:border-brand-400 outline-none",
        },
          h("option", { value: "" }, "Tất cả CQT"),
          danhSachCQT.map((x) => h("option", { key: x, value: x }, x))
        )
      ),

      // Danh sách
      h("div", { className: "mb-2 flex items-center justify-between" },
        h("p", { className: "text-xs sm:text-sm text-slate-500" }, `Hiển thị ${filtered.length} / ${data.length} doanh nghiệp`)
      ),

      filtered.length === 0
        ? h("div", { className: "bg-white rounded-xl shadow-card py-12 text-center" },
            h("p", { className: "text-sm text-slate-600" }, "Không tìm thấy dữ liệu.")
          )
        : h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-slate-100 overflow-hidden" },
            h("div", { className: "overflow-x-auto" },
              h("table", { className: "w-full text-sm" },
                h("thead", { className: "bg-slate-50 text-slate-500 text-[11px] uppercase tracking-wide" },
                  h("tr", null,
                    ["Mã số thuế", "Tên người nộp thuế", "Trạng thái", "Cán bộ quản lý"].map((x) =>
                      h("th", { key: x, className: "px-3 sm:px-4 py-3 text-left font-medium whitespace-nowrap" }, x)
                    )
                  )
                ),
                h("tbody", { className: "divide-y divide-slate-100" },
                  filtered.map((d, i) =>
                    h("tr", { 
                      key: i, 
                      className: "hover:bg-slate-50/70 cursor-pointer transition",
                      onClick: () => setSelectedDN(d)
                    },
                      h("td", { className: "px-3 sm:px-4 py-3 font-mono text-[11px] text-slate-700 whitespace-nowrap" }, getMST(d) || "—"),
                      h("td", { className: "px-3 sm:px-4 py-3 font-medium text-slate-800 min-w-[200px]" }, d["Tên người nộp thuế"] || "—"),
                      h("td", { className: "px-3 sm:px-4 py-3 whitespace-nowrap" }, getStatusBadge(d["Trạng thái ĐKT tổ chức"])),
                      h("td", { className: "px-3 sm:px-4 py-3 whitespace-nowrap" },
                        d["Cán bộ quản lý"]
                          ? h("span", { className: "text-brand-700 font-medium" }, d["Cán bộ quản lý"])
                          : h("span", { className: "text-rose-500 italic text-xs" }, "Chưa phân công")
                      )
                    )
                  )
                )
              )
            )
          ),
          
      selectedDN ? h(DoanhNghiepDetailModal, { dn: selectedDN, onClose: () => setSelectedDN(null) }) : null
    );
  }

  // ============================================================
  // 6. NHÂN SỰ VIEW
  // ============================================================
  function NhanSuView({ dnData }) {
    const { data, loading, error } = window.useNhanSuData();
    const [keyword, setKeyword] = useState("");
    const [donViFilter, setDonViFilter] = useState("");
    const [viewMode, setViewMode] = useState("card");
    const [selectedCanBo, setSelectedCanBo] = useState(null);
    const [actionCanBo, setActionCanBo] = useState(null);

    const danhSachDonVi = useMemo(() => [...new Set(data.map((n) => n.donVi).filter(Boolean))], [data]);

    const sorted = useMemo(() => {
      return [...data].sort((a, b) => {
        const ra = getChucVuRank(a.chucVu);
        const rb = getChucVuRank(b.chucVu);
        if (ra !== rb) return ra - rb;
        
        const ba = isBirthdayToday(a.ngaySinh) ? 0 : 1;
        const bb = isBirthdayToday(b.ngaySinh) ? 0 : 1;
        if (ba !== bb) return ba - bb;
        
        return (a.hoTen || "").localeCompare(b.hoTen || "", "vi");
      });
    }, [data]);

    const filtered = useMemo(() => {
      const kw = keyword.toLowerCase();
      return sorted.filter((n) => {
        const okKw = (n.hoTen || "").toLowerCase().includes(kw) || (n.chucVu || "").toLowerCase().includes(kw) || (n.soDienThoai || "").includes(keyword);
        return okKw && (donViFilter ? n.donVi === donViFilter : true);
      });
    }, [sorted, keyword, donViFilter]);

    if (loading) return h(TableSkeleton);
    if (error) return h(ErrorBox, { error });

    let listUI = null;
    if (filtered.length === 0) {
      listUI = h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-slate-100 py-12 text-center" },
        h("div", { className: "text-3xl mb-2" }, "🔍"),
        h("p", { className: "text-sm text-slate-600 font-medium" }, "Không tìm thấy nhân sự")
      );
    } else if (viewMode === "card") {
      listUI = h("div", { className: "grid gap-3 sm:gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3" },
        filtered.map((n) => h(NhanSuCard, { key: n.id || n.hoTen, n, onClick: () => setActionCanBo(n) }))
      );
    } else {
      listUI = h(NhanSuTable, { data: filtered, onCanBoClick: setSelectedCanBo });
    }

    return h("div", null,
      h(BirthdayBanner, { nhanSu: data }),
      h("div", { className: "mb-3 flex items-end justify-between" },
        h("div", null,
          h("h1", { className: "text-lg sm:text-xl font-semibold text-slate-800" }, "Danh sách nhân sự"),
          h("p", { className: "text-xs sm:text-sm text-slate-500" }, `Hiển thị ${filtered.length} / ${data.length} nhân sự`)
        )
      ),
      h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-slate-100 p-2.5 sm:p-3 mb-4 flex flex-col sm:flex-row gap-2 sm:gap-3" },
        h("div", { className: "relative flex-1" },
          h("span", { className: "absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm" }, "🔎"),
          h("input", {
            type: "text",
            placeholder: "Tìm tên, chức vụ, SĐT...",
            value: keyword,
            onChange: (e) => setKeyword(e.target.value),
            className: "w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 focus:border-brand-400 focus:ring-2 focus:ring-brand-100 outline-none text-sm",
          })
        ),
        h("div", { className: "flex gap-2" },
          h("select", {
            value: donViFilter,
            onChange: (e) => setDonViFilter(e.target.value),
            className: "flex-1 sm:w-auto px-3 py-2 rounded-lg border border-slate-200 bg-white text-sm focus:border-brand-400 outline-none",
          },
            h("option", { value: "" }, "Tất cả đơn vị"),
            danhSachDonVi.map((dv) => h("option", { key: dv, value: dv }, dv))
          ),
          h("div", { className: "inline-flex rounded-lg border border-slate-200 overflow-hidden shrink-0" },
            ["card", "table"].map((m) =>
              h("button", {
                key: m,
                onClick: () => setViewMode(m),
                className: `px-3 py-2 text-sm font-medium ${viewMode === m ? "bg-brand-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50"}`,
              }, m === "card" ? "Thẻ" : "Bảng")
            )
          )
        )
      ),
      listUI,
      selectedCanBo ? h(CanBoDetail, { tenCanBo: selectedCanBo, data: dnData, onClose: () => setSelectedCanBo(null) }) : null,
      actionCanBo ? h(CanBoActionModal, { nhanSu: actionCanBo, onClose: () => setActionCanBo(null), onViewDN: (ten) => setSelectedCanBo(ten) }) : null
    );
  }

  // Component Card và Table cho Nhân sự (Giữ nguyên)
  function NhanSuCard({ n, onClick }) {
    const isBday = isBirthdayToday(n.ngaySinh);
    let chucVuColor = "slate";
    if (/trưởng|phó|giám đốc/i.test(n.chucVu || "")) chucVuColor = "blue";
    else if (/chuyên viên|kiểm tra/i.test(n.chucVu || "")) chucVuColor = "green";

    return h("div", { onClick, className: `group bg-white rounded-xl shadow-card hover:shadow-pop ring-1 transition p-3 sm:p-4 flex gap-3 sm:gap-4 cursor-pointer relative ${isBday ? "ring-pink-300 bg-pink-50/30" : "ring-slate-100 hover:ring-brand-200"}` },
      h("div", { className: "relative shrink-0 mt-1" },
        h(Avatar, { src: n.avatar, name: n.hoTen, size: 52 }),
        isBday ? h("span", { className: "absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-pink-500 text-white text-[10px] flex items-center justify-center shadow-card ring-2 ring-white" }, "🎂") : null
      ),
      h("div", { className: "flex-1 min-w-0" },
        h("div", { className: "flex flex-col sm:flex-row sm:items-start justify-between gap-1 sm:gap-2" },
          h("h3", { className: "font-semibold text-slate-800 text-[15px] sm:text-base truncate group-hover:text-brand-700 pr-2" }, n.hoTen || "—"),
          h("div", { className: "shrink-0" }, h(Badge, { color: chucVuColor }, n.chucVu || "—"))
        ),
        h("p", { className: "text-[11px] sm:text-xs text-slate-500 mt-0.5 truncate" }, `${n.donVi || "—"}`),
        h("div", { className: "mt-2 sm:mt-3 grid grid-cols-1 gap-1 text-[11px] sm:text-xs text-slate-600" },
          h("div", { className: "flex items-center gap-2" }, h("span", { className: "text-slate-400" }, "📞"), n.soDienThoai || "—"),
          h("div", { className: "flex items-center gap-2" }, h("span", { className: "text-slate-400" }, "☎️"), n.phone_cq || "—"),
          h("div", { className: `flex items-center gap-2 ${isBday ? "text-pink-600 font-bold" : ""}` },
            h("span", { className: isBday ? "" : "text-slate-400" }, "🎂"), formatDate(n.ngaySinh)
          )
        )
      )
    );
  }

  function NhanSuTable({ data, onCanBoClick }) {
    return h("div", { className: "bg-white rounded-xl shadow-card ring-1 ring-slate-100 overflow-hidden" },
      h("div", { className: "overflow-x-auto" },
        h("table", { className: "w-full text-sm" },
          h("thead", { className: "bg-slate-50 text-slate-500 text-[11px] sm:text-xs uppercase tracking-wide" },
            h("tr", null, ["Nhân sự", "Chức vụ", "SĐT", "Ngày sinh"].map((x) => h("th", { key: x, className: "px-3 sm:px-4 py-3 text-left font-medium whitespace-nowrap" }, x)))
          ),
          h("tbody", { className: "divide-y divide-slate-100" },
            data.map((n) => {
              const isBday = isBirthdayToday(n.ngaySinh);
              return h("tr", { key: n.id || n.hoTen, className: `hover:bg-slate-50 ${isBday ? "bg-pink-50/50" : ""}` },
                h("td", { className: "px-3 sm:px-4 py-3" },
                  h("div", { className: "flex items-center gap-2 sm:gap-3" },
                    h(Avatar, { src: n.avatar, name: n.hoTen, size: 32 }),
                    onCanBoClick
                      ? h("button", { type: "button", onClick: (e) => { e.preventDefault(); e.stopPropagation(); onCanBoClick(n.hoTen); }, className: "font-medium text-brand-700 hover:underline text-left line-clamp-2" }, n.hoTen || "—")
                      : h("span", { className: "font-medium text-slate-800 line-clamp-2" }, n.hoTen || "—"),
                    isBday ? h("span", null, "🎂") : null
                  )
                ),
                h("td", { className: "px-3 sm:px-4 py-3 text-slate-700" }, n.chucVu || "—"),
                h("td", { className: "px-3 sm:px-4 py-3 text-slate-700 whitespace-nowrap" }, n.soDienThoai || "—"),
                h("td", { className: `px-3 sm:px-4 py-3 whitespace-nowrap ${isBday ? "text-pink-600 font-bold" : "text-slate-700"}` }, formatDate(n.ngaySinh))
              );
            })
          )
        )
      )
    );
  }

  // ============================================================
  // 7. HEADER & APP
  // ============================================================
  function Header({ tab, setTab }) {
    const tabs = [
      { id: "nhansu", label: "Nhân sự", icon: "👥" },
      { id: "doanhnghiep", label: "Doanh nghiệp", icon: "🏢" },
    ];

    return h("header", { className: "sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200" },
      h("div", { className: "max-w-7xl mx-auto px-3 sm:px-6" },
        h("div", { className: "h-14 sm:h-16 flex items-center justify-between gap-2" },
          h("div", { className: "flex items-center gap-2 shrink-0" },
            h("div", { className: "w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-brand-600 text-white flex items-center justify-center font-bold shadow-sm" }, "Q"),
            h("div", { className: "leading-tight" },
              h("p", { className: "font-bold text-slate-800 text-[13px] sm:text-base whitespace-nowrap" }, "Phòng QLHTDN"),
              h("p", { className: "text-[10px] sm:text-xs text-slate-500 whitespace-nowrap" }, "Nhân sự & Doanh nghiệp")
            )
          ),
          h("nav", { className: "flex items-center bg-slate-100 p-1 rounded-lg shrink-0" },
            tabs.map((t) =>
              h("button", {
                key: t.id,
                onClick: () => setTab(t.id),
                className: `px-2 sm:px-3 py-1.5 rounded-md text-xs sm:text-sm font-medium transition flex items-center gap-1.5 ${
                  tab === t.id ? "bg-white text-brand-700 shadow-sm ring-1 ring-slate-200" : "text-slate-600 hover:text-slate-900"
                }`,
              },
                h("span", { className: "text-sm sm:text-base" }, t.icon),
                h("span", { className: "hidden xs:inline" }, t.label)
              )
            )
          )
        )
      )
    );
  }

  function App() {
    const [tab, setTab] = useState("nhansu");
    const dn = window.useDoanhNghiepData();

    return h("div", { className: "min-h-screen flex flex-col" },
      h(Header, { tab, setTab }),
      h("main", { className: "flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 sm:py-6" },
        tab === "nhansu"
          ? h(NhanSuView, { dnData: dn.data })
          : h(DoanhNghiepView, { dnData: dn.data, dnLoading: dn.loading, dnError: dn.error })
      ),
      h("footer", { className: "border-t border-slate-200 bg-white" },
        h("div", { className: "max-w-7xl mx-auto px-3 sm:px-6 py-3 text-[10px] sm:text-xs text-slate-500 flex items-center justify-between" },
          h("span", null, "© ", new Date().getFullYear(), " ", APP_NAME),
          h("span", null, "Dữ liệu: Google Sheets")
        )
      )
    );
  }

  window.App = App;
  console.log("[components.js] ✅ Đã nạp components");
})();
