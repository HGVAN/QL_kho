
import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    Box, ShoppingCart, Layers, Mail, Phone, MapPin, Calendar,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye,
    DollarSign, Warehouse, AlertTriangle, TrendingUp, Image,
    Ruler, Weight, Tag, FileText, ArrowUp, ArrowDown, RefreshCw,
    Save, Copy, Printer, Building
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const XuatTam = () => {
    // State Management
    const navigate = useNavigate();

    // Bảng cha và con
    const [transactions, setTransactions] = useState([]); // NHAPXUATKHO
    const [transactionDetails, setTransactionDetails] = useState([]); // NHAPXUATKHO_CHITIET
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]); // DSKH_NCC
    const [warehouses, setWarehouses] = useState([]); // KHAIBAOKHO
    const [projects, setProjects] = useState([]); // KHAIBAOCONGTRINH_DONHANG

    // Thêm state để lưu dữ liệu bảng GIANHAP
    const [priceList, setPriceList] = useState([]);

    // Current transaction state - CẬP NHẬT THEO CẤU TRÚC BẢNG
    const [currentTransaction, setCurrentTransaction] = useState({
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
        'NGAY_NHAP_XUAT_KHO': '',
        'SO_CHUNG_TU_DI_KEM': '',
        'MA_CONG_TRINH': '',
        'GHI_CHU_DIEN_GIAI': '',
        'DIEN_GIAI': 'Xuất tạm ()', // FIX CỨNG
        'NCC_KHACH_HANG': '',
        'KHO_XUAT': '',
        'KHO_NHAP': '',
        'TONG_TIEN': 0,
        'PHU_TRACH_NHAP_XUAT_KHO': '',
        'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
    });

    // Search states for dropdowns
    const [searchKhoXuat, setSearchKhoXuat] = useState('');
    const [showKhoXuatDropdown, setShowKhoXuatDropdown] = useState(false);
    const [searchKhachHang, setSearchKhachHang] = useState('');
    const [showKhachHangDropdown, setShowKhachHangDropdown] = useState(false);
    const [searchCongTrinh, setSearchCongTrinh] = useState('');
    const [showCongTrinhDropdown, setShowCongTrinhDropdown] = useState(false);
    const [showProductCatalog, setShowProductCatalog] = useState(false);
    const [selectedCatalogProducts, setSelectedCatalogProducts] = useState([]);

    // Current transaction details
    const [currentTransactionDetails, setCurrentTransactionDetails] = useState([]);
    const [currentDetail, setCurrentDetail] = useState({
        'ID': '',
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
        'KHO_XUAT': '', // Thêm mới
        'KHO_NHAP': '', // Thêm mới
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

    // Thêm state cho danh sách nhân viên và dropdown
    const [employees, setEmployees] = useState([]); // DSNV
    const [searchPhuTrachXT, setSearchPhuTrachXT] = useState('');
    const [searchPhuTrachGH, setSearchPhuTrachGH] = useState('');
    const [showPhuTrachXTDropdown, setShowPhuTrachXTDropdown] = useState(false);
    const [showPhuTrachGHDropdown, setShowPhuTrachGHDropdown] = useState(false);

    // Thêm state mới cho lịch sử phiếu
    const [productHistory, setProductHistory] = useState([]);
    const [showProductHistory, setShowProductHistory] = useState(false);

    // Thêm state cho tìm kiếm hàng hóa
    const [searchHangHoa, setSearchHangHoa] = useState('');
    const [showHangHoaDropdown, setShowHangHoaDropdown] = useState(false);

    const [stockByWarehouse, setStockByWarehouse] = useState([]); // TON_KHO

    // Thêm ref cho dropdown hàng hóa
    const hangHoaRef = useRef(null);

    // Thêm ref cho các dropdown mới
    const phuTrachXTRef = useRef(null);
    const phuTrachGHRef = useRef(null);
    const khachHangRef = useRef(null);
    const congTrinhRef = useRef(null);

    const tableRef = useRef(null);
    const khoXuatRef = useRef(null);

    // Thêm state cho bộ lọc
    const [catalogFilters, setCatalogFilters] = useState({
        phanLoai: '',
        phanNhom: '',
        chatLieu: '',
        tonKho: 'inStock', // Mặc định chỉ hiển thị còn hàng cho xuất bán
        sortBy: 'name'
    });

    // Fetch data functions
    const fetchTransactions = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO', 'Find', {});
            // THÊM FILTER CHỈ LẤY PHIẾU Xuất tạm
            const xuatKhoTransactions = response?.filter(t =>
                t['NGHIEP_VU'] === 'Xuất tạm'
            ) || [];
            setTransactions(xuatKhoTransactions);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Lỗi khi tải danh sách phiếu nhập xuất');
        }
    };

    const fetchTransactionDetails = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Find', {});
            setTransactionDetails(response || []);
        } catch (error) {
            console.error('Error fetching transaction details:', error);
            toast.error('Lỗi khi tải chi tiết phiếu nhập xuất');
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

    const fetchProducts = async () => {
        try {
            const response = await authUtils.apiRequest('DMHH', 'Find', {});
            setProducts(response || []);
        } catch (error) {
            console.error('Error fetching products:', error);
            toast.error('Lỗi khi tải danh sách hàng hóa');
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

    const fetchWarehouses = async () => {
        try {
            const response = await authUtils.apiRequest('KHAIBAOKHO', 'Find', {});
            setWarehouses(response || []);
        } catch (error) {
            console.error('Error fetching warehouses:', error);
            toast.error('Lỗi khi tải danh sách kho');
        }
    };

    // Fetch employees function
    const fetchEmployees = async () => {
        try {
            const response = await authUtils.apiRequest('DSNV', 'Find', {});
            setEmployees(response || []);
        } catch (error) {
            console.error('Error fetching employees:', error);
            toast.error('Lỗi khi tải danh sách nhân viên');
        }
    };

    // Thêm function fetch dữ liệu GIANHAP
    const fetchPriceList = async () => {
        try {
            const response = await authUtils.apiRequest('GIANHAP', 'Find', {});
            setPriceList(response || []);
        } catch (error) {
            console.error('Error fetching price list:', error);
            toast.error('Lỗi khi tải danh sách giá');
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


    // Thêm vào useEffect để fetch dữ liệu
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
        fetchCustomers();
        fetchWarehouses();
        fetchEmployees();
        fetchProjects();
        fetchPriceList();
        fetchStockByWarehouse();
    }, []);

    // Cập nhật useEffect cho click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (khoXuatRef.current && !khoXuatRef.current.contains(event.target)) {
                setShowKhoXuatDropdown(false);
            }
            if (phuTrachXTRef.current && !phuTrachXTRef.current.contains(event.target)) {
                setShowPhuTrachXTDropdown(false);
            }
            if (phuTrachGHRef.current && !phuTrachGHRef.current.contains(event.target)) {
                setShowPhuTrachGHDropdown(false);
            }
            if (hangHoaRef.current && !hangHoaRef.current.contains(event.target)) {
                setShowHangHoaDropdown(false);
            }
            if (khachHangRef.current && !khachHangRef.current.contains(event.target)) {
                setShowKhachHangDropdown(false);
            }
            if (congTrinhRef.current && !congTrinhRef.current.contains(event.target)) {
                setShowCongTrinhDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Thêm useEffect này vào component (sau các useEffect hiện có)
    useEffect(() => {
        const total = calculateTransactionTotals(currentTransactionDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));
    }, [currentTransactionDetails]); // Dependency array

    // Generate transaction number - CHỈ CHO Xuất tạm
    const generateTransactionNumber = (date) => {
        if (!date) return '';

        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        // THÊM FILTER CHỈ TÌM PHIẾU Xuất tạm
        const xuatKhoTransactions = transactions.filter(t =>
            t['SO_PHIEU_NHAP_XUAT']?.startsWith('XT-') &&
            t['NGHIEP_VU'] === 'Xuất tạm'  // THÊM DÒNG NÀY
        );

        // Lấy số sequence cao nhất
        let maxSequence = 0;
        xuatKhoTransactions.forEach(t => {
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

    // Calculate amounts for details
    const calculateDetailAmounts = (quantity, unitPriceExport) => {
        const qty = parseFloat(quantity) || 0;
        const priceExport = parseFloat(unitPriceExport) || 0;
        return qty * priceExport;
    };

    // Calculate total amounts for transaction
    const calculateTransactionTotals = (details) => {
        const total = details.reduce((sum, detail) => sum + (parseFloat(detail['THANH_TIEN']) || 0), 0);
        return total;
    };

    // Filter functions for dropdowns
    const getFilteredWarehouses = (searchTerm) => {
        if (!searchTerm) return warehouses;
        return warehouses.filter(warehouse =>
            warehouse['TENKHO']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            warehouse['MAKHO']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const getFilteredCustomers = (searchTerm) => {
        if (!searchTerm) return customers;
        return customers.filter(customer =>
            customer['TENKHACHHANG']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer['MAKH_NCC']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    const getFilteredProjects = (searchTerm) => {
        if (!searchTerm) return projects;
        return projects.filter(project =>
            project['TENCONGTRINH']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project['MACONGTRINH']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    // Function để filter employees
    const getFilteredEmployees = (searchTerm) => {
        if (!searchTerm) return employees;
        return employees.filter(employee =>
            employee['HOVATEN']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee['MANV']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    // Function để filter hàng hóa - CHỈ HIỂN THỊ HÀNG CÓ TỒN TRONG KHO ĐÃ CHỌN
    const getFilteredProducts = (searchTerm) => {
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

    // Hàm lọc sản phẩm nâng cao - ƯU TIÊN HÀNG CÓ TỒN TRONG KHO ĐÃ CHỌN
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

        let filtered = products.filter(product => {
            // Tìm kiếm cơ bản
            const matchesSearch = !searchTerm ||
                product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product['BARCODE']?.toLowerCase().includes(searchTerm.toLowerCase());

            // Lọc theo phân loại
            const matchesPhanLoai = !catalogFilters.phanLoai ||
                product['PHANLOAI'] === catalogFilters.phanLoai;

            // Lọc theo phân nhóm  
            const matchesPhanNhom = !catalogFilters.phanNhom ||
                product['PHANNHOM'] === catalogFilters.phanNhom;

            // Lọc theo chất liệu
            const matchesChatLieu = !catalogFilters.chatLieu ||
                product['CHATLIEU_KHAC']?.includes(catalogFilters.chatLieu);

            // Lọc theo tồn kho trong kho đã chọn
            const stock = getStockByWarehouse(product['MANOIBO'], makho);
            const minStock = parseFloat(product['TON_TOITHIEU']) || 0;
            const matchesTonKho = (() => {
                switch (catalogFilters.tonKho) {
                    case 'inStock': return stock > 0;
                    case 'outOfStock': return stock === 0;
                    case 'lowStock': return stock > 0 && stock <= minStock;
                    case 'all': return true;
                    default: return stock > 0; // Mặc định chỉ hiển thị có tồn
                }
            })();

            return matchesSearch && matchesPhanLoai && matchesPhanNhom &&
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

    // Function để lấy lịch sử phiếu nhập xuất của hàng hóa
    const getProductHistory = (tenHangHoa) => {
        if (!tenHangHoa) return [];

        // Lọc tất cả chi tiết phiếu của hàng hóa này
        const allHistory = transactionDetails
            .filter(detail => detail['TEN_HANG_HOA_NVL'] === tenHangHoa)
            .map(detail => {
                // Tìm thông tin phiếu chính
                const transaction = transactions.find(t => t['SO_PHIEU_NHAP_XUAT'] === detail['SO_PHIEU_NHAP_XUAT']);
                return {
                    ...detail,
                    transactionInfo: transaction
                };
            })
            .sort((a, b) => new Date(a['NGAY_NHAP_XUAT_KHO']) - new Date(b['NGAY_NHAP_XUAT_KHO']));

        // Tìm phiếu có TON = 0 gần nhất
        let lastZeroTonIndex = -1;
        for (let i = allHistory.length - 1; i >= 0; i--) {
            if (parseFloat(allHistory[i]['TON']) === 0) {
                lastZeroTonIndex = i;
                break;
            }
        }

        // Nếu có phiếu TON = 0, chỉ lấy các phiếu sau nó
        if (lastZeroTonIndex >= 0) {
            return allHistory.slice(lastZeroTonIndex + 1);
        }

        // Nếu không có phiếu TON = 0, lấy tất cả
        return allHistory;
    };







    // Thêm function tính giá xuất tự động
    // Thêm function tính giá xuất tự động - FIXED
    const calculateExportPrice = (tenHangHoa, history) => {
        console.log('Calculating export price for:', tenHangHoa);
        console.log('History:', history);

        if (!history || history.length === 0) return 0;

        // Sắp xếp lịch sử theo ngày
        const sortedHistory = [...history].sort((a, b) =>
            new Date(a['NGAY_NHAP_XUAT_KHO']) - new Date(b['NGAY_NHAP_XUAT_KHO'])
        );

        console.log('Sorted history:', sortedHistory);

        // Phân loại phiếu nhập và xuất
        const importRecords = sortedHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('nhập'));
        const exportRecords = sortedHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('xuất'));

        console.log('Import records:', importRecords);
        console.log('Export records:', exportRecords);

        // Trường hợp 1: Chỉ có 1 phiếu nhập duy nhất
        if (importRecords.length === 1 && exportRecords.length === 0) {
            const price = parseFloat(importRecords[0]['DON_GIA_NHAP_KHO']) || 0;
            console.log('Case 1: Single import, price:', price);
            return price;
        }

        // Trường hợp 2: Có nhiều phiếu nhập nhưng không có phiếu xuất
        if (importRecords.length > 1 && exportRecords.length === 0) {
            const totalThanhTien = importRecords.reduce((sum, record) =>
                sum + (parseFloat(record['THANH_TIEN']) || 0), 0
            );
            const latestImportTon = parseFloat(importRecords[importRecords.length - 1]['TON']) || 0;

            const price = latestImportTon > 0 ? totalThanhTien / latestImportTon : 0;
            console.log('Case 2: Multiple imports, no exports');
            console.log('Total thanh tien:', totalThanhTien);
            console.log('Latest ton:', latestImportTon);
            console.log('Calculated price:', price);
            return price;
        }

        // Trường hợp 3: Có cả phiếu nhập và xuất
        // Trường hợp 3: Có cả phiếu nhập và xuất - FIXED
        if (importRecords.length > 0 && exportRecords.length > 0) {
            // Tìm phiếu xuất gần nhất
            const latestExport = exportRecords[exportRecords.length - 1];
            const latestExportDate = new Date(latestExport['NGAY_NHAP_XUAT_KHO']);

            console.log('Case 3: Both imports and exports');
            console.log('Latest export:', latestExport);
            console.log('Latest export date:', latestExportDate.toISOString());

            // Lấy tất cả phiếu nhập sau phiếu xuất gần nhất
            const importsAfterLatestExport = importRecords.filter(record => {
                const recordDate = new Date(record['NGAY_NHAP_XUAT_KHO']);
                console.log('Comparing dates:', recordDate.toISOString(), 'vs', latestExportDate.toISOString());

                // **QUAN TRỌNG**: So sánh cả ngày và ID để đảm bảo đúng thứ tự
                if (recordDate.getTime() > latestExportDate.getTime()) {
                    return true;
                } else if (recordDate.getTime() === latestExportDate.getTime()) {
                    // Nếu cùng ngày, so sánh theo ID hoặc số phiếu
                    return record['SO_PHIEU_NHAP_XUAT'] > latestExport['SO_PHIEU_NHAP_XUAT'];
                }
                return false;
            });

            console.log('Imports after latest export:', importsAfterLatestExport);

            // Nếu có phiếu nhập sau phiếu xuất gần nhất
            if (importsAfterLatestExport.length > 0) {
                const giaOfLatestExport = parseFloat(latestExport['GIA']) || 0;
                const totalThanhTienAfterExport = importsAfterLatestExport.reduce((sum, record) =>
                    sum + (parseFloat(record['THANH_TIEN']) || 0), 0
                );
                const latestImportTon = parseFloat(importsAfterLatestExport[importsAfterLatestExport.length - 1]['TON']) || 0;

                const price = latestImportTon > 0 ? (giaOfLatestExport + totalThanhTienAfterExport) / latestImportTon : 0;

                console.log('GIA of latest export:', giaOfLatestExport);
                console.log('Total thanh tien after export:', totalThanhTienAfterExport);
                console.log('Latest import ton:', latestImportTon);
                console.log('Formula: (', giaOfLatestExport, '+', totalThanhTienAfterExport, ') /', latestImportTon, '=', price);

                return price;
            } else {
                // **FALLBACK**: Nếu không tìm thấy phiếu nhập sau xuất, 
                // có thể do dữ liệu ngày giờ không chính xác
                // Hãy thử logic khác: lấy tất cả phiếu nhập từ phiếu xuất trở về sau
                console.log('No imports found after export by date comparison');
                console.log('Trying alternative logic...');

                // Sử dụng index thay vì so sánh ngày
                const latestExportIndex = sortedHistory.findIndex(h =>
                    h['SO_PHIEU_NHAP_XUAT'] === latestExport['SO_PHIEU_NHAP_XUAT']
                );

                const importsAfterExportByIndex = sortedHistory
                    .slice(latestExportIndex + 1)
                    .filter(h => h['NGHIEP_VU']?.toLowerCase().includes('nhập'));

                console.log('Imports after export by index:', importsAfterExportByIndex);

                if (importsAfterExportByIndex.length > 0) {
                    const giaOfLatestExport = parseFloat(latestExport['GIA']) || 0;
                    const totalThanhTienAfterExport = importsAfterExportByIndex.reduce((sum, record) =>
                        sum + (parseFloat(record['THANH_TIEN']) || 0), 0
                    );
                    const latestImportTon = parseFloat(importsAfterExportByIndex[importsAfterExportByIndex.length - 1]['TON']) || 0;

                    const price = latestImportTon > 0 ? (giaOfLatestExport + totalThanhTienAfterExport) / latestImportTon : 0;

                    console.log('Alternative calculation:');
                    console.log('GIA of latest export:', giaOfLatestExport);
                    console.log('Total thanh tien after export:', totalThanhTienAfterExport);
                    console.log('Latest import ton:', latestImportTon);
                    console.log('Formula: (', giaOfLatestExport, '+', totalThanhTienAfterExport, ') /', latestImportTon, '=', price);

                    return price;
                }

                // Nếu thực sự không có phiếu nhập sau xuất
                const latestExportTon = parseFloat(latestExport['TON']) || 0;
                const latestExportGia = parseFloat(latestExport['GIA']) || 0;

                const price = latestExportTon > 0 ? latestExportGia / latestExportTon : 0;
                console.log('Final fallback - using export price:', price);
                return price;
            }
        }

        console.log('No matching case, returning 0');
        return 0;
    };

    // Hàm hiển thị hình ảnh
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

    // Lấy danh sách unique values cho bộ lọc
    const getUniqueValues = (field) => {
        return [...new Set(products.map(p => p[field]).filter(Boolean))];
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
                'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
                'NGAY_NHAP_XUAT_KHO': transaction['NGAY_NHAP_XUAT_KHO'] || '',
                'SO_CHUNG_TU_DI_KEM': transaction['SO_CHUNG_TU_DI_KEM'] || '',
                'MA_CONG_TRINH': transaction['MA_CONG_TRINH'] || '',
                'GHI_CHU_DIEN_GIAI': transaction['GHI_CHU_DIEN_GIAI'] || '',
                'DIEN_GIAI': transaction['DIEN_GIAI'] || 'Xuất tạm ()',
                'NCC_KHACH_HANG': transaction['NCC_KHACH_HANG'] || '',
                'KHO_XUAT': transaction['KHO_XUAT'] || '',
                'KHO_NHAP': transaction['KHO_NHAP'] || '',
                'TONG_TIEN': transaction['TONG_TIEN'] || 0,
                'PHU_TRACH_NHAP_XUAT_KHO': transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || ''
            });

            // Set search values for existing data
            setSearchKhoXuat(transaction['KHO_XUAT'] || '');
            setSearchPhuTrachXT(transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '');
            setSearchPhuTrachGH(transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || '');
            setSearchKhachHang(transaction['NCC_KHACH_HANG'] || '');

            // Tìm tên công trình từ mã công trình
            const project = projects.find(p => p['MACONGTRINH'] === transaction['MA_CONG_TRINH']);
            setSearchCongTrinh(project ? project['TENCONGTRINH'] : transaction['MA_CONG_TRINH'] || '');

            // Load transaction details
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT']);
            setCurrentTransactionDetails(details);
        } else {
            setIsEditMode(false);
            const today = new Date().toISOString().split('T')[0];

            // Tạo số phiếu ngay khi khởi tạo
            const generatedNumber = generateTransactionNumber(today);

            setCurrentTransaction({
                'SO_PHIEU_NHAP_XUAT': generatedNumber,
                'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
                'NGAY_NHAP_XUAT_KHO': today,
                'SO_CHUNG_TU_DI_KEM': '',
                'MA_CONG_TRINH': '',
                'GHI_CHU_DIEN_GIAI': '',
                'DIEN_GIAI': 'Xuất tạm ()', // FIX CỨNG
                'NCC_KHACH_HANG': '',
                'KHO_XUAT': '',
                'KHO_NHAP': '',
                'TONG_TIEN': 0,
                'PHU_TRACH_NHAP_XUAT_KHO': '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
            });
            setCurrentTransactionDetails([]);
            setSearchKhoXuat('');
            setSearchPhuTrachXT('');
            setSearchPhuTrachGH('');
            setSearchKhachHang('');
            setSearchCongTrinh('');
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentTransactionDetails([]);
        setShowKhoXuatDropdown(false);
        setShowPhuTrachXTDropdown(false);
        setShowPhuTrachGHDropdown(false);
        setShowKhachHangDropdown(false);
        setShowCongTrinhDropdown(false);
        setSearchKhoXuat('');
        setSearchPhuTrachXT('');
        setSearchPhuTrachGH('');
        setSearchKhachHang('');
        setSearchCongTrinh('');
    };

    // Form handlers for transaction
    const handleInputChange = (field, value) => {
        setCurrentTransaction(prev => {
            const updated = { ...prev, [field]: value };

            // Auto-generate transaction number when date changes
            if (field === 'NGAY_NHAP_XUAT_KHO' && value && !isEditMode) {
                updated['SO_PHIEU_NHAP_XUAT'] = generateTransactionNumber(value);
            }

            return updated;
        });
    };

    // Handler functions cho selection
    const handleKhoXuatSelect = (warehouse) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_XUAT': warehouse['TENKHO']
        }));
        setSearchKhoXuat(warehouse['TENKHO']);
        setShowKhoXuatDropdown(false);
    };

    const handlePhuTrachXTSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_NHAP_XUAT_KHO': employee['HOVATEN']
        }));
        setSearchPhuTrachXT(employee['HOVATEN']);
        setShowPhuTrachXTDropdown(false);
    };

    const handlePhuTrachGHSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_GIAO_HANG_NHAN_HANG': employee['HOVATEN']
        }));
        setSearchPhuTrachGH(employee['HOVATEN']);
        setShowPhuTrachGHDropdown(false);
    };

    // Handler function cho KHACH_HANG
    const handleKhachHangSelect = (customer) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'NCC_KHACH_HANG': customer['TENKHACHHANG']
        }));
        setSearchKhachHang(customer['TENKHACHHANG']);
        setShowKhachHangDropdown(false);
    };

    // Handler function cho MA_CONG_TRINH
    const handleCongTrinhSelect = (project) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'MA_CONG_TRINH': project['MACONGTRINH']
        }));
        setSearchCongTrinh(project['TENCONGTRINH']);
        setShowCongTrinhDropdown(false);
    };

    // Cập nhật hàm handleHangHoaSelect để sử dụng giá xuất tự động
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

    // Detail management functions
    const handleAddDetail = () => {
        // Kiểm tra đã chọn kho chưa
        if (!currentTransaction['KHO_XUAT']) {
            toast.error('Vui lòng chọn kho xuất trước khi thêm hàng hóa!');
            return;
        }
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
            'KHO_XUAT': currentTransaction['KHO_XUAT'], // Lấy từ bảng cha
            'KHO_NHAP': currentTransaction['KHO_NHAP'], // Lấy từ bảng cha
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

    // Component hiển thị lịch sử phiếu - CẬP NHẬT CHO XUẤT BÁN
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

                                return (
                                    <div key={index} className="bg-white rounded-lg p-3 border border-gray-200 text-xs">
                                        {/* Header - Thông tin chính */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${isImport ? 'bg-green-50 text-green-700' : 'bg-orange-50 text-orange-700'
                                                    }`}>
                                                    {isImport ? (
                                                        <ArrowDown className="w-3 h-3 mr-1" />
                                                    ) : (
                                                        <ArrowUp className="w-3 h-3 mr-1" />
                                                    )}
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

                                        {/* Body - Grid thông tin */}
                                        <div className="grid grid-cols-5 gap-3 items-center">
                                            {/* Số lượng */}
                                            <div className={`text-center px-2 py-2 rounded ${isImport ? 'bg-green-100 text-green-800' : 'bg-orange-100 text-orange-800'
                                                }`}>
                                                <div className="font-medium text-xs">
                                                    {isImport ? 'Nhập' : 'Xuất'}
                                                </div>
                                                <div className="font-bold">
                                                    {history['SL_XUAT_NHAP_THUC_TE']}
                                                </div>
                                            </div>

                                            {/* Đơn giá */}
                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Đơn giá</div>
                                                <div className={`font-medium text-xs ${isImport ? 'text-green-600' : 'text-orange-600'
                                                    }`}>
                                                    {isImport && history['DON_GIA_NHAP_KHO'] && (
                                                        formatCurrency(history['DON_GIA_NHAP_KHO'])
                                                    )}
                                                    {isExport && history['DON_GIA_XUAT_KHO'] && (
                                                        formatCurrency(history['DON_GIA_XUAT_KHO'])
                                                    )}
                                                </div>
                                            </div>

                                            {/* Thành tiền */}
                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Thành tiền</div>
                                                <div className="font-bold text-blue-600 text-xs">
                                                    {formatCurrency(history['THANH_TIEN'])}
                                                </div>
                                            </div>

                                            {/* Tồn kho */}
                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Tồn</div>
                                                <div className={`px-2 py-1 rounded font-medium text-xs ${parseFloat(history['TON']) === 0
                                                    ? 'bg-yellow-100 text-yellow-800'
                                                    : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {history['TON']}
                                                </div>
                                            </div>

                                            {/* Giá tồn */}
                                            <div className="text-center">
                                                <div className="text-gray-500 text-xs mb-1">Giá tồn</div>
                                                <div className="text-orange-600 font-medium text-xs">
                                                    {formatCurrency(history['GIA'])}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Footer - Ghi chú (nếu có) */}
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

                    {/* Empty state */}
                    {productHistory.length === 0 && (
                        <div className="text-center py-8 text-blue-600">
                            <Package className="w-12 h-12 mx-auto mb-3 text-blue-400" />
                            <p className="text-sm font-medium">Chưa có lịch sử phiếu nào</p>
                            <p className="text-xs text-blue-500 mt-1">
                                Lịch sử sẽ hiển thị khi có giao dịch nhập/xuất cho hàng hóa này
                            </p>
                        </div>
                    )}

                    {/* Summary */}
                    {productHistory.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-blue-200">
                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="bg-blue-100 rounded-lg p-2">
                                    <div className="text-xs text-blue-600 mb-1">Tổng phiếu</div>
                                    <div className="font-bold text-blue-800">{productHistory.length}</div>
                                </div>
                                <div className="bg-green-100 rounded-lg p-2">
                                    <div className="text-xs text-green-600 mb-1">Phiếu nhập</div>
                                    <div className="font-bold text-green-800">
                                        {productHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('nhập')).length}
                                    </div>
                                </div>
                                <div className="bg-orange-100 rounded-lg p-2">
                                    <div className="text-xs text-orange-600 mb-1">Phiếu xuất</div>
                                    <div className="font-bold text-orange-800">
                                        {productHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('xuất')).length}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    };

    // Cập nhật hàm handleDetailInputChange cho xuất bán
    const handleDetailInputChange = (field, value) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, [field]: value };

            // Auto-fill product info when product name is selected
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

                    // Tự động tính giá xuất
                    const calculatedExportPrice = calculateExportPrice(value, history);
                    updated['DON_GIA_XUAT_KHO'] = calculatedExportPrice;
                    updated['DON_GIA_NHAP_KHO'] = 0;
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

            // Validation cho giá xuất - KHÔNG CHO PHÉP SỐ ÂM
            if (field === 'DON_GIA_XUAT_KHO' && parseFloat(value) < 0) {
                return prev;
            }

            // Tính toán khi thay đổi số lượng hoặc giá xuất
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_XUAT_KHO') {
                const quantity = parseFloat(updated['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceExport = parseFloat(updated['DON_GIA_XUAT_KHO']) || 0;
                const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;

                // Tính thành tiền và tồn kho mới
                const amount = quantity * priceExport;
                const newTon = Math.max(0, originalTon - quantity);
                const newGia = newTon * priceExport;

                updated['THANH_TIEN'] = amount;
                updated['TON'] = newTon;
                updated['GIA'] = newGia;
                updated['DON_GIA_NHAP_KHO'] = 0; // Đảm bảo giá nhập = 0
            }

            return updated;
        });
    };

    const handleSaveDetail = () => {
        if (!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE']) {
            toast.error('Vui lòng chọn hàng hóa và nhập số lượng thực tế');
            return;
        }

        if (!currentDetail['DON_GIA_XUAT_KHO']) {
            toast.error('Vui lòng nhập đơn giá xuất');
            return;
        }

        const updatedDetail = {
            'ID': editingDetailIndex >= 0 ? currentDetail['ID'] : `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + 1}`,
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
            'KHO_XUAT': currentTransaction['KHO_XUAT'], // Lấy từ bảng cha
            'KHO_NHAP': currentTransaction['KHO_NHAP'], // Lấy từ bảng cha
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
            'GHI_CHU': currentDetail['GHI_CHU'] || ''
        };

        let updatedDetails;
        if (editingDetailIndex >= 0) {
            updatedDetails = [...currentTransactionDetails];
            updatedDetails[editingDetailIndex] = updatedDetail;
        } else {
            updatedDetails = [...currentTransactionDetails, updatedDetail];
        }

        setCurrentTransactionDetails(updatedDetails);

        const total = calculateTransactionTotals(updatedDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));

        setShowAddDetailModal(false);
        setEditingDetailIndex(-1);

        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': '',
            'NGHIEP_VU': 'Xuất tạm',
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

        if (!transaction['NGAY_NHAP_XUAT_KHO']) errors.push('Ngày xuất không được để trống');
        if (!transaction['SO_PHIEU_NHAP_XUAT']) errors.push('Số phiếu không được để trống');
        if (!transaction['KHO_XUAT']) errors.push('Kho xuất là bắt buộc');
        if (details.length === 0) errors.push('Phải có ít nhất một chi tiết hàng hóa');

        return errors;
    };

    // Cập nhật hàm handleSaveTransaction cho xuất bán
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

            // Chuẩn bị dữ liệu NHAPXUATKHO
            const transactionData = {
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': 'Xuất tạm', // FIX CỨNG
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'SO_CHUNG_TU_DI_KEM': currentTransaction['SO_CHUNG_TU_DI_KEM'] || '',
                'MA_CONG_TRINH': currentTransaction['MA_CONG_TRINH'] || '',
                'GHI_CHU_DIEN_GIAI': currentTransaction['GHI_CHU_DIEN_GIAI'] || '',
                'DIEN_GIAI': currentTransaction['DIEN_GIAI'] || 'Xuất tạm ()',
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

                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Edit', {
                    "Rows": [transactionData]
                });

                if (oldDetails.length > 0) {
                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                        "Rows": oldDetails.map(d => ({ "ID": d['ID'] }))
                    });
                }

                if (currentTransactionDetails.length > 0) {
                    const detailsToAdd = currentTransactionDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_NHAP_XUAT': detail['SO_PHIEU_NHAP_XUAT'],
                        'NGHIEP_VU': 'Xuất tạm',
                        'KHO_XUAT': currentTransaction['KHO_XUAT'], // Thêm mới
                        'KHO_NHAP': currentTransaction['KHO_NHAP'], // Thêm mới
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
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
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Cập nhật phiếu xuất tạm thành công!');

            } else {
                // === THÊM PHIẾU MỚI ===
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
                    "Rows": [transactionData]
                });

                if (currentTransactionDetails.length > 0) {
                    const detailsToAdd = currentTransactionDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_NHAP_XUAT': detail['SO_PHIEU_NHAP_XUAT'],
                        'NGHIEP_VU': 'Xuất tạm',
                        'KHO_XUAT': currentTransaction['KHO_XUAT'], // Thêm mới
                        'KHO_NHAP': currentTransaction['KHO_NHAP'], // Thêm mới
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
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
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Thêm phiếu xuất tạm thành công!');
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
            toast.error('Bạn không có quyền xóa phiếu xuất tạm!');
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

            if (details.length > 0) {
                await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                    "Rows": details.map(d => ({ "ID": d['ID'] }))
                });
            }

            await authUtils.apiRequestKHO('NHAPXUATKHO', 'Delete', {
                "Rows": [{ "SO_PHIEU_NHAP_XUAT": transactionToDelete['SO_PHIEU_NHAP_XUAT'] }]
            });

            toast.success('Xóa phiếu xuất tạm thành công!');

            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts();
            await fetchStockByWarehouse();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            toast.error('Có lỗi xảy ra khi xóa phiếu xuất tạm');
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
            toast.error('Không tìm thấy thông tin phiếu xuất tạm');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedTransactionDetail(null);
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

    // Combine transaction with its first detail for display
    const getTransactionsWithDetails = () => {
        return transactions.map(transaction => {
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT']);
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
                transaction['NCC_KHACH_HANG']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['MA_CONG_TRINH']?.toLowerCase().includes(search.toLowerCase()) ||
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

    // Toggle chọn sản phẩm trong catalog
    const handleToggleCatalogProduct = (product) => {
        // Kiểm tra đã chọn kho chưa
        if (!currentTransaction['KHO_XUAT']) {
            toast.error('Vui lòng chọn kho xuất trước khi chọn hàng hóa!');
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
        const newDetails = selectedCatalogProducts.map((product, index) => {
            const currentTon = parseFloat(product['TON']) || 0;
            const currentPrice = parseFloat(product['GIANHAP']) || 0;

            // Load lịch sử và tính giá xuất tự động
            const history = getProductHistory(product['TENHANGHOA_VT']);
            const calculatedExportPrice = calculateExportPrice(product['TENHANGHOA_VT'], history);

            return {
                'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + index + 1}`,
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': 'Xuất tạm',
                'KHO_XUAT': currentTransaction['KHO_XUAT'], // Thêm mới
                'KHO_NHAP': currentTransaction['KHO_NHAP'], // Thêm mới
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'MA_HANG_HOA_NVL': product['MANOIBO'] || '',
                'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'],
                'DVT': product['DONVITINH'] || '',
                'SL_THEO_CHUNG_TU': 0,
                'SL_XUAT_NHAP_THUC_TE': 0,
                'DON_GIA_NHAP_KHO': 0,
                'DON_GIA_XUAT_KHO': calculatedExportPrice,
                'THANH_TIEN': 0,
                'TON_ORIGINAL': currentTon,
                'TON': currentTon,
                'GIA': currentTon * calculatedExportPrice,
                'GHI_CHU': ''
            };
        });

        setCurrentTransactionDetails(prev => [...prev, ...newDetails]);
        setShowProductCatalog(false);
        setSelectedCatalogProducts([]);
        setSearchHangHoa('');

        toast.success(`Đã thêm ${newDetails.length} hàng hóa vào phiếu!`);
    };

    // Xử lý chỉnh sửa trực tiếp trong view chính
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

            if (field === 'DON_GIA_XUAT_KHO' && parseFloat(value) < 0) {
                return prev;
            }

            detail[field] = value;

            // Tính toán lại nếu cần
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_XUAT_KHO') {
                const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceExport = parseFloat(detail['DON_GIA_XUAT_KHO']) || 0;
                const originalTon = parseFloat(detail['TON_ORIGINAL']) || 0;

                const amount = quantity * priceExport;
                const newTon = Math.max(0, originalTon - quantity);
                const newGia = newTon * priceExport;

                detail['THANH_TIEN'] = amount;
                detail['TON'] = newTon;
                detail['GIA'] = newGia;
                detail['DON_GIA_NHAP_KHO'] = 0; // Đảm bảo giá nhập = 0
            }

            updated[index] = detail;
            return updated;
        });

        // XÓA setTimeout này đi - useEffect sẽ tự động tính tổng tiền
    };

    // Get sort direction icon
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

    // Thêm hàm này vào đầu component
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        // Lấy ngày/tháng/năm theo local timezone
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`; // Trả về format YYYY-MM-DD
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with white background */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Page Title */}
                        <div className="flex items-center space-x-3">
                            <div className="bg-orange-100 rounded-lg p-2">
                                <ArrowUp className="h-6 w-6 text-orange-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Xuất tạm</h1>
                                <p className="text-sm text-gray-500">Quản lý phiếu xuất tạm cho khách hàng</p>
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
                                            placeholder="Tìm kiếm theo số phiếu, mã hàng, khách hàng, công trình..."
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                    {search && (
                                        <div className="mt-3 text-sm text-orange-600 bg-orange-50 rounded-lg px-3 py-2">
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
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateTo}
                                                onChange={(e) => setFilterDateTo(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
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
                                    ? 'bg-orange-50 text-orange-700 border-orange-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Search className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Tìm kiếm</span>
                            </button>

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${showFilters
                                    ? 'bg-orange-50 text-orange-700 border-orange-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Bộ lọc</span>
                            </button>

                            {(isAdmin || isManager) && (
                                <button
                                    onClick={() => handleOpenModal()}
                                    className="inline-flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Thêm phiếu xuất
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {/* Tổng phiếu xuất */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-orange-100">
                                    <ArrowUp className="h-6 w-6 text-orange-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phiếu xuất</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {transactions.filter(t => t['NGHIEP_VU'] === 'Xuất tạm').length}
                                    </p>
                                    <p className="text-xs text-gray-500">Phiếu xuất tạm</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tổng tiền bán */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <DollarSign className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng doanh thu</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(
                                            transactions
                                                .filter(t => t['NGHIEP_VU'] === 'Xuất tạm')
                                                .reduce((sum, t) => sum + (parseFloat(t['TONG_TIEN']) || 0), 0)
                                        )}
                                    </p>
                                    <p className="text-xs text-gray-500">Tổng giá trị xuất tạm</p>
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
                                            return t['NGHIEP_VU'] === 'Xuất tạm' &&
                                                transDate.getMonth() === currentDate.getMonth() &&
                                                transDate.getFullYear() === currentDate.getFullYear();
                                        }).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Phiếu xuất trong tháng</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section - Tiếp tục với phần còn lại tương tự như trang nhập mua hàng nhưng cập nhật màu sắc và ngữ cảnh cho xuất bán */}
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
                                            <span>Ngày xuất</span>
                                            {getSortIcon('NGAY_NHAP_XUAT_KHO')}
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Khách hàng & Công trình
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
                                            className="hover:bg-orange-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900 group-hover:text-orange-600">
                                                    {transaction['SO_PHIEU_NHAP_XUAT']}
                                                </div>
                                                {transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div className="text-xs text-gray-500">
                                                        CT: {transaction['SO_CHUNG_TU_DI_KEM']}
                                                    </div>
                                                )}
                                                <div className="text-xs text-orange-600 font-medium">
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
                                                <div className="text-sm font-medium text-gray-900">
                                                    {transaction['NCC_KHACH_HANG']}
                                                </div>
                                                {transaction['MA_CONG_TRINH'] && (
                                                    <div className="text-xs text-gray-500">
                                                        CT: {transaction['MA_CONG_TRINH']}
                                                    </div>
                                                )}
                                                {transaction['KHO_XUAT'] && (
                                                    <div className="text-xs text-gray-500">
                                                        Xuất từ: {transaction['KHO_XUAT']}
                                                    </div>
                                                )}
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
                                                        <div className="text-xs text-orange-600 italic">
                                                            +{transaction.detailCount - 2} mục khác...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-orange-600">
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
                                                                className="action-btn text-orange-600 hover:text-orange-900 p-2 rounded-lg hover:bg-orange-50 transition-all"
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
                                                    <ArrowUp className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Chưa có phiếu xuất tạm nào</p>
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
                                        className="p-4 hover:bg-orange-50 cursor-pointer transition-colors"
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
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg border border-orange-300">
                                                            <ArrowUp className="w-5 h-5 text-orange-600" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {transaction['SO_PHIEU_NHAP_XUAT']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
                                                        </div>
                                                        <div className="text-xs text-orange-600 font-medium">
                                                            {transaction.detailCount} mục hàng
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="font-medium">KH: {transaction['NCC_KHACH_HANG']}</div>
                                                    {transaction['MA_CONG_TRINH'] && (
                                                        <div>CT: {transaction['MA_CONG_TRINH']}</div>
                                                    )}
                                                    <div className="font-semibold text-orange-600">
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
                                                                className="action-btn p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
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
                                    <ArrowUp className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Chưa có phiếu xuất tạm nào.</p>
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
                                        className="ml-2 border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-orange-500"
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
                                                        ? 'bg-orange-600 text-white shadow-lg'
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

            {/* Add/Edit Modal - Full Height */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header - Fixed */}
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowUp className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật phiếu xuất tạm' : 'Thêm phiếu xuất tạm mới'}
                                            </h3>
                                            <div className="text-sm text-orange-100 flex items-center space-x-2">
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
                                                <FileText className="h-4 w-4 mr-2 text-orange-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Số phiếu xuất */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Số phiếu xuất
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentTransaction['SO_PHIEU_NHAP_XUAT']}
                                                            onChange={(e) => handleInputChange('SO_PHIEU_NHAP_XUAT', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all bg-gray-50 text-xs font-mono"
                                                            readOnly
                                                            placeholder="Tự động tạo"
                                                        />
                                                    </div>
                                                    {/* Ngày xuất */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Ngày xuất <span className="text-orange-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={formatDateForInput(currentTransaction['NGAY_NHAP_XUAT_KHO'])}
                                                            onChange={(e) => handleInputChange('NGAY_NHAP_XUAT_KHO', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                            required
                                                        />
                                                    </div>
                                                </div>

                                                {/* Số chứng từ đi kèm */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Số chứng từ đi kèm
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentTransaction['SO_CHUNG_TU_DI_KEM']}
                                                        onChange={(e) => handleInputChange('SO_CHUNG_TU_DI_KEM', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                        placeholder="Hóa đơn, chứng từ kèm theo..."
                                                    />
                                                </div>

                                                {/* Diễn giải */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Diễn giải
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentTransaction['DIEN_GIAI']}
                                                        onChange={(e) => handleInputChange('DIEN_GIAI', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
                                                        placeholder="Xuất tạm ()"
                                                    />
                                                </div>

                                                {/* Ghi chú diễn giải */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Ghi chú diễn giải
                                                    </label>
                                                    <textarea
                                                        value={currentTransaction['GHI_CHU_DIEN_GIAI']}
                                                        onChange={(e) => handleInputChange('GHI_CHU_DIEN_GIAI', e.target.value)}
                                                        rows="2"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs resize-none"
                                                        placeholder="Ghi chú thêm về phiếu xuất..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin khách hàng & công trình */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Building className="h-4 w-4 mr-2 text-blue-600" />
                                                Khách hàng & Công trình
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Khách hàng */}
                                                <div className="relative" ref={khachHangRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Khách hàng
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchKhachHang}
                                                            onChange={(e) => {
                                                                setSearchKhachHang(e.target.value);
                                                                setShowKhachHangDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'NCC_KHACH_HANG': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowKhachHangDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm khách hàng..."
                                                        />
                                                        <Building className="w-3 h-3 text-blue-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchKhachHang && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchKhachHang('');
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'NCC_KHACH_HANG': ''
                                                                    }));
                                                                    setShowKhachHangDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showKhachHangDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-blue-50">
                                                                    <div className="text-xs font-medium text-blue-800 flex items-center">
                                                                        <Building className="w-3 h-3 mr-1" />
                                                                        Danh sách khách hàng
                                                                    </div>
                                                                </div>

                                                                {getFilteredCustomers(searchKhachHang).map((customer, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleKhachHangSelect(customer)}
                                                                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="text-xs font-medium text-gray-900">
                                                                            {customer['TENKHACHHANG']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            Mã: {customer['MAKH_NCC']}
                                                                        </div>
                                                                    </div>
                                                                ))}
                                                                {getFilteredCustomers(searchKhachHang).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy khách hàng nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Mã công trình*/}
                                                <div className="relative" ref={congTrinhRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Mã công trình
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchCongTrinh}
                                                            onChange={(e) => {
                                                                setSearchCongTrinh(e.target.value);
                                                                setShowCongTrinhDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'MA_CONG_TRINH': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowCongTrinhDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm công trình hoặc nhập mã..."
                                                        />
                                                        <Building className="w-3 h-3 text-purple-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchCongTrinh && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchCongTrinh('');
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'MA_CONG_TRINH': ''
                                                                    }));
                                                                    setShowCongTrinhDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showCongTrinhDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-purple-50">
                                                                    <div className="text-xs font-medium text-purple-800 flex items-center">
                                                                        <Building className="w-3 h-3 mr-1" />
                                                                        Danh sách công trình
                                                                    </div>
                                                                </div>

                                                                {getFilteredProjects(searchCongTrinh).map((project, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleCongTrinhSelect(project)}
                                                                        className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                                    >
                                                                        <div className="text-xs font-medium text-gray-900">
                                                                            {project['TENCONGTRINH']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500">
                                                                            Mã: {project['MACONGTRINH']}
                                                                        </div>
                                                                    </div>
                                                                ))}

                                                                {/* Option để nhập thủ công */}
                                                                <div
                                                                    onClick={() => {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'MA_CONG_TRINH': searchCongTrinh
                                                                        }));
                                                                        setShowCongTrinhDropdown(false);
                                                                    }}
                                                                    className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 bg-gray-50"
                                                                >
                                                                    <div className="text-xs font-medium text-blue-600">
                                                                        Nhập thủ công: "{searchCongTrinh}"
                                                                    </div>
                                                                    <div className="text-xs text-gray-500">
                                                                        Sử dụng mã này nếu không tìm thấy trong danh sách
                                                                    </div>
                                                                </div>

                                                                {getFilteredProjects(searchCongTrinh).length === 0 && searchCongTrinh && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy công trình nào. Bạn có thể nhập thủ công.
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin kho xuất & nhân viên */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-orange-600" />
                                                Thông tin kho xuất
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Kho xuất - BẮT BUỘC */}
                                                <div className="relative" ref={khoXuatRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Kho xuất <span className="text-orange-500">*</span>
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
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm kho xuất..."
                                                            required
                                                        />
                                                        <ArrowUp className="w-3 h-3 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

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
                                                                <div className="p-2 border-b border-gray-200 bg-orange-50">
                                                                    <div className="text-xs font-medium text-orange-800 flex items-center">
                                                                        <Warehouse className="w-3 h-3 mr-1" />
                                                                        Danh sách kho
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

                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Phụ trách xuất tạm */}
                                                    <div className="relative" ref={phuTrachXTRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách xuất
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachXT}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachXT(e.target.value);
                                                                    setShowPhuTrachXTDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachXTDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-blue-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachXT && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachXT('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                        setShowPhuTrachXTDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachXTDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-blue-50">
                                                                        <div className="text-xs font-medium text-blue-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachXT).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachXTSelect(employee)}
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

                                                    {/* Phụ trách giao hàng */}
                                                    <div className="relative" ref={phuTrachGHRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách giao hàng
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachGH}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachGH(e.target.value);
                                                                    setShowPhuTrachGHDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachGHDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachGH && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachGH('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                        setShowPhuTrachGHDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachGHDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-orange-50">
                                                                        <div className="text-xs font-medium text-orange-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachGH).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachGHSelect(employee)}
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

                                        {/* Tổng tiền */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2 text-orange-600" />
                                                Tổng tiền
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="bg-orange-50 rounded-lg p-3 border border-orange-200">
                                                    <label className="block text-xs font-medium text-orange-700 mb-1">Tổng doanh thu (VNĐ)</label>
                                                    <div className="text-xl font-bold text-orange-600">
                                                        {formatCurrency(currentTransaction['TONG_TIEN'])}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Chi tiết hàng hóa xuất - tiếp tục tương tự */}
                                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                                        <div className="bg-gray-50 rounded-lg p-4 flex-1 flex flex-col">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                                                    <Package className="h-4 w-4 mr-2 text-orange-600" />
                                                    Chi tiết hàng hóa xuất ({currentTransactionDetails.length} mục)
                                                </h4>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => setShowProductCatalog(true)}
                                                        className="inline-flex items-center px-3 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                    >
                                                        <Layers className="w-3 h-3 mr-1" />
                                                        Chọn từ danh mục
                                                    </button>
                                                    {/* <button
                                                        onClick={handleAddDetail}
                                                        className="inline-flex items-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                    >
                                                        <Plus className="w-3 h-3 mr-1" />
                                                        Thêm hàng hóa
                                                    </button> */}
                                                </div>
                                            </div>

                                            {/* List of details - Scrollable - CHỈ HIỂN THỊ HÀNG CÓ TỒN KHO */}
                                            <div className="flex-1 overflow-y-auto">
                                                {currentTransactionDetails.length > 0 ? (
                                                    <div className="space-y-3">
                                                        {currentTransactionDetails.map((detail, index) => (
                                                            <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                                <div className="grid grid-cols-12 gap-4">
                                                                    {/* Thông tin hàng hóa */}
                                                                    <div className="col-span-12 md:col-span-4">
                                                                        <div className="flex items-start space-x-3">
                                                                            <div className="w-8 h-8 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                <Package className="w-4 h-4 text-orange-600" />
                                                                            </div>
                                                                            <div className="flex-1 min-w-0">
                                                                                <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                                    {detail['TEN_HANG_HOA_NVL']}
                                                                                </h5>
                                                                                <p className="text-xs text-gray-500 font-mono mt-1">
                                                                                    {detail['MA_HANG_HOA_NVL']}
                                                                                </p>
                                                                                <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800 mt-1">
                                                                                    <Weight className="w-3 h-3 mr-1" />
                                                                                    {detail['DVT']}
                                                                                </span>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    {/* Editable Số lượng xuất */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">SL xuất *</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['SL_XUAT_NHAP_THUC_TE']}
                                                                            onChange={(e) => handleDirectEdit(index, 'SL_XUAT_NHAP_THUC_TE', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                                                                            min="0"
                                                                            max={detail['TON_ORIGINAL'] || 999999}
                                                                            step="1"
                                                                            required
                                                                            placeholder="Nhập SL"
                                                                        />
                                                                        {/* Hiển thị tồn kho */}
                                                                        {detail['TON_ORIGINAL'] && (
                                                                            <div className="text-xs text-orange-600 mt-1">
                                                                                Tồn: {detail['TON_ORIGINAL']} {detail['DVT']}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Editable Đơn giá xuất */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Đơn giá xuất</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['DON_GIA_XUAT_KHO']}
                                                                            onChange={(e) => handleDirectEdit(index, 'DON_GIA_XUAT_KHO', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                                                                            min="0"
                                                                            step="1000"
                                                                            placeholder="Đơn giá"
                                                                        />
                                                                    </div>

                                                                    {/* Thành tiền */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                        <div className="text-sm font-semibold text-orange-600 px-2 py-1 bg-orange-50 rounded">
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
                                                                            className="p-1 text-orange-600 hover:bg-orange-50 rounded-lg transition-colors"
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
                                                                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-orange-500"
                                                                        placeholder="Nhập ghi chú..."
                                                                    />
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                ) : (
                                                    <div className="flex-1 flex items-center justify-center">
                                                        <div className="text-center py-12 text-gray-500">
                                                            <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                                            <h3 className="text-lg font-medium text-gray-900 mb-2">Chưa có hàng hóa nào</h3>
                                                            <p className="text-sm mb-4">Nhấn "Thêm hàng hóa" để bắt đầu thêm chi tiết</p>
                                                            {/* <button
                                                                onClick={handleAddDetail}
                                                                className="inline-flex items-center px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Thêm hàng hóa đầu tiên
                                                            </button> */}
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
                                            disabled={isSubmitting || currentTransactionDetails.length === 0}
                                            className={`px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || currentTransactionDetails.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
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
                                                    <span>{isEditMode ? 'Cập nhật phiếu' : 'Lưu phiếu xuất'}</span>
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

            {/* Add/Edit Detail Modal - Cập nhật cho xuất bán hàng */}
            {showAddDetailModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-5xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {editingDetailIndex >= 0 ? 'Cập nhật chi tiết hàng hóa' : 'Thêm chi tiết hàng hóa xuất'}
                                            </h3>
                                            <div className="text-sm text-orange-100">
                                                Nghiệp vụ: Xuất bán hàng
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

                                        {/* Tên hàng hóa - DROPDOWN CHÍNH - CHỈ HIỂN THỊ HÀNG CÓ TỒN */}
                                        <div className="relative" ref={hangHoaRef}>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Tên hàng hóa, vật tư <span className="text-orange-500">*</span>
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
                                                    className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                                                    placeholder="Tìm kiếm hàng hóa còn tồn kho..."
                                                    required
                                                />
                                                <Package className="w-4 h-4 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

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
                                                        <div className="p-2 border-b border-gray-200 bg-orange-50 sticky top-0">
                                                            <div className="text-xs font-medium text-orange-800 flex items-center">
                                                                <Package className="w-3 h-3 mr-1" />
                                                                Hàng hóa có tồn kho ({getFilteredProducts(searchHangHoa).length} sản phẩm)
                                                            </div>
                                                        </div>

                                                        {getFilteredProducts(searchHangHoa).map((product, index) => (
                                                            <div
                                                                key={index}
                                                                onClick={() => handleHangHoaSelect(product)}
                                                                className="p-3 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                                                            >
                                                                <div className="text-sm font-medium text-gray-900">
                                                                    {product['TENHANGHOA_VT']}
                                                                </div>
                                                                <div className="text-xs text-gray-500 mt-1">
                                                                    Mã: {product['MANOIBO']} • ĐVT: {product['DONVITINH']} • Tồn: <span className="font-medium text-green-600">{product['TON']}</span>
                                                                </div>
                                                                {product['GIANHAP'] && (
                                                                    <div className="text-xs text-orange-600 mt-1">
                                                                        Giá gốc: {formatCurrency(product['GIANHAP'])}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        ))}

                                                        {getFilteredProducts(searchHangHoa).length === 0 && (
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
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                                                    min="0"
                                                    step="1"
                                                    placeholder="0"
                                                />
                                            </div>
                                            {/* SL xuất thực tế - VALIDATION XUẤT VƯỢT TỒN */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    SL xuất thực tế <span className="text-orange-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={currentDetail['SL_XUAT_NHAP_THUC_TE']}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            const numValue = parseFloat(value);

                                                            // Validation xuất bán hàng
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
                                                            if (value < 0) return 'border-orange-300 focus:ring-orange-500 focus:border-orange-500';
                                                            if (value > (parseFloat(currentDetail['TON_ORIGINAL']) || 0)) {
                                                                return 'border-orange-300 focus:ring-orange-500 focus:border-orange-500';
                                                            }
                                                            return 'border-gray-300 focus:ring-orange-500 focus:border-orange-500';
                                                        })()
                                                            }`}
                                                        min="0"
                                                        max={currentDetail['TON_ORIGINAL'] || 999999}
                                                        step="0.01"
                                                        required
                                                        placeholder="Nhập số lượng"
                                                    />
                                                </div>

                                                {/* Hiển thị thông báo validation */}
                                                <div className="mt-1">
                                                    <div className={`text-xs ${parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0)
                                                        ? 'text-orange-600 font-medium'
                                                        : 'text-orange-600'
                                                        }`}>
                                                        Tối đa có thể xuất: {currentDetail['TON_ORIGINAL'] || 0} {currentDetail['DVT']}
                                                        {parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0) && (
                                                            <span className="block text-orange-600 font-medium mt-1">
                                                                ⚠ Số lượng xuất vượt quá tồn kho!
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Validation cho số âm */}
                                                {parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) < 0 && (
                                                    <div className="text-xs text-orange-600 font-medium mt-1">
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
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                                                placeholder="Nhập ghi chú cho mục hàng hóa này..."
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

                                        {/* Đơn giá xuất */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Đơn giá xuất tạm (VNĐ) <span className="text-orange-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={currentDetail['DON_GIA_XUAT_KHO']}
                                                onChange={(e) => handleDetailInputChange('DON_GIA_XUAT_KHO', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500 transition-all"
                                                min="0"
                                                step="1000"
                                                required
                                                placeholder="Tự động tính từ lịch sử nhập xuất"
                                            />

                                            {/* Hiển thị thông tin cách tính giá */}
                                            {currentDetail['TEN_HANG_HOA_NVL'] && productHistory.length > 0 && (
                                                <div className="mt-2 p-2 bg-orange-50 rounded border border-orange-200">
                                                    <div className="text-xs text-orange-700">
                                                        <div className="font-medium mb-1">Giá xuất được tính tự động:</div>
                                                        {(() => {
                                                            const importRecords = productHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('nhập'));
                                                            const exportRecords = productHistory.filter(h => h['NGHIEP_VU']?.toLowerCase().includes('xuất'));

                                                            if (importRecords.length === 1 && exportRecords.length === 0) {
                                                                return <div>• Dựa trên đơn giá nhập duy nhất: {formatCurrency(importRecords[0]['DON_GIA_NHAP_KHO'])}</div>;
                                                            } else if (importRecords.length > 1 && exportRecords.length === 0) {
                                                                const totalThanhTien = importRecords.reduce((sum, record) => sum + (parseFloat(record['THANH_TIEN']) || 0), 0);
                                                                const latestTon = parseFloat(importRecords[importRecords.length - 1]['TON']) || 0;
                                                                return (
                                                                    <div>
                                                                        <div>• Tổng thành tiền các lần nhập: {formatCurrency(totalThanhTien)}</div>
                                                                        <div>• Chia cho tồn kho hiện tại: {latestTon}</div>
                                                                    </div>
                                                                );
                                                            } else if (importRecords.length > 0 && exportRecords.length > 0) {
                                                                return <div>• Dựa trên giá trị tồn kho và lịch sử nhập sau lần xuất gần nhất</div>;
                                                            }
                                                            return <div>• Không có dữ liệu lịch sử</div>;
                                                        })()}
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Thành tiền */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Thành tiền (VNĐ)
                                            </label>
                                            <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-3">
                                                <div className="text-2xl font-bold text-orange-600">
                                                    {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                </div>
                                                <div className="text-xs text-orange-500 mt-1">
                                                    Số lượng × Đơn giá xuất
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin tồn kho */}
                                        <div className="space-y-3">
                                            <div className="grid grid-cols-2 gap-3">
                                                {/* Tồn kho ban đầu */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn kho ban đầu
                                                    </label>
                                                    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-3">
                                                        <div className="text-center">
                                                            <div className="text-lg font-bold text-gray-600">
                                                                {currentDetail['TON_ORIGINAL'] || currentDetail['TON'] || 0}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                Từ DMHH.TON
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tồn kho sau xuất */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn kho sau xuất
                                                    </label>
                                                    <div className="bg-orange-50 border-orange-200 border rounded-lg px-3 py-3">
                                                        <div className="text-center">
                                                            <div className="text-lg font-bold text-orange-600">
                                                                {currentDetail['TON'] || 0}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                {currentDetail['DVT']}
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
                                                            Tồn kho còn lại × Đơn giá xuất
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Preview Card */}
                                        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                                            <h6 className="text-sm font-medium text-orange-800 mb-3 flex items-center">
                                                <Eye className="w-4 h-4 mr-2" />
                                                Tóm tắt giao dịch xuất
                                            </h6>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-orange-700">Hàng hóa:</span>
                                                    <span className="text-sm font-medium text-orange-800 text-right flex-1 ml-2">
                                                        {currentDetail['TEN_HANG_HOA_NVL'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-orange-700">Mã nội bộ:</span>
                                                    <span className="text-sm font-medium text-orange-800 font-mono">
                                                        {currentDetail['MA_HANG_HOA_NVL'] || '-'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-orange-700">Số lượng xuất:</span>
                                                    <span className="text-sm font-medium text-orange-800">
                                                        {currentDetail['SL_XUAT_NHAP_THUC_TE'] || 0} {currentDetail['DVT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-orange-700">Đơn giá xuất:</span>
                                                    <span className="text-sm font-medium text-orange-800">
                                                        {formatCurrency(currentDetail['DON_GIA_XUAT_KHO'] || 0)}
                                                    </span>
                                                </div>
                                                <div className="border-t border-orange-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-base font-medium text-orange-700">Thành tiền:</span>
                                                        <span className="text-lg font-bold text-orange-800">
                                                            {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="border-t border-orange-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-orange-700">Tồn kho: {currentDetail['TON_ORIGINAL'] || 0} → {currentDetail['TON'] || 0}</span>
                                                        <span className="text-sm font-medium text-orange-600">
                                                            ↘ -{Math.abs((currentDetail['TON_ORIGINAL'] || 0) - (currentDetail['TON'] || 0))} {currentDetail['DVT']}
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
                                            currentDetail['DON_GIA_XUAT_KHO'] ? (
                                            <span className="text-orange-600 font-medium">✓ Sẵn sàng để lưu</span>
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
                                                !currentDetail['DON_GIA_XUAT_KHO']}
                                            className={`px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE'] ||
                                                !currentDetail['DON_GIA_XUAT_KHO']) ? 'opacity-50 cursor-not-allowed' : ''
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

            {/* Detail View Modal - Màu đỏ cho xuất bán */}
            {showDetailModal && selectedTransactionDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowUp className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết phiếu xuất bán hàng
                                            </h3>
                                            <div className="text-sm text-orange-100 flex items-center space-x-2">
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
                                                <FileText className="h-4 w-4 mr-2 text-orange-600" />
                                                Thông tin phiếu xuất
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Số phiếu:</span>
                                                    <span className="font-medium text-gray-900 font-mono">
                                                        {selectedTransactionDetail.transaction['SO_PHIEU_NHAP_XUAT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="text-gray-600">Ngày xuất:</span>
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
                                                    <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-orange-100 text-orange-800 font-medium">
                                                        <ArrowUp className="w-3 h-3 mr-1" />
                                                        {selectedTransactionDetail.transaction['NGHIEP_VU']}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin khách hàng & công trình */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Building className="h-4 w-4 mr-2 text-blue-600" />
                                                Khách hàng & Công trình
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                <div>
                                                    <div className="text-gray-600 mb-1">Khách hàng:</div>
                                                    <div className="font-medium text-gray-900 bg-white p-2 rounded border">
                                                        {selectedTransactionDetail.transaction['NCC_KHACH_HANG']}
                                                    </div>
                                                </div>
                                                {selectedTransactionDetail.transaction['MA_CONG_TRINH'] && (
                                                    <div>
                                                        <div className="text-gray-600 mb-1">Mã công trình:</div>
                                                        <div className="font-medium text-gray-900 bg-white p-2 rounded border font-mono">
                                                            {selectedTransactionDetail.transaction['MA_CONG_TRINH']}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Thông tin kho & nhân viên */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-orange-600" />
                                                Kho & Nhân viên
                                            </h4>
                                            <div className="space-y-2 text-sm">
                                                {selectedTransactionDetail.transaction['KHO_XUAT'] && (
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Kho xuất:</span>
                                                        <span className="font-medium text-gray-900">
                                                            {selectedTransactionDetail.transaction['KHO_XUAT']}
                                                        </span>
                                                    </div>
                                                )}
                                                {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] && (
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Phụ trách xuất:</span>
                                                        <span className="font-medium text-gray-900">
                                                            {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO']}
                                                        </span>
                                                    </div>
                                                )}
                                                {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] && (
                                                    <div className="flex justify-between">
                                                        <span className="text-gray-600">Phụ trách giao hàng:</span>
                                                        <span className="font-medium text-gray-900">
                                                            {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Tổng tiền */}
                                        <div className="bg-orange-50 rounded-lg p-4 border border-orange-200">
                                            <h4 className="text-sm font-semibold text-orange-800 mb-3 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2" />
                                                Tổng doanh thu
                                            </h4>
                                            <div className="text-center">
                                                <div className="text-3xl font-bold text-orange-600">
                                                    {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                                </div>
                                                <div className="text-sm text-orange-500 mt-1">
                                                    Từ {selectedTransactionDetail.details.length} mục hàng hóa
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
                                                    <Package className="h-4 w-4 mr-2 text-orange-600" />
                                                    Chi tiết hàng hóa xuất ({selectedTransactionDetail.details.length} mục)
                                                </h4>
                                            </div>

                                            <div className="flex-1 overflow-y-auto">
                                                <div className="space-y-3">
                                                    {selectedTransactionDetail.details.map((detail, index) => (
                                                        <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                            <div className="grid grid-cols-12 gap-4">
                                                                {/* Thông tin hàng hóa */}
                                                                <div className="col-span-12 md:col-span-5">
                                                                    <div className="flex items-start space-x-3">
                                                                        <div className="w-10 h-10 bg-gradient-to-br from-orange-100 to-orange-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                            <Package className="w-5 h-5 text-orange-600" />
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

                                                                {/* Số lượng */}
                                                                <div className="col-span-12 md:col-span-2">
                                                                    <label className="block text-xs text-gray-500 mb-1">Số lượng xuất</label>
                                                                    <div className="bg-orange-50 border border-orange-200 rounded px-2 py-2">
                                                                        <div className="text-sm font-semibold text-orange-600 text-center">
                                                                            {detail['SL_XUAT_NHAP_THUC_TE']}
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                {/* Đơn giá xuất */}
                                                                <div className="col-span-12 md:col-span-2">
                                                                    <label className="block text-xs text-gray-500 mb-1">Đơn giá xuất</label>
                                                                    <div className="text-sm font-medium text-gray-900 text-center px-2 py-2">
                                                                        {formatCurrency(detail['DON_GIA_XUAT_KHO'])}
                                                                    </div>
                                                                </div>

                                                                {/* Thành tiền */}
                                                                <div className="col-span-12 md:col-span-3">
                                                                    <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                    <div className="bg-orange-50 border border-orange-200 rounded px-2 py-2">
                                                                        <div className="text-sm font-bold text-orange-600 text-center">
                                                                            {formatCurrency(detail['THANH_TIEN'])}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Thông tin tồn kho */}
                                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                                <div className="grid grid-cols-3 gap-3 text-xs">
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">Tồn kho</div>
                                                                        <div className="font-medium text-gray-700">
                                                                            {detail['TON']} {detail['DVT']}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">Giá trị tồn</div>
                                                                        <div className="font-medium text-orange-600">
                                                                            {formatCurrency(detail['GIA'])}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center">
                                                                        <div className="text-gray-500 mb-1">SL theo CT</div>
                                                                        <div className="font-medium text-gray-700">
                                                                            {detail['SL_THEO_CHUNG_TU'] || 0} {detail['DVT']}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Ghi chú */}
                                                            {detail['GHI_CHU'] && (
                                                                <div className="mt-3 pt-3 border-t border-gray-100">
                                                                    <div className="text-xs text-gray-500 mb-1">Ghi chú:</div>
                                                                    <div className="text-xs text-gray-700 bg-gray-50 p-2 rounded">
                                                                        {detail['GHI_CHU']}
                                                                    </div>
                                                                </div>
                                                            )}

                                                            {(detail['KHO_XUAT'] || detail['KHO_NHAP']) && (
                                                                <div className="mt-3 pt-3 border-t border-gray-100">
                                                                    <div className="grid grid-cols-2 gap-3 text-xs">
                                                                        {detail['KHO_XUAT'] && (
                                                                            <div>
                                                                                <span className="text-gray-500">Kho xuất:</span>
                                                                                <span className="font-medium text-gray-900 ml-1">{detail['KHO_XUAT']}</span>
                                                                            </div>
                                                                        )}
                                                                        {detail['KHO_NHAP'] && (
                                                                            <div>
                                                                                <span className="text-gray-500">Kho nhập:</span>
                                                                                <span className="font-medium text-gray-900 ml-1">{detail['KHO_NHAP']}</span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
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
                                        Tổng {selectedTransactionDetail.details.length} mục hàng hóa •
                                        Doanh thu: <span className="font-semibold text-orange-600">
                                            {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                        </span>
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
                                                    handleOpenModal(selectedTransactionDetail.transaction);
                                                }}
                                                className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg transition-colors flex items-center space-x-2"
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

            {/* Product Catalog Modal */}
            {showProductCatalog && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Layers className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Danh mục hàng hóa xuất bán
                                            </h3>
                                            <div className="text-sm text-orange-100">
                                                Đã chọn: {selectedCatalogProducts.length} sản phẩm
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

                            {/* Search và Filters - ƯU TIÊN HÀNG CÓ TỒN */}
                            <div className="bg-gray-50 border-b border-gray-200">
                                <div className="p-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={searchHangHoa}
                                            onChange={(e) => setSearchHangHoa(e.target.value)}
                                            placeholder="Tìm theo tên, mã nội bộ... (chỉ hiển thị hàng có tồn kho)"
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                                        />
                                    </div>
                                </div>

                                <div className="px-4 pb-4">
                                    <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân loại</label>
                                            <select
                                                value={catalogFilters.phanLoai}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanLoai: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('PHANLOAI').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Tồn kho</label>
                                            <select
                                                value={catalogFilters.tonKho}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, tonKho: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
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
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500"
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
                                <div className="mx-4 mt-2 mb-4 p-2 bg-yellow-50 border border-yellow-200 rounded-lg">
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

                            {/* Product Grid - CHỈ HIỂN THỊ HÀNG CÓ TỒN */}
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
                                                        ? 'border-orange-200 bg-orange-50 cursor-not-allowed opacity-60'
                                                        : isSelected
                                                            ? 'border-orange-500 bg-orange-50 shadow-md'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="relative">
                                                    {renderProductImage(product)}

                                                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                                                        {stock === 0 && (
                                                            <span className="px-2 py-1 bg-orange-500 text-white text-xs rounded-full font-medium">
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
                                                            ? 'text-orange-700 bg-orange-100'
                                                            : stock <= minStock
                                                                ? 'text-yellow-700 bg-yellow-100'
                                                                : 'text-green-700 bg-green-100'
                                                            }`}>
                                                            {stock}
                                                        </span>
                                                    </div>

                                                    {product['GIANHAP'] && (
                                                        <div className="text-sm text-orange-600 font-bold">
                                                            {formatCurrency(product['GIANHAP'])}
                                                        </div>
                                                    )}
                                                </div>

                                                {!isAlreadyAdded && stock > 0 && (
                                                    <div className="absolute top-2 right-2">
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center backdrop-blur-sm ${isSelected
                                                            ? 'bg-orange-600 border-orange-600'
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
                                                    <div className="absolute inset-0 bg-orange-500/20 flex items-center justify-center">
                                                        <span className="bg-orange-600 text-white px-3 py-1 rounded-full text-xs font-medium">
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

            {/* Delete Confirmation Modal - Màu đỏ */}
            {showDeleteConfirmation && transactionToDelete && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg shadow-2xl max-w-md w-full">
                            <div className="bg-gradient-to-r from-orange-600 to-orange-700 px-4 py-3 rounded-t-lg">
                                <div className="flex items-center">
                                    <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2 mr-3">
                                        <AlertTriangle className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-white">
                                            Xác nhận xóa phiếu xuất
                                        </h3>
                                        <div className="text-sm text-orange-100">
                                            Hành động này không thể hoàn tác
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="p-6">
                                <div className="mb-4">
                                    <div className="text-sm text-gray-600 mb-2">
                                        Bạn có chắc chắn muốn xóa phiếu xuất bán hàng này không?
                                    </div>
                                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                                        <div className="text-sm font-medium text-orange-800">
                                            Số phiếu: {transactionToDelete['SO_PHIEU_NHAP_XUAT']}
                                        </div>
                                        <div className="text-sm text-orange-600 mt-1">
                                            Ngày: {formatDate(transactionToDelete['NGAY_NHAP_XUAT_KHO'])}
                                        </div>
                                        <div className="text-sm text-orange-600">
                                            Tổng tiền: {formatCurrency(transactionToDelete['TONG_TIEN'])}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
                                    <div className="flex items-start">
                                        <AlertTriangle className="w-5 h-5 text-yellow-600 mr-2 mt-0.5 flex-shrink-0" />
                                        <div className="text-sm text-yellow-800">
                                            <div className="font-medium mb-1">Lưu ý quan trọng:</div>
                                            <ul className="space-y-1 text-xs">
                                                <li>• Tồn kho sẽ được hoàn nguyên về trước khi xuất</li>
                                                <li>• Tất cả chi tiết hàng hóa sẽ bị xóa</li>
                                                <li>• Không thể khôi phục sau khi xóa</li>
                                            </ul>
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
                                        onClick={handleDeleteTransaction}
                                        disabled={isDeleting}
                                        className={`px-6 py-2 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''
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

export default XuatTam;