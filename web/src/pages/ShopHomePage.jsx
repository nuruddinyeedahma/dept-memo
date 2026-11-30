import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { shopApi } from '../shopApi.js';
import { formatMoney } from '../lib/format.js';
import { useAuth } from '../context/AuthContext.jsx';
import ShopNav from '../components/ShopNav.jsx';

export default function ShopHomePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pending, setPending] = useState([]);

  useEffect(() => {
    shopApi.getUnassignedSales().then(setPending).catch(() => {});
  }, []);

  const pendingAmount = pending
    .flatMap((s) => s.items)
    .reduce((sum, e) => sum + (e.unassigned ? e.unitPrice * e.quantity : 0), 0);

  return (
    <div className="app">
      <div className="light-header">
        <div className="shop-title">{user?.shopName || user?.displayName || 'ร้านค้า'}</div>
      </div>

      <div className="section-pad menu-card-list">
        {pending.length > 0 && (
          <button className="menu-card pending-card" onClick={() => navigate('/shop/assign')}>
            <span className="menu-card-icon">!</span>
            <span className="menu-card-body">
              <span className="menu-card-title">ยังไม่ระบุสินค้า {pending.length} บิล</span>
              <span className="menu-card-sub">ค้างระบุรวม {formatMoney(pendingAmount)} บาท แตะเพื่อทำต่อ</span>
            </span>
            <span className="menu-card-arrow">›</span>
          </button>
        )}

        <button className="menu-card" onClick={() => navigate('/shop/sell')}>
          <span className="menu-card-icon">+</span>
          <span className="menu-card-body">
            <span className="menu-card-title">สร้างรายการขาย</span>
            <span className="menu-card-sub">เลือกสินค้า คิดเงิน บันทึกยอดขาย</span>
          </span>
          <span className="menu-card-arrow">›</span>
        </button>

        <button className="menu-card" onClick={() => navigate('/shop/history')}>
          <span className="menu-card-icon">▤</span>
          <span className="menu-card-body">
            <span className="menu-card-title">ประวัติการขาย</span>
            <span className="menu-card-sub">ดูรายการย้อนหลังและสรุปยอดประจำเดือน</span>
          </span>
          <span className="menu-card-arrow">›</span>
        </button>

        <button className="menu-card" onClick={() => navigate('/shop/prices')}>
          <span className="menu-card-icon">฿</span>
          <span className="menu-card-body">
            <span className="menu-card-title">จัดการราคา</span>
            <span className="menu-card-sub">ตั้งราคาสินค้าเฉพาะร้านนี้</span>
          </span>
          <span className="menu-card-arrow">›</span>
        </button>

        <button className="menu-card" onClick={() => navigate('/shop/debts')}>
          <span className="menu-card-icon">✓</span>
          <span className="menu-card-body">
            <span className="menu-card-title">รับชำระหนี้</span>
            <span className="menu-card-sub">ปิดยอดค้างของลูกค้าที่มาจ่ายทีหลัง</span>
          </span>
          <span className="menu-card-arrow">›</span>
        </button>
      </div>

      <div style={{ flex: 1 }} />
      <ShopNav />
    </div>
  );
}
