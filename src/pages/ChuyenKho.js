import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    Box, ShoppingCart, Layers, Mail, Phone, MapPin, Calendar,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye,
    DollarSign, Warehouse, AlertTriangle, TrendingUp, Image,
    Ruler, Weight, Tag, FileText, ArrowUp, ArrowDown, RefreshCw,
    Save, Copy, Printer, Building, ArrowRight, ArrowLeftRight
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const ChuyenKho = () => {
    // State Management
    const navigate = useNavigate();

    // Bảng cha và con
    const [transactions, setTransactions] = useState([]); // NHAPXUATKHO
    const [transactionDetails, setTransactionDetails] = useState([]); // NHAPXUATKHO_CHITIET
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [warehouses, setWarehouses] = useState([]);
    const [projects, setProjects] = useState([]);

    // Current transaction state - CẤU TRÚC CHUYỂN KHO
    const [currentTransaction, setCurrentTransaction] = useState({
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': 'Chuyển kho', // FIX CỨNG
        'NGAY_NHAP_XUAT_KHO': '',
        'SO_CHUNG_TU_DI_KEM': '',
        'MA_CONG_TRINH': '',
        'GHI_CHU_DIEN_GIAI': '',
        'DIEN_GIAI': 'Chuyển kho từ [] sang []',
        'NCC_KHACH_HANG': '',
        'KHO_XUAT': '', // Kho nguồn
        'KHO_NHAP': '', // Kho đích
        'TONG_TIEN': 0,
        'PHU_TRACH_NHAP_XUAT_KHO': '',
        'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
    });

    // Search states for dropdowns
    const [searchKhoXuat, setSearchKhoXuat] = useState('');
    const [showKhoXuatDropdown, setShowKhoXuatDropdown] = useState(false);
    const [searchKhoNhap, setSearchKhoNhap] = useState('');
    const [showKhoNhapDropdown, setShowKhoNhapDropdown] = useState(false);
    const [searchPhuTrachXuat, setSearchPhuTrachXuat] = useState('');
    const [showPhuTrachXuatDropdown, setShowPhuTrachXuatDropdown] = useState(false);
    const [searchPhuTrachNhap, setSearchPhuTrachNhap] = useState('');
    const [showPhuTrachNhapDropdown, setShowPhuTrachNhapDropdown] = useState(false);
    const [showProductCatalog, setShowProductCatalog] = useState(false);
    const [selectedCatalogProducts, setSelectedCatalogProducts] = useState([]);

    // Current transaction details
    const [currentTransactionDetails, setCurrentTransactionDetails] = useState([]);
    const [currentDetail, setCurrentDetail] = useState({
        'ID': '',
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': '', // Sẽ là 'Xuất kho' hoặc 'Nhập kho'
        'KHO_XUAT': '',
        'KHO_NHAP': '',
        'NGAY_NHAP_XUAT_KHO': '',
        'MA_HANG_HOA_NVL': '',
        'TEN_HANG_HOA_NVL': '',
        'DVT': '',
        'SL_THEO_CHUNG_TU': '',
        'SL_XUAT_NHAP_THUC_TE': '',
        'DON_GIA_NHAP_KHO': '',
        'DON_GIA_XUAT_KHO': '',
        'THANH_TIEN': '',
        'TON': '',
        'GIA': '',
        'GHI_CHU': ''
    });

    const [showModal, setShowModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showAddDetailModal, setShowAddDetailModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [transactionToDelete, setTransactionToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [showSearch, setShowSearch] = useState(false);
    const [selectedTransactionDetail, setSelectedTransactionDetail] = useState(null);
    const [editingDetailIndex, setEditingDetailIndex] = useState(-1);

    // Employees state
    const [employees, setEmployees] = useState([]);

    // Product history state
    const [productHistory, setProductHistory] = useState([]);
    const [showProductHistory, setShowProductHistory] = useState(false);

    // Search hàng hóa
    const [searchHangHoa, setSearchHangHoa] = useState('');
    const [showHangHoaDropdown, setShowHangHoaDropdown] = useState(false);

    const [stockByWarehouse, setStockByWarehouse] = useState([]); // TON_KHO

    // Refs
    const hangHoaRef = useRef(null);
    const khoXuatRef = useRef(null);
    const khoNhapRef = useRef(null);
    const phuTrachXuatRef = useRef(null);
    const phuTrachNhapRef = useRef(null);

    // Catalog filters
    const [catalogFilters, setCatalogFilters] = useState({
        phanLoai: '',
        phanNhom: '',
        chatLieu: '',
        tonKho: 'inStock', // Chỉ hiển thị hàng có tồn kho
        sortBy: 'name'
    });

    // Fetch data functions
    const fetchTransactions = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO', 'Find', {});
            // Lọc chỉ phiếu chuyển kho
            const chuyenKhoTransactions = response?.filter(t =>
                t['NGHIEP_VU'] === 'Chuyển kho'
            ) || [];
            setTransactions(chuyenKhoTransactions);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Lỗi khi tải danh sách phiếu chuyển kho');
        }
    };

    const fetchTransactionDetails = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Find', {});
            setTransactionDetails(response || []);
        } catch (error) {
            console.error('Error fetching transaction details:', error);
            toast.error('Lỗi khi tải chi tiết phiếu chuyển kho');
        }
    };

    const fetchProducts = async () => {
        try {
            const response = await authUtils.apiRequest('DMHH', 'Find', {});
            setProducts(response || []);
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Lỗi khi tải danh sách hàng hóa');
        }
    };

    const fetchWarehouses = async () => {
        try {
            const response = await authUtils.apiRequest('KHAIBAOKHO', 'Find', {});
            setWarehouses(response || []);
        } catch (error) {
            console.error('Error fetching warehouses:', error);
            toast.error('Lỗi khi tải danh sách kho');
        }
    };

    const fetchEmployees = async () => {
        try {
            const response = await authUtils.apiRequest('DSNV', 'Find', {});
            setEmployees(response || []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            toast.error('Lỗi khi tải danh sách nhân viên');
        }
    };

    const fetchCustomers = async () => {
        try {
            const response = await authUtils.apiRequest('DSKH_NCC', 'Find', {});
            setCustomers(response || []);
        } catch (error) {
            console.error('Error fetching customers:', error);
            toast.error('Lỗi khi tải danh sách khách hàng');
        }
    };

    const fetchProjects = async () => {
        try {
            const response = await authUtils.apiRequest('KHAIBAOCONGTRINH_DONHANG', 'Find', {});
            setProjects(response || []);
        } catch (error) {
            console.error('Error fetching projects:', error);
            toast.error('Lỗi khi tải danh sách công trình');
        }
    };

    // Fetch stock by warehouse function
    const fetchStockByWarehouse = async () => {
        try {
            const response = await authUtils.apiRequest('TON_KHO', 'Find', {});
            setStockByWarehouse(response || []);
        } catch (error) {
            console.error('Error fetching stock by warehouse:', error);
            toast.error('Lỗi khi tải thông tin tồn kho theo kho');
        }
    };

    useEffect(() => {
        const checkUserPermission = () => {
            const userData = authUtils.getUserData();
            const isAdminUser = userData && userData['Phân quyền'] === 'Admin';
            const isManagerUser = userData && userData['Phân quyền'] === 'Quản lý';
            setIsAdmin(isAdminUser);
            setIsManager(isManagerUser);
        };

        checkUserPermission();
        fetchTransactions();
        fetchTransactionDetails();
        fetchProducts();
        fetchWarehouses();
        fetchEmployees();
        fetchCustomers();
        fetchProjects();
        fetchStockByWarehouse();
    }, []);

    // Click outside handlers
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (khoXuatRef.current && !khoXuatRef.current.contains(event.target)) {
                setShowKhoXuatDropdown(false);
            }
            if (khoNhapRef.current && !khoNhapRef.current.contains(event.target)) {
                setShowKhoNhapDropdown(false);
            }
            if (phuTrachXuatRef.current && !phuTrachXuatRef.current.contains(event.target)) {
                setShowPhuTrachXuatDropdown(false);
            }
            if (phuTrachNhapRef.current && !phuTrachNhapRef.current.contains(event.target)) {
                setShowPhuTrachNhapDropdown(false);
            }
            if (hangHoaRef.current && !hangHoaRef.current.contains(event.target)) {
                setShowHangHoaDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Auto calculate total
    useEffect(() => {
        const total = calculateTransactionTotals(currentTransactionDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));
    }, [currentTransactionDetails]);

    // Generate transaction number - CHO CHUYỂN KHO
    const generateTransactionNumber = (date) => {
        if (!date) return '';

        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        // Tìm tất cả phiếu chuyển kho
        const chuyenKhoTransactions = transactions.filter(t =>
            t['SO_PHIEU_NHAP_XUAT']?.startsWith('XK-')
        );

        let maxSequence = 0;
        chuyenKhoTransactions.forEach(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            const match = soPhieu.match(/^XK-(\d{6})-(\d+)$/);
            if (match) {
                const sequence = parseInt(match[2]) || 0;
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `XK-${dateFormat}-${nextSequence}`;
    };

    // Calculate total amounts for transaction
    const calculateTransactionTotals = (details) => {
        // Chỉ tính từ các chi tiết xuất (tránh tính 2 lần)
        const exportDetails = details.filter(d => d['NGHIEP_VU'] === 'Xuất kho');
        const total = exportDetails.reduce((sum, detail) => sum + (parseFloat(detail['THANH_TIEN']) || 0), 0);
        return total;
    };

    // Filter functions
    const getFilteredWarehouses = (searchTerm) => {
        if (!searchTerm) return warehouses;
        return warehouses.filter(warehouse =>
            warehouse['TENKHO']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            warehouse['MAKHO']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const getFilteredEmployees = (searchTerm) => {
        if (!searchTerm) return employees;
        return employees.filter(employee =>
            employee['HOVATEN']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee['MANV']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    // Function để lấy tồn kho của sản phẩm tại kho cụ thể
    const getProductStockAtWarehouse = (tenHangHoa, tenKho) => {
        // Logic này cần được điều chỉnh tùy theo cách lưu trữ tồn kho theo kho
        // Hiện tại giả sử tồn kho chung từ DMHH
        const product = products.find(p => p['TENHANGHOA_VT'] === tenHangHoa);
        return parseFloat(product?.['TON'] || 0);
    };

    // Function filter hàng hóa có tồn kho tại kho xuất
    const getFilteredProductsByWarehouse = (searchTerm) => {
        // Bắt buộc chọn kho trước
        const selectedWarehouseName = currentTransaction['KHO_XUAT'];
        if (!selectedWarehouseName) {
            return []; // Không hiển thị gì nếu chưa chọn kho
        }

        const makho = getWarehouseCodeByName(selectedWarehouseName);
        if (!makho) {
            return [];
        }

        let filtered = products;

        // Lọc theo tìm kiếm
        if (searchTerm) {
            filtered = filtered.filter(product =>
                product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Chỉ hiển thị hàng có tồn trong kho đã chọn
        return filtered.filter(product => {
            const stock = getStockByWarehouse(product['MANOIBO'], makho);
            return stock > 0;
        }).map(product => ({
            ...product,
            TON: getStockByWarehouse(product['MANOIBO'], makho) // Override TON với tồn theo kho
        }));
    };

    // Hàm lấy tồn kho theo kho và sản phẩm
    const getStockByWarehouse = (manoibo, makho) => {
        if (!manoibo || !makho) return 0;
        const stockRecord = stockByWarehouse.find(s =>
            s['MANOIBO'] === manoibo && s['MAKHO'] === makho
        );
        return parseFloat(stockRecord?.['TON']) || 0;
    };

    // Hàm lấy mã kho từ tên kho
    const getWarehouseCodeByName = (warehouseName) => {
        const warehouse = warehouses.find(w => w['TENKHO'] === warehouseName);
        return warehouse?.['MAKHO'] || null;
    };

    // Calculate export price (giống xuất bán)
    const calculateExportPrice = (tenHangHoa, history) => {
        if (!history || history.length === 0) return 0;

        const sortedHistory = [...history].sort((a, b) =>
            new Date(a['NGAY_NHAP_XUAT_KHO']) - new Date(b['NGAY_NHAP_XUAT_KHO'])
        );

        const importRecords = sortedHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('nhập'));
        const exportRecords = sortedHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('xuất'));

        if (importRecords.length === 1 && exportRecords.length === 0) {
            return parseFloat(importRecords[0]['DON_GIA_NHAP_KHO']) || 0;
        }

        if (importRecords.length > 1 && exportRecords.length === 0) {
            const totalThanhTien = importRecords.reduce((sum, record) =>
                sum + (parseFloat(record['THANH_TIEN']) || 0), 0
            );
            const latestImportTon = parseFloat(importRecords[importRecords.length - 1]['TON']) || 0;
            return latestImportTon > 0 ? totalThanhTien / latestImportTon : 0;
        }

        if (importRecords.length > 0 && exportRecords.length > 0) {
            const latestExport = exportRecords[exportRecords.length - 1];
            const latestExportDate = new Date(latestExport['NGAY_NHAP_XUAT_KHO']);

            const importsAfterLatestExport = importRecords.filter(record => {
                const recordDate = new Date(record['NGAY_NHAP_XUAT_KHO']);
                if (recordDate.getTime() > latestExportDate.getTime()) {
                    return true;
                } else if (recordDate.getTime() === latestExportDate.getTime()) {
                    return record['SO_PHIEU_NHAP_XUAT'] > latestExport['SO_PHIEU_NHAP_XUAT'];
                }
                return false;
            });

            if (importsAfterLatestExport.length > 0) {
                const giaOfLatestExport = parseFloat(latestExport['GIA']) || 0;
                const totalThanhTienAfterExport = importsAfterLatestExport.reduce((sum, record) =>
                    sum + (parseFloat(record['THANH_TIEN']) || 0), 0
                );
                const latestImportTon = parseFloat(importsAfterLatestExport[importsAfterLatestExport.length - 1]['TON']) || 0;

                return latestImportTon > 0 ? (giaOfLatestExport + totalThanhTienAfterExport) / latestImportTon : 0;
            }

            const latestExportTon = parseFloat(latestExport['TON']) || 0;
            const latestExportGia = parseFloat(latestExport['GIA']) || 0;
            return latestExportTon > 0 ? latestExportGia / latestExportTon : 0;
        }

        return 0;
    };

    // Get product history
    const getProductHistory = (tenHangHoa) => {
        if (!tenHangHoa) return [];

        const allHistory = transactionDetails
            .filter(detail => detail['TEN_HANG_HOA_NVL'] === tenHangHoa)
            .map(detail => {
                const transaction = transactions.find(t => t['SO_PHIEU_NHAP_XUAT'] === detail['SO_PHIEU_NHAP_XUAT']);
                return {
                    ...detail,
                    transactionInfo: transaction
                };
            })
            .sort((a, b) => new Date(a['NGAY_NHAP_XUAT_KHO']) - new Date(b['NGAY_NHAP_XUAT_KHO']));

        let lastZeroTonIndex = -1;
        for (let i = allHistory.length - 1; i >= 0; i--) {
            if (parseFloat(allHistory[i]['TON']) === 0) {
                lastZeroTonIndex = i;
                break;
            }
        }

        if (lastZeroTonIndex >= 0) {
            return allHistory.slice(lastZeroTonIndex + 1);
        }

        return allHistory;
    };

    // Modal handlers
    const handleOpenModal = (transaction = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (transaction) {
            setIsEditMode(true);
            setCurrentTransaction({
                'SO_PHIEU_NHAP_XUAT': transaction['SO_PHIEU_NHAP_XUAT'] || '',
                'NGHIEP_VU': 'Chuyển kho',
                'NGAY_NHAP_XUAT_KHO': transaction['NGAY_NHAP_XUAT_KHO'] || '',
                'SO_CHUNG_TU_DI_KEM': transaction['SO_CHUNG_TU_DI_KEM'] || '',
                'MA_CONG_TRINH': transaction['MA_CONG_TRINH'] || '',
                'GHI_CHU_DIEN_GIAI': transaction['GHI_CHU_DIEN_GIAI'] || '',
                'DIEN_GIAI': transaction['DIEN_GIAI'] || '',
                'NCC_KHACH_HANG': transaction['NCC_KHACH_HANG'] || '',
                'KHO_XUAT': transaction['KHO_XUAT'] || '',
                'KHO_NHAP': transaction['KHO_NHAP'] || '',
                'TONG_TIEN': transaction['TONG_TIEN'] || 0,
                'PHU_TRACH_NHAP_XUAT_KHO': transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || ''
            });

            setSearchKhoXuat(transaction['KHO_XUAT'] || '');
            setSearchKhoNhap(transaction['KHO_NHAP'] || '');
            setSearchPhuTrachXuat(transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '');
            setSearchPhuTrachNhap(transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || '');

            // Load chi tiết - chỉ lấy các chi tiết có cùng SO_PHIEU_NHAP_XUAT
            const details = transactionDetails.filter(d =>
                d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT'] &&
                d['NGHIEP_VU'] === 'Xuất kho' // Chỉ hiển thị phần xuất để edit
            );
            setCurrentTransactionDetails(details);
        } else {
            setIsEditMode(false);
            const today = new Date().toISOString().split('T')[0];
            const generatedNumber = generateTransactionNumber(today);

            setCurrentTransaction({
                'SO_PHIEU_NHAP_XUAT': generatedNumber,
                'NGHIEP_VU': 'Chuyển kho',
                'NGAY_NHAP_XUAT_KHO': today,
                'SO_CHUNG_TU_DI_KEM': '',
                'MA_CONG_TRINH': '',
                'GHI_CHU_DIEN_GIAI': '',
                'DIEN_GIAI': 'Chuyển kho từ [] sang []',
                'NCC_KHACH_HANG': '',
                'KHO_XUAT': '',
                'KHO_NHAP': '',
                'TONG_TIEN': 0,
                'PHU_TRACH_NHAP_XUAT_KHO': '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
            });
            setCurrentTransactionDetails([]);
            setSearchKhoXuat('');
            setSearchKhoNhap('');
            setSearchPhuTrachXuat('');
            setSearchPhuTrachNhap('');
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentTransactionDetails([]);
        setShowKhoXuatDropdown(false);
        setShowKhoNhapDropdown(false);
        setShowPhuTrachXuatDropdown(false);
        setShowPhuTrachNhapDropdown(false);
        setSearchKhoXuat('');
        setSearchKhoNhap('');
        setSearchPhuTrachXuat('');
        setSearchPhuTrachNhap('');
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentTransaction(prev => {
            const updated = { ...prev, [field]: value };

            if (field === 'NGAY_NHAP_XUAT_KHO' && value && !isEditMode) {
                updated['SO_PHIEU_NHAP_XUAT'] = generateTransactionNumber(value);
            }

            // Cập nhật diễn giải khi chọn kho
            if (field === 'KHO_XUAT' || field === 'KHO_NHAP') {
                const khoXuat = field === 'KHO_XUAT' ? value : updated['KHO_XUAT'];
                const khoNhap = field === 'KHO_NHAP' ? value : updated['KHO_NHAP'];
                updated['DIEN_GIAI'] = `Chuyển kho từ [${khoXuat}] sang [${khoNhap}]`;
            }

            return updated;
        });
    };

    // Selection handlers
    const handleKhoXuatSelect = (warehouse) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_XUAT': warehouse['TENKHO']
        }));
        setSearchKhoXuat(warehouse['TENKHO']);
        setShowKhoXuatDropdown(false);
    };

    const handleKhoNhapSelect = (warehouse) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_NHAP': warehouse['TENKHO']
        }));
        setSearchKhoNhap(warehouse['TENKHO']);
        setShowKhoNhapDropdown(false);
    };

    const handlePhuTrachXuatSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_NHAP_XUAT_KHO': employee['HOVATEN']
        }));
        setSearchPhuTrachXuat(employee['HOVATEN']);
        setShowPhuTrachXuatDropdown(false);
    };

    const handlePhuTrachNhapSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_GIAO_HANG_NHAN_HANG': employee['HOVATEN']
        }));
        setSearchPhuTrachNhap(employee['HOVATEN']);
        setShowPhuTrachNhapDropdown(false);
    };

    const handleHangHoaSelect = (product) => {
        // Kiểm tra đã chọn kho chưa
        const selectedWarehouseName = currentTransaction['KHO_XUAT'];
        if (!selectedWarehouseName) {
            toast.error('Vui lòng chọn kho xuất trước khi chọn hàng hóa!');
            return;
        }

        const makho = getWarehouseCodeByName(selectedWarehouseName);
        if (!makho) {
            toast.error('Không tìm thấy thông tin kho đã chọn!');
            return;
        }

        // Lấy tồn kho trong kho đã chọn
        const currentTon = getStockByWarehouse(product['MANOIBO'], makho);
        if (currentTon <= 0) {
            toast.error(`Hàng hóa "${product['TENHANGHOA_VT']}" không có tồn kho trong ${selectedWarehouseName}!`);
            return;
        }
        setCurrentDetail(prev => {
            const updated = { ...prev, 'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'] };

            // Auto-fill product info
            updated['MA_HANG_HOA_NVL'] = product['MANOIBO'] || '';
            updated['DVT'] = product['DONVITINH'] || '';

            // Lấy tồn kho từ kho đã chọn
            updated['TON_ORIGINAL'] = currentTon;
            updated['TON'] = currentTon;

            // Lấy giá hiện tại
            const currentPrice = parseFloat(product['GIANHAP']) || 0;
            updated['GIA'] = currentTon * currentPrice;

            // Load lịch sử phiếu
            const history = getProductHistory(product['TENHANGHOA_VT']);
            setProductHistory(history);
            setShowProductHistory(true);

            // Tự động tính giá xuất dựa trên lịch sử
            const calculatedExportPrice = calculateExportPrice(product['TENHANGHOA_VT'], history);
            updated['DON_GIA_XUAT_KHO'] = calculatedExportPrice;
            updated['DON_GIA_NHAP_KHO'] = 0;

            return updated;
        });

        setSearchHangHoa(product['TENHANGHOA_VT']);
        setShowHangHoaDropdown(false);
    };

    // Detail management
    const handleAddDetail = () => {
        // Kiểm tra đã chọn kho chưa
        if (!currentTransaction['KHO_XUAT']) {
            toast.error('Vui lòng chọn kho xuất trước khi thêm hàng hóa!');
            return;
        }
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Xuất kho', // Mặc định hiển thị phần xuất
            'KHO_XUAT': currentTransaction['KHO_XUAT'],
            'KHO_NHAP': currentTransaction['KHO_NHAP'],
            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
            'MA_HANG_HOA_NVL': '',
            'TEN_HANG_HOA_NVL': '',
            'DVT': '',
            'SL_THEO_CHUNG_TU': '',
            'SL_XUAT_NHAP_THUC_TE': '',
            'DON_GIA_NHAP_KHO': '',
            'DON_GIA_XUAT_KHO': '',
            'THANH_TIEN': '',
            'TON': '',
            'GIA': '',
            'GHI_CHU': ''
        });
        setEditingDetailIndex(-1);
        setShowAddDetailModal(true);
    };

    const handleEditDetail = (index) => {
        const detail = currentTransactionDetails[index];

        setCurrentDetail({
            ...detail,
            'TON_ORIGINAL': detail['TON_ORIGINAL'] || detail['TON'] || 0
        });

        setSearchHangHoa(detail['TEN_HANG_HOA_NVL'] || '');

        if (detail['TEN_HANG_HOA_NVL']) {
            const history = getProductHistory(detail['TEN_HANG_HOA_NVL']);
            setProductHistory(history);
            setShowProductHistory(true);
        }

        setEditingDetailIndex(index);
        setShowAddDetailModal(true);
    };

    const handleDeleteDetail = (index) => {
        const updatedDetails = currentTransactionDetails.filter((_, i) => i !== index);
        setCurrentTransactionDetails(updatedDetails);

        const total = calculateTransactionTotals(updatedDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));
    };

    // Component hiển thị lịch sử phiếu
    const ProductHistoryView = () => {
        if (!showProductHistory || productHistory.length === 0) {
            return null;
        }

        return (
            <div className="mt-4">
                <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                    <h6 className="text-sm font-medium text-blue-800 mb-3 flex items-center">
                        <FileText className="w-4 h-4 mr-2" />
                        Lịch sử phiếu nhập xuất ({productHistory.length} phiếu)
                    </h6>

                    <div className="max-h-60 overflow-y-auto">
                        <div className="space-y-2">
                            {productHistory.map((history, index) => {
                                const isImport = history['NGHIEP_VU']?.toLowerCase().includes('nhập');
                                const isExport = history['NGHIEP_VU']?.toLowerCase().includes('xuất');
                                const isTransfer = history['NGHIEP_VU']?.toLowerCase().includes('chuyển');

                                return (
                                    <div key={index} className="bg-white rounded-lg p-3 border border-gray-200 text-xs">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${isImport ? 'bg-green-50 text-green-700' :
                                                    isExport ? 'bg-red-50 text-red-700' :
                                                        'bg-purple-50 text-purple-700'
                                                    }`}>
                                                    {isImport && <ArrowDown className="w-3 h-3 mr-1" />}
                                                    {isExport && <ArrowUp className="w-3 h-3 mr-1" />}
                                                    {isTransfer && <ArrowLeftRight className="w-3 h-3 mr-1" />}
                                                    {history['NGHIEP_VU']}
                                                </span>
                                                <span className="text-gray-600 font-medium">
                                                    {formatDate(history['NGAY_NHAP_XUAT_KHO'])}
                                                </span>
                                            </div>
                                            <div className="text-right">
                                                <div className="text-blue-600 font-mono text-xs">
                                                    {history['SO_PHIEU_NHAP_XUAT']}
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-5 gap-3 items-center">
                                            <div className={`text-center px-2 py-2 rounded ${isImport ? 'bg-green-100 text-green-800' :
                                                isExport ? 'bg-red-100 text-red-800' :
                                                    'bg-purple-100 text-purple-800'
                                                }`}>
                                                <div className="font-medium text-xs">
                                                    {isImport ? 'Nhập' : isExport ? 'Xuất' : 'Chuyển'}
                                                </div>
                                                <div className="font-bold">
                                                    {history['SL_XUAT_NHAP_THUC_TE']}
                                                </div>
                                            </div>

                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Đơn giá</div>
                                                <div className={`font-medium text-xs ${isImport ? 'text-green-600' : 'text-red-600'
                                                    }`}>
                                                    {isImport && history['DON_GIA_NHAP_KHO'] && (
                                                        formatCurrency(history['DON_GIA_NHAP_KHO'])
                                                    )}
                                                    {(isExport || isTransfer) && history['DON_GIA_XUAT_KHO'] && (
                                                        formatCurrency(history['DON_GIA_XUAT_KHO'])
                                                    )}
                                                </div>
                                            </div>

                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Thành tiền</div>
                                                <div className="font-bold text-blue-600 text-xs">
                                                    {formatCurrency(history['THANH_TIEN'])}
                                                </div>
                                            </div>

                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Tồn</div>
                                                <div className={`px-2 py-1 rounded font-medium text-xs ${parseFloat(history['TON']) === 0
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {history['TON']}
                                                </div>
                                            </div>

                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Giá tồn</div>
                                                <div className="text-orange-600 font-medium text-xs">
                                                    {formatCurrency(history['GIA'])}
                                                </div>
                                            </div>
                                        </div>

                                        {history['GHI_CHU'] && (
                                            <div className="mt-2 pt-2 border-t border-gray-100">
                                                <div className="text-xs text-gray-500">
                                                    <span className="font-medium">Ghi chú:</span> {history['GHI_CHU']}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {productHistory.length === 0 && (
                        <div className="text-center py-8 text-blue-600">
                            <Package className="w-12 h-12 mx-auto mb-3 text-blue-400" />
                            <p className="text-sm font-medium">Chưa có lịch sử phiếu nào</p>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    const handleDetailInputChange = (field, value) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, [field]: value };

            if (field === 'TEN_HANG_HOA_NVL') {
                const selectedProduct = products.find(p => p['TENHANGHOA_VT'] === value);
                if (selectedProduct) {
                    updated['MA_HANG_HOA_NVL'] = selectedProduct['MANOIBO'] || '';
                    updated['DVT'] = selectedProduct['DONVITINH'] || '';

                    const currentTon = parseFloat(selectedProduct['TON']) || 0;
                    updated['TON_ORIGINAL'] = currentTon;
                    updated['TON'] = currentTon;

                    const currentPrice = parseFloat(selectedProduct['GIANHAP']) || 0;
                    updated['GIA'] = currentTon * currentPrice;

                    const history = getProductHistory(value);
                    setProductHistory(history);
                    setShowProductHistory(true);

                    const calculatedPrice = calculateExportPrice(value, history);
                    updated['DON_GIA_XUAT_KHO'] = calculatedPrice;
                    updated['DON_GIA_NHAP_KHO'] = calculatedPrice;
                } else {
                    setProductHistory([]);
                    setShowProductHistory(false);
                }
            }

            // Validation cho số lượng xuất - KIỂM TRA VƯỢT TỒN KHO THEO KHO
            if (field === 'SL_XUAT_NHAP_THUC_TE') {
                const quantity = parseFloat(value) || 0;

                // Kiểm tra số âm
                if (quantity < 0) {
                    return prev;
                }

                // Kiểm tra xuất vượt tồn theo kho
                const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;
                if (quantity > originalTon) {
                    return prev;
                }
            }

            // Validation cho giá
            if ((field === 'DON_GIA_XUAT_KHO' || field === 'DON_GIA_NHAP_KHO') && parseFloat(value) < 0) {
                return prev;
            }

            // Đồng bộ giá xuất và nhập
            if (field === 'DON_GIA_XUAT_KHO') {
                updated['DON_GIA_NHAP_KHO'] = value;
            } else if (field === 'DON_GIA_NHAP_KHO') {
                updated['DON_GIA_XUAT_KHO'] = value;
            }

            // Tính toán khi thay đổi số lượng hoặc giá
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_XUAT_KHO' || field === 'DON_GIA_NHAP_KHO') {
                const quantity = parseFloat(updated['SL_XUAT_NHAP_THUC_TE']) || 0;
                const price = parseFloat(updated['DON_GIA_XUAT_KHO']) || 0;
                const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;

                const amount = quantity * price;
                const newTon = Math.max(0, originalTon - quantity);
                const newGia = newTon * price;

                updated['THANH_TIEN'] = amount;
                updated['TON'] = newTon;
                updated['GIA'] = newGia;
            }

            return updated;
        });
    };

    const handleSaveDetail = () => {
        if (!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE']) {
            toast.error('Vui lòng chọn hàng hóa và nhập số lượng chuyển');
            return;
        }

        if (!currentDetail['DON_GIA_XUAT_KHO']) {
            toast.error('Vui lòng nhập đơn giá chuyển');
            return;
        }

        if (!currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP']) {
            toast.error('Vui lòng chọn kho xuất và kho nhập');
            return;
        }

        if (currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']) {
            toast.error('Kho xuất và kho nhập phải khác nhau');
            return;
        }

        // Tạo chi tiết XUẤT (chỉ lưu phần này vào state để hiển thị)
        const exportDetail = {
            'ID': editingDetailIndex >= 0 ? currentDetail['ID'] : `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_EXPORT_${currentTransactionDetails.length + 1}`,
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Xuất kho',
            'KHO_XUAT': currentTransaction['KHO_XUAT'],
            'KHO_NHAP': '',
            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
            'MA_HANG_HOA_NVL': currentDetail['MA_HANG_HOA_NVL'],
            'TEN_HANG_HOA_NVL': currentDetail['TEN_HANG_HOA_NVL'],
            'DVT': currentDetail['DVT'],
            'SL_THEO_CHUNG_TU': parseFloat(currentDetail['SL_THEO_CHUNG_TU']) || 0,
            'SL_XUAT_NHAP_THUC_TE': parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) || 0,
            'DON_GIA_NHAP_KHO': 0,
            'DON_GIA_XUAT_KHO': parseFloat(currentDetail['DON_GIA_XUAT_KHO']) || 0,
            'THANH_TIEN': parseFloat(currentDetail['THANH_TIEN']) || 0,
            'TON': parseFloat(currentDetail['TON']) || 0,
            'GIA': parseFloat(currentDetail['GIA']) || 0,
            'GHI_CHU': currentDetail['GHI_CHU'] || '',
            'TON_ORIGINAL': parseFloat(currentDetail['TON_ORIGINAL']) || 0
        };

        let updatedDetails;
        if (editingDetailIndex >= 0) {
            updatedDetails = [...currentTransactionDetails];
            updatedDetails[editingDetailIndex] = exportDetail;
        } else {
            updatedDetails = [...currentTransactionDetails, exportDetail];
        }

        setCurrentTransactionDetails(updatedDetails);

        const total = calculateTransactionTotals(updatedDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));

        setShowAddDetailModal(false);
        setEditingDetailIndex(-1);

        // Reset form
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': '',
            'NGHIEP_VU': 'Xuất kho',
            'NGAY_NHAP_XUAT_KHO': '',
            'MA_HANG_HOA_NVL': '',
            'TEN_HANG_HOA_NVL': '',
            'DVT': '',
            'SL_THEO_CHUNG_TU': '',
            'SL_XUAT_NHAP_THUC_TE': '',
            'DON_GIA_NHAP_KHO': '',
            'DON_GIA_XUAT_KHO': '',
            'THANH_TIEN': '',
            'TON': '',
            'GIA': '',
            'GHI_CHU': ''
        });
    };

    const validateTransaction = (transaction, details) => {
        const errors = [];

        if (!transaction['NGAY_NHAP_XUAT_KHO']) errors.push('Ngày chuyển không được để trống');
        if (!transaction['SO_PHIEU_NHAP_XUAT']) errors.push('Số phiếu không được để trống');
        if (!transaction['KHO_XUAT']) errors.push('Kho xuất là bắt buộc');
        if (!transaction['KHO_NHAP']) errors.push('Kho nhập là bắt buộc');
        if (transaction['KHO_XUAT'] === transaction['KHO_NHAP']) errors.push('Kho xuất và kho nhập phải khác nhau');
        if (details.length === 0) errors.push('Phải có ít nhất một chi tiết hàng hóa');

        return errors;
    };

    const handleSaveTransaction = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateTransaction(currentTransaction, currentTransactionDetails);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            // Chuẩn bị dữ liệu NHAPXUATKHO (1 dòng duy nhất)
            const transactionData = {
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': 'Chuyển kho', // FIX CỨNG
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'SO_CHUNG_TU_DI_KEM': currentTransaction['SO_CHUNG_TU_DI_KEM'] || '',
                'MA_CONG_TRINH': currentTransaction['MA_CONG_TRINH'] || '',
                'GHI_CHU_DIEN_GIAI': currentTransaction['GHI_CHU_DIEN_GIAI'] || '',
                'DIEN_GIAI': currentTransaction['DIEN_GIAI'] || '',
                'NCC_KHACH_HANG': currentTransaction['NCC_KHACH_HANG'] || '',
                'KHO_XUAT': currentTransaction['KHO_XUAT'] || '',
                'KHO_NHAP': currentTransaction['KHO_NHAP'] || '',
                'TONG_TIEN': parseFloat(currentTransaction['TONG_TIEN']) || 0,
                'PHU_TRACH_NHAP_XUAT_KHO': currentTransaction['PHU_TRACH_NHAP_XUAT_KHO'] || '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': currentTransaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || ''
            };

            if (isEditMode) {
                // === SỬA PHIẾU ===
                const oldDetails = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === currentTransaction['SO_PHIEU_NHAP_XUAT']);

                // Cập nhật bảng chính
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Edit', {
                    "Rows": [transactionData]
                });

                // Xóa chi tiết cũ
                if (oldDetails.length > 0) {
                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                        "Rows": oldDetails.map(d => ({ "ID": d['ID'] }))
                    });
                }

                // Thêm chi tiết mới (cả xuất và nhập)
                if (currentTransactionDetails.length > 0) {
                    const allDetailsToAdd = [];

                    // Tạo chi tiết cho từng sản phẩm (2 dòng: xuất + nhập)
                    currentTransactionDetails.forEach((detail, index) => {
                        // Chi tiết XUẤT
                        allDetailsToAdd.push({
                            'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_EXPORT_${index + 1}`,
                            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                            'NGHIEP_VU': 'Xuất kho',
                            'KHO_XUAT': currentTransaction['KHO_XUAT'],
                            'KHO_NHAP': '',
                            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                            'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                            'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                            'DVT': detail['DVT'],
                            'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                            'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                            'DON_GIA_NHAP_KHO': 0,
                            'DON_GIA_XUAT_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || 0,
                            'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                            'TON': parseFloat(detail['TON']) || 0,
                            'GIA': parseFloat(detail['GIA']) || 0,
                            'GHI_CHU': detail['GHI_CHU'] || ''
                        });

                        // Chi tiết NHẬP
                        allDetailsToAdd.push({
                            'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_IMPORT_${index + 1}`,
                            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                            'NGHIEP_VU': 'Nhập kho',
                            'KHO_XUAT': '',
                            'KHO_NHAP': currentTransaction['KHO_NHAP'],
                            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                            'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                            'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                            'DVT': detail['DVT'],
                            'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                            'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                            'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || 0, // Cùng giá với xuất
                            'DON_GIA_XUAT_KHO': 0,
                            'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                            'TON': (parseFloat(detail['TON_ORIGINAL']) || 0) + (parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0), // Tồn kho đích tăng
                            'GIA': ((parseFloat(detail['TON_ORIGINAL']) || 0) + (parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0)) * (parseFloat(detail['DON_GIA_XUAT_KHO']) || 0),
                            'GHI_CHU': detail['GHI_CHU'] || ''
                        });
                    });

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": allDetailsToAdd
                    });
                }

                toast.success('Cập nhật phiếu chuyển kho thành công!');

            } else {
                // === THÊM PHIẾU MỚI ===
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
                    "Rows": [transactionData]
                });

                if (currentTransactionDetails.length > 0) {
                    const allDetailsToAdd = [];

                    // Tạo chi tiết cho từng sản phẩm (2 dòng: xuất + nhập)
                    currentTransactionDetails.forEach((detail, index) => {
                        // Chi tiết XUẤT
                        allDetailsToAdd.push({
                            'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_EXPORT_${index + 1}`,
                            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                            'NGHIEP_VU': 'Xuất kho',
                            'KHO_XUAT': currentTransaction['KHO_XUAT'],
                            'KHO_NHAP': '',
                            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                            'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                            'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                            'DVT': detail['DVT'],
                            'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                            'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                            'DON_GIA_NHAP_KHO': 0,
                            'DON_GIA_XUAT_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || 0,
                            'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                            'TON': parseFloat(detail['TON']) || 0,
                            'GIA': parseFloat(detail['GIA']) || 0,
                            'GHI_CHU': detail['GHI_CHU'] || ''
                        });

                        // Chi tiết NHẬP
                        allDetailsToAdd.push({
                            'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_IMPORT_${index + 1}`,
                            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                            'NGHIEP_VU': 'Nhập kho',
                            'KHO_XUAT': '',
                            'KHO_NHAP': currentTransaction['KHO_NHAP'],
                            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                            'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                            'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                            'DVT': detail['DVT'],
                            'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                            'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                            'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || 0, // Cùng giá với xuất
                            'DON_GIA_XUAT_KHO': 0,
                            'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                            'TON': (parseFloat(detail['TON_ORIGINAL']) || 0) + (parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0), // Tồn kho đích tăng
                            'GIA': ((parseFloat(detail['TON_ORIGINAL']) || 0) + (parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0)) * (parseFloat(detail['DON_GIA_XUAT_KHO']) || 0),
                            'GHI_CHU': detail['GHI_CHU'] || ''
                        });
                    });

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": allDetailsToAdd
                    });
                }

                toast.success('Thêm phiếu chuyển kho thành công!');
            }

            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts();
            await fetchStockByWarehouse();
            handleCloseModal();

        } catch (error) {
            console.error('Error saving transaction:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin phiếu'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (transaction) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa phiếu chuyển kho!');
            return;
        }

        setTransactionToDelete(transaction);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setTransactionToDelete(null);
    };

    const handleDeleteTransaction = async () => {
        if (!transactionToDelete) return;

        try {
            setIsDeleting(true);

            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transactionToDelete['SO_PHIEU_NHAP_XUAT']);

            // Xóa chi tiết
            if (details.length > 0) {
                await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                    "Rows": details.map(d => ({ "ID": d['ID'] }))
                });
            }

            // Xóa phiếu chính
            await authUtils.apiRequestKHO('NHAPXUATKHO', 'Delete', {
                "Rows": [{ "SO_PHIEU_NHAP_XUAT": transactionToDelete['SO_PHIEU_NHAP_XUAT'] }]
            });

            toast.success('Xóa phiếu chuyển kho thành công!');

            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts();
            await fetchStockByWarehouse();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            toast.error('Có lỗi xảy ra khi xóa phiếu chuyển kho');
        } finally {
            setIsDeleting(false);
        }
    };

    // View detail handlers
    const handleViewTransactionDetail = (transactionNumber) => {
        const transaction = transactions.find(t => t['SO_PHIEU_NHAP_XUAT'] === transactionNumber);
        if (transaction) {
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transactionNumber);
            setSelectedTransactionDetail({ transaction, details });
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin phiếu chuyển kho');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedTransactionDetail(null);
    };

    // Combine transaction with its details for display
    const getTransactionsWithDetails = () => {
        return transactions.map(transaction => {
            const details = transactionDetails.filter(d =>
                d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT'] &&
                d['NGHIEP_VU'] === 'Xuất kho' // Chỉ đếm phần xuất để tránh đếm 2 lần
            );
            const firstDetail = details[0] || {};

            return {
                ...transaction,
                ...firstDetail,
                detailCount: details.length,
                totalDetails: details
            };
        });
    };

    // Sorting
    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortedItems = useCallback(() => {
        const sortableItems = getTransactionsWithDetails();

        sortableItems.sort((a, b) => {
            if (sortConfig.key) {
                const keyA = a[sortConfig.key] || '';
                const keyB = b[sortConfig.key] || '';
                if (keyA < keyB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (keyA > keyB) return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });
        return sortableItems;
    }, [transactions, transactionDetails, sortConfig]);

    // Filtering
    const filteredItems = getSortedItems().filter(transaction => {
        const matchesSearch = (
            (transaction['SO_PHIEU_NHAP_XUAT']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['TEN_HANG_HOA_NVL']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['MA_HANG_HOA_NVL']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['KHO_XUAT']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['KHO_NHAP']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['DIEN_GIAI']?.toLowerCase().includes(search.toLowerCase()))
        );

        const matchesDateRange = (() => {
            if (!filterDateFrom && !filterDateTo) return true;
            const transactionDate = new Date(transaction['NGAY_NHAP_XUAT_KHO']);
            const fromDate = filterDateFrom ? new Date(filterDateFrom) : null;
            const toDate = filterDateTo ? new Date(filterDateTo) : null;

            if (fromDate && toDate) {
                return transactionDate >= fromDate && transactionDate <= toDate;
            } else if (fromDate) {
                return transactionDate >= fromDate;
            } else if (toDate) {
                return transactionDate <= toDate;
            }
            return true;
        })();

        return matchesSearch && matchesDateRange;
    });

    // Pagination
    const paginatedItems = filteredItems.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    const totalPages = Math.ceil(filteredItems.length / rowsPerPage);

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handleRowsPerPageChange = (e) => {
        setRowsPerPage(parseInt(e.target.value));
        setCurrentPage(1);
    };

    // Advanced product filtering
    const getFilteredProductsAdvanced = (searchTerm) => {
        // Bắt buộc chọn kho trước
        const selectedWarehouseName = currentTransaction['KHO_XUAT'];
        if (!selectedWarehouseName) {
            return []; // Không hiển thị gì nếu chưa chọn kho
        }

        const makho = getWarehouseCodeByName(selectedWarehouseName);
        if (!makho) {
            return [];
        }

        let filtered = getFilteredProductsByWarehouse(searchTerm);

        filtered = filtered.filter(product => {
            const matchesPhanLoai = !catalogFilters.phanLoai ||
                product['PHANLOAI'] === catalogFilters.phanLoai;

            const matchesPhanNhom = !catalogFilters.phanNhom ||
                product['PHANNHOM'] === catalogFilters.phanNhom;

            const matchesChatLieu = !catalogFilters.chatLieu ||
                product['CHATLIEU_KHAC']?.includes(catalogFilters.chatLieu);

            const stock = parseFloat(product['TON']) || 0;
            const minStock = parseFloat(product['TON_TOITHIEU']) || 0;
            const matchesTonKho = (() => {
                switch (catalogFilters.tonKho) {
                    case 'inStock': return stock > 0;
                    case 'outOfStock': return stock === 0;
                    case 'lowStock': return stock > 0 && stock <= minStock;
                    case 'all': return true;
                    default: return stock > 0;
                }
            })();

            return matchesPhanLoai && matchesPhanNhom &&
                matchesChatLieu && matchesTonKho;
        });

        // Thêm thông tin tồn kho theo kho vào product
        filtered = filtered.map(product => ({
            ...product,
            TON: getStockByWarehouse(product['MANOIBO'], makho) // Override TON
        }));

        // Sắp xếp
        filtered.sort((a, b) => {
            switch (catalogFilters.sortBy) {
                case 'name':
                    return (a['TENHANGHOA_VT'] || '').localeCompare(b['TENHANGHOA_VT'] || '');
                case 'price':
                    return (parseFloat(b['GIANHAP']) || 0) - (parseFloat(a['GIANHAP']) || 0);
                case 'stock':
                    return (parseFloat(b['TON']) || 0) - (parseFloat(a['TON']) || 0);
                default:
                    return 0;
            }
        });

        return filtered;
    };

    // Toggle chọn sản phẩm trong catalog
    const handleToggleCatalogProduct = (product) => {

        // Kiểm tra đã chọn kho chưa
        if (!currentTransaction['KHO_XUAT']) {
            toast.error('Vui lòng chọn kho xuất trước khi chọn hàng hóa!');
            return;
        }

        // Kiểm tra đã chọn kho chưa
        if (!currentTransaction['KHO_NHAP']) {
            toast.error('Vui lòng chọn kho nhập trước khi chọn hàng hóa!');
            return;
        }
        setSelectedCatalogProducts(prev => {
            const isSelected = prev.some(p => p['MANOIBO'] === product['MANOIBO']);
            if (isSelected) {
                return prev.filter(p => p['MANOIBO'] !== product['MANOIBO']);
            } else {
                return [...prev, product];
            }
        });
    };

    // Thêm các sản phẩm đã chọn vào chi tiết
    const handleAddSelectedProducts = () => {
        if (!currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP']) {
            toast.error('Vui lòng chọn kho xuất và kho nhập trước');
            return;
        }

        if (currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']) {
            toast.error('Kho xuất và kho nhập phải khác nhau');
            return;
        }

        const newDetails = selectedCatalogProducts.map((product, index) => {
            const currentTon = parseFloat(product['TON']) || 0;
            const history = getProductHistory(product['TENHANGHOA_VT']);
            const calculatedPrice = calculateExportPrice(product['TENHANGHOA_VT'], history);

            return {
                'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_EXPORT_${currentTransactionDetails.length + index + 1}`,
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': 'Xuất kho',
                'KHO_XUAT': currentTransaction['KHO_XUAT'],
                'KHO_NHAP': '',
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'MA_HANG_HOA_NVL': product['MANOIBO'] || '',
                'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'],
                'DVT': product['DONVITINH'] || '',
                'SL_THEO_CHUNG_TU': 0,
                'SL_XUAT_NHAP_THUC_TE': 0,
                'DON_GIA_NHAP_KHO': calculatedPrice,
                'DON_GIA_XUAT_KHO': calculatedPrice,
                'THANH_TIEN': 0,
                'TON_ORIGINAL': currentTon,
                'TON': currentTon,
                'GIA': currentTon * calculatedPrice,
                'GHI_CHU': ''
            };
        });

        setCurrentTransactionDetails(prev => [...prev, ...newDetails]);
        setShowProductCatalog(false);
        setSelectedCatalogProducts([]);
        setSearchHangHoa('');

        toast.success(`Đã thêm ${newDetails.length} hàng hóa vào phiếu chuyển!`);
    };

    // Direct edit in main view
    const handleDirectEdit = (index, field, value) => {
        setCurrentTransactionDetails(prev => {
            const updated = [...prev];
            const detail = { ...updated[index] };

            // Validation
            if (field === 'SL_XUAT_NHAP_THUC_TE') {
                const numValue = parseFloat(value) || 0;
                if (numValue < 0) return prev;

                const maxValue = parseFloat(detail['TON_ORIGINAL']) || 0;
                if (numValue > maxValue) return prev;
            }

            if ((field === 'DON_GIA_XUAT_KHO' || field === 'DON_GIA_NHAP_KHO') && parseFloat(value) < 0) {
                return prev;
            }

            detail[field] = value;

            // Đồng bộ giá xuất và nhập
            if (field === 'DON_GIA_XUAT_KHO') {
                detail['DON_GIA_NHAP_KHO'] = value;
            } else if (field === 'DON_GIA_NHAP_KHO') {
                detail['DON_GIA_XUAT_KHO'] = value;
            }

            // Tính toán lại
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_XUAT_KHO' || field === 'DON_GIA_NHAP_KHO') {
                const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;
                const price = parseFloat(detail['DON_GIA_XUAT_KHO']) || 0;
                const originalTon = parseFloat(detail['TON_ORIGINAL']) || 0;

                const amount = quantity * price;
                const newTon = Math.max(0, originalTon - quantity);
                const newGia = newTon * price;

                detail['THANH_TIEN'] = amount;
                detail['TON'] = newTon;
                detail['GIA'] = newGia;
            }

            updated[index] = detail;
            return updated;
        });
    };

    // Get sort direction icon
    const getSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    // Render product image
    const renderProductImage = (product) => {
        const imageUrl = product['HINHANH'];

        if (imageUrl && imageUrl.trim() !== '') {
            return (
                <img
                    src={imageUrl}
                    alt={product['TENHANGHOA_VT']}
                    className="w-full h-24 object-cover rounded-lg border"
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
            );
        }

        return (
            <div className="w-full h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border">
                <Package className="w-8 h-8 text-gray-400" />
            </div>
        );
    };

    // Get unique values for filters
    const getUniqueValues = (field) => {
        return [...new Set(products.map(p => p[field]).filter(Boolean))];
    };

    // Format functions
    const formatCurrency = (value) => {
        if (!value) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(value);
    };

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('vi-VN');
    };

    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header với màu tím cho chuyển kho */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Page Title */}
                        <div className="flex items-center space-x-3">
                            <div className="bg-purple-100 rounded-lg p-2">
                                <ArrowLeftRight className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Chuyển kho</h1>
                                <p className="text-sm text-gray-500">Quản lý chuyển hàng hóa giữa các kho</p>
                            </div>
                        </div>

                        {/* Search and Filter sections */}
                        <div className="flex-1 max-w-md">
                            {showSearch && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 mr-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm theo số phiếu, kho xuất, kho nhập..."
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                    {search && (
                                        <div className="mt-3 text-sm text-purple-600 bg-purple-50 rounded-lg px-3 py-2">
                                            Tìm thấy <span className="font-semibold">{filteredItems.length}</span> kết quả
                                        </div>
                                    )}
                                </div>
                            )}

                            {showFilters && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mr-1 space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Từ ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateFrom}
                                                onChange={(e) => setFilterDateFrom(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateTo}
                                                onChange={(e) => setFilterDateTo(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right side buttons */}
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setShowSearch(!showSearch)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${showSearch
                                    ? 'bg-purple-50 text-purple-700 border-purple-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Search className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Tìm kiếm</span>
                            </button>

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${showFilters
                                    ? 'bg-purple-50 text-purple-700 border-purple-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Bộ lọc</span>
                            </button>

                            {(isAdmin || isManager) && (
                                <button
                                    onClick={() => handleOpenModal()}
                                    className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Thêm phiếu chuyển
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {/* Tổng phiếu chuyển */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-purple-100">
                                    <ArrowLeftRight className="h-6 w-6 text-purple-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phiếu chuyển</p>
                                    <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
                                    <p className="text-xs text-gray-500">Tất cả phiếu chuyển kho</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tổng giá trị chuyển */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <DollarSign className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng giá trị chuyển</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(transactions.reduce((sum, t) => sum + (parseFloat(t['TONG_TIEN']) || 0), 0))}
                                    </p>
                                    <p className="text-xs text-gray-500">Tổng giá trị hàng chuyển kho</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tháng này */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-orange-100">
                                    <Calendar className="h-6 w-6 text-orange-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tháng này</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {transactions.filter(t => {
                                            const transDate = new Date(t['NGAY_NHAP_XUAT_KHO']);
                                            const currentDate = new Date();
                                            return transDate.getMonth() === currentDate.getMonth() &&
                                                transDate.getFullYear() === currentDate.getFullYear();
                                        }).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Phiếu trong tháng</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden lg:block overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
                                <tr>
                                    <th
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('SO_PHIEU_NHAP_XUAT')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Số phiếu</span>
                                            {getSortIcon('SO_PHIEU_NHAP_XUAT')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('NGAY_NHAP_XUAT_KHO')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Ngày chuyển</span>
                                            {getSortIcon('NGAY_NHAP_XUAT_KHO')}
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kho xuất → Kho nhập
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Chi tiết hàng hóa
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Tổng tiền
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((transaction, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-purple-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900 group-hover:text-purple-600">
                                                    {transaction['SO_PHIEU_NHAP_XUAT']}
                                                </div>
                                                {transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div className="text-xs text-gray-500">
                                                        CT: {transaction['SO_CHUNG_TU_DI_KEM']}
                                                    </div>
                                                )}
                                                <div className="text-xs text-purple-600 font-medium">
                                                    {transaction.detailCount} mục hàng
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex items-center space-x-2">
                                                    <div className="text-sm font-medium text-red-600 bg-red-50 px-2 py-1 rounded">
                                                        {transaction['KHO_XUAT']}
                                                    </div>
                                                    <ArrowRight className="w-4 h-4 text-purple-500" />
                                                    <div className="text-sm font-medium text-green-600 bg-green-50 px-2 py-1 rounded">
                                                        {transaction['KHO_NHAP']}
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="space-y-1">
                                                    {transaction.totalDetails.slice(0, 2).map((detail, detailIndex) => (
                                                        <div key={detailIndex} className="flex items-center text-xs">
                                                            <div className="flex-shrink-0 w-6 h-6">
                                                                <div className="w-6 h-6 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded border border-gray-300">
                                                                    <Package className="w-3 h-3 text-gray-500" />
                                                                </div>
                                                            </div>
                                                            <div className="ml-2 flex-1 min-w-0">
                                                                <div className="text-xs font-medium text-gray-900 truncate">
                                                                    {detail['TEN_HANG_HOA_NVL']}
                                                                </div>
                                                                <div className="text-xs text-gray-500">
                                                                    SL: {detail['SL_XUAT_NHAP_THUC_TE']} {detail['DVT']}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    {transaction.detailCount > 2 && (
                                                        <div className="text-xs text-purple-600 italic">
                                                            +{transaction.detailCount - 2} mục khác...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-purple-600">
                                                    {formatCurrency(transaction['TONG_TIEN'])}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-center space-x-1">
                                                    <button
                                                        onClick={() => handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT'])}
                                                        className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(transaction)}
                                                                className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(transaction)}
                                                                className="action-btn text-red-600 hover:text-red-900 p-2 rounded-lg hover:bg-red-50 transition-all"
                                                                title="Xóa"
                                                            >
                                                                <Trash className="h-4 w-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan="6" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                                    <ArrowLeftRight className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Chưa có phiếu chuyển kho nào</p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile List View */}
                    <div className="lg:hidden">
                        {paginatedItems.length > 0 ? (
                            <div className="divide-y divide-gray-200">
                                {paginatedItems.map((transaction, index) => (
                                    <div
                                        key={index}
                                        className="p-4 hover:bg-purple-50 cursor-pointer transition-colors"
                                        onClick={e => {
                                            if (!e.target.closest('.action-btn')) {
                                                handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT']);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <div className="flex-shrink-0">
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg border border-purple-300">
                                                            <ArrowLeftRight className="w-5 h-5 text-purple-600" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {transaction['SO_PHIEU_NHAP_XUAT']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
                                                        </div>
                                                        <div className="text-xs text-purple-600 font-medium">
                                                            {transaction.detailCount} mục hàng
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="font-medium text-red-600">{transaction['KHO_XUAT']}</span>
                                                        <ArrowRight className="w-3 h-3 text-purple-500" />
                                                        <span className="font-medium text-green-600">{transaction['KHO_NHAP']}</span>
                                                    </div>
                                                    <div className="font-semibold text-purple-600">
                                                        {formatCurrency(transaction['TONG_TIEN'])}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="ml-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                                <div className="flex flex-col space-y-1">
                                                    <button
                                                        onClick={() => handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT'])}
                                                        className="action-btn p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(transaction)}
                                                                className="action-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(transaction)}
                                                                className="action-btn p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                title="Xóa"
                                                            >
                                                                <Trash className="h-4 w-4" />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="p-12 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                    <ArrowLeftRight className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Chưa có phiếu chuyển kho nào.</p>
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    {filteredItems.length > 0 && (
                        <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 py-3 border-t border-gray-200 sm:px-6">
                            <div className="flex flex-col sm:flex-row items-center justify-between space-y-3 sm:space-y-0">
                                <div className="flex items-center space-x-2 text-sm text-gray-700">
                                    <span>
                                        Hiển thị <span className="font-semibold">{(currentPage - 1) * rowsPerPage + 1}</span> đến{' '}
                                        <span className="font-semibold">
                                            {Math.min(currentPage * rowsPerPage, filteredItems.length)}
                                        </span>{' '}
                                        trong <span className="font-semibold">{filteredItems.length}</span> kết quả
                                    </span>
                                    <select
                                        value={rowsPerPage}
                                        onChange={handleRowsPerPageChange}
                                        className="ml-2 border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value={5}>5/trang</option>
                                        <option value={10}>10/trang</option>
                                        <option value={20}>20/trang</option>
                                        <option value={50}>50/trang</option>
                                    </select>
                                </div>

                                <div className="flex space-x-1">
                                    <button
                                        onClick={() => handlePageChange(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === 1
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                                            }`}
                                    >
                                        Trước
                                    </button>

                                    {[...Array(totalPages)].map((_, index) => {
                                        const pageNumber = index + 1;
                                        if (totalPages <= 7 || pageNumber <= 3 || pageNumber > totalPages - 3 ||
                                            (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1)) {
                                            return (
                                                <button
                                                    key={index}
                                                    onClick={() => handlePageChange(pageNumber)}
                                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === pageNumber
                                                        ? 'bg-purple-600 text-white shadow-lg'
                                                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                                                        }`}
                                                >
                                                    {pageNumber}
                                                </button>
                                            );
                                        } else if (pageNumber === 4 && currentPage > 5) {
                                            return <span key={index} className="px-2 py-2 text-gray-500">...</span>;
                                        } else if (pageNumber === totalPages - 3 && currentPage < totalPages - 4) {
                                            return <span key={index} className="px-2 py-2 text-gray-500">...</span>;
                                        }
                                        return null;
                                    })}

                                    <button
                                        onClick={() => handlePageChange(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${currentPage === totalPages
                                            ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                            : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300 hover:border-gray-400'
                                            }`}
                                    >
                                        Sau
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal - Full Height với màu tím */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header - Fixed */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowLeftRight className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật phiếu chuyển kho' : 'Thêm phiếu chuyển kho mới'}
                                            </h3>
                                            <div className="text-sm text-purple-100 flex items-center space-x-2">
                                                <span>{currentTransactionDetails.length} mục hàng</span>
                                                {currentTransaction['TONG_TIEN'] > 0 && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="font-semibold text-white">
                                                            {formatCurrency(currentTransaction['TONG_TIEN'])}
                                                        </span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCloseModal}
                                        className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body - Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-12 gap-4 h-full">
                                    {/* Cột trái - Thông tin chung */}
                                    <div className="col-span-12 lg:col-span-4 space-y-4">
                                        {/* Thông tin chung */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <FileText className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Số phiếu chuyển
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentTransaction['SO_PHIEU_NHAP_XUAT']}
                                                            onChange={(e) => handleInputChange('SO_PHIEU_NHAP_XUAT', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all bg-gray-50 text-xs font-mono"
                                                            readOnly
                                                            placeholder="Tự động tạo"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Ngày chuyển <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={formatDateForInput(currentTransaction['NGAY_NHAP_XUAT_KHO'])}
                                                            onChange={(e) => handleInputChange('NGAY_NHAP_XUAT_KHO', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Số chứng từ đi kèm
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentTransaction['SO_CHUNG_TU_DI_KEM']}
                                                        onChange={(e) => handleInputChange('SO_CHUNG_TU_DI_KEM', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                        placeholder="Lệnh chuyển kho, chứng từ kèm theo..."
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Diễn giải
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentTransaction['DIEN_GIAI']}
                                                        onChange={(e) => handleInputChange('DIEN_GIAI', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                        placeholder="Chuyển kho từ [] sang []"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Ghi chú diễn giải
                                                    </label>
                                                    <textarea
                                                        value={currentTransaction['GHI_CHU_DIEN_GIAI']}
                                                        onChange={(e) => handleInputChange('GHI_CHU_DIEN_GIAI', e.target.value)}
                                                        rows="2"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs resize-none"
                                                        placeholder="Lý do chuyển kho, ghi chú thêm..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin kho */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin kho
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Kho xuất */}
                                                <div className="relative" ref={khoXuatRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Kho xuất (nguồn) <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchKhoXuat}
                                                            onChange={(e) => {
                                                                setSearchKhoXuat(e.target.value);
                                                                setShowKhoXuatDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'KHO_XUAT': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowKhoXuatDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm kho nguồn..."
                                                            required
                                                        />
                                                        <ArrowUp className="w-3 h-3 text-red-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchKhoXuat && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchKhoXuat('');
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'KHO_XUAT': ''
                                                                    }));
                                                                    setShowKhoXuatDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showKhoXuatDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-red-50">
                                                                    <div className="text-xs font-medium text-red-800 flex items-center">
                                                                        <ArrowUp className="w-3 h-3 mr-1" />
                                                                        Danh sách kho nguồn
                                                                    </div>
                                                                </div>

                                                                {getFilteredWarehouses(searchKhoXuat).map((warehouse, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleKhoXuatSelect(warehouse)}
                                                                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="text-xs font-medium text-gray-900">
                                                                            {warehouse['TENKHO']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            Mã: {warehouse['MAKHO']}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                                {getFilteredWarehouses(searchKhoXuat).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy kho nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Kho nhập */}
                                                <div className="relative" ref={khoNhapRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Kho nhập (đích) <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchKhoNhap}
                                                            onChange={(e) => {
                                                                setSearchKhoNhap(e.target.value);
                                                                setShowKhoNhapDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'KHO_NHAP': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowKhoNhapDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm kho đích..."
                                                            required
                                                        />
                                                        <ArrowDown className="w-3 h-3 text-green-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchKhoNhap && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchKhoNhap('');
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'KHO_NHAP': ''
                                                                    }));
                                                                    setShowKhoNhapDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showKhoNhapDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-green-50">
                                                                    <div className="text-xs font-medium text-green-800 flex items-center">
                                                                        <ArrowDown className="w-3 h-3 mr-1" />
                                                                        Danh sách kho đích
                                                                    </div>
                                                                </div>

                                                                {getFilteredWarehouses(searchKhoNhap).filter(w => w['TENKHO'] !== currentTransaction['KHO_XUAT']).map((warehouse, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleKhoNhapSelect(warehouse)}
                                                                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="text-xs font-medium text-gray-900">
                                                                            {warehouse['TENKHO']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            Mã: {warehouse['MAKHO']}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                                {getFilteredWarehouses(searchKhoNhap).filter(w => w['TENKHO'] !== currentTransaction['KHO_XUAT']).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không có kho khác để chuyển đến
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Hiển thị warning nếu 2 kho giống nhau */}
                                                {currentTransaction['KHO_XUAT'] && currentTransaction['KHO_NHAP'] &&
                                                    currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP'] && (
                                                        <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                                            <div className="flex items-center">
                                                                <AlertTriangle className="w-4 h-4 text-red-600 mr-2" />
                                                                <div className="text-sm text-red-700">
                                                                    Kho xuất và kho nhập phải khác nhau!
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Phụ trách xuất */}
                                                    <div className="relative" ref={phuTrachXuatRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách xuất
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachXuat}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachXuat(e.target.value);
                                                                    setShowPhuTrachXuatDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachXuatDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-red-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachXuat && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachXuat('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                        setShowPhuTrachXuatDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachXuatDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-red-50">
                                                                        <div className="text-xs font-medium text-red-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachXuat).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachXuatSelect(employee)}
                                                                            className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                        >
                                                                            <div className="text-xs font-medium text-gray-900">
                                                                                {employee['HOVATEN']}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500">
                                                                                {employee['MANV']}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Phụ trách nhận */}
                                                    <div className="relative" ref={phuTrachNhapRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách nhận
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachNhap}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachNhap(e.target.value);
                                                                    setShowPhuTrachNhapDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachNhapDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-green-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachNhap && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachNhap('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                        setShowPhuTrachNhapDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachNhapDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-green-50">
                                                                        <div className="text-xs font-medium text-green-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachNhap).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachNhapSelect(employee)}
                                                                            className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                        >
                                                                            <div className="text-xs font-medium text-gray-900">
                                                                                {employee['HOVATEN']}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500">
                                                                                {employee['MANV']}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Tổng giá trị chuyển */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2 text-purple-600" />
                                                Tổng giá trị chuyển
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="bg-purple-50 rounded-lg p-3 border border-purple-200">
                                                    <label className="block text-xs font-medium text-purple-700 mb-1">Tổng giá trị (VNĐ)</label>
                                                    <div className="text-xl font-bold text-purple-600">
                                                        {formatCurrency(currentTransaction['TONG_TIEN'])}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Chi tiết hàng hóa chuyển */}
                                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                                        <div className="bg-gray-50 rounded-lg p-4 flex-1 flex flex-col">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                                                    <Package className="h-4 w-4 mr-2 text-purple-600" />
                                                    Chi tiết hàng hóa chuyển ({currentTransactionDetails.length} mục)
                                                </h4>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => setShowProductCatalog(true)}
                                                        className="inline-flex items-center px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                        disabled={!currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP'] || currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']}
                                                    >
                                                        <Layers className="w-3 h-3 mr-1" />
                                                        Chọn từ danh mục
                                                    </button>
                                                    {/* <button
                                                        onClick={handleAddDetail}
                                                        className="inline-flex items-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                        disabled={!currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP'] || currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']}
                                                    >
                                                        <Plus className="w-3 h-3 mr-1" />
                                                        Thêm hàng hóa
                                                    </button> */}
                                                </div>
                                            </div>

                                            {/* Hiển thị thông báo khi chưa chọn kho */}
                                            {(!currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP'] || currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']) && (
                                                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                                                    <div className="flex items-center">
                                                        <AlertTriangle className="w-4 h-4 text-yellow-600 mr-2" />
                                                        <div className="text-sm text-yellow-700">
                                                            Vui lòng chọn kho xuất và kho nhập (khác nhau) trước khi thêm hàng hóa
                                                        </div>
                                                    </div>
                                                </div>
                                            )}

                                            {/* List of details - Scrollable */}
                                            <div className="flex-1 overflow-y-auto">
                                                {currentTransactionDetails.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {currentTransactionDetails.map((detail, index) => (
                                                            <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                                <div className="grid grid-cols-12 gap-4">
                                                                    {/* Thông tin hàng hóa */}
                                                                    <div className="col-span-12 md:col-span-4">
                                                                        <div className="flex items-start space-x-3">
                                                                            <div className="w-8 h-8 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                <ArrowLeftRight className="w-4 h-4 text-purple-600" />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                                    {detail['TEN_HANG_HOA_NVL']}
                                                                                </h5>
                                                                                <div className="grid grid-cols-2 gap-2">
                                                                                    <p className="text-xs text-gray-500 font-mono mt-2">
                                                                                        {detail['MA_HANG_HOA_NVL']}
                                                                                    </p>
                                                                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800 mt-1">
                                                                                        <Weight className="w-3 h-3 mr-1" />
                                                                                        {detail['DVT']}
                                                                                    </span>
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Editable Số lượng chuyển */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">SL chuyển *</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['SL_XUAT_NHAP_THUC_TE']}
                                                                            onChange={(e) => handleDirectEdit(index, 'SL_XUAT_NHAP_THUC_TE', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                            min="0"
                                                                            max={detail['TON_ORIGINAL'] || 999999}
                                                                            step="1"
                                                                            required
                                                                            placeholder="Nhập SL"
                                                                        />
                                                                        {detail['TON_ORIGINAL'] && (
                                                                            <div className="text-xs text-orange-600 mt-1">
                                                                                Tồn: {detail['TON_ORIGINAL']} {detail['DVT']}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Editable Đơn giá chuyển */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Đơn giá chuyển</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['DON_GIA_XUAT_KHO']}
                                                                            onChange={(e) => handleDirectEdit(index, 'DON_GIA_XUAT_KHO', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                            min="0"
                                                                            step="1000"
                                                                            placeholder="Đơn giá"
                                                                        />
                                                                    </div>

                                                                    {/* Thành tiền */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                        <div className="text-sm font-semibold text-purple-600 px-2 py-1 bg-purple-50 rounded">
                                                                            {formatCurrency(detail['THANH_TIEN'])}
                                                                        </div>
                                                                    </div>

                                                                    {/* Actions */}
                                                                    <div className="col-span-12 md:col-span-2 flex items-end space-x-1">
                                                                        <button
                                                                            onClick={() => handleEditDetail(index)}
                                                                            className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                                            title="Chỉnh sửa chi tiết"
                                                                        >
                                                                            <Edit className="w-4 h-4" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteDetail(index)}
                                                                            className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                            title="Xóa"
                                                                        >
                                                                            <Trash className="w-4 h-4" />
                                                                        </button>
                                                                    </div>
                                                                </div>

                                                                {/* Editable Ghi chú */}
                                                                <div className="mt-3 pt-3 border-t border-gray-100">
                                                                    <label className="block text-xs text-gray-500 mb-1">Ghi chú</label>
                                                                    <input
                                                                        type="text"
                                                                        value={detail['GHI_CHU'] || ''}
                                                                        onChange={(e) => handleDirectEdit(index, 'GHI_CHU', e.target.value)}
                                                                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                        placeholder="Nhập ghi chú..."
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 flex items-center justify-center">
                                                        <div className="text-center py-12 text-gray-500">
                                                            <ArrowLeftRight className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có hàng hóa nào</h3>
                                                            <p className="text-sm mb-4">Chọn kho xuất và kho nhập trước, sau đó thêm hàng hóa cần chuyển</p>
                                                            {/* {currentTransaction['KHO_XUAT'] && currentTransaction['KHO_NHAP'] &&
                                                                currentTransaction['KHO_XUAT'] !== currentTransaction['KHO_NHAP'] && (
                                                                    <button
                                                                        onClick={handleAddDetail}
                                                                        className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                                    >
                                                                        <Plus className="w-4 h-4 mr-2" />
                                                                        Thêm hàng hóa đầu tiên
                                                                    </button>
                                                                )} */}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={handleCloseModal}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleSaveTransaction}
                                            disabled={isSubmitting || currentTransactionDetails.length === 0 ||
                                                !currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP'] ||
                                                currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']}
                                            className={`px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || currentTransactionDetails.length === 0 ||
                                                !currentTransaction['KHO_XUAT'] || !currentTransaction['KHO_NHAP'] ||
                                                currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']) ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    <span>Đang lưu...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    <span>{isEditMode ? 'Cập nhật phiếu' : 'Lưu phiếu chuyển'}</span>
                                                </>
                                            )}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* - Product Catalog Modal với màu tím */}
            {/* Product Catalog Modal - Màu tím cho chuyển kho */}
            {showProductCatalog && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Layers className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Danh mục hàng hóa chuyển kho
                                            </h3>
                                            <div className="text-sm text-purple-100">
                                                Đã chọn: {selectedCatalogProducts.length} sản phẩm
                                                {/* Đã chọn: {selectedCatalogProducts.length} sản phẩm • Từ {currentTransaction['KHO_XUAT']} → {currentTransaction['KHO_NHAP']} */}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {selectedCatalogProducts.length > 0 && (
                                            <button
                                                onClick={handleAddSelectedProducts}
                                                className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-lg transition-colors flex items-center space-x-2"
                                            >
                                                <Plus className="h-4 w-4" />
                                                <span>Thêm {selectedCatalogProducts.length} sản phẩm</span>
                                            </button>
                                        )}
                                        <button
                                            onClick={() => {
                                                setShowProductCatalog(false);
                                                setSelectedCatalogProducts([]);
                                            }}
                                            className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Search và Filters */}
                            <div className="bg-gray-50 border-b border-gray-200">
                                <div className="p-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={searchHangHoa}
                                            onChange={(e) => setSearchHangHoa(e.target.value)}
                                            placeholder={`Tìm hàng có tồn kho tại ${currentTransaction['KHO_XUAT'] || 'kho nguồn'}...`}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                                        />
                                    </div>

                                    <div className="mt-2 p-2 bg-purple-50 border border-purple-200 rounded-lg">
                                        <div className="text-sm text-purple-700 flex items-center">
                                            <ArrowLeftRight className="w-4 h-4 mr-2" />
                                            Chuyển từ kho: <span className="font-semibold mx-1">{currentTransaction['KHO_XUAT']}</span>
                                            → <span className="font-semibold ml-1">{currentTransaction['KHO_NHAP']}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="px-4 pb-4">
                                    <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân loại</label>
                                            <select
                                                value={catalogFilters.phanLoai}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanLoai: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('PHANLOAI').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân nhóm</label>
                                            <select
                                                value={catalogFilters.phanNhom}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanNhom: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('PHANNHOM').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Tồn kho</label>
                                            <select
                                                value={catalogFilters.tonKho}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, tonKho: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="inStock">Còn hàng</option>
                                                <option value="lowStock">Sắp hết</option>
                                                <option value="all">Tất cả</option>
                                                <option value="outOfStock">Hết hàng</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Sắp xếp</label>
                                            <select
                                                value={catalogFilters.sortBy}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="stock">Tồn nhiều nhất</option>
                                                <option value="name">Tên A-Z</option>
                                                <option value="price">Giá cao-thấp</option>
                                            </select>
                                        </div>

                                        <div className="flex items-end">
                                            <button
                                                onClick={() => setCatalogFilters({
                                                    phanLoai: '', phanNhom: '', chatLieu: '',
                                                    tonKho: 'inStock', sortBy: 'stock'
                                                })}
                                                className="w-full px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                                            >
                                                <RefreshCw className="w-4 h-4 mx-auto" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Cảnh báo nếu chưa chọn kho */}
                            {!currentTransaction['KHO_XUAT'] && (
                                <div className="mx-4 mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                    <div className="flex items-center">
                                        <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2" />
                                        <div className="text-sm text-yellow-800">
                                            <div className="font-medium">Chưa chọn kho xuất</div>
                                            <div>Vui lòng chọn kho xuất trước khi chọn hàng hóa</div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Hiển thị kho đã chọn */}
                            {currentTransaction['KHO_XUAT'] && (
                                <div className="mx-4 mt-2 mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                                    <div className="text-sm text-blue-700 flex items-center">
                                        <Warehouse className="w-4 h-4 mr-2" />
                                        Đang xem hàng hóa có tồn trong kho: <span className="font-semibold ml-1">{currentTransaction['KHO_XUAT']}</span>
                                    </div>
                                </div>
                            )}

                            {/* Product Grid */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {getFilteredProductsAdvanced(searchHangHoa).map((product, index) => {
                                        const isSelected = selectedCatalogProducts.some(p => p['MANOIBO'] === product['MANOIBO']);
                                        const isAlreadyAdded = currentTransactionDetails.some(d => d['MA_HANG_HOA_NVL'] === product['MANOIBO']);
                                        const stock = parseFloat(product['TON']) || 0;
                                        const minStock = parseFloat(product['TON_TOITHIEU']) || 0;

                                        return (
                                            <div
                                                key={index}
                                                onClick={() => {
                                                    if (!isAlreadyAdded && stock > 0) {
                                                        handleToggleCatalogProduct(product);
                                                    }
                                                }}
                                                className={`relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all transform hover:scale-102 hover:shadow-lg ${isAlreadyAdded
                                                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                                                    : stock === 0
                                                        ? 'border-red-200 bg-red-50 cursor-not-allowed opacity-60'
                                                        : isSelected
                                                            ? 'border-purple-500 bg-purple-50 shadow-md'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="relative">
                                                    {renderProductImage(product)}

                                                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                                                        {stock === 0 && (
                                                            <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full font-medium">
                                                                Hết hàng
                                                            </span>
                                                        )}
                                                        {stock > 0 && stock <= minStock && (
                                                            <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded-full font-medium">
                                                                Sắp hết
                                                            </span>
                                                        )}
                                                        {stock > minStock && (
                                                            <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full font-medium">
                                                                Còn hàng
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="p-3 space-y-2">
                                                    <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-tight min-h-[2.5rem]">
                                                        {product['TENHANGHOA_VT']}
                                                    </h4>

                                                    <div className="text-xs text-gray-500 font-mono">
                                                        {product['MANOIBO']}
                                                    </div>

                                                    <div className="flex items-center justify-between">
                                                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                                                            <Weight className="w-3 h-3 mr-1" />
                                                            {product['DONVITINH']}
                                                        </span>
                                                        <span className={`text-xs font-bold px-2 py-1 rounded ${stock === 0
                                                            ? 'text-red-700 bg-red-100'
                                                            : stock <= minStock
                                                                ? 'text-yellow-700 bg-yellow-100'
                                                                : 'text-green-700 bg-green-100'
                                                            }`}>
                                                            {stock}
                                                        </span>
                                                    </div>

                                                    {product['GIANHAP'] && (
                                                        <div className="text-sm text-purple-600 font-bold">
                                                            {formatCurrency(product['GIANHAP'])}
                                                        </div>
                                                    )}
                                                </div>

                                                {!isAlreadyAdded && stock > 0 && (
                                                    <div className="absolute top-2 right-2">
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center backdrop-blur-sm ${isSelected
                                                            ? 'bg-purple-600 border-purple-600'
                                                            : 'bg-white/90 border-gray-300'
                                                            }`}>
                                                            {isSelected && (
                                                                <CheckCircle className="w-4 h-4 text-white" />
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {isAlreadyAdded && (
                                                    <div className="absolute top-2 right-2">
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-500 text-white font-medium">
                                                            <CheckCircle className="w-3 h-3 mr-1" />
                                                            Đã thêm
                                                        </span>
                                                    </div>
                                                )}

                                                {stock === 0 && (
                                                    <div className="absolute inset-0 bg-red-500/20 flex items-center justify-center">
                                                        <span className="bg-red-600 text-white px-3 py-1 rounded-full text-xs font-medium">
                                                            HẾT HÀNG
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>

                                {getFilteredProductsAdvanced(searchHangHoa).length === 0 && (
                                    <div className="text-center py-12">
                                        <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            Không tìm thấy hàng hóa có tồn kho
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">
                                            Thử thay đổi bộ lọc hoặc từ khóa tìm kiếm
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center space-x-4 text-gray-600">
                                        <span>Có tồn: {getFilteredProductsAdvanced(searchHangHoa).filter(p => parseFloat(p['TON']) > 0).length}</span>
                                        <span>•</span>
                                        <span>Đã chọn: {selectedCatalogProducts.length}</span>
                                    </div>
                                    <button
                                        onClick={() => {
                                            setShowProductCatalog(false);
                                            setSelectedCatalogProducts([]);
                                        }}
                                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                                    >
                                        Đóng
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Add/Edit Detail Modal - Màu tím cho chuyển kho */}
            {showAddDetailModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-5xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <ArrowLeftRight className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {editingDetailIndex >= 0 ? 'Cập nhật chi tiết hàng hóa' : 'Thêm chi tiết hàng hóa chuyển'}
                                            </h3>
                                            <div className="text-sm text-purple-100">
                                                Chuyển kho: {currentTransaction['KHO_XUAT']} → {currentTransaction['KHO_NHAP']}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowAddDetailModal(false)}
                                        className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Body - Scrollable */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full">
                                    {/* Cột trái - Thông tin hàng hóa */}
                                    <div className="space-y-4">
                                        <h5 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                            Thông tin hàng hóa
                                        </h5>

                                        {/* Tên hàng hóa - DROPDOWN CHÍNH */}
                                        <div className="relative" ref={hangHoaRef}>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Tên hàng hóa, vật tư <span className="text-red-500">*</span>
                                            </label>
                                            <div className="relative">
                                                <input
                                                    type="text"
                                                    value={searchHangHoa}
                                                    onChange={(e) => {
                                                        setSearchHangHoa(e.target.value);
                                                        setShowHangHoaDropdown(true);
                                                        if (e.target.value === '') {
                                                            setCurrentDetail(prev => ({
                                                                ...prev,
                                                                'TEN_HANG_HOA_NVL': '',
                                                                'MA_HANG_HOA_NVL': '',
                                                                'DVT': '',
                                                                'TON_ORIGINAL': 0,
                                                                'TON': 0,
                                                                'GIA': 0,
                                                                'DON_GIA_NHAP_KHO': 0,
                                                                'DON_GIA_XUAT_KHO': 0,
                                                                'THANH_TIEN': 0
                                                            }));
                                                            setProductHistory([]);
                                                            setShowProductHistory(false);
                                                        }
                                                    }}
                                                    onFocus={() => setShowHangHoaDropdown(true)}
                                                    className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                                    placeholder={`Tìm kiếm hàng có tồn tại kho ${currentTransaction['KHO_XUAT']}...`}
                                                    required
                                                />
                                                <ArrowLeftRight className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                {searchHangHoa && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSearchHangHoa('');
                                                            setCurrentDetail(prev => ({
                                                                ...prev,
                                                                'TEN_HANG_HOA_NVL': '',
                                                                'MA_HANG_HOA_NVL': '',
                                                                'DVT': '',
                                                                'TON_ORIGINAL': 0,
                                                                'TON': 0,
                                                                'GIA': 0,
                                                                'DON_GIA_NHAP_KHO': 0,
                                                                'DON_GIA_XUAT_KHO': 0,
                                                                'THANH_TIEN': 0
                                                            }));
                                                            setProductHistory([]);
                                                            setShowProductHistory(false);
                                                            setShowHangHoaDropdown(false);
                                                        }}
                                                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                    >
                                                        <X className="w-4 h-4" />
                                                    </button>
                                                )}

                                                {showHangHoaDropdown && (
                                                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-80 overflow-y-auto">
                                                        <div className="p-2 border-b border-gray-200 bg-purple-50 sticky top-0">
                                                            <div className="text-xs font-medium text-purple-800 flex items-center">
                                                                <ArrowLeftRight className="w-3 h-3 mr-1" />
                                                                Hàng có tồn kho tại {currentTransaction['KHO_XUAT']} ({getFilteredProductsByWarehouse(searchHangHoa).length} sản phẩm)
                                                            </div>
                                                        </div>

                                                        {getFilteredProductsByWarehouse(searchHangHoa).map((product, index) => (
                                                            <div
                                                                key={index}
                                                                onClick={() => handleHangHoaSelect(product)}
                                                                className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                            >
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {product['TENHANGHOA_VT']}
                                                                </div>
                                                                <div className="text-xs text-gray-500 mt-1">
                                                                    Mã: {product['MANOIBO']} • ĐVT: {product['DONVITINH']} •
                                                                    <span className="font-medium text-green-600 ml-1">Tồn: {product['TON']}</span>
                                                                </div>
                                                                {product['GIANHAP'] && (
                                                                    <div className="text-xs text-purple-600 mt-1">
                                                                        Giá gốc: {formatCurrency(product['GIANHAP'])}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}

                                                        {getFilteredProductsByWarehouse(searchHangHoa).length === 0 && (
                                                            <div className="p-3 text-center text-xs text-gray-500">
                                                                Không tìm thấy hàng hóa có tồn kho phù hợp với "{searchHangHoa}"
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Mã hàng hóa - READ ONLY */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Mã nội bộ
                                            </label>
                                            <input
                                                type="text"
                                                value={currentDetail['MA_HANG_HOA_NVL']}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 font-mono"
                                                readOnly
                                                placeholder="Tự động điền từ DMHH.MANOIBO"
                                            />
                                        </div>

                                        {/* Đơn vị tính - READ ONLY */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Đơn vị tính
                                            </label>
                                            <input
                                                type="text"
                                                value={currentDetail['DVT']}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                                                readOnly
                                                placeholder="Tự động điền từ DMHH.DONVITINH"
                                            />
                                        </div>

                                        {/* Số lượng */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    SL theo chứng từ
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentDetail['SL_THEO_CHUNG_TU']}
                                                    onChange={(e) => handleDetailInputChange('SL_THEO_CHUNG_TU', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                                    min="0"
                                                    step="1"
                                                    placeholder="0"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    SL chuyển thực tế <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={currentDetail['SL_XUAT_NHAP_THUC_TE']}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            const numValue = parseFloat(value);

                                                            if (value !== '' && numValue < 0) {
                                                                return;
                                                            }

                                                            const maxValue = parseFloat(currentDetail['TON_ORIGINAL']) || 0;
                                                            if (value !== '' && numValue > maxValue) {
                                                                return;
                                                            }

                                                            handleDetailInputChange('SL_XUAT_NHAP_THUC_TE', value);
                                                        }}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${(() => {
                                                            const value = parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) || 0;
                                                            if (value < 0) return 'border-red-300 focus:ring-red-500 focus:border-red-500';
                                                            if (value > (parseFloat(currentDetail['TON_ORIGINAL']) || 0)) {
                                                                return 'border-red-300 focus:ring-red-500 focus:border-red-500';
                                                            }
                                                            return 'border-gray-300 focus:ring-purple-500 focus:border-purple-500';
                                                        })()}`}
                                                        min="0"
                                                        max={currentDetail['TON_ORIGINAL'] || 999999}
                                                        step="0.01"
                                                        required
                                                        placeholder="Nhập số lượng"
                                                    />
                                                </div>

                                                <div className="mt-1">
                                                    <div className={`text-xs ${parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0)
                                                        ? 'text-red-600 font-medium'
                                                        : 'text-orange-600'}`}>
                                                        Tối đa có thể chuyển: {currentDetail['TON_ORIGINAL'] || 0} {currentDetail['DVT']}
                                                        {parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0) && (
                                                            <span className="block text-red-600 font-medium mt-1">
                                                                ⚠ Số lượng chuyển vượt quá tồn kho!
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) < 0 && (
                                                    <div className="text-xs text-red-600 font-medium mt-1">
                                                        ⚠ Số lượng không được âm!
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Ghi chú */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Ghi chú
                                            </label>
                                            <textarea
                                                value={currentDetail['GHI_CHU']}
                                                onChange={(e) => handleDetailInputChange('GHI_CHU', e.target.value)}
                                                rows="3"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                                placeholder="Lý do chuyển kho, ghi chú cho mục hàng hóa này..."
                                            />
                                        </div>

                                        {/* Component lịch sử phiếu */}
                                        <ProductHistoryView />
                                    </div>

                                    {/* Cột phải - Thông tin giá và tồn kho */}
                                    <div className="space-y-4">
                                        <h5 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2">
                                            Thông tin giá và tồn kho
                                        </h5>

                                        {/* Đơn giá chuyển */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Đơn giá chuyển kho (VNĐ) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={currentDetail['DON_GIA_XUAT_KHO']}
                                                onChange={(e) => handleDetailInputChange('DON_GIA_XUAT_KHO', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all"
                                                min="0"
                                                step="1000"
                                                required
                                                placeholder="Tự động tính từ lịch sử nhập xuất"
                                            />

                                            {currentDetail['TEN_HANG_HOA_NVL'] && productHistory.length > 0 && (
                                                <div className="mt-2 p-2 bg-purple-50 rounded border border-purple-200">
                                                    <div className="text-xs text-purple-700">
                                                        <div className="font-medium mb-1">Giá chuyển được tính tự động dựa trên:</div>
                                                        <div>• Lịch sử nhập xuất của hàng hóa này</div>
                                                        <div>• Giá xuất = Giá nhập (cùng giá trị)</div>
                                                        <div>• Đảm bảo giá trị hàng không thay đổi khi chuyển kho</div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Thành tiền */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Thành tiền (VNĐ)
                                            </label>
                                            <div className="bg-purple-50 border border-purple-200 rounded-lg px-3 py-3">
                                                <div className="text-2xl font-bold text-purple-600">
                                                    {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                </div>
                                                <div className="text-xs text-purple-500 mt-1">
                                                    Số lượng × Đơn giá chuyển
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin tồn kho */}
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                {/* Tồn kho ban đầu */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn kho hiện tại
                                                    </label>
                                                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3">
                                                        <div className="text-center">
                                                            <div className="text-lg font-bold text-gray-600">
                                                                {currentDetail['TON_ORIGINAL'] || 0}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                Tại {currentTransaction['KHO_XUAT']}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tồn kho sau chuyển */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn sau chuyển
                                                    </label>
                                                    <div className="bg-purple-50 border-purple-200 border rounded-lg px-3 py-3">
                                                        <div className="text-center">
                                                            <div className="text-lg font-bold text-purple-600">
                                                                {currentDetail['TON'] || 0}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                Còn lại tại kho xuất
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Giá trị tồn kho */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Giá trị tồn kho còn lại
                                                </label>
                                                <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-3">
                                                    <div className="text-center">
                                                        <div className="text-lg font-bold text-orange-600">
                                                            {formatCurrency(currentDetail['GIA'] || 0)}
                                                        </div>
                                                        <div className="text-xs text-orange-500 mt-1">
                                                            Tồn còn lại × Đơn giá chuyển
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Preview Card */}
                                        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                                            <h6 className="text-sm font-medium text-purple-800 mb-3 flex items-center">
                                                <Eye className="w-4 h-4 mr-2" />
                                                Tóm tắt chuyển kho
                                            </h6>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-purple-700">Hàng hóa:</span>
                                                    <span className="text-sm font-medium text-purple-800 text-right flex-1 ml-2">
                                                        {currentDetail['TEN_HANG_HOA_NVL'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-purple-700">Số lượng chuyển:</span>
                                                    <span className="text-sm font-medium text-purple-800">
                                                        {currentDetail['SL_XUAT_NHAP_THUC_TE'] || 0} {currentDetail['DVT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-purple-700">Từ kho:</span>
                                                    <span className="text-sm font-medium text-red-600">
                                                        {currentTransaction['KHO_XUAT'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-purple-700">Đến kho:</span>
                                                    <span className="text-sm font-medium text-green-600">
                                                        {currentTransaction['KHO_NHAP'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="border-t border-purple-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-base font-medium text-purple-700">Giá trị chuyển:</span>
                                                        <span className="text-lg font-bold text-purple-800">
                                                            {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer - Fixed */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                                    <div className="text-sm text-gray-600">
                                        {currentDetail['TEN_HANG_HOA_NVL'] && currentDetail['SL_XUAT_NHAP_THUC_TE'] &&
                                            currentDetail['DON_GIA_XUAT_KHO'] &&
                                            currentTransaction['KHO_XUAT'] && currentTransaction['KHO_NHAP'] &&
                                            currentTransaction['KHO_XUAT'] !== currentTransaction['KHO_NHAP'] ? (
                                            <span className="text-purple-600 font-medium">✓ Sẵn sàng để lưu</span>
                                        ) : (
                                            <span className="text-yellow-600 font-medium">⚠ Cần điền đầy đủ thông tin bắt buộc</span>
                                        )}
                                    </div>

                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => setShowAddDetailModal(false)}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleSaveDetail}
                                            disabled={!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE'] ||
                                                !currentDetail['DON_GIA_XUAT_KHO'] || !currentTransaction['KHO_XUAT'] ||
                                                !currentTransaction['KHO_NHAP'] || currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']}
                                            className={`px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE'] ||
                                                !currentDetail['DON_GIA_XUAT_KHO'] || !currentTransaction['KHO_XUAT'] ||
                                                !currentTransaction['KHO_NHAP'] || currentTransaction['KHO_XUAT'] === currentTransaction['KHO_NHAP']) ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            <Save className="h-4 w-4" />
                                            <span>{editingDetailIndex >= 0 ? 'Cập nhật' : 'Thêm'}</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail View Modal - Màu tím cho chuyển kho */}
            {showDetailModal && selectedTransactionDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowLeftRight className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết phiếu chuyển kho
                                            </h3>
                                            <div className="text-sm text-purple-100 flex items-center space-x-2">
                                                <span>{selectedTransactionDetail.transaction['SO_PHIEU_NHAP_XUAT']}</span>
                                                <span>•</span>
                                                <span>{formatDate(selectedTransactionDetail.transaction['NGAY_NHAP_XUAT_KHO'])}</span>
                                                <span>•</span>
                                                <span className="font-semibold text-white">
                                                    {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedTransactionDetail.transaction);
                                                }}
                                                className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors flex items-center space-x-2"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span className="hidden sm:inline">Chỉnh sửa</span>
                                            </button>
                                        )}
                                        <button
                                            onClick={handleCloseDetailModal}
                                            className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                        >
                                            <X className="h-5 w-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Body - Scrollable */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
                                    {/* Cột trái - Thông tin phiếu */}
                                    <div className="lg:col-span-1 space-y-4">
                                        {/* Thông tin cơ bản */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <FileText className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin phiếu chuyển
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Số phiếu:</span>
                                                    <span className="font-medium text-gray-900 font-mono">
                                                        {selectedTransactionDetail.transaction['SO_PHIEU_NHAP_XUAT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Ngày chuyển:</span>
                                                    <span className="font-medium text-gray-900">
                                                        {formatDate(selectedTransactionDetail.transaction['NGAY_NHAP_XUAT_KHO'])}
                                                    </span>
                                                </div>
                                                {selectedTransactionDetail.transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Chứng từ kèm:</span>
                                                        <span className="font-medium text-gray-900">
                                                            {selectedTransactionDetail.transaction['SO_CHUNG_TU_DI_KEM']}
                                                        </span>
                                                    </div>
                                                )}
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Nghiệp vụ:</span>
                                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-800 font-medium">
                                                        <ArrowLeftRight className="w-3 h-3 mr-1" />
                                                        {selectedTransactionDetail.transaction['NGHIEP_VU']}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin chuyển kho */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin chuyển kho
                                            </h4>
                                            <div className="space-y-3">
                                                <div className="bg-white rounded-lg p-3 border">
                                                    <div className="flex items-center justify-between">
                                                        <div className="text-center">
                                                            <div className="text-xs text-gray-500 mb-1">Kho xuất</div>
                                                            <div className="bg-red-100 text-red-800 px-3 py-2 rounded-lg font-medium">
                                                                {selectedTransactionDetail.transaction['KHO_XUAT']}
                                                            </div>
                                                        </div>
                                                        <ArrowRight className="w-6 h-6 text-purple-500 mx-4" />
                                                        <div className="text-center">
                                                            <div className="text-xs text-gray-500 mb-1">Kho nhập</div>
                                                            <div className="bg-green-100 text-green-800 px-3 py-2 rounded-lg font-medium">
                                                                {selectedTransactionDetail.transaction['KHO_NHAP']}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {(selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] ||
                                                    selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']) && (
                                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                                            {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] && (
                                                                <div>
                                                                    <span className="text-gray-500">Phụ trách xuất:</span>
                                                                    <div className="font-medium text-gray-900 mt-1">
                                                                        {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO']}
                                                                    </div>
                                                                </div>
                                                            )}
                                                            {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] && (
                                                                <div>
                                                                    <span className="text-gray-500">Phụ trách nhận:</span>
                                                                    <div className="font-medium text-gray-900 mt-1">
                                                                        {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                            </div>
                                        </div>

                                        {/* Tổng giá trị */}
                                        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                                            <h4 className="text-sm font-semibold text-purple-800 mb-3 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2" />
                                                Tổng giá trị chuyển
                                            </h4>
                                            <div className="text-center">
                                                <div className="text-3xl font-bold text-purple-600">
                                                    {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                                </div>
                                                <div className="text-sm text-purple-500 mt-1">
                                                    Từ {selectedTransactionDetail.details.filter(d => d['NGHIEP_VU'] === 'Xuất kho').length} mục hàng hóa
                                                </div>
                                            </div>
                                        </div>

                                        {/* Ghi chú */}
                                        {selectedTransactionDetail.transaction['GHI_CHU_DIEN_GIAI'] && (
                                            <div className="bg-gray-50 rounded-lg p-4">
                                                <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                    <FileText className="h-4 w-4 mr-2 text-gray-600" />
                                                    Ghi chú
                                                </h4>
                                                <div className="text-sm text-gray-700 bg-white p-3 rounded border">
                                                    {selectedTransactionDetail.transaction['GHI_CHU_DIEN_GIAI']}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Cột phải - Chi tiết hàng hóa */}
                                    <div className="lg:col-span-2">
                                        <div className="bg-gray-50 rounded-lg p-4 h-full flex flex-col">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                                                    <Package className="h-4 w-4 mr-2 text-purple-600" />
                                                    Chi tiết hàng hóa chuyển ({selectedTransactionDetail.details.filter(d => d['NGHIEP_VU'] === 'Xuất kho').length} mục)
                                                </h4>
                                            </div>

                                            <div className="flex-1 overflow-y-auto">
                                                <div className="space-y-3">
                                                    {selectedTransactionDetail.details.filter(d => d['NGHIEP_VU'] === 'Xuất kho').map((detail, index) => (
                                                        <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                            <div className="grid grid-cols-12 gap-4">
                                                                {/* Thông tin hàng hóa */}
                                                                <div className="col-span-12 md:col-span-5">
                                                                    <div className="flex items-start space-x-3">
                                                                        <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                            <ArrowLeftRight className="w-5 h-5 text-purple-600" />
                                                                        </div>
                                                                        <div className="flex-1 min-w-0">
                                                                            <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                                {detail['TEN_HANG_HOA_NVL']}
                                                                            </h5>
                                                                            <p className="text-xs text-gray-500 font-mono mt-1">
                                                                                {detail['MA_HANG_HOA_NVL']}
                                                                            </p>
                                                                            <div className="flex items-center space-x-2 mt-2">
                                                                                <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">
                                                                                    <Weight className="w-3 h-3 mr-1" />
                                                                                    {detail['DVT']}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Số lượng chuyển */}
                                                                <div className="col-span-12 md:col-span-2">
                                                                    <label className="block text-xs text-gray-500 mb-1">Số lượng chuyển</label>
                                                                    <div className="bg-purple-50 border border-purple-200 rounded px-2 py-2">
                                                                        <div className="text-sm font-semibold text-purple-600 text-center">
                                                                            {detail['SL_XUAT_NHAP_THUC_TE']}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Đơn giá chuyển */}
                                                                <div className="col-span-12 md:col-span-2">
                                                                    <label className="block text-xs text-gray-500 mb-1">Đơn giá chuyển</label>
                                                                    <div className="text-sm font-medium text-gray-900 text-center px-2 py-2">
                                                                        {formatCurrency(detail['DON_GIA_XUAT_KHO'])}
                                                                    </div>
                                                                </div>

                                                                {/* Thành tiền */}
                                                                <div className="col-span-12 md:col-span-3">
                                                                    <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                    <div className="bg-purple-50 border border-purple-200 rounded px-2 py-2">
                                                                        <div className="text-sm font-bold text-purple-600 text-center">
                                                                            {formatCurrency(detail['THANH_TIEN'])}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Thông tin tồn kho và ghi chú */}
                                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                                <div className="grid grid-cols-3 gap-3 text-xs">
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">Tồn còn lại</div>
                                                                        <div className="font-medium text-gray-900">
                                                                            {detail['TON']} {detail['DVT']}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">Giá tồn còn lại</div>
                                                                        <div className="font-medium text-orange-600">
                                                                            {formatCurrency(detail['GIA'])}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">Chuyển từ</div>
                                                                        <div className="font-medium text-red-600">
                                                                            {detail['KHO_XUAT']}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                                {detail['GHI_CHU'] && (
                                                                    <div className="mt-2 pt-2 border-t border-gray-100">
                                                                        <div className="text-xs text-gray-500">
                                                                            <span className="font-medium">Ghi chú:</span> {detail['GHI_CHU']}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {selectedTransactionDetail.details.filter(d => d['NGHIEP_VU'] === 'Xuất kho').length === 0 && (
                                                    <div className="flex items-center justify-center py-12">
                                                        <div className="text-center text-gray-500">
                                                            <ArrowLeftRight className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Không có chi tiết</h3>
                                                            <p className="text-sm">Phiếu chuyển kho này chưa có hàng hóa nào.</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
                                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                                        <span className="flex items-center">
                                            <Calendar className="w-4 h-4 mr-1" />
                                            {formatDate(selectedTransactionDetail.transaction['NGAY_NHAP_XUAT_KHO'])}
                                        </span>
                                        <span className="flex items-center">
                                            <Package className="w-4 h-4 mr-1" />
                                            {selectedTransactionDetail.details.filter(d => d['NGHIEP_VU'] === 'Xuất kho').length} mục hàng
                                        </span>
                                        <span className="flex items-center font-semibold text-purple-600">
                                            <DollarSign className="w-4 h-4 mr-1" />
                                            {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                        </span>
                                    </div>

                                    <div className="flex space-x-2">
                                        <button
                                            onClick={() => {
                                                // Logic in phiếu có thể thêm sau
                                                toast.info('Chức năng in phiếu sẽ được bổ sung');
                                            }}
                                            className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors text-sm"
                                        >
                                            <Printer className="w-4 h-4 mr-2" />
                                            In phiếu
                                        </button>
                                        <button
                                            onClick={handleCloseDetailModal}
                                            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors text-sm font-medium"
                                        >
                                            Đóng
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal - Màu tím cho chuyển kho */}
            {showDeleteConfirmation && transactionToDelete && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-red-600 to-red-700 px-4 py-3">
                                <div className="flex items-center">
                                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 mr-3">
                                        <AlertTriangle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">Xác nhận xóa phiếu chuyển kho</h3>
                                        <p className="text-sm text-red-100">Thao tác này không thể hoàn tác</p>
                                    </div>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6">
                                <div className="mb-4">
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                                        <div className="flex items-start">
                                            <AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 mr-3 flex-shrink-0" />
                                            <div className="flex-1">
                                                <h4 className="text-sm font-medium text-red-800 mb-2">
                                                    Bạn có chắc chắn muốn xóa phiếu chuyển kho này?
                                                </h4>
                                                <div className="text-sm text-red-700 space-y-1">
                                                    <p>• Số phiếu: <span className="font-mono font-semibold">{transactionToDelete['SO_PHIEU_NHAP_XUAT']}</span></p>
                                                    <p>• Ngày chuyển: <span className="font-semibold">{formatDate(transactionToDelete['NGAY_NHAP_XUAT_KHO'])}</span></p>
                                                    <p>• Chuyển từ: <span className="font-semibold text-red-600">{transactionToDelete['KHO_XUAT']}</span> → <span className="font-semibold text-green-600">{transactionToDelete['KHO_NHAP']}</span></p>
                                                    <p>• Giá trị: <span className="font-bold">{formatCurrency(transactionToDelete['TONG_TIEN'])}</span></p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                    <div className="flex items-start">
                                        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3 flex-shrink-0" />
                                        <div className="text-sm text-yellow-700">
                                            <p className="font-medium mb-2">Khi xóa phiếu chuyển kho, hệ thống sẽ:</p>
                                            <ul className="list-disc list-inside space-y-1 ml-2">
                                                <li>Hoàn nguyên số lượng tồn kho tại kho xuất</li>
                                                <li>Xóa tất cả chi tiết hàng hóa trong phiếu</li>
                                                <li>Xóa vĩnh viễn phiếu chuyển kho này</li>
                                                <li>Không thể khôi phục sau khi đã xóa</li>
                                            </ul>
                                        </div>
                                    </div>
                                </div>

                                {/* Summary của chi tiết sẽ bị xóa */}
                                {(() => {
                                    const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transactionToDelete['SO_PHIEU_NHAP_XUAT'] && d['NGHIEP_VU'] === 'Xuất kho');
                                    if (details.length > 0) {
                                        return (
                                            <div className="mt-4 bg-purple-50 border border-purple-200 rounded-lg p-4">
                                                <h5 className="text-sm font-medium text-purple-800 mb-2 flex items-center">
                                                    <Package className="w-4 h-4 mr-1" />
                                                    {details.length} mục hàng hóa sẽ bị xóa:
                                                </h5>
                                                <div className="space-y-1">
                                                    {details.slice(0, 3).map((detail, index) => (
                                                        <div key={index} className="text-xs text-purple-700 flex justify-between">
                                                            <span>{detail['TEN_HANG_HOA_NVL']}</span>
                                                            <span className="font-mono">SL: {detail['SL_XUAT_NHAP_THUC_TE']} {detail['DVT']}</span>
                                                        </div>
                                                    ))}
                                                    {details.length > 3 && (
                                                        <div className="text-xs text-purple-600 italic">
                                                            +{details.length - 3} mục khác...
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    }
                                    return null;
                                })()}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
                                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 justify-end">
                                    <button
                                        onClick={handleCloseDeleteConfirmation}
                                        disabled={isDeleting}
                                        className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        Hủy bỏ
                                    </button>
                                    <button
                                        onClick={handleDeleteTransaction}
                                        disabled={isDeleting}
                                        className="w-full sm:w-auto px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-medium flex items-center justify-center space-x-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                        {isDeleting ? (
                                            <>
                                                <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                <span>Đang xóa...</span>
                                            </>
                                        ) : (
                                            <>
                                                <Trash className="h-4 w-4" />
                                                <span>Xác nhận xóa</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Toast Container */}
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
                toastClassName="text-sm"
                bodyClassName="text-sm"
                style={{ fontSize: '14px' }}
            />
        </div>
    );
};

export default ChuyenKho;