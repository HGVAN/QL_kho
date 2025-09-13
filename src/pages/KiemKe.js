import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    Box, Layers, Calendar, Eye, DollarSign, Warehouse, AlertTriangle,
    ArrowUpDown, FileText, Save, Copy, Printer, Building, User,
    MapPin, ClipboardCheck, Users, TrendingUp, TrendingDown,
    Activity, RefreshCw
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const KiemKeTonKho = () => {
    // State Management
    const navigate = useNavigate();

    // Bảng cha và con
    const [inventoryChecks, setInventoryChecks] = useState([]); // KIEMKE
    const [inventoryDetails, setInventoryDetails] = useState([]); // KIEMKE_CHITIET
    const [products, setProducts] = useState([]); // DMHH
    const [warehouses, setWarehouses] = useState([]); // KHAIBAOKHO
    const [employees, setEmployees] = useState([]); // DSNV
    const [stockData, setStockData] = useState([]); // TON_KHO
    const [transactions, setTransactions] = useState([]); // NHAPXUATKHO

    // Current inventory check state
    const [currentInventoryCheck, setCurrentInventoryCheck] = useState({
        'ID': '',
        'THOI_GIAN_KIEM_KE': '',
        'KHO_KIEM_KE': '',
        'NGAY_KIEM_KE': '',
        'SO_PHIEU_KIEM_KE': '',
        'NGUOI_KIEM_KE': '',
        'PHONGBAN': '',
        'VITRI': ''
    });

    // Current inventory details
    const [currentInventoryDetails, setCurrentInventoryDetails] = useState([]);
    const [currentDetail, setCurrentDetail] = useState({
        'ID': '',
        'SO_PHIEU_KIEM_KE': '',
        'KHO_KIEM_KE': '',
        'NGAY_KIEM_KE': '',
        'TENHANGHOA_VT': '',
        'MANOIBO': '',
        'DONVITINH': '',
        'DON_GIA': '',
        'SO_LUONG_THEO_SO_SACH': '',
        'SO_LUONG_THEO_KIEM_KE': '',
        'CHENH_LECH': '',
        'NGUYEM_NHAN': '',
        'XU_LY_CHENH_LECH': '',
        'PHAN_LOAI': 'Còn tốt'
    });

    // Search states for dropdowns
    const [searchKho, setSearchKho] = useState('');
    const [showKhoDropdown, setShowKhoDropdown] = useState(false);
    const [searchNguoiKiemKe, setSearchNguoiKiemKe] = useState('');
    const [showNguoiKiemKeDropdown, setShowNguoiKiemKeDropdown] = useState(false);
    const [showProductCatalog, setShowProductCatalog] = useState(false);
    const [selectedCatalogProducts, setSelectedCatalogProducts] = useState([]);

    // Process discrepancy states
    const [showProcessModal, setShowProcessModal] = useState(false);
    const [selectedCheckForProcess, setSelectedCheckForProcess] = useState(null);
    const [isProcessing, setIsProcessing] = useState(false);

    // Modal and UI states
    const [showModal, setShowModal] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [showAddDetailModal, setShowAddDetailModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [inventoryCheckToDelete, setInventoryCheckToDelete] = useState(null);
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
    const [selectedInventoryDetail, setSelectedInventoryDetail] = useState(null);
    const [editingDetailIndex, setEditingDetailIndex] = useState(-1);

    // Refs for dropdowns
    const khoRef = useRef(null);
    const nguoiKiemKeRef = useRef(null);

    // Catalog filters
    const [catalogFilters, setCatalogFilters] = useState({
        phanLoai: '',
        phanNhom: '',
        sortBy: 'name'
    });

    // Fetch data functions
    const fetchInventoryChecks = async () => {
        try {
            const response = await authUtils.apiRequestKHO('KIEMKE', 'Find', {});
            setInventoryChecks(response || []);
        } catch (error) {
            console.error('Error fetching inventory checks:', error);
            toast.error('Lỗi khi tải danh sách phiếu kiểm kê');
        }
    };

    const fetchInventoryDetails = async () => {
        try {
            const response = await authUtils.apiRequestKHO('KIEMKE_CHITIET', 'Find', {});
            setInventoryDetails(response || []);
        } catch (error) {
            console.error('Error fetching inventory details:', error);
            toast.error('Lỗi khi tải chi tiết phiếu kiểm kê');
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

    const fetchStockData = async () => {
        try {
            const response = await authUtils.apiRequest('TON_KHO', 'Find', {});
            setStockData(response || []);
        } catch (error) {
            console.error('Error fetching stock data:', error);
            toast.error('Lỗi khi tải dữ liệu tồn kho');
        }
    };

    const fetchTransactions = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO', 'Find', {});
            setTransactions(response || []);
        } catch (error) {
            console.error('Error fetching transactions:', error);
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
        fetchInventoryChecks();
        fetchInventoryDetails();
        fetchProducts();
        fetchWarehouses();
        fetchEmployees();
        fetchStockData();
        fetchTransactions();
    }, []);

    // Handle click outside dropdowns
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (khoRef.current && !khoRef.current.contains(event.target)) {
                setShowKhoDropdown(false);
            }
            if (nguoiKiemKeRef.current && !nguoiKiemKeRef.current.contains(event.target)) {
                setShowNguoiKiemKeDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Generate inventory check number
    const generateInventoryCheckNumber = (date) => {
        if (!date) return '';

        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        const existingChecks = inventoryChecks.filter(check =>
            check['SO_PHIEU_KIEM_KE']?.startsWith('KK-')
        );

        let maxSequence = 0;
        existingChecks.forEach(check => {
            const soPhieu = check['SO_PHIEU_KIEM_KE'] || '';
            const match = soPhieu.match(/^KK-(\d{6})-(\d+)$/);
            if (match) {
                const sequence = parseInt(match[2]) || 0;
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `KK-${dateFormat}-${nextSequence}`;
    };

    // Generate transaction numbers
    const generateImportTransactionNumber = (date) => {
        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        const nhapTamTransactions = transactions.filter(t =>
            t['SO_PHIEU_NHAP_XUAT']?.startsWith('NT-')
        );

        let maxSequence = 0;
        nhapTamTransactions.forEach(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            const match = soPhieu.match(/^NT-(\d{6})-(\d+)$/);
            if (match) {
                const sequence = parseInt(match[2]) || 0;
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `NT-${dateFormat}-${nextSequence}`;
    };

    const generateExportTransactionNumber = (date) => {
        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        const exportTransactions = transactions.filter(t =>
            t['SO_PHIEU_NHAP_XUAT']?.startsWith('XT-')
        );

        let maxSequence = 0;
        exportTransactions.forEach(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            const match = soPhieu.match(/^XT-(\d{6})-(\d+)$/);
            if (match) {
                const sequence = parseInt(match[2]) || 0;
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `XT-${dateFormat}-${nextSequence}`;
    };

    // Process discrepancy functions
    const handleOpenProcessModal = (inventoryCheck) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xử lý chênh lệch!');
            return;
        }

        const details = inventoryDetails.filter(d => d['SO_PHIEU_KIEM_KE'] === inventoryCheck['SO_PHIEU_KIEM_KE']);

        const hasDiscrepancy = details.some(d => Math.abs(parseFloat(d['CHENH_LECH']) || 0) > 0);

        if (!hasDiscrepancy) {
            toast.info('Phiếu kiểm kê này không có chênh lệch cần xử lý');
            return;
        }

        setSelectedCheckForProcess({
            inventoryCheck,
            details
        });
        setShowProcessModal(true);
    };

    const handleProcessDiscrepancy = async () => {
        if (!selectedCheckForProcess || isProcessing) return;

        try {
            setIsProcessing(true);

            const { inventoryCheck, details } = selectedCheckForProcess;

            const positiveDetails = details.filter(d => parseFloat(d['CHENH_LECH']) > 0); // Thừa - tạo phiếu NHẬP
            const negativeDetails = details.filter(d => parseFloat(d['CHENH_LECH']) < 0); // Thiếu - tạo phiếu XUẤT

            const today = new Date().toISOString().split('T')[0];
            const currentTime = new Date().toTimeString().split(' ')[0];

            // Xử lý phần thừa - tạo phiếu NHẬP để cập nhật tồn kho
            if (positiveDetails.length > 0) {
                await createImportAdjustmentTransaction(positiveDetails, inventoryCheck, today, currentTime);
            }

            // Xử lý phần thiếu - tạo phiếu XUẤT để giảm tồn kho
            if (negativeDetails.length > 0) {
                await createExportAdjustmentTransaction(negativeDetails, inventoryCheck, today, currentTime);
            }

            await updateInventoryCheckStatus(inventoryCheck['SO_PHIEU_KIEM_KE']);

            toast.success('Xử lý chênh lệch thành công!');

            await fetchInventoryChecks();
            await fetchInventoryDetails();
            await fetchTransactions();
            setShowProcessModal(false);
            setSelectedCheckForProcess(null);

        } catch (error) {
            console.error('Error processing discrepancy:', error);
            toast.error('Có lỗi xảy ra khi xử lý chênh lệch: ' + (error.message || ''));
        } finally {
            setIsProcessing(false);
        }
    };

    const createExportAdjustmentTransaction = async (negativeDetails, inventoryCheck, date, time) => {
        const exportTransactionNumber = generateExportTransactionNumber(date);

        const totalAmount = negativeDetails.reduce((sum, detail) => {
            const quantity = Math.abs(parseFloat(detail['CHENH_LECH']) || 0);
            const price = parseFloat(detail['DON_GIA']) || 0;
            return sum + (quantity * price);
        }, 0);

        const exportTransactionData = {
            'SO_PHIEU_NHAP_XUAT': exportTransactionNumber,
            'NGHIEP_VU': 'Xuất điều chỉnh',
            'NGAY_NHAP_XUAT_KHO': date,
            'SO_CHUNG_TU_DI_KEM': inventoryCheck['SO_PHIEU_KIEM_KE'],
            'MA_CONG_TRINH': '',
            'GHI_CHU_DIEN_GIAI': `Xuất điều chỉnh hàng thiếu từ phiếu kiểm kê ${inventoryCheck['SO_PHIEU_KIEM_KE']}`,
            'DIEN_GIAI': `Xuất điều chỉnh tồn kho (${inventoryCheck['SO_PHIEU_KIEM_KE']})`,
            'NCC_KHACH_HANG': '',
            'KHO_XUAT': inventoryCheck['KHO_KIEM_KE'],
            'KHO_NHAP': '',
            'TONG_TIEN': totalAmount,
            'PHU_TRACH_NHAP_XUAT_KHO': inventoryCheck['NGUOI_KIEM_KE'],
            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
        };

        await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
            "Rows": [exportTransactionData]
        });

        const exportDetails = negativeDetails.map((detail, index) => {
            const quantity = Math.abs(parseFloat(detail['CHENH_LECH']) || 0); // Số lượng thiếu
            const priceExport = parseFloat(detail['DON_GIA']) || 0;
            const amount = quantity * priceExport;

            // Tồn kho sau xuất = tồn kho sổ sách - số lượng thiếu = số kiểm kê thực tế
            const tonSoSach = parseFloat(detail['SO_LUONG_THEO_SO_SACH']) || 0;
            const newTon = tonSoSach - quantity; // Bằng với số kiểm kê thực tế
            const newGia = newTon * priceExport;

            return {
                'ID': `${exportTransactionNumber}_${index + 1}`,
                'SO_PHIEU_NHAP_XUAT': exportTransactionNumber,
                'NGHIEP_VU': 'Xuất điều chỉnh',
                'KHO_XUAT': inventoryCheck['KHO_KIEM_KE'],
                'KHO_NHAP': '',
                'NGAY_NHAP_XUAT_KHO': date,
                'MA_HANG_HOA_NVL': detail['MANOIBO'],
                'TEN_HANG_HOA_NVL': detail['TENHANGHOA_VT'],
                'DVT': detail['DONVITINH'],
                'SL_THEO_CHUNG_TU': quantity,
                'SL_XUAT_NHAP_THUC_TE': quantity,
                'DON_GIA_NHAP_KHO': 0,
                'DON_GIA_XUAT_KHO': priceExport,
                'THANH_TIEN': amount,
                'TON': newTon, // Tồn kho mới = số kiểm kê thực tế
                'GIA': newGia,
                'GHI_CHU': `Điều chỉnh giảm ${quantity} để khớp với kiểm kê thực tế`
            };
        });

        await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
            "Rows": exportDetails
        });
    };

    const createImportAdjustmentTransaction = async (positiveDetails, inventoryCheck, date, time) => {
        const importTransactionNumber = generateImportTransactionNumber(date);

        const totalAmount = positiveDetails.reduce((sum, detail) => {
            const quantity = Math.abs(parseFloat(detail['CHENH_LECH']) || 0);
            const price = parseFloat(detail['DON_GIA']) || 0;
            return sum + (quantity * price);
        }, 0);

        const importTransactionData = {
            'SO_PHIEU_NHAP_XUAT': importTransactionNumber,
            'NGHIEP_VU': 'Nhập điều chỉnh',
            'NGAY_NHAP_XUAT_KHO': date,
            'SO_CHUNG_TU_DI_KEM': inventoryCheck['SO_PHIEU_KIEM_KE'],
            'MA_CONG_TRINH': '',
            'GHI_CHU_DIEN_GIAI': `Nhập điều chỉnh hàng thừa từ phiếu kiểm kê ${inventoryCheck['SO_PHIEU_KIEM_KE']}`,
            'DIEN_GIAI': `Nhập điều chỉnh tồn kho (${inventoryCheck['SO_PHIEU_KIEM_KE']})`,
            'NCC_KHACH_HANG': '',
            'KHO_XUAT': '',
            'KHO_NHAP': inventoryCheck['KHO_KIEM_KE'],
            'TONG_TIEN': totalAmount,
            'PHU_TRACH_NHAP_XUAT_KHO': inventoryCheck['NGUOI_KIEM_KE'],
            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
        };

        await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
            "Rows": [importTransactionData]
        });

        const importDetails = positiveDetails.map((detail, index) => {
            const quantity = Math.abs(parseFloat(detail['CHENH_LECH']) || 0); // Số lượng thừa
            const priceImport = parseFloat(detail['DON_GIA']) || 0;
            const amount = quantity * priceImport;

            // Tồn kho sau nhập = tồn kho sổ sách + số lượng thừa = số kiểm kê thực tế
            const tonSoSach = parseFloat(detail['SO_LUONG_THEO_SO_SACH']) || 0;
            const newTon = tonSoSach + quantity; // Bằng với số kiểm kê thực tế
            const newGia = newTon * priceImport;

            return {
                'ID': `${importTransactionNumber}_${index + 1}`,
                'SO_PHIEU_NHAP_XUAT': importTransactionNumber,
                'NGHIEP_VU': 'Nhập điều chỉnh',
                'KHO_XUAT': '',
                'KHO_NHAP': inventoryCheck['KHO_KIEM_KE'],
                'NGAY_NHAP_XUAT_KHO': date,
                'MA_HANG_HOA_NVL': detail['MANOIBO'],
                'TEN_HANG_HOA_NVL': detail['TENHANGHOA_VT'],
                'DVT': detail['DONVITINH'],
                'SL_THEO_CHUNG_TU': quantity,
                'SL_XUAT_NHAP_THUC_TE': quantity,
                'DON_GIA_NHAP_KHO': priceImport,
                'DON_GIA_XUAT_KHO': 0,
                'THANH_TIEN': amount,
                'TON': newTon, // Tồn kho mới = số kiểm kê thực tế
                'GIA': newGia,
                'GHI_CHU': `Điều chỉnh tăng ${quantity} để khớp với kiểm kê thực tế`
            };
        });

        await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
            "Rows": importDetails
        });
    };

    const updateInventoryCheckStatus = async (checkNumber) => {
        const inventoryCheck = inventoryChecks.find(c => c['SO_PHIEU_KIEM_KE'] === checkNumber);
        if (inventoryCheck) {
            await authUtils.apiRequestKHO('KIEMKE', 'Edit', {
                "Rows": [{
                    ...inventoryCheck,
                    'TRANG_THAI': 'Đã xử lý'
                }]
            });
        }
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

    // Get stock quantity by warehouse and product
    const getStockByWarehouse = (manoibo, warehouseName) => {
        if (!manoibo || !warehouseName) return 0;

        const warehouse = warehouses.find(w => w['TENKHO'] === warehouseName);
        const makho = warehouse?.['MAKHO'];

        if (!makho) return 0;

        const stockRecord = stockData.find(s =>
            s['MANOIBO'] === manoibo && s['MAKHO'] === makho
        );
        return parseFloat(stockRecord?.['TON']) || 0;
    };

    // Get products with stock in selected warehouse
    const getProductsWithStock = (warehouseName) => {
        if (!warehouseName) return [];

        return products.filter(product => {
            const stock = getStockByWarehouse(product['MANOIBO'], warehouseName);
            return stock > 0;
        }).map(product => ({
            ...product,
            STOCK_QUANTITY: getStockByWarehouse(product['MANOIBO'], warehouseName)
        }));
    };

    // Modal handlers
    const handleOpenModal = (inventoryCheck = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (inventoryCheck) {
            setIsEditMode(true);
            setCurrentInventoryCheck({
                'ID': inventoryCheck['ID'] || '',
                'THOI_GIAN_KIEM_KE': inventoryCheck['THOI_GIAN_KIEM_KE'] || '',
                'KHO_KIEM_KE': inventoryCheck['KHO_KIEM_KE'] || '',
                'NGAY_KIEM_KE': inventoryCheck['NGAY_KIEM_KE'] || '',
                'SO_PHIEU_KIEM_KE': inventoryCheck['SO_PHIEU_KIEM_KE'] || '',
                'NGUOI_KIEM_KE': inventoryCheck['NGUOI_KIEM_KE'] || '',
                'PHONGBAN': inventoryCheck['PHONGBAN'] || '',
                'VITRI': inventoryCheck['VITRI'] || ''
            });

            setSearchKho(inventoryCheck['KHO_KIEM_KE'] || '');
            setSearchNguoiKiemKe(inventoryCheck['NGUOI_KIEM_KE'] || '');

            const details = inventoryDetails.filter(d =>
                d['SO_PHIEU_KIEM_KE'] === inventoryCheck['SO_PHIEU_KIEM_KE']
            );
            setCurrentInventoryDetails(details);
        } else {
            setIsEditMode(false);
            const today = new Date();
            const todayString = today.toISOString().split('T')[0];
            const timeString = today.toTimeString().split(' ')[0];

            setCurrentInventoryCheck({
                'ID': '',
                'THOI_GIAN_KIEM_KE': timeString,
                'KHO_KIEM_KE': '',
                'NGAY_KIEM_KE': todayString,
                'SO_PHIEU_KIEM_KE': generateInventoryCheckNumber(todayString),
                'NGUOI_KIEM_KE': '',
                'PHONGBAN': '',
                'VITRI': ''
            });

            setCurrentInventoryDetails([]);
            setSearchKho('');
            setSearchNguoiKiemKe('');
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentInventoryDetails([]);
        setShowKhoDropdown(false);
        setShowNguoiKiemKeDropdown(false);
        setSearchKho('');
        setSearchNguoiKiemKe('');
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentInventoryCheck(prev => {
            const updated = { ...prev, [field]: value };

            if (field === 'NGAY_KIEM_KE' && value && !isEditMode) {
                updated['SO_PHIEU_KIEM_KE'] = generateInventoryCheckNumber(value);
            }

            return updated;
        });
    };

    const handleWarehouseSelect = (warehouse) => {
        setCurrentInventoryCheck(prev => ({
            ...prev,
            'KHO_KIEM_KE': warehouse['TENKHO']
        }));
        setSearchKho(warehouse['TENKHO']);
        setShowKhoDropdown(false);

        setCurrentInventoryDetails([]);
    };

    const handleEmployeeSelect = (employee) => {
        setCurrentInventoryCheck(prev => ({
            ...prev,
            'NGUOI_KIEM_KE': employee['HOVATEN'],
            'PHONGBAN': employee['PHONGBAN'] || '',
            'VITRI': employee['VITRI'] || ''
        }));
        setSearchNguoiKiemKe(employee['HOVATEN']);
        setShowNguoiKiemKeDropdown(false);
    };

    // Detail management
    const handleAddDetail = () => {
        if (!currentInventoryCheck['KHO_KIEM_KE']) {
            toast.error('Vui lòng chọn kho kiểm kê trước!');
            return;
        }
        setShowProductCatalog(true);
    };

    const handleToggleCatalogProduct = (product) => {
        setSelectedCatalogProducts(prev => {
            const isSelected = prev.some(p => p['MANOIBO'] === product['MANOIBO']);
            if (isSelected) {
                return prev.filter(p => p['MANOIBO'] !== product['MANOIBO']);
            } else {
                return [...prev, product];
            }
        });
    };

    const handleAddSelectedProducts = () => {
        const warehouseName = currentInventoryCheck['KHO_KIEM_KE'];

        const newDetails = selectedCatalogProducts.map((product, index) => {
            const stockQuantity = getStockByWarehouse(product['MANOIBO'], warehouseName);

            return {
                'ID': `${currentInventoryCheck['SO_PHIEU_KIEM_KE']}_${currentInventoryDetails.length + index + 1}`,
                'SO_PHIEU_KIEM_KE': currentInventoryCheck['SO_PHIEU_KIEM_KE'],
                'TENHANGHOA_VT': product['TENHANGHOA_VT'],
                'MANOIBO': product['MANOIBO'],
                'DONVITINH': product['DONVITINH'] || '',
                'DON_GIA': product['GIANHAP'] || '',
                'SO_LUONG_THEO_SO_SACH': stockQuantity,
                'SO_LUONG_THEO_KIEM_KE': '',
                'CHENH_LECH': '',
                'NGUYEM_NHAN': '',
                'XU_LY_CHENH_LECH': '',
                'PHAN_LOAI': 'Còn tốt'
            };
        });

        setCurrentInventoryDetails(prev => [...prev, ...newDetails]);
        setShowProductCatalog(false);
        setSelectedCatalogProducts([]);
        toast.success(`Đã thêm ${newDetails.length} hàng hóa vào phiếu kiểm kê!`);
    };

    const handleEditDetail = (index) => {
        const detail = currentInventoryDetails[index];
        setCurrentDetail(detail);
        setEditingDetailIndex(index);
        setShowAddDetailModal(true);
    };

    const handleDeleteDetail = (index) => {
        const updatedDetails = currentInventoryDetails.filter((_, i) => i !== index);
        setCurrentInventoryDetails(updatedDetails);
    };

    const handleDetailInputChange = (field, value) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, [field]: value };

            if (field === 'SO_LUONG_THEO_KIEM_KE') {
                const soSach = parseFloat(updated['SO_LUONG_THEO_SO_SACH']) || 0;
                const soKiemKe = parseFloat(value) || 0;
                const chenhLech = soKiemKe - soSach;

                updated['CHENH_LECH'] = chenhLech;
                updated['XU_LY_CHENH_LECH'] = chenhLech;
            }

            return updated;
        });
    };

    const handleSaveDetail = () => {
        if (!currentDetail['SO_LUONG_THEO_KIEM_KE']) {
            toast.error('Vui lòng nhập số lượng kiểm kê');
            return;
        }

        let updatedDetails;
        if (editingDetailIndex >= 0) {
            updatedDetails = [...currentInventoryDetails];
            updatedDetails[editingDetailIndex] = currentDetail;
        } else {
            updatedDetails = [...currentInventoryDetails, currentDetail];
        }

        setCurrentInventoryDetails(updatedDetails);
        setShowAddDetailModal(false);
        setEditingDetailIndex(-1);
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_KIEM_KE': '',
            'TENHANGHOA_VT': '',
            'MANOIBO': '',
            'DONVITINH': '',
            'DON_GIA': '',
            'SO_LUONG_THEO_SO_SACH': '',
            'SO_LUONG_THEO_KIEM_KE': '',
            'CHENH_LECH': '',
            'NGUYEM_NHAN': '',
            'XU_LY_CHENH_LECH': '',
            'PHAN_LOAI': 'Còn tốt'
        });
    };

    // Direct edit in main view
    const handleDirectEdit = (index, field, value) => {
        setCurrentInventoryDetails(prev => {
            const updated = [...prev];
            const detail = { ...updated[index] };

            detail[field] = value;

            if (field === 'SO_LUONG_THEO_KIEM_KE') {
                const soSach = parseFloat(detail['SO_LUONG_THEO_SO_SACH']) || 0;
                const soKiemKe = parseFloat(value) || 0;
                const chenhLech = soKiemKe - soSach;

                detail['CHENH_LECH'] = chenhLech;
                detail['XU_LY_CHENH_LECH'] = chenhLech;
            }

            updated[index] = detail;
            return updated;
        });
    };

    // Validation
    const validateInventoryCheck = (inventoryCheck, details) => {
        const errors = [];

        if (!inventoryCheck['NGAY_KIEM_KE']) errors.push('Ngày kiểm kê không được để trống');
        if (!inventoryCheck['SO_PHIEU_KIEM_KE']) errors.push('Số phiếu không được để trống');
        if (!inventoryCheck['KHO_KIEM_KE']) errors.push('Kho kiểm kê là bắt buộc');
        if (!inventoryCheck['NGUOI_KIEM_KE']) errors.push('Người kiểm kê là bắt buộc');
        if (details.length === 0) errors.push('Phải có ít nhất một chi tiết hàng hóa');

        return errors;
    };

    // Save inventory check
    const handleSaveInventoryCheck = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateInventoryCheck(currentInventoryCheck, currentInventoryDetails);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            const inventoryCheckData = {
                'ID': currentInventoryCheck['SO_PHIEU_KIEM_KE'],
                'THOI_GIAN_KIEM_KE': currentInventoryCheck['THOI_GIAN_KIEM_KE'],
                'KHO_KIEM_KE': currentInventoryCheck['KHO_KIEM_KE'],
                'NGAY_KIEM_KE': currentInventoryCheck['NGAY_KIEM_KE'],
                'SO_PHIEU_KIEM_KE': currentInventoryCheck['SO_PHIEU_KIEM_KE'],
                'NGUOI_KIEM_KE': currentInventoryCheck['NGUOI_KIEM_KE'],
                'PHONGBAN': currentInventoryCheck['PHONGBAN'],
                'VITRI': currentInventoryCheck['VITRI']
            };

            if (isEditMode) {
                const oldDetails = inventoryDetails.filter(d =>
                    d['SO_PHIEU_KIEM_KE'] === currentInventoryCheck['SO_PHIEU_KIEM_KE']
                );

                await authUtils.apiRequestKHO('KIEMKE', 'Edit', {
                    "Rows": [{ ...inventoryCheckData, 'ID': currentInventoryCheck['ID'] }]
                });

                if (oldDetails.length > 0) {
                    await authUtils.apiRequestKHO('KIEMKE_CHITIET', 'Delete', {
                        "Rows": oldDetails.map(d => ({ "ID": d['ID'] }))
                    });
                }

                if (currentInventoryDetails.length > 0) {
                    const detailsToAdd = currentInventoryDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_KIEM_KE': detail['SO_PHIEU_KIEM_KE'],
                        'KHO_KIEM_KE': currentInventoryCheck['KHO_KIEM_KE'],
                        'NGAY_KIEM_KE': currentInventoryCheck['NGAY_KIEM_KE'],
                        'TENHANGHOA_VT': detail['TENHANGHOA_VT'],
                        'MANOIBO': detail['MANOIBO'],
                        'DONVITINH': detail['DONVITINH'],
                        'DON_GIA': parseFloat(detail['DON_GIA']) || 0,
                        'SO_LUONG_THEO_SO_SACH': parseFloat(detail['SO_LUONG_THEO_SO_SACH']) || 0,
                        'SO_LUONG_THEO_KIEM_KE': parseFloat(detail['SO_LUONG_THEO_KIEM_KE']) || 0,
                        'CHENH_LECH': parseFloat(detail['CHENH_LECH']) || 0,
                        'NGUYEM_NHAN': detail['NGUYEM_NHAN'] || '',
                        'XU_LY_CHENH_LECH': parseFloat(detail['XU_LY_CHENH_LECH']) || 0,
                        'PHAN_LOAI': detail['PHAN_LOAI'] || 'Còn tốt'
                    }));

                    await authUtils.apiRequestKHO('KIEMKE_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Cập nhật phiếu kiểm kê thành công!');
            } else {
                await authUtils.apiRequestKHO('KIEMKE', 'Add', {
                    "Rows": [inventoryCheckData]
                });

                if (currentInventoryDetails.length > 0) {
                    const detailsToAdd = currentInventoryDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_KIEM_KE': detail['SO_PHIEU_KIEM_KE'],
                        'KHO_KIEM_KE': currentInventoryCheck['KHO_KIEM_KE'],
                        'NGAY_KIEM_KE': currentInventoryCheck['NGAY_KIEM_KE'],
                        'TENHANGHOA_VT': detail['TENHANGHOA_VT'],
                        'MANOIBO': detail['MANOIBO'],
                        'DONVITINH': detail['DONVITINH'],
                        'DON_GIA': parseFloat(detail['DON_GIA']) || 0,
                        'SO_LUONG_THEO_SO_SACH': parseFloat(detail['SO_LUONG_THEO_SO_SACH']) || 0,
                        'SO_LUONG_THEO_KIEM_KE': parseFloat(detail['SO_LUONG_THEO_KIEM_KE']) || 0,
                        'CHENH_LECH': parseFloat(detail['CHENH_LECH']) || 0,
                        'NGUYEM_NHAN': detail['NGUYEM_NHAN'] || '',
                        'XU_LY_CHENH_LECH': parseFloat(detail['XU_LY_CHENH_LECH']) || 0,
                        'PHAN_LOAI': detail['PHAN_LOAI'] || 'Còn tốt'
                    }));

                    await authUtils.apiRequestKHO('KIEMKE_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Thêm phiếu kiểm kê thành công!');
            }

            await fetchInventoryChecks();
            await fetchInventoryDetails();
            handleCloseModal();

        } catch (error) {
            console.error('Error saving inventory check:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin phiếu kiểm kê'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (inventoryCheck) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa phiếu kiểm kê!');
            return;
        }

        setInventoryCheckToDelete(inventoryCheck);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setInventoryCheckToDelete(null);
    };

    const handleDeleteInventoryCheck = async () => {
        if (!inventoryCheckToDelete) return;

        try {
            setIsDeleting(true);

            const details = inventoryDetails.filter(d =>
                d['SO_PHIEU_KIEM_KE'] === inventoryCheckToDelete['SO_PHIEU_KIEM_KE']
            );

            if (details.length > 0) {
                await authUtils.apiRequestKHO('KIEMKE_CHITIET', 'Delete', {
                    "Rows": details.map(d => ({ "ID": d['ID'] }))
                });
            }

            await authUtils.apiRequestKHO('KIEMKE', 'Delete', {
                "Rows": [{ "ID": inventoryCheckToDelete['ID'] }]
            });

            toast.success('Xóa phiếu kiểm kê thành công!');

            await fetchInventoryChecks();
            await fetchInventoryDetails();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting inventory check:', error);
            toast.error('Có lỗi xảy ra khi xóa phiếu kiểm kê');
        } finally {
            setIsDeleting(false);
        }
    };

    // View detail handler
    const handleViewInventoryDetail = (checkNumber) => {
        const inventoryCheck = inventoryChecks.find(c => c['SO_PHIEU_KIEM_KE'] === checkNumber);
        if (inventoryCheck) {
            const details = inventoryDetails.filter(d => d['SO_PHIEU_KIEM_KE'] === checkNumber);
            setSelectedInventoryDetail({ inventoryCheck, details });
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin phiếu kiểm kê');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedInventoryDetail(null);
    };

    // Combine inventory checks with details for display
    const getInventoryChecksWithDetails = () => {
        return inventoryChecks.map(check => {
            const details = inventoryDetails.filter(d => d['SO_PHIEU_KIEM_KE'] === check['SO_PHIEU_KIEM_KE']);

            const totalItems = details.length;
            const totalDifference = details.reduce((sum, d) => sum + (parseFloat(d['CHENH_LECH']) || 0), 0);
            const positiveItems = details.filter(d => parseFloat(d['CHENH_LECH']) > 0).length;
            const negativeItems = details.filter(d => parseFloat(d['CHENH_LECH']) < 0).length;
            const matchedItems = details.filter(d => parseFloat(d['CHENH_LECH']) === 0).length;

            return {
                ...check,
                detailCount: totalItems,
                totalDifference,
                positiveItems,
                negativeItems,
                matchedItems,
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
        const sortableItems = getInventoryChecksWithDetails();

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
    }, [inventoryChecks, inventoryDetails, sortConfig]);

    // Filtering
    const filteredItems = getSortedItems().filter(check => {
        const matchesSearch = (
            (check['SO_PHIEU_KIEM_KE']?.toLowerCase().includes(search.toLowerCase()) ||
                check['KHO_KIEM_KE']?.toLowerCase().includes(search.toLowerCase()) ||
                check['NGUOI_KIEM_KE']?.toLowerCase().includes(search.toLowerCase()) ||
                check['PHONGBAN']?.toLowerCase().includes(search.toLowerCase()))
        );

        const matchesDateRange = (() => {
            if (!filterDateFrom && !filterDateTo) return true;
            const checkDate = new Date(check['NGAY_KIEM_KE']);
            const fromDate = filterDateFrom ? new Date(filterDateFrom) : null;
            const toDate = filterDateTo ? new Date(filterDateTo) : null;

            if (fromDate && toDate) {
                return checkDate >= fromDate && checkDate <= toDate;
            } else if (fromDate) {
                return checkDate >= fromDate;
            } else if (toDate) {
                return checkDate <= toDate;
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

    // Get sort icon
    const getSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    // Format currency
    const formatCurrency = (value) => {
        if (!value) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(value);
    };

    // Format date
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

    // Get unique values for filters
    const getUniqueValues = (field) => {
        return [...new Set(products.map(p => p[field]).filter(Boolean))];
    };

    // Filter products for catalog
    const getFilteredProductsForCatalog = (searchTerm) => {
        const warehouseName = currentInventoryCheck['KHO_KIEM_KE'];
        if (!warehouseName) return [];

        let filtered = getProductsWithStock(warehouseName);

        if (searchTerm) {
            filtered = filtered.filter(product =>
                product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (catalogFilters.phanLoai) {
            filtered = filtered.filter(product => product['PHANLOAI'] === catalogFilters.phanLoai);
        }

        if (catalogFilters.phanNhom) {
            filtered = filtered.filter(product => product['PHANNHOM'] === catalogFilters.phanNhom);
        }

        filtered.sort((a, b) => {
            switch (catalogFilters.sortBy) {
                case 'name':
                    return (a['TENHANGHOA_VT'] || '').localeCompare(b['TENHANGHOA_VT'] || '');
                case 'stock':
                    return (b['STOCK_QUANTITY'] || 0) - (a['STOCK_QUANTITY'] || 0);
                default:
                    return 0;
            }
        });

        return filtered;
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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Page Title */}
                        <div className="flex items-center space-x-3">
                            <div className="bg-purple-100 rounded-lg p-2">
                                <ClipboardCheck className="h-6 w-6 text-purple-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Kiểm kê tồn kho</h1>
                                <p className="text-sm text-gray-500">Quản lý phiếu kiểm kê và đối chiếu tồn kho</p>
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
                                            placeholder="Tìm kiếm theo số phiếu, kho, người kiểm kê..."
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
                                    Thêm phiếu kiểm kê
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {/* Tổng phiếu kiểm kê */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-purple-100">
                                    <ClipboardCheck className="h-6 w-6 text-purple-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phiếu kiểm kê</p>
                                    <p className="text-2xl font-bold text-gray-900">{inventoryChecks.length}</p>
                                    <p className="text-xs text-gray-500">Phiếu đã tạo</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Có chênh lệch */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-yellow-100">
                                    <AlertTriangle className="h-6 w-6 text-yellow-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Có chênh lệch</p>
                                    <p className="text-2xl font-bold text-yellow-600">
                                        {getInventoryChecksWithDetails().filter(check =>
                                            Math.abs(check.totalDifference) > 0 && check['TRANG_THAI'] !== 'Đã xử lý'
                                        ).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Phiếu cần xử lý</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Đã xử lý */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-green-100">
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Đã xử lý</p>
                                    <p className="text-2xl font-bold text-green-600">
                                        {getInventoryChecksWithDetails().filter(check =>
                                            check['TRANG_THAI'] === 'Đã xử lý'
                                        ).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Phiếu đã xử lý chênh lệch</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Chênh lệch âm */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-red-100">
                                    <TrendingDown className="h-6 w-6 text-red-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Thiếu hàng</p>
                                    <p className="text-2xl font-bold text-red-600">
                                        {inventoryDetails.filter(d => parseFloat(d['CHENH_LECH']) < 0).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Mục hàng thiếu</p>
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
                                        onClick={() => requestSort('SO_PHIEU_KIEM_KE')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Số phiếu</span>
                                            {getSortIcon('SO_PHIEU_KIEM_KE')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('NGAY_KIEM_KE')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Ngày kiểm kê</span>
                                            {getSortIcon('NGAY_KIEM_KE')}
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kho & Người kiểm kê
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Kết quả kiểm kê
                                    </th>
                                    <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((check, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-purple-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewInventoryDetail(check['SO_PHIEU_KIEM_KE']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900 group-hover:text-purple-600">
                                                    {check['SO_PHIEU_KIEM_KE']}
                                                </div>
                                                <div className="text-xs text-purple-600 font-medium">
                                                    {check.detailCount} mục hàng
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {formatDate(check['NGAY_KIEM_KE'])}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    {check['THOI_GIAN_KIEM_KE']}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-gray-900">
                                                    <div className="flex items-center">
                                                        <Warehouse className="w-4 h-4 mr-1 text-gray-400" />
                                                        {check['KHO_KIEM_KE']}
                                                    </div>
                                                </div>
                                                <div className="text-xs text-gray-500 mt-1">
                                                    <div className="flex items-center">
                                                        <User className="w-3 h-3 mr-1" />
                                                        {check['NGUOI_KIEM_KE']}
                                                    </div>
                                                </div>
                                                {check['PHONGBAN'] && (
                                                    <div className="text-xs text-gray-500">
                                                        {check['PHONGBAN']} - {check['VITRI']}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-4">
                                                <div className="flex items-center space-x-4">
                                                    <div className="text-center">
                                                        <div className="text-green-600 font-bold text-sm">
                                                            {check.positiveItems}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Thừa</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-red-600 font-bold text-sm">
                                                            {check.negativeItems}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Thiếu</div>
                                                    </div>
                                                    <div className="text-center">
                                                        <div className="text-gray-600 font-bold text-sm">
                                                            {check.matchedItems}
                                                        </div>
                                                        <div className="text-xs text-gray-500">Đúng</div>
                                                    </div>
                                                </div>

                                                {/* Hiển thị trạng thái */}
                                                <div className="mt-1">
                                                    {check['TRANG_THAI'] === 'Đã xử lý' ? (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                            <CheckCircle className="w-3 h-3 mr-1" />
                                                            Đã xử lý
                                                        </span>
                                                    ) : Math.abs(check.totalDifference) > 0 ? (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                            <AlertTriangle className="w-3 h-3 mr-1" />
                                                            Cần xử lý
                                                        </span>
                                                    ) : (
                                                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                            <CheckCircle className="w-3 h-3 mr-1" />
                                                            Hoàn thành
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-center space-x-1">
                                                    {/* Logic hiển thị nút dựa trên trạng thái */}
                                                    {Math.abs(check.totalDifference) > 0 && check['TRANG_THAI'] !== 'Đã xử lý' ? (
                                                        // Nút xử lý chênh lệch
                                                        <button
                                                            onClick={() => handleOpenProcessModal(check)}
                                                            className="action-btn text-orange-600 hover:text-orange-900 p-2 rounded-lg hover:bg-orange-50 transition-all"
                                                            title="Xử lý chênh lệch"
                                                        >
                                                            <RefreshCw className="h-4 w-4" />
                                                        </button>
                                                    ) : (
                                                        // Nút xem chi tiết
                                                        <button
                                                            onClick={() => handleViewInventoryDetail(check['SO_PHIEU_KIEM_KE'])}
                                                            className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                            title="Xem chi tiết"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                    )}

                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(check)}
                                                                className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(check)}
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
                                        <td colSpan="5" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                                    <ClipboardCheck className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Chưa có phiếu kiểm kê nào</p>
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
                                {paginatedItems.map((check, index) => (
                                    <div
                                        key={index}
                                        className="p-4 hover:bg-purple-50 cursor-pointer transition-colors"
                                        onClick={e => {
                                            if (!e.target.closest('.action-btn')) {
                                                handleViewInventoryDetail(check['SO_PHIEU_KIEM_KE']);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <div className="flex-shrink-0">
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg border border-purple-300">
                                                            <ClipboardCheck className="w-5 h-5 text-purple-600" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {check['SO_PHIEU_KIEM_KE']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(check['NGAY_KIEM_KE'])}
                                                        </div>
                                                        <div className="text-xs text-purple-600 font-medium">
                                                            {check.detailCount} mục hàng
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="font-medium">Kho: {check['KHO_KIEM_KE']}</div>
                                                    <div>NKK: {check['NGUOI_KIEM_KE']}</div>
                                                    <div className="flex space-x-2">
                                                        <span className="text-green-600">+{check.positiveItems}</span>
                                                        <span className="text-red-600">-{check.negativeItems}</span>
                                                        <span className="text-gray-600">={check.matchedItems}</span>
                                                    </div>

                                                    {/* Trạng thái cho mobile */}
                                                    <div className="mt-2">
                                                        {check['TRANG_THAI'] === 'Đã xử lý' ? (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                                Đã xử lý
                                                            </span>
                                                        ) : Math.abs(check.totalDifference) > 0 ? (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                                <AlertTriangle className="w-3 h-3 mr-1" />
                                                                Cần xử lý
                                                            </span>
                                                        ) : (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                                                                <CheckCircle className="w-3 h-3 mr-1" />
                                                                Hoàn thành
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="ml-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                                <div className="flex flex-col space-y-1">
                                                    {Math.abs(check.totalDifference) > 0 && check['TRANG_THAI'] !== 'Đã xử lý' ? (
                                                        <button
                                                            onClick={() => handleOpenProcessModal(check)}
                                                            className="action-btn p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
                                                            title="Xử lý chênh lệch"
                                                        >
                                                            <RefreshCw className="h-4 w-4" />
                                                        </button>
                                                    ) : (
                                                        <button
                                                            onClick={() => handleViewInventoryDetail(check['SO_PHIEU_KIEM_KE'])}
                                                            className="action-btn p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                            title="Xem chi tiết"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(check)}
                                                                className="action-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(check)}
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
                                    <ClipboardCheck className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Chưa có phiếu kiểm kê nào.</p>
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

            {/* Process Discrepancy Modal */}
            {showProcessModal && selectedCheckForProcess && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-4xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden max-h-[90vh]">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <RefreshCw className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Xử lý chênh lệch kiểm kê
                                            </h3>
                                            <div className="text-sm text-orange-100">
                                                Phiếu: {selectedCheckForProcess.inventoryCheck['SO_PHIEU_KIEM_KE']}
                                            </div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={() => setShowProcessModal(false)}
                                        className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="space-y-6">
                                    {/* Thông tin phiếu */}
                                    <div className="bg-gray-50 rounded-lg p-4">
                                        <h4 className="text-sm font-semibold text-gray-900 mb-3">Thông tin phiếu kiểm kê</h4>
                                        <div className="grid grid-cols-2 gap-4 text-sm">
                                            <div>
                                                <span className="text-gray-600">Số phiếu:</span>
                                                <span className="font-medium ml-2">{selectedCheckForProcess.inventoryCheck['SO_PHIEU_KIEM_KE']}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Ngày kiểm kê:</span>
                                                <span className="font-medium ml-2">{formatDate(selectedCheckForProcess.inventoryCheck['NGAY_KIEM_KE'])}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Kho kiểm kê:</span>
                                                <span className="font-medium ml-2">{selectedCheckForProcess.inventoryCheck['KHO_KIEM_KE']}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-600">Người kiểm kê:</span>
                                                <span className="font-medium ml-2">{selectedCheckForProcess.inventoryCheck['NGUOI_KIEM_KE']}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Danh sách hàng có chênh lệch */}
                                    <div className="space-y-4">
                                        <h4 className="text-sm font-semibold text-gray-900">Chi tiết chênh lệch cần xử lý</h4>

                                        {/* Hàng thừa */}
                                        {selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) > 0).length > 0 && (
                                            <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                                <h5 className="text-sm font-medium text-green-800 mb-3 flex items-center">
                                                    <TrendingUp className="w-4 h-4 mr-2" />
                                                    Hàng thừa (sẽ tạo phiếu nhập điều chỉnh)
                                                </h5>
                                                <div className="text-xs text-green-700 mb-2">
                                                    Tồn kho trong hệ thống sẽ được cập nhật tăng để khớp với số liệu kiểm kê thực tế
                                                </div>
                                                <div className="space-y-2">
                                                    {selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) > 0).map((detail, index) => (
                                                        <div key={index} className="bg-white rounded p-3 border">
                                                            <div className="flex justify-between items-center">
                                                                <div>
                                                                    <div className="font-medium text-gray-900">{detail['TENHANGHOA_VT']}</div>
                                                                    <div className="text-xs text-gray-500">{detail['MANOIBO']}</div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <div className="text-sm font-bold text-green-600">
                                                                        +{detail['CHENH_LECH']} {detail['DONVITINH']}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        Sổ sách: {detail['SO_LUONG_THEO_SO_SACH']} | Kiểm kê: {detail['SO_LUONG_THEO_KIEM_KE']}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Hàng thiếu */}
                                        {selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) < 0).length > 0 && (
                                            <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                                                <h5 className="text-sm font-medium text-red-800 mb-3 flex items-center">
                                                    <TrendingDown className="w-4 h-4 mr-2" />
                                                    Hàng thiếu (sẽ tạo phiếu xuất điều chỉnh)
                                                </h5>
                                                <div className="text-xs text-red-700 mb-2">
                                                    Tồn kho trong hệ thống sẽ được cập nhật giảm để khớp với số liệu kiểm kê thực tế
                                                </div>
                                                <div className="space-y-2">
                                                    {selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) < 0).map((detail, index) => (
                                                        <div key={index} className="bg-white rounded p-3 border">
                                                            <div className="flex justify-between items-center">
                                                                <div>
                                                                    <div className="font-medium text-gray-900">{detail['TENHANGHOA_VT']}</div>
                                                                    <div className="text-xs text-gray-500">{detail['MANOIBO']}</div>
                                                                </div>
                                                                <div className="text-right">
                                                                    <div className="text-sm font-bold text-red-600">
                                                                        {detail['CHENH_LECH']} {detail['DONVITINH']}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        Sổ sách: {detail['SO_LUONG_THEO_SO_SACH']} | Kiểm kê: {detail['SO_LUONG_THEO_KIEM_KE']}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Cảnh báo */}
                                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                                        <div className="flex items-start">
                                            <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                                            <div className="text-sm text-yellow-800">
                                                <div className="font-medium mb-1">Lưu ý quan trọng:</div>
                                                <ul className="space-y-1 text-xs">
                                                    <li>• Hệ thống sẽ tự động tạo phiếu nhập/xuất tạm để điều chỉnh tồn kho</li>
                                                    <li>• Phiếu kiểm kê sẽ chuyển trạng thái thành "Đã xử lý"</li>
                                                    <li>• Không thể hoàn tác sau khi xử lý</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex-shrink-0">
                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-gray-600">
                                        Sẽ tạo{' '}
                                        {selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) > 0).length > 0 &&
                                            selectedCheckForProcess.details.filter(d => parseFloat(d['CHENH_LECH']) < 0).length > 0
                                            ? '2 phiếu (1 nhập + 1 xuất)'
                                            : '1 phiếu'}
                                    </div>
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => setShowProcessModal(false)}
                                            disabled={isProcessing}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleProcessDiscrepancy}
                                            disabled={isProcessing}
                                            className={`px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''
                                                }`}
                                        >
                                            {isProcessing ? (
                                                <>
                                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    <span>Đang xử lý...</span>
                                                </>
                                            ) : (
                                                <>
                                                    <RefreshCw className="h-4 w-4" />
                                                    <span>Xử lý chênh lệch</span>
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

            {/* Các modal còn lại - Add/Edit Modal, Product Catalog, Detail Modal, Delete Confirmation */}
            {/* Tôi sẽ giữ nguyên các modal này từ code gốc vì chúng không thay đổi */}

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ClipboardCheck className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật phiếu kiểm kê' : 'Thêm phiếu kiểm kê mới'}
                                            </h3>
                                            <div className="text-sm text-purple-100">
                                                {currentInventoryDetails.length} mục hàng hóa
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

                            {/* Modal Body */}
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
                                                    {/* Số phiếu kiểm kê */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Số phiếu kiểm kê
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentInventoryCheck['SO_PHIEU_KIEM_KE']}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg bg-gray-50 text-xs font-mono"
                                                            readOnly
                                                            placeholder="Tự động tạo"
                                                        />
                                                    </div>
                                                    {/* Ngày kiểm kê */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Ngày kiểm kê <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={formatDateForInput(currentInventoryCheck['NGAY_KIEM_KE'])}
                                                            onChange={(e) => handleInputChange('NGAY_KIEM_KE', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                {/* Thời gian kiểm kê */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Thời gian kiểm kê
                                                    </label>
                                                    <input
                                                        type="time"
                                                        value={currentInventoryCheck['THOI_GIAN_KIEM_KE']}
                                                        onChange={(e) => handleInputChange('THOI_GIAN_KIEM_KE', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs"
                                                    />
                                                </div>

                                                {/* Kho kiểm kê - BẮT BUỘC */}
                                                <div className="relative" ref={khoRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Kho kiểm kê <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchKho}
                                                            onChange={(e) => {
                                                                setSearchKho(e.target.value);
                                                                setShowKhoDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentInventoryCheck(prev => ({
                                                                        ...prev,
                                                                        'KHO_KIEM_KE': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowKhoDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs"
                                                            placeholder="Tìm kiếm kho..."
                                                            required
                                                        />
                                                        <Warehouse className="w-3 h-3 text-purple-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchKho && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchKho('');
                                                                    setCurrentInventoryCheck(prev => ({
                                                                        ...prev,
                                                                        'KHO_KIEM_KE': ''
                                                                    }));
                                                                    setShowKhoDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showKhoDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-purple-50">
                                                                    <div className="text-xs font-medium text-purple-800 flex items-center">
                                                                        <Warehouse className="w-3 h-3 mr-1" />
                                                                        Danh sách kho
                                                                    </div>
                                                                </div>

                                                                {getFilteredWarehouses(searchKho).map((warehouse, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleWarehouseSelect(warehouse)}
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
                                                                {getFilteredWarehouses(searchKho).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy kho nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin người kiểm kê */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <User className="h-4 w-4 mr-2 text-blue-600" />
                                                Người kiểm kê
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Người kiểm kê - BẮT BUỘC */}
                                                <div className="relative" ref={nguoiKiemKeRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Người kiểm kê <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchNguoiKiemKe}
                                                            onChange={(e) => {
                                                                setSearchNguoiKiemKe(e.target.value);
                                                                setShowNguoiKiemKeDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentInventoryCheck(prev => ({
                                                                        ...prev,
                                                                        'NGUOI_KIEM_KE': '',
                                                                        'PHONGBAN': '',
                                                                        'VITRI': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowNguoiKiemKeDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-xs"
                                                            placeholder="Tìm kiếm nhân viên..."
                                                            required
                                                        />
                                                        <User className="w-3 h-3 text-blue-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchNguoiKiemKe && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchNguoiKiemKe('');
                                                                    setCurrentInventoryCheck(prev => ({
                                                                        ...prev,
                                                                        'NGUOI_KIEM_KE': '',
                                                                        'PHONGBAN': '',
                                                                        'VITRI': ''
                                                                    }));
                                                                    setShowNguoiKiemKeDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showNguoiKiemKeDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-blue-50">
                                                                    <div className="text-xs font-medium text-blue-800 flex items-center">
                                                                        <User className="w-3 h-3 mr-1" />
                                                                        Danh sách nhân viên
                                                                    </div>
                                                                </div>

                                                                {getFilteredEmployees(searchNguoiKiemKe).map((employee, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleEmployeeSelect(employee)}
                                                                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="text-xs font-medium text-gray-900">
                                                                            {employee['HOVATEN']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            {employee['MANV']} - {employee['PHONGBAN']}
                                                                        </div>
                                                                        {employee['VITRI'] && (
                                                                            <div className="text-xs text-gray-400">
                                                                                Vị trí: {employee['VITRI']}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                                {getFilteredEmployees(searchNguoiKiemKe).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy nhân viên nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Phòng ban - AUTO FILL */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Phòng ban
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentInventoryCheck['PHONGBAN']}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-xs"
                                                        readOnly
                                                        placeholder="Tự động điền từ nhân viên"
                                                    />
                                                </div>

                                                {/* Vị trí - AUTO FILL */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Vị trí
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentInventoryCheck['VITRI']}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-xs"
                                                        readOnly
                                                        placeholder="Tự động điền từ nhân viên"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Chi tiết hàng hóa kiểm kê */}
                                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                                        <div className="bg-gray-50 rounded-lg p-4 flex-1 flex flex-col">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                                                    <Package className="h-4 w-4 mr-2 text-purple-600" />
                                                    Chi tiết hàng hóa kiểm kê ({currentInventoryDetails.length} mục)
                                                </h4>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={handleAddDetail}
                                                        className="inline-flex items-center px-3 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                    >
                                                        <Layers className="w-3 h-3 mr-1" />
                                                        Chọn hàng hóa
                                                    </button>
                                                </div>
                                            </div>

                                            {/* List of details - Scrollable */}
                                            <div className="flex-1 overflow-y-auto">
                                                {currentInventoryDetails.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {currentInventoryDetails.map((detail, index) => {
                                                            const chenhLech = parseFloat(detail['CHENH_LECH']) || 0;
                                                            const isPositive = chenhLech > 0;
                                                            const isNegative = chenhLech < 0;
                                                            const isEqual = chenhLech === 0;

                                                            return (
                                                                <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                                    <div className="grid grid-cols-12 gap-4">
                                                                        {/* Thông tin hàng hóa */}
                                                                        <div className="col-span-12 md:col-span-4">
                                                                            <div className="flex items-start space-x-3">
                                                                                <div className="w-8 h-8 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                    <Package className="w-4 h-4 text-purple-600" />
                                                                                </div>
                                                                                <div className="flex-1 min-w-0">
                                                                                    <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                                        {detail['TENHANGHOA_VT']}
                                                                                    </h5>
                                                                                    <div className="grid grid-cols-2 gap-2">
                                                                                        <p className="text-xs text-gray-500 font-mono mt-2">
                                                                                            {detail['MANOIBO']}
                                                                                        </p>
                                                                                        <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800 mt-1">
                                                                                            {detail['DONVITINH']}
                                                                                        </span>
                                                                                    </div>
                                                                                    <div className="text-xs text-purple-600 mt-1 font-bold">
                                                                                        {formatCurrency(detail['DON_GIA'])}
                                                                                    </div>
                                                                                </div>
                                                                            </div>
                                                                        </div>

                                                                        {/* Số lượng sổ sách */}
                                                                        <div className="col-span-6 md:col-span-2">
                                                                            <label className="block text-xs text-gray-500 mb-1">Số sách</label>
                                                                            <div className="text-sm font-medium text-gray-700 px-2 py-1 bg-gray-100 rounded text-center">
                                                                                {detail['SO_LUONG_THEO_SO_SACH']}
                                                                            </div>
                                                                        </div>

                                                                        {/* Số lượng kiểm kê - Editable */}
                                                                        <div className="col-span-6 md:col-span-2">
                                                                            <label className="block text-xs text-gray-500 mb-1">Kiểm kê *</label>
                                                                            <input
                                                                                type="number"
                                                                                value={detail['SO_LUONG_THEO_KIEM_KE']}
                                                                                onChange={(e) => handleDirectEdit(index, 'SO_LUONG_THEO_KIEM_KE', e.target.value)}
                                                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                                min="0"
                                                                                step="0.01"
                                                                                required
                                                                                placeholder="SL thực tế"
                                                                            />
                                                                        </div>

                                                                        {/* Chênh lệch */}
                                                                        <div className="col-span-6 md:col-span-2">
                                                                            <label className="block text-xs text-gray-500 mb-1">Chênh lệch</label>
                                                                            <div className={`text-sm font-bold px-2 py-1 rounded text-center ${isPositive ? 'text-green-700 bg-green-100' :
                                                                                isNegative ? 'text-red-700 bg-red-100' :
                                                                                    'text-gray-700 bg-gray-100'
                                                                                }`}>
                                                                                {isPositive && '+'}
                                                                                {detail['CHENH_LECH'] || 0}
                                                                            </div>
                                                                        </div>

                                                                        {/* Actions */}
                                                                        <div className="col-span-6 md:col-span-2 flex space-x-1">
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

                                                                    {/* Phân loại và trạng thái chênh lệch */}
                                                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                                                        <div className="grid grid-cols-2 gap-3">
                                                                            <div>
                                                                                <label className="block text-xs text-gray-500 mb-1">Phân loại</label>
                                                                                <select
                                                                                    value={detail['PHAN_LOAI']}
                                                                                    onChange={(e) => handleDirectEdit(index, 'PHAN_LOAI', e.target.value)}
                                                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                                >
                                                                                    <option value="Còn tốt">Còn tốt</option>
                                                                                    <option value="Kém phẩm chất">Kém phẩm chất</option>
                                                                                    <option value="Mất phẩm chất">Mất phẩm chất</option>
                                                                                </select>
                                                                            </div>
                                                                            <div>
                                                                                <label className="block text-xs text-gray-500 mb-1">Xử lý chênh lệch</label>
                                                                                <input
                                                                                    type="number"
                                                                                    value={detail['XU_LY_CHENH_LECH']}
                                                                                    onChange={(e) => handleDirectEdit(index, 'XU_LY_CHENH_LECH', e.target.value)}
                                                                                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                                    step="0.01"
                                                                                    placeholder="SL xử lý"
                                                                                />
                                                                            </div>
                                                                        </div>

                                                                        {/* Nguyên nhân */}
                                                                        <div className="mt-2">
                                                                            <label className="block text-xs text-gray-500 mb-1">Nguyên nhân</label>
                                                                            <input
                                                                                type="text"
                                                                                value={detail['NGUYEM_NHAN'] || ''}
                                                                                onChange={(e) => handleDirectEdit(index, 'NGUYEM_NHAN', e.target.value)}
                                                                                className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-purple-500"
                                                                                placeholder="Nhập nguyên nhân chênh lệch..."
                                                                            />
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 flex items-center justify-center">
                                                        <div className="text-center py-12 text-gray-500">
                                                            <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có hàng hóa nào</h3>
                                                            <p className="text-sm mb-4">Chọn kho trước, sau đó thêm hàng hóa để kiểm kê</p>
                                                            <button
                                                                onClick={handleAddDetail}
                                                                className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                                disabled={!currentInventoryCheck['KHO_KIEM_KE']}
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Thêm hàng hóa kiểm kê
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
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
                                            onClick={handleSaveInventoryCheck}
                                            disabled={isSubmitting || currentInventoryDetails.length === 0}
                                            className={`px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || currentInventoryDetails.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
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
                                                    <span>{isEditMode ? 'Cập nhật phiếu' : 'Lưu phiếu kiểm kê'}</span>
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

            {/* Product Catalog Modal */}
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
                                                Danh mục hàng hóa kiểm kê
                                            </h3>
                                            <div className="text-sm text-purple-100">
                                                Kho: {currentInventoryCheck['KHO_KIEM_KE']} • Đã chọn: {selectedCatalogProducts.length} sản phẩm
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
                                            value={search}
                                            onChange={(e) => setSearch(e.target.value)}
                                            placeholder={`Tìm hàng hóa có tồn kho trong ${currentInventoryCheck['KHO_KIEM_KE']}...`}
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                    </div>
                                </div>

                                <div className="px-4 pb-4">
                                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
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
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Sắp xếp</label>
                                            <select
                                                value={catalogFilters.sortBy}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500"
                                            >
                                                <option value="name">Tên A-Z</option>
                                                <option value="stock">Tồn kho nhiều</option>
                                            </select>
                                        </div>

                                        <div className="flex items-end">
                                            <button
                                                onClick={() => setCatalogFilters({
                                                    phanLoai: '', phanNhom: '', sortBy: 'name'
                                                })}
                                                className="w-full px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                                            >
                                                <RefreshCw className="w-4 h-4 mx-auto" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Product Grid */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {getFilteredProductsForCatalog(search).map((product, index) => {
                                        const isSelected = selectedCatalogProducts.some(p => p['MANOIBO'] === product['MANOIBO']);
                                        const isAlreadyAdded = currentInventoryDetails.some(d => d['MANOIBO'] === product['MANOIBO']);

                                        return (
                                            <div
                                                key={index}
                                                onClick={() => {
                                                    if (!isAlreadyAdded) {
                                                        handleToggleCatalogProduct(product);
                                                    }
                                                }}
                                                className={`relative rounded-xl border-2 overflow-hidden cursor-pointer transition-all transform hover:scale-102 hover:shadow-lg ${isAlreadyAdded
                                                    ? 'border-gray-200 bg-gray-50 cursor-not-allowed opacity-60'
                                                    : isSelected
                                                        ? 'border-purple-500 bg-purple-50 shadow-md'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="relative">
                                                    {renderProductImage(product)}

                                                    <div className="absolute top-2 left-2">
                                                        <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full font-medium">
                                                            Tồn: {product.STOCK_QUANTITY}
                                                        </span>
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
                                                            {product['DONVITINH']}
                                                        </span>
                                                        {product['GIANHAP'] && (
                                                            <div className="text-xs text-purple-600 font-bold">
                                                                {formatCurrency(product['GIANHAP'])}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {!isAlreadyAdded && (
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
                                            </div>
                                        );
                                    })}
                                </div>

                                {getFilteredProductsForCatalog(search).length === 0 && (
                                    <div className="text-center py-12">
                                        <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            Không tìm thấy hàng hóa
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center space-x-4 text-gray-600">
                                        <span>Có tồn: {getFilteredProductsForCatalog(search).length}</span>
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

            {/* Detail Edit Modal */}
            {showAddDetailModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-2xl bg-white rounded-lg shadow-2xl">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <Package className="h-5 w-5 text-white" />
                                        <h3 className="text-lg font-semibold text-white">
                                            Chỉnh sửa chi tiết kiểm kê
                                        </h3>
                                    </div>
                                    <button
                                        onClick={() => setShowAddDetailModal(false)}
                                        className="text-white hover:text-gray-200"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-6 space-y-4">
                                {/* Thông tin hàng hóa - Read only */}
                                <div className="bg-gray-50 rounded-lg p-4">
                                    <h4 className="font-medium text-gray-900 mb-2">{currentDetail['TENHANGHOA_VT']}</h4>
                                    <div className="grid grid-cols-3 gap-4 text-sm text-gray-600">
                                        <div>Mã: {currentDetail['MANOIBO']}</div>
                                        <div>ĐVT: {currentDetail['DONVITINH']}</div>
                                        <div>Giá: {formatCurrency(currentDetail['DON_GIA'])}</div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* Số lượng sổ sách - Read only */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Số lượng theo sổ sách
                                        </label>
                                        <div className="px-3 py-2 bg-gray-100 border rounded-lg text-gray-700">
                                            {currentDetail['SO_LUONG_THEO_SO_SACH']}
                                        </div>
                                    </div>

                                    {/* Số lượng kiểm kê - Editable */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Số lượng kiểm kê <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="number"
                                            value={currentDetail['SO_LUONG_THEO_KIEM_KE']}
                                            onChange={(e) => handleDetailInputChange('SO_LUONG_THEO_KIEM_KE', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            min="0"
                                            step="0.01"
                                            required
                                            placeholder="Nhập số lượng thực tế"
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    {/* Chênh lệch - Read only */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Chênh lệch
                                        </label>
                                        <div className={`px-3 py-2 rounded-lg font-medium ${parseFloat(currentDetail['CHENH_LECH']) > 0
                                            ? 'bg-green-100 text-green-700'
                                            : parseFloat(currentDetail['CHENH_LECH']) < 0
                                                ? 'bg-red-100 text-red-700'
                                                : 'bg-gray-100 text-gray-700'
                                            }`}>
                                            {parseFloat(currentDetail['CHENH_LECH']) > 0 && '+'}
                                            {currentDetail['CHENH_LECH'] || 0}
                                        </div>
                                    </div>

                                    {/* Xử lý chênh lệch - Editable */}
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Xử lý chênh lệch
                                        </label>
                                        <input
                                            type="number"
                                            value={currentDetail['XU_LY_CHENH_LECH']}
                                            onChange={(e) => handleDetailInputChange('XU_LY_CHENH_LECH', e.target.value)}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                            step="0.01"
                                            placeholder="Số lượng xử lý"
                                        />
                                    </div>
                                </div>

                                {/* Phân loại */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phân loại
                                    </label>
                                    <select
                                        value={currentDetail['PHAN_LOAI']}
                                        onChange={(e) => handleDetailInputChange('PHAN_LOAI', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                    >
                                        <option value="Còn tốt">Còn tốt</option>
                                        <option value="Kém phẩm chất">Kém phẩm chất</option>
                                        <option value="Mất phẩm chất">Mất phẩm chất</option>
                                    </select>
                                </div>

                                {/* Nguyên nhân */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Nguyên nhân chênh lệch
                                    </label>
                                    <textarea
                                        value={currentDetail['NGUYEM_NHAN']}
                                        onChange={(e) => handleDetailInputChange('NGUYEM_NHAN', e.target.value)}
                                        rows="3"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        placeholder="Nhập nguyên nhân gây ra chênh lệch..."
                                    />
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowAddDetailModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleSaveDetail}
                                    disabled={!currentDetail['SO_LUONG_THEO_KIEM_KE']}
                                    className={`px-6 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${!currentDetail['SO_LUONG_THEO_KIEM_KE'] ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                >
                                    <Save className="h-4 w-4" />
                                    <span>Lưu</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* View Detail Modal */}
            {showDetailModal && selectedInventoryDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ClipboardCheck className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết phiếu kiểm kê
                                            </h3>
                                            <div className="text-sm text-purple-100">
                                                {selectedInventoryDetail.inventoryCheck['SO_PHIEU_KIEM_KE']} • {formatDate(selectedInventoryDetail.inventoryCheck['NGAY_KIEM_KE'])}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedInventoryDetail.inventoryCheck);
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

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Thông tin phiếu kiểm kê */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <FileText className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin kiểm kê
                                            </h4>
                                            <div className="space-y-3 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Số phiếu:</span>
                                                    <span className="font-medium text-gray-900 font-mono">
                                                        {selectedInventoryDetail.inventoryCheck['SO_PHIEU_KIEM_KE']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Ngày kiểm kê:</span>
                                                    <span className="font-medium text-gray-900">
                                                        {formatDate(selectedInventoryDetail.inventoryCheck['NGAY_KIEM_KE'])}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Thời gian:</span>
                                                    <span className="font-medium text-gray-900">
                                                        {selectedInventoryDetail.inventoryCheck['THOI_GIAN_KIEM_KE']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Kho kiểm kê:</span>
                                                    <span className="font-medium text-gray-900">
                                                        {selectedInventoryDetail.inventoryCheck['KHO_KIEM_KE']}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <User className="h-4 w-4 mr-2 text-blue-600" />
                                                Người kiểm kê
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <div className="text-gray-600 mb-1">Tên:</div>
                                                    <div className="font-medium text-gray-900">
                                                        {selectedInventoryDetail.inventoryCheck['NGUOI_KIEM_KE']}
                                                    </div>
                                                </div>
                                                <div className="flex justify-between">
                                                    <div className="text-gray-600 mb-1">Phòng ban:</div>
                                                    <div className="font-medium text-gray-900">
                                                        {selectedInventoryDetail.inventoryCheck['PHONGBAN']}
                                                    </div>
                                                </div>
                                                <div className="flex justify-between">
                                                    <div className="text-gray-600 mb-1">Vị trí:</div>
                                                    <div className="font-medium text-gray-900">
                                                        {selectedInventoryDetail.inventoryCheck['VITRI']}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Tổng kết */}
                                        <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                                            <h4 className="text-sm font-semibold text-purple-800 mb-3 flex items-center">
                                                <Activity className="h-4 w-4 mr-2" />
                                                Tổng kết kiểm kê
                                            </h4>
                                            <div className="grid grid-cols-3 gap-3 text-center">
                                                <div className="bg-green-100 rounded-lg p-2">
                                                    <div className="text-lg font-bold text-green-800">
                                                        {selectedInventoryDetail.details.filter(d => parseFloat(d['CHENH_LECH']) > 0).length}
                                                    </div>
                                                    <div className="text-xs text-green-600">Thừa</div>
                                                </div>
                                                <div className="bg-red-100 rounded-lg p-2">
                                                    <div className="text-lg font-bold text-red-800">
                                                        {selectedInventoryDetail.details.filter(d => parseFloat(d['CHENH_LECH']) < 0).length}
                                                    </div>
                                                    <div className="text-xs text-red-600">Thiếu</div>
                                                </div>
                                                <div className="bg-gray-100 rounded-lg p-2">
                                                    <div className="text-lg font-bold text-gray-800">
                                                        {selectedInventoryDetail.details.filter(d => parseFloat(d['CHENH_LECH']) === 0).length}
                                                    </div>
                                                    <div className="text-xs text-gray-600">Đúng</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Chi tiết hàng hóa */}
                                    <div className="lg:col-span-2">
                                        <div className="bg-gray-50 rounded-lg p-4 h-full flex flex-col">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-4 flex items-center">
                                                <Package className="h-4 w-4 mr-2 text-purple-600" />
                                                Chi tiết hàng hóa ({selectedInventoryDetail.details.length} mục)
                                            </h4>

                                            <div className="flex-1 overflow-y-auto">
                                                <div className="space-y-3">
                                                    {selectedInventoryDetail.details.map((detail, index) => {
                                                        const chenhLech = parseFloat(detail['CHENH_LECH']) || 0;
                                                        const isPositive = chenhLech > 0;
                                                        const isNegative = chenhLech < 0;
                                                        const isEqual = chenhLech === 0;

                                                        return (
                                                            <div key={index} className="bg-white rounded-lg p-4 border border-gray-200">
                                                                <div className="grid grid-cols-12 gap-4">
                                                                    {/* Thông tin hàng hóa */}
                                                                    <div className="col-span-12 md:col-span-5">
                                                                        <div className="flex items-start space-x-3">
                                                                            <div className="w-10 h-10 bg-gradient-to-br from-purple-100 to-purple-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                <Package className="w-5 h-5 text-purple-600" />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                                    {detail['TENHANGHOA_VT']}
                                                                                </h5>
                                                                                <p className="text-xs text-gray-500 font-mono mt-1">
                                                                                    {detail['MANOIBO']}
                                                                                </p>
                                                                                <div className="flex items-center space-x-2 mt-2">
                                                                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800">
                                                                                        {detail['DONVITINH']}
                                                                                    </span>
                                                                                    <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${detail['PHAN_LOAI'] === 'Còn tốt' ? 'bg-green-100 text-green-800' :
                                                                                        detail['PHAN_LOAI'] === 'Kém phẩm chất' ? 'bg-yellow-100 text-yellow-800' :
                                                                                            'bg-red-100 text-red-800'
                                                                                        }`}>
                                                                                        {detail['PHAN_LOAI']}
                                                                                    </span>
                                                                                </div>
                                                                                <div className="text-xs text-purple-600 mt-1">
                                                                                    {formatCurrency(detail['DON_GIA'])}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Số lượng */}
                                                                    <div className="col-span-6 md:col-span-3">
                                                                        <div className="grid grid-cols-2 gap-2">
                                                                            <div className="text-center">
                                                                                <div className="text-xs text-gray-500 mb-1">Sổ sách</div>
                                                                                <div className="text-sm font-medium text-gray-700 bg-gray-100 rounded px-2 py-1">
                                                                                    {detail['SO_LUONG_THEO_SO_SACH']}
                                                                                </div>
                                                                            </div>
                                                                            <div className="text-center">
                                                                                <div className="text-xs text-gray-500 mb-1">Kiểm kê</div>
                                                                                <div className="text-sm font-medium text-purple-700 bg-purple-100 rounded px-2 py-1">
                                                                                    {detail['SO_LUONG_THEO_KIEM_KE']}
                                                                                </div>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Chênh lệch */}
                                                                    <div className="col-span-6 md:col-span-2">
                                                                        <div className="text-center">
                                                                            <div className="text-xs text-gray-500 mb-1">Chênh lệch</div>
                                                                            <div className={`text-sm font-bold rounded px-2 py-1 ${isPositive ? 'text-green-700 bg-green-100' :
                                                                                isNegative ? 'text-red-700 bg-red-100' :
                                                                                    'text-gray-700 bg-gray-100'
                                                                                }`}>
                                                                                {isPositive && '+'}
                                                                                {detail['CHENH_LECH']}
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Xử lý */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <div className="text-center">
                                                                            <div className="text-xs text-gray-500 mb-1">Xử lý</div>
                                                                            <div className="text-sm font-medium text-blue-700 bg-blue-100 rounded px-2 py-1">
                                                                                {detail['XU_LY_CHENH_LECH'] || 0}
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Nguyên nhân */}
                                                                {detail['NGUYEM_NHAN'] && (
                                                                    <div className="mt-3 pt-3 border-t border-gray-100">
                                                                        <div className="text-xs text-gray-500 mb-1">Nguyên nhân:</div>
                                                                        <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                                                                            {detail['NGUYEM_NHAN']}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 border-t border-gray-200 flex-shrink-0">
                                <div className="flex justify-between items-center">
                                    <div className="text-sm text-gray-600">
                                        Tổng {selectedInventoryDetail.details.length} mục hàng hóa •
                                        Chênh lệch: {selectedInventoryDetail.details.filter(d => Math.abs(parseFloat(d['CHENH_LECH']) || 0) > 0).length} mục
                                    </div>
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={handleCloseDetailModal}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                                        >
                                            Đóng
                                        </button>
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedInventoryDetail.inventoryCheck);
                                                }}
                                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span>Chỉnh sửa phiếu</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && inventoryCheckToDelete && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
                            <div className="bg-gradient-to-r from-red-600 to-red-700 px-4 py-3 rounded-t-lg">
                                <div className="flex items-center">
                                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 mr-3">
                                        <AlertTriangle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">
                                            Xác nhận xóa phiếu kiểm kê
                                        </h3>
                                        <div className="text-sm text-red-100">
                                            Hành động này không thể hoàn tác
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="mb-4">
                                    <div className="text-sm text-gray-600 mb-2">
                                        Bạn có chắc chắn muốn xóa phiếu kiểm kê này không?
                                    </div>
                                    <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                                        <div className="text-sm font-medium text-red-800">
                                            Số phiếu: {inventoryCheckToDelete['SO_PHIEU_KIEM_KE']}
                                        </div>
                                        <div className="text-sm text-red-600 mt-1">
                                            Kho: {inventoryCheckToDelete['KHO_KIEM_KE']}
                                        </div>
                                        <div className="text-sm text-red-600">
                                            Ngày: {formatDate(inventoryCheckToDelete['NGAY_KIEM_KE'])}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex space-x-3 justify-end">
                                    <button
                                        onClick={handleCloseDeleteConfirmation}
                                        disabled={isDeleting}
                                        className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        onClick={handleDeleteInventoryCheck}
                                        disabled={isDeleting}
                                        className={`px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''
                                            }`}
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
                                                <span>Xóa phiếu</span>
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
            />
        </div>
    );
};

export default KiemKeTonKho;