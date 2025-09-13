import React from 'react';
import { Navigate } from 'react-router-dom';
import LoginPage from '../pages/LoginPage';
import Dashboard from '../pages/Dashboard';
import Profile from '../pages/Profile';
import Users from '../pages/UserManagement';
import NhanVien from '../pages/NhanVien';
import KhachHangNCC from '../pages/KhachHangNCC';
import DanhMucHangHoa from '../pages/DanhMucHangHoa';
import PhanLoaiHangHoa from '../pages/PhanLoaiHangHoa';
import PhanNhomHangHoa from '../pages/PhanNhomHangHoa';
import DonViTinh from '../pages/DonViTinh';
import NghiepVuKho from '../pages/NghiepVuKho';
import KhaiBaoCongTrinhDonHang from '../pages/KhaiBaoCongTrinhDonHang';
import GiaNhap from '../pages/GiaNhap';
import QuanLyTonKho from '../pages/QuanLyTonKho';
import NhapXuatKho from '../pages/NhapXuatKho';
import NhapKho from '../pages/NhapKho';
import XuatKho from '../pages/XuatKho';
import ChuyenKho from '../pages/ChuyenKho';
import NhapTam from '../pages/NhapTam';
import XuatTam from '../pages/XuatTam';
import KiemKe from '../pages/KiemKe';
import PrintNhapKho from '../pages/PrintNhapKho';

export const publicRoutes = [
  { path: '/', element: <LoginPage /> },
];

export const protectedRoutes = [
  { path: '/dashboard', element: <Dashboard /> },
  { path: '/profile', element: <Profile /> },
  { path: '/users', element: <Users /> },
  { path: '/nhanvien', element: <NhanVien /> },
  { path: '/khachhang_nhacungcap', element: <KhachHangNCC /> },
  { path: '/danhmuchanghoa', element: <DanhMucHangHoa /> },
  { path: '/phanloaihanghoa', element: <PhanLoaiHangHoa /> },
  { path: '/phannhomhanghoa', element: <PhanNhomHangHoa /> },
  { path: '/donvitinh', element: <DonViTinh /> },
  { path: '/nghiepvukho', element: <NghiepVuKho /> },
  { path: '/khaibaocongtrinh_donhang', element: <KhaiBaoCongTrinhDonHang /> },
  { path: '/gianhap', element: <GiaNhap /> },
  { path: '/quanlytonkho', element: <QuanLyTonKho /> },
  { path: '/nhapxuatkho', element: <NhapXuatKho /> },
  { path: '/nhapkho', element: <NhapKho /> },
  { path: '/xuatkho', element: <XuatKho /> },
  { path: '/chuyenkho', element: <ChuyenKho /> },
  { path: '/nhaptam', element: <NhapTam /> },
  { path: '/xuattam', element: <XuatTam /> },
  { path: '/kiemke', element: <KiemKe /> },
  { path: '/print-nhap-kho', element: <PrintNhapKho /> },
  

  { path: '/', element: <Navigate to="/dashboard" replace /> },
]; 