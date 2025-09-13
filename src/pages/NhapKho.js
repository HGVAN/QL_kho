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

const NhapMuaHang = () => {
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
        'NGHIEP_VU': 'Nhập kho', // FIX CỨNG
        'KHO_XUAT': '', // Thêm mới
        'KHO_NHAP': '', // Thêm mới
        'NGAY_NHAP_XUAT_KHO': '',
        'SO_CHUNG_TU_DI_KEM': '',
        'MA_CONG_TRINH': '',
        'GHI_CHU_DIEN_GIAI': '',
        'DIEN_GIAI': '', // FIX CỨNG
        'NCC_KHACH_HANG': '',
        'KHO_XUAT': '',
        'KHO_NHAP': '',
        'TONG_TIEN': 0,
        'PHU_TRACH_NHAP_XUAT_KHO': '',
        'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
    });

    // Search states for dropdowns
    const [searchKhoNhap, setSearchKhoNhap] = useState('');
    const [showKhoNhapDropdown, setShowKhoNhapDropdown] = useState(false);
    const [searchNCCKhachHang, setSearchNCCKhachHang] = useState('');
    const [showNCCKhachHangDropdown, setShowNCCKhachHangDropdown] = useState(false);
    const [showProductCatalog, setShowProductCatalog] = useState(false);
    const [selectedCatalogProducts, setSelectedCatalogProducts] = useState([]);

    // Current transaction details
    const [currentTransactionDetails, setCurrentTransactionDetails] = useState([]);
    const [currentDetail, setCurrentDetail] = useState({
        'ID': '',
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': 'Nhập kho', // FIX CỨNG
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

    const [showPriceModal, setShowPriceModal] = useState(false);
    const [currentPriceEntry, setCurrentPriceEntry] = useState({
        'NGAYKHAIGIA': '',
        'MAHANGHOA': '',
        'TENHANGHOA': '',
        'QUYCACH': '',
        'DONVINHAP': '',
        'DVT_QUYDOI': '',
        'KHOILUONG': '',
        'HESO_QUYDOI': '1',
        'DONGIA_NHAP': '',
        'DONGIA_QUYDOI': '',
        'MANCC': '',
        'NCC': '',
        'GHICHU': ''
    });

    const [dvtData, setDvtData] = useState([]);

    // Thêm state cho danh sách nhân viên và dropdown
    const [employees, setEmployees] = useState([]); // DSNV
    const [searchPhuTrachNX, setSearchPhuTrachNX] = useState('');
    const [searchPhuTrachGN, setSearchPhuTrachGN] = useState('');
    const [showPhuTrachNXDropdown, setShowPhuTrachNXDropdown] = useState(false);
    const [showPhuTrachGNDropdown, setShowPhuTrachGNDropdown] = useState(false);

    // Thêm state mới cho lịch sử phiếu
    const [productHistory, setProductHistory] = useState([]);
    const [showProductHistory, setShowProductHistory] = useState(false);

    // Thêm state cho tìm kiếm hàng hóa
    const [searchHangHoa, setSearchHangHoa] = useState('');
    const [showHangHoaDropdown, setShowHangHoaDropdown] = useState(false);

    const [tonKhoData, setTonKhoData] = useState([]);

    // Thêm ref cho dropdown hàng hóa
    const hangHoaRef = useRef(null);

    // Thêm ref cho các dropdown mới
    const phuTrachNXRef = useRef(null);
    const phuTrachGNRef = useRef(null);
    const nccKhachHangRef = useRef(null);

    const tableRef = useRef(null);
    const khoNhapRef = useRef(null);

    const [isSavingPrice, setIsSavingPrice] = useState(false);

    // Thêm state cho bộ lọc
    const [catalogFilters, setCatalogFilters] = useState({
        phanLoai: '',
        phanNhom: '',
        chatLieu: '',
        ncc: '',
        tonKho: 'all', // all, inStock, outOfStock, lowStock
        sortBy: 'name' // name, price, stock
    });

    // Fetch data functions
    const fetchTransactions = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO', 'Find', {});
            // Chỉ lấy các phiếu Nhập kho
            const nhapMuaHangTransactions = response?.filter(t =>
                t['NGHIEP_VU'] === 'Nhập kho'
            ) || [];
            setTransactions(nhapMuaHangTransactions);
        } catch (error) {
            console.error('Error fetching transactions:', error);
            toast.error('Lỗi khi tải danh sách phiếu nhập kho');
        }
    };

    const fetchTransactionDetails = async () => {
        try {
            const response = await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Find', {});
            // Chỉ lấy chi tiết của các phiếu nhập kho
            const nhapMuaHangDetails = response?.filter(d =>
                d['NGHIEP_VU'] === 'Nhập kho'
            ) || [];
            setTransactionDetails(nhapMuaHangDetails);
        } catch (error) {
            console.error('Error fetching transaction details:', error);
            toast.error('Lỗi khi tải chi tiết phiếu nhập kho');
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
            toast.error('Lỗi khi tải danh sách nhà cung cấp');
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

    // Thêm function fetch DVT
    const fetchDVT = async () => {
        try {
            const response = await authUtils.apiRequest('DVT', 'Find', {});
            setDvtData(response || []);
        } catch (error) {
            console.error('Error fetching DVT:', error);
            toast.error('Lỗi khi tải danh sách đơn vị tính');
        }
    };

    // Thêm function fetch TON_KHO
    const fetchTonKho = async () => {
        try {
            const response = await authUtils.apiRequest('TON_KHO', 'Find', {});
            setTonKhoData(response || []);
        } catch (error) {
            console.error('Error fetching ton kho:', error);
            toast.error('Lỗi khi tải dữ liệu tồn kho');
        }
    };

    const getDonViOptions = () => {
        return dvtData.map(dvt => dvt['DONVITINH']).filter(Boolean);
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
        fetchDVT();
        fetchTonKho(); // THÊM dòng này
    }, []);

    // Cập nhật useEffect cho click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (khoNhapRef.current && !khoNhapRef.current.contains(event.target)) {
                setShowKhoNhapDropdown(false);
            }
            if (phuTrachNXRef.current && !phuTrachNXRef.current.contains(event.target)) {
                setShowPhuTrachNXDropdown(false);
            }
            if (phuTrachGNRef.current && !phuTrachGNRef.current.contains(event.target)) {
                setShowPhuTrachGNDropdown(false);
            }
            if (hangHoaRef.current && !hangHoaRef.current.contains(event.target)) {
                setShowHangHoaDropdown(false);
            }
            if (nccKhachHangRef.current && !nccKhachHangRef.current.contains(event.target)) {
                setShowNCCKhachHangDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    // Thêm useEffect này vào component
    useEffect(() => {
        const total = calculateTransactionTotals(currentTransactionDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));
    }, [currentTransactionDetails]); // Dependency array

    // Generate transaction number - CHỈ CHO Nhập kho
    const generateTransactionNumber = (date) => {
        if (!date) return '';

        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        // Tìm tất cả phiếu Nhập kho
        const nhapMuaHangTransactions = transactions.filter(t =>
            t['SO_PHIEU_NHAP_XUAT']?.startsWith('NK-')
        );

        // Lấy số sequence cao nhất
        let maxSequence = 0;
        nhapMuaHangTransactions.forEach(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            const match = soPhieu.match(/^NK-(\d{6})-(\d+)$/);
            if (match) {
                const sequence = parseInt(match[2]) || 0;
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `NK-${dateFormat}-${nextSequence}`;
    };

    // Calculate amounts for details
    const calculateDetailAmounts = (quantity, unitPriceImport) => {
        const qty = parseFloat(quantity) || 0;
        const priceImport = parseFloat(unitPriceImport) || 0;
        return qty * priceImport;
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

    // Function để filter employees
    const getFilteredEmployees = (searchTerm) => {
        if (!searchTerm) return employees;
        return employees.filter(employee =>
            employee['HOVATEN']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee['MANV']?.toLowerCase().includes(searchTerm.toLowerCase())
        );
    };

    // Function để lấy giá từ bảng GIANHAP theo NCC và ngày mới nhất
    const getPriceFromGianHap = (tenHangHoa, nccName) => {
        if (!tenHangHoa || !nccName || !priceList.length) return null;

        const matchingPrices = priceList.filter(price =>
            price['TENHANGHOA'] === tenHangHoa &&
            price['NCC'] === nccName
        );

        if (matchingPrices.length === 0) return null;

        const sortedPrices = matchingPrices.sort((a, b) =>
            new Date(b['NGAYKHAIGIA']) - new Date(a['NGAYKHAIGIA'])
        );

        return sortedPrices[0];
    };

    // Function để lấy danh sách hàng hóa theo NCC (CHỈ ÁP DỤNG KHI CHỌN NCC)
    const getFilteredProductsByNCC = (searchTerm) => {
        const selectedNCC = currentTransaction['NCC_KHACH_HANG'];

        if (!selectedNCC) {
            return getFilteredProducts(searchTerm);
        }

        // Lấy danh sách TENHANGHOA từ GIANHAP theo NCC
        const nccProducts = priceList.filter(price => price['NCC'] === selectedNCC);
        const nccProductNames = [...new Set(nccProducts.map(p => p['TENHANGHOA']))];

        // Lọc DMHH theo TENHANGHOA_VT có trong danh sách của NCC
        let filteredProducts = products.filter(product =>
            nccProductNames.includes(product['TENHANGHOA_VT'])
        );

        // Áp dụng tìm kiếm nếu có
        if (searchTerm) {
            filteredProducts = filteredProducts.filter(product =>
                product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        // Cập nhật giá từ bảng GIANHAP
        return filteredProducts.map(product => {
            const priceInfo = getPriceFromGianHap(product['TENHANGHOA_VT'], selectedNCC);
            return {
                ...product,
                'GIANHAP': priceInfo ? priceInfo['DONGIA_QUYDOI'] : product['GIANHAP'],
                'DONGIA_NHAP_GIATOT': priceInfo ? priceInfo['DONGIA_NHAP'] : null,
                'NGAYKHAIGIA': priceInfo ? priceInfo['NGAYKHAIGIA'] : null,
                'QUYCACH_NCC': priceInfo ? priceInfo['QUYCACH'] : null,
                'HESO_QUYDOI': priceInfo ? priceInfo['HESO_QUYDOI'] : null
            };
        });
    };

    // THÊM sau getUniqueValues function (dòng ~458):
    const getTonKhoByProduct = (manoibo, tenKho) => {
        if (!manoibo || !tenKho) return { ton: 0, tonToiThieu: 0, tonToiDa: 0, viTriLuu: '' };

        const tonKho = tonKhoData.find(tk =>
            tk['MANOIBO'] === manoibo &&
            (tk['TENKHO'] === tenKho || tk['MAKHO'] === tenKho)
        );

        return {
            ton: parseFloat(tonKho?.['TON']) || 0,
            tonToiThieu: parseFloat(tonKho?.['TON_TOITHIEU']) || 0,
            tonToiDa: parseFloat(tonKho?.['TON_TOIDA']) || 0,
            viTriLuu: tonKho?.['VITRI_LUU'] || ''
        };
    };

    // Function để filter hàng hóa
    const getFilteredProducts = (searchTerm) => {
        if (!searchTerm) {
            return products;
        }

        const filtered = products.filter(product =>
            product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        return filtered;
    };

    // Hàm lọc sản phẩm nâng cao
    const getFilteredProductsAdvanced = (searchTerm) => {
        let filtered = getFilteredProductsByNCC(searchTerm);
        const selectedKho = currentTransaction['KHO_NHAP']; // Lấy kho được chọn

        filtered = filtered.filter(product => {
            // Lọc theo phân loại
            const matchesPhanLoai = !catalogFilters.phanLoai ||
                product['PHANLOAI'] === catalogFilters.phanLoai;

            // Lọc theo phân nhóm  
            const matchesPhanNhom = !catalogFilters.phanNhom ||
                product['PHANNHOM'] === catalogFilters.phanNhom;

            // Lọc theo chất liệu
            const matchesChatLieu = !catalogFilters.chatLieu ||
                product['CHATLIEU_KHAC']?.includes(catalogFilters.chatLieu);

            // SỬA: Lấy tồn kho từ TON_KHO
            const { ton, tonToiThieu } = getTonKhoByProduct(product['MANOIBO'], selectedKho);
            const matchesTonKho = (() => {
                switch (catalogFilters.tonKho) {
                    case 'inStock': return ton > 0;
                    case 'outOfStock': return ton === 0;
                    case 'lowStock': return ton > 0 && ton <= tonToiThieu;
                    default: return true;
                }
            })();

            return matchesPhanLoai && matchesPhanNhom &&
                matchesChatLieu && matchesTonKho;
        });

        // SỬA: Sắp xếp theo tồn kho từ TON_KHO
        filtered.sort((a, b) => {
            switch (catalogFilters.sortBy) {
                case 'name':
                    return (a['TENHANGHOA_VT'] || '').localeCompare(b['TENHANGHOA_VT'] || '');
                case 'price':
                    return (parseFloat(b['GIANHAP']) || 0) - (parseFloat(a['GIANHAP']) || 0);
                case 'stock':
                    const tonA = getTonKhoByProduct(a['MANOIBO'], selectedKho).ton;
                    const tonB = getTonKhoByProduct(b['MANOIBO'], selectedKho).ton;
                    return tonB - tonA;
                default:
                    return 0;
            }
        });

        return filtered;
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

    // Handler để mở modal thêm giá mới
    const handleEditPrice = (tenHangHoa, nccName) => {
        if (!tenHangHoa || !nccName) {
            toast.error('Vui lòng chọn hàng hóa và nhà cung cấp');
            return;
        }

        // Tìm thông tin sản phẩm
        const product = products.find(p => p['TENHANGHOA_VT'] === tenHangHoa);
        const supplier = customers.find(c => c['TENKHACHHANG'] === nccName);

        if (!product || !supplier) {
            toast.error('Không tìm thấy thông tin sản phẩm hoặc nhà cung cấp');
            return;
        }

        // Lấy giá hiện tại từ bảng GIANHAP để tham khảo (nếu có)
        const existingPrice = priceList.find(price =>
            price['TENHANGHOA'] === tenHangHoa &&
            price['NCC'] === nccName
        );

        // LUÔN TẠO ENTRY MỚI - không dùng existingPrice['STT']
        setCurrentPriceEntry({
            'STT': '', // Để trống, sẽ được tạo mới trong generateSTT
            'NGAYKHAIGIA': new Date().toISOString().split('T')[0], // Luôn dùng ngày hiện tại
            'MAHANGHOA': product['MANOIBO'] || '',
            'TENHANGHOA': tenHangHoa,
            'QUYCACH': existingPrice ? existingPrice['QUYCACH'] : (product['QUYCACH'] || ''),
            'DONVINHAP': existingPrice ? existingPrice['DONVINHAP'] : (product['DONVITINH'] || ''),
            'DVT_QUYDOI': product['DONVITINH'] || '',
            'KHOILUONG': existingPrice ? existingPrice['KHOILUONG'] : '',
            'HESO_QUYDOI': existingPrice ? existingPrice['HESO_QUYDOI'] : '1',
            'DONGIA_NHAP': '', // Để trống để nhập giá mới
            'DONGIA_QUYDOI': '',
            'MANCC': supplier['MAKH_NCC'] || '',
            'NCC': nccName,
            'GHICHU': '' // Để trống để nhập ghi chú mới
        });

        setShowPriceModal(true);
    };

    // Generate STT cho bảng GIANHAP
    const generateSTT = () => {
        return priceList.length > 0 ? Math.max(...priceList.map(p => parseInt(p['STT']) || 0)) + 1 : 1;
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
                'NGHIEP_VU': 'Nhập kho', // FIX CỨNG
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

            // Set search values for existing data
            setSearchKhoNhap(transaction['KHO_NHAP'] || '');
            setSearchPhuTrachNX(transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '');
            setSearchPhuTrachGN(transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || '');
            setSearchNCCKhachHang(transaction['NCC_KHACH_HANG'] || '');

            // Load transaction details
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT']);
            setCurrentTransactionDetails(details);
        } else {
            setIsEditMode(false);
            const today = new Date().toISOString().split('T')[0];

            // Tạo số phiếu ngay khi khởi tạo
            const generatedNumber = generateTransactionNumber(today);

            setCurrentTransaction({
                'SO_PHIEU_NHAP_XUAT': generatedNumber, // Đã có số phiếu từ đầu
                'NGHIEP_VU': 'Nhập kho',
                'NGAY_NHAP_XUAT_KHO': today,
                'SO_CHUNG_TU_DI_KEM': '',
                'MA_CONG_TRINH': '',
                'GHI_CHU_DIEN_GIAI': '',
                'DIEN_GIAI': 'Nhập kho ()',
                'NCC_KHACH_HANG': '',
                'KHO_XUAT': '',
                'KHO_NHAP': '',
                'TONG_TIEN': 0,
                'PHU_TRACH_NHAP_XUAT_KHO': '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
            });
            setCurrentTransactionDetails([]);
            setSearchKhoNhap('');
            setSearchPhuTrachNX('');
            setSearchPhuTrachGN('');
            setSearchNCCKhachHang('');
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentTransactionDetails([]);
        setShowKhoNhapDropdown(false);
        setShowPhuTrachNXDropdown(false);
        setShowPhuTrachGNDropdown(false);
        setShowNCCKhachHangDropdown(false);
        setSearchKhoNhap('');
        setSearchPhuTrachNX('');
        setSearchPhuTrachGN('');
        setSearchNCCKhachHang('');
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
    const handleKhoNhapSelect = (warehouse) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_NHAP': warehouse['TENKHO']
        }));
        setSearchKhoNhap(warehouse['TENKHO']);
        setShowKhoNhapDropdown(false);
    };

    const handlePhuTrachNXSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_NHAP_XUAT_KHO': employee['HOVATEN']
        }));
        setSearchPhuTrachNX(employee['HOVATEN']);
        setShowPhuTrachNXDropdown(false);
    };

    const handlePhuTrachGNSelect = (employee) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'PHU_TRACH_GIAO_HANG_NHAN_HANG': employee['HOVATEN']
        }));
        setSearchPhuTrachGN(employee['HOVATEN']);
        setShowPhuTrachGNDropdown(false);
    };

    // Handler function cho NCC-KHACH_HANG
    const handleNCCKhachHangSelect = (customer) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'NCC_KHACH_HANG': customer['TENKHACHHANG']
        }));
        setSearchNCCKhachHang(customer['TENKHACHHANG']);
        setShowNCCKhachHangDropdown(false);
    };

    // Cập nhật hàm handleHangHoaSelect để sử dụng giá từ GIANHAP
    const handleHangHoaSelect = (product) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, 'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'] };

            // Auto-fill product info
            updated['MA_HANG_HOA_NVL'] = product['MANOIBO'] || '';
            updated['DVT'] = product['DONVITINH'] || '';

            // SỬA: Lấy tồn kho từ TON_KHO theo kho được chọn
            const selectedKho = currentTransaction['KHO_NHAP'];
            const { ton: currentTon } = getTonKhoByProduct(product['MANOIBO'], selectedKho);

            updated['TON_ORIGINAL'] = currentTon;
            updated['TON'] = currentTon;

            // Lấy giá từ GIANHAP
            const currentPrice = parseFloat(product['GIANHAP']) || 0;
            updated['GIA'] = currentTon * currentPrice;

            // Load lịch sử phiếu
            const history = getProductHistory(product['TENHANGHOA_VT']);
            setProductHistory(history);
            setShowProductHistory(true);

            // Tự động điền đơn giá nhập
            updated['DON_GIA_NHAP_KHO'] = currentPrice;
            updated['DON_GIA_XUAT_KHO'] = 0;

            return updated;
        });

        setSearchHangHoa(product['TENHANGHOA_VT']);
        setShowHangHoaDropdown(false);
    };

    // Detail management functions
    const handleAddDetail = () => {
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Nhập kho', // FIX CỨNG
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

    // Function để lấy lịch sử phiếu nhập xuất của hàng hóa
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
                        Lịch sử phiếu nhập ({productHistory.length} phiếu)
                    </h6>

                    <div className="max-h-60 overflow-y-auto">
                        <div className="space-y-2">
                            {productHistory.map((history, index) => {
                                const isImport = history['NGHIEP_VU']?.toLowerCase().includes('nhập');

                                return (
                                    <div key={index} className="bg-white rounded-lg p-3 border border-gray-200 text-xs">
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="flex items-center space-x-2">
                                                <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${isImport ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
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

                                        <div className="grid grid-cols-5 gap-3 items-center">
                                            <div className={`text-center px-2 py-2 rounded ${isImport ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                                }`}>
                                                <div className="font-medium text-xs">
                                                    {isImport ? 'Nhập' : 'Xuất'}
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

    // Cập nhật hàm handleDetailInputChange
    const handleDetailInputChange = (field, value) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, [field]: value };

            // Auto-fill product info when product name is selected
            if (field === 'TEN_HANG_HOA_NVL') {
                const selectedProduct = products.find(p => p['TENHANGHOA_VT'] === value);
                if (selectedProduct) {
                    updated['MA_HANG_HOA_NVL'] = selectedProduct['MANOIBO'] || '';
                    updated['DVT'] = selectedProduct['DONVITINH'] || '';

                    // SỬA: Lấy tồn kho từ TON_KHO
                    const selectedKho = currentTransaction['KHO_NHAP'];
                    const { ton: currentTon } = getTonKhoByProduct(selectedProduct['MANOIBO'], selectedKho);

                    updated['TON_ORIGINAL'] = currentTon;
                    updated['TON'] = currentTon;

                    const currentPrice = parseFloat(selectedProduct['GIANHAP']) || 0;
                    updated['GIA'] = currentTon * currentPrice;

                    const history = getProductHistory(value);
                    setProductHistory(history);
                    setShowProductHistory(true);

                    // Tự động điền đơn giá nhập
                    updated['DON_GIA_NHAP_KHO'] = currentPrice;
                    updated['DON_GIA_XUAT_KHO'] = 0;
                } else {
                    setProductHistory([]);
                    setShowProductHistory(false);
                }
            }

            // Validation cho số lượng
            if (field === 'SL_XUAT_NHAP_THUC_TE') {
                const quantity = parseFloat(value) || 0;
                if (quantity < 0) {
                    return prev;
                }
            }

            // Validation cho giá
            if (field === 'DON_GIA_NHAP_KHO' && parseFloat(value) < 0) {
                return prev;
            }

            // Tính toán khi thay đổi số lượng hoặc giá
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_NHAP_KHO') {
                const quantity = parseFloat(updated['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceImport = parseFloat(updated['DON_GIA_NHAP_KHO']) || 0;
                const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;

                let amount = 0;
                let newTon = originalTon;
                let newGia = 0;

                if (priceImport > 0) {
                    amount = quantity * priceImport;
                    newTon = originalTon + quantity;
                    newGia = newTon * priceImport;
                }

                updated['THANH_TIEN'] = amount;
                updated['TON'] = newTon;
                updated['GIA'] = newGia;
            }

            return updated;
        });
    };

    const handleSaveDetail = () => {
        if (!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE']) {
            toast.error('Vui lòng chọn hàng hóa và nhập số lượng thực tế');
            return;
        }

        if (!currentDetail['DON_GIA_NHAP_KHO']) {
            toast.error('Vui lòng nhập đơn giá nhập');
            return;
        }

        const updatedDetail = {
            'ID': editingDetailIndex >= 0 ? currentDetail['ID'] : `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + 1}`,
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': 'Nhập kho',
            'KHO_XUAT': currentTransaction['KHO_XUAT'], // Lấy từ bảng cha
            'KHO_NHAP': currentTransaction['KHO_NHAP'], // Lấy từ bảng cha
            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
            'MA_HANG_HOA_NVL': currentDetail['MA_HANG_HOA_NVL'],
            'TEN_HANG_HOA_NVL': currentDetail['TEN_HANG_HOA_NVL'],
            'DVT': currentDetail['DVT'],
            'SL_THEO_CHUNG_TU': parseFloat(currentDetail['SL_THEO_CHUNG_TU']) || 0,
            'SL_XUAT_NHAP_THUC_TE': parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) || 0,
            'DON_GIA_NHAP_KHO': parseFloat(currentDetail['DON_GIA_NHAP_KHO']) || 0,
            'DON_GIA_XUAT_KHO': 0,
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
            'NGHIEP_VU': 'Nhập kho',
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

        if (!transaction['NGAY_NHAP_XUAT_KHO']) errors.push('Ngày nhập không được để trống');
        if (!transaction['SO_PHIEU_NHAP_XUAT']) errors.push('Số phiếu không được để trống');
        if (!transaction['NCC_KHACH_HANG']) errors.push('NCC / Khách hàng là bắt buộc');
        if (!transaction['KHO_NHAP']) errors.push('Kho nhập là bắt buộc');
        if (details.length === 0) errors.push('Phải có ít nhất một chi tiết hàng hóa');

        return errors;
    };

    // Cập nhật hàm handleSaveTransaction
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
                'NGHIEP_VU': 'Nhập kho', // FIX CỨNG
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
                        'NGHIEP_VU': 'Nhập kho',
                        'KHO_XUAT': currentTransaction['KHO_XUAT'], // Lấy từ transaction hiện tại
                        'KHO_NHAP': currentTransaction['KHO_NHAP'], // Lấy từ transaction hiện tại
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
                        'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                        'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                        'DVT': detail['DVT'],
                        'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                        'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                        'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_NHAP_KHO']) || 0,
                        'DON_GIA_XUAT_KHO': 0,
                        'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                        'TON': parseFloat(detail['TON']) || 0,
                        'GIA': parseFloat(detail['GIA']) || 0,
                        'GHI_CHU': detail['GHI_CHU'] || ''
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Cập nhật phiếu nhập kho thành công!');

            } else {
                // === THÊM PHIẾU MỚI ===
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
                    "Rows": [transactionData]
                });

                if (currentTransactionDetails.length > 0) {
                    const detailsToAdd = currentTransactionDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_NHAP_XUAT': detail['SO_PHIEU_NHAP_XUAT'],
                        'NGHIEP_VU': 'Nhập kho',
                        'KHO_XUAT': currentTransaction['KHO_XUAT'], // Lấy từ transaction hiện tại
                        'KHO_NHAP': currentTransaction['KHO_NHAP'], // Lấy từ transaction hiện tại
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
                        'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                        'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                        'DVT': detail['DVT'],
                        'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                        'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                        'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_NHAP_KHO']) || 0,
                        'DON_GIA_XUAT_KHO': 0,
                        'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                        'TON': parseFloat(detail['TON']) || 0,
                        'GIA': parseFloat(detail['GIA']) || 0,
                        'GHI_CHU': detail['GHI_CHU'] || ''
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Thêm phiếu nhập kho thành công!');
            }

            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts();
            await fetchTonKho();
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
            toast.error('Bạn không có quyền xóa phiếu nhập kho!');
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

            toast.success('Xóa phiếu nhập kho thành công!');

            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts();
            await fetchTonKho();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            toast.error('Có lỗi xảy ra khi xóa phiếu nhập kho');
        } finally {
            setIsDeleting(false);
        }
    };

    // Hàm xử lý in phiếu
    const handlePrintTransaction = (transaction) => {
        // Lấy chi tiết của phiếu này
        const details = transactionDetails.filter(d =>
            d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT']
        );

        // Lưu dữ liệu tạm vào localStorage để phòng trường hợp refresh
        localStorage.setItem('printNhapKhoData', JSON.stringify({
            transaction,
            details
        }));

        // Chuyển đến trang in với dữ liệu
        navigate('/print-nhap-kho', {
            state: {
                printData: { transaction, details }
            }
        });
    };

    // View detail handlers
    const handleViewTransactionDetail = (transactionNumber) => {
        const transaction = transactions.find(t => t['SO_PHIEU_NHAP_XUAT'] === transactionNumber);
        if (transaction) {
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transactionNumber);
            setSelectedTransactionDetail({ transaction, details });
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin phiếu nhập kho');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedTransactionDetail(null);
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

    // Function lưu giá mới - LUÔN THÊM MỚI
    const handleSavePriceEntry = async () => {
        try {
            setIsSavingPrice(true); // Bắt đầu loading

            if (!currentPriceEntry['DONGIA_NHAP']) {
                toast.error('Vui lòng nhập đơn giá');
                return;
            }

            // Tạo STT mới cho record mới
            const newSTT = generateSTT();
            const newPriceEntry = {
                ...currentPriceEntry,
                'STT': newSTT
            };

            // LUÔN THÊM MỚI vào bảng GIANHAP
            await authUtils.apiRequest('GIANHAP', 'Add', {
                "Rows": [newPriceEntry]
            });

            // Cập nhật bảng DMHH
            await updateDMHHPrices(newPriceEntry);

            // Refresh dữ liệu
            await fetchPriceList();
            await fetchProducts();
            await fetchTonKho();

            // Cập nhật lại chi tiết đang chỉnh sửa
            refreshCurrentTransactionDetails();

            toast.success('Thêm mới đơn giá thành công!');
            setShowPriceModal(false);

        } catch (error) {
            console.error('Error saving price:', error);
            toast.error('Lỗi khi lưu đơn giá: ' + error.message);
        } finally {
            setIsSavingPrice(false); // Tắt loading
        }
    };

    // Function refresh chi tiết phiếu sau khi cập nhật giá
    const refreshCurrentTransactionDetails = () => {
        setCurrentTransactionDetails(prev => prev.map(detail => {
            if (detail['TEN_HANG_HOA_NVL'] === currentPriceEntry['TENHANGHOA']) {
                const newPrice = parseFloat(currentPriceEntry['DONGIA_NHAP']) || 0;
                const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;

                return {
                    ...detail,
                    'DON_GIA_NHAP_KHO': newPrice,
                    'THANH_TIEN': quantity * newPrice
                };
            }
            return detail;
        }));
    };

    // Function tính đơn giá quy đổi (copy từ GiaNhap.js)
    const calculateConvertedPrice = (entry) => {
        const donGiaNhap = parseFloat(entry['DONGIA_NHAP'] || 0);
        const donViNhap = entry['DONVINHAP'];
        const dvtQuydoi = entry['DVT_QUYDOI'];
        const hesoQuydoi = parseFloat(entry['HESO_QUYDOI'] || 1);

        if (donGiaNhap && donViNhap && dvtQuydoi) {
            if (donViNhap === dvtQuydoi) {
                return donGiaNhap.toString();
            } else {
                return (donGiaNhap / hesoQuydoi).toString();
            }
        }
        return '';
    };

    // Hàm cập nhật giá trong bảng DMHH
    const updateDMHHPrices = async (newEntry) => {
        try {
            const maHangHoa = newEntry['MAHANGHOA'];
            const donGiaNhap = parseFloat(newEntry['DONGIA_NHAP']);
            const ncc = newEntry['NCC']; // Lấy tên NCC thay vì mã
            const maNcc = newEntry['MANCC']; // Lấy mã NCC để lưu vào lịch sử
            const ngayKhaiGia = formatDate(newEntry['NGAYKHAIGIA']);

            // Tìm sản phẩm trong DMHH theo MANOIBO
            const dmhhResponse = await authUtils.apiRequest('DMHH', 'Find', {});

            if (!dmhhResponse || dmhhResponse.length === 0) {
                console.error('Không thể lấy dữ liệu DMHH');
                return;
            }

            const currentProduct = dmhhResponse.find(product =>
                product['MANOIBO'] === maHangHoa
            );

            if (!currentProduct) {
                console.error('Không tìm thấy sản phẩm trong DMHH với mã:', maHangHoa);
                return;
            }

            const sttDMHH = currentProduct['STT'];

            // Chuẩn bị dữ liệu lịch sử mới - lưu MANCC trong lịch sử
            const newHistoryEntry = `${maNcc} (${ngayKhaiGia}) - ${donGiaNhap}`;

            // Xử lý LICHSU_GIANHAP
            let lichSuGiaNhap = currentProduct['LICHSU_GIANHAP'] || '';

            if (isEditMode) {
                const lines = lichSuGiaNhap.split('\n').filter(line => line.trim());
                const existingIndex = lines.findIndex(line =>
                    line.includes(newEntry['STT']) ||
                    (line.includes(maNcc) && line.includes(ngayKhaiGia))
                );

                if (existingIndex !== -1) {
                    lines[existingIndex] = newHistoryEntry;
                } else {
                    lines.push(newHistoryEntry);
                }
                lichSuGiaNhap = lines.join('\n');
            } else {
                if (lichSuGiaNhap.trim()) {
                    lichSuGiaNhap += '\n' + newHistoryEntry;
                } else {
                    lichSuGiaNhap = newHistoryEntry;
                }
            }

            // Thêm function này vào file NhapMuaHang.js
            const calculateBestPrice = (lichSuGiaNhap, currentEntry) => {
                if (!lichSuGiaNhap || !lichSuGiaNhap.trim()) {
                    return { giaThapNhat: 0, nccGiaTot: '' };
                }

                const lines = lichSuGiaNhap.split('\n').filter(line => line.trim());
                let giaThapNhat = Infinity;
                let maNccGiaTot = '';

                lines.forEach(line => {
                    // Format: "MANCC (ngày) - giá"
                    const priceMatch = line.match(/- ([\d,\.]+)$/);
                    const nccMatch = line.match(/^([^(]+)/);

                    if (priceMatch && nccMatch) {
                        const price = parseFloat(priceMatch[1].replace(/,/g, ''));
                        const maNcc = nccMatch[1].trim();

                        if (!isNaN(price) && price < giaThapNhat) {
                            giaThapNhat = price;
                            maNccGiaTot = maNcc;
                        }
                    }
                });

                // Tìm tên NCC từ mã NCC
                let tenNccGiaTot = '';
                if (maNccGiaTot) {
                    if (currentEntry && currentEntry['MANCC'] === maNccGiaTot) {
                        tenNccGiaTot = currentEntry['NCC'];
                    } else {
                        const supplier = customers.find(s => s['MAKH_NCC'] === maNccGiaTot);
                        tenNccGiaTot = supplier ? supplier['TENKHACHHANG'] : maNccGiaTot;
                    }
                }

                return {
                    giaThapNhat: giaThapNhat === Infinity ? 0 : giaThapNhat,
                    nccGiaTot: tenNccGiaTot
                };
            };

            // Tính GIANHAP_TOTNHAT - truyền thêm tên NCC để tìm đúng
            const { giaThapNhat, nccGiaTot } = calculateBestPrice(lichSuGiaNhap, newEntry);

            // Chuẩn bị dữ liệu cập nhật
            const updateData = {
                'STT': sttDMHH,
                'GIANHAP': donGiaNhap.toString(),
                'LICHSU_GIANHAP': lichSuGiaNhap,
                'GIANHAP_TOTNHAT': giaThapNhat.toString(),
                'NCC_GIATOT': nccGiaTot // Đây sẽ là tên NCC
            };

            // Cập nhật DMHH
            await authUtils.apiRequest('DMHH', 'Edit', {
                "Rows": [updateData]
            });

            console.log('Đã cập nhật giá thành công vào DMHH:', updateData);

        } catch (error) {
            console.error('Lỗi khi cập nhật giá trong DMHH:', error);
            throw new Error('Không thể cập nhật giá vào danh mục hàng hóa');
        }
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
            // SỬA: Lấy tồn kho từ TON_KHO
            const selectedKho = currentTransaction['KHO_NHAP'];
            const { ton: currentTon } = getTonKhoByProduct(product['MANOIBO'], selectedKho);
            const currentPrice = parseFloat(product['GIANHAP']) || 0;

            return {
                'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + index + 1}`,
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': 'Nhập kho',
                'KHO_XUAT': currentTransaction['KHO_XUAT'],
                'KHO_NHAP': currentTransaction['KHO_NHAP'],
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'MA_HANG_HOA_NVL': product['MANOIBO'] || '',
                'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'],
                'DVT': product['DONVITINH'] || '',
                'SL_THEO_CHUNG_TU': 0,
                'SL_XUAT_NHAP_THUC_TE': 0,
                'DON_GIA_NHAP_KHO': currentPrice,
                'DON_GIA_XUAT_KHO': 0,
                'THANH_TIEN': 0,
                'TON_ORIGINAL': currentTon,
                'TON': currentTon,
                'GIA': currentTon * currentPrice,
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
                const quantity = parseFloat(value) || 0;
                if (quantity < 0) return prev;
            }

            if (field === 'DON_GIA_NHAP_KHO' && parseFloat(value) < 0) {
                return prev;
            }

            detail[field] = value;

            // Tính toán
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_NHAP_KHO') {
                const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceImport = parseFloat(detail['DON_GIA_NHAP_KHO']) || 0;
                const originalTon = parseFloat(detail['TON_ORIGINAL']) || 0;

                let amount = 0;
                let newTon = originalTon;
                let newGia = 0;

                if (priceImport > 0) {
                    amount = quantity * priceImport;
                    newTon = originalTon + quantity;
                    newGia = newTon * priceImport;
                }

                detail['THANH_TIEN'] = amount;
                detail['TON'] = newTon;
                detail['GIA'] = newGia;
            }

            updated[index] = detail;
            return updated;
        });

        // KHÔNG CÓN setTimeout ở đây nữa!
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
                            <div className="bg-green-100 rounded-lg p-2">
                                <ArrowDown className="h-6 w-6 text-green-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Nhập kho</h1>
                                <p className="text-sm text-gray-500">Quản lý phiếu nhập kho từ nhà cung cấp</p>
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
                                            placeholder="Tìm kiếm theo số phiếu, mã hàng, tên hàng, NCC..."
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                    {search && (
                                        <div className="mt-3 text-sm text-green-600 bg-green-50 rounded-lg px-3 py-2">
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
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateTo}
                                                onChange={(e) => setFilterDateTo(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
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
                                    ? 'bg-green-50 text-green-700 border-green-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Search className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Tìm kiếm</span>
                            </button>

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${showFilters
                                    ? 'bg-green-50 text-green-700 border-green-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Bộ lọc</span>
                            </button>

                            {(isAdmin || isManager) && (
                                <button
                                    onClick={() => handleOpenModal()}
                                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Thêm phiếu nhập
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {/* Tổng phiếu */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-green-100">
                                    <ArrowDown className="h-6 w-6 text-green-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phiếu nhập</p>
                                    <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
                                    <p className="text-xs text-gray-500">Tất cả phiếu nhập kho</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Tổng tiền */}
                    <div className="bg-white rounded-xl border border-gray-200 hover:shadow-md transition-all">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <DollarSign className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng tiền nhập</p>
                                    <p className="text-2xl font-bold text-blue-600">
                                        {formatCurrency(transactions.reduce((sum, t) => sum + (parseFloat(t['TONG_TIEN']) || 0), 0))}
                                    </p>
                                    <p className="text-xs text-gray-500">Tổng giá trị nhập hàng</p>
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
                                            <span>Ngày nhập</span>
                                            {getSortIcon('NGAY_NHAP_XUAT_KHO')}
                                        </div>
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Nhà cung cấp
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
                                            className="hover:bg-green-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900 group-hover:text-green-600">
                                                    {transaction['SO_PHIEU_NHAP_XUAT']}
                                                </div>
                                                {transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div className="text-xs text-gray-500">
                                                        CT: {transaction['SO_CHUNG_TU_DI_KEM']}
                                                    </div>
                                                )}
                                                <div className="text-xs text-green-600 font-medium">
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
                                                {transaction['KHO_NHAP'] && (
                                                    <div className="text-xs text-gray-500">
                                                        Nhập vào: {transaction['KHO_NHAP']}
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
                                                        <div className="text-xs text-green-600 italic">
                                                            +{transaction.detailCount - 2} mục khác...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-green-600">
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

                                                    {/* THÊM NÚT IN Ở ĐÂY */}
                                                    <button
                                                        onClick={() => handlePrintTransaction(transaction)}
                                                        className="action-btn text-purple-600 hover:text-purple-900 p-2 rounded-lg hover:bg-purple-50 transition-all"
                                                        title="In phiếu"
                                                    >
                                                        <Printer className="h-4 w-4" />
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
                                                    <ArrowDown className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Chưa có phiếu nhập kho nào</p>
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
                                        className="p-4 hover:bg-green-50 cursor-pointer transition-colors"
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
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-green-100 to-green-200 rounded-lg border border-green-300">
                                                            <ArrowDown className="w-5 h-5 text-green-600" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {transaction['SO_PHIEU_NHAP_XUAT']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
                                                        </div>
                                                        <div className="text-xs text-green-600 font-medium">
                                                            {transaction.detailCount} mục hàng
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="font-medium">NCC: {transaction['NCC_KHACH_HANG']}</div>
                                                    <div className="font-semibold text-green-600">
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

                                                    {/* THÊM NÚT IN CHO MOBILE */}
                                                    <button
                                                        onClick={() => handlePrintTransaction(transaction)}
                                                        className="action-btn p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                                        title="In phiếu"
                                                    >
                                                        <Printer className="h-4 w-4" />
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
                                    <ArrowDown className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Chưa có phiếu nhập kho nào.</p>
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
                                        className="ml-2 border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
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
                                                        ? 'bg-green-600 text-white shadow-lg'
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
                            <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowDown className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật phiếu nhập kho' : 'Thêm phiếu nhập kho mới'}
                                            </h3>
                                            <div className="text-sm text-green-100 flex items-center space-x-2">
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
                                                <FileText className="h-4 w-4 mr-2 text-green-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Số phiếu nhập */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Số phiếu nhập
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentTransaction['SO_PHIEU_NHAP_XUAT']}
                                                            onChange={(e) => handleInputChange('SO_PHIEU_NHAP_XUAT', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all bg-gray-50 text-xs font-mono"
                                                            readOnly
                                                            placeholder="Tự động tạo"
                                                        />
                                                    </div>
                                                    {/* Ngày nhập */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Ngày nhập <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={formatDateForInput(currentTransaction['NGAY_NHAP_XUAT_KHO'])}
                                                            onChange={(e) => handleInputChange('NGAY_NHAP_XUAT_KHO', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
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
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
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
                                                        placeholder="Nhập kho ()"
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
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs resize-none"
                                                        placeholder="Ghi chú thêm về phiếu nhập..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin kho và NCC */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-green-600" />
                                                Thông tin kho & NCC
                                            </h4>

                                            <div className="space-y-3">
                                                {/* NCC-Khách hàng - BẮT BUỘC */}
                                                <div className="relative" ref={nccKhachHangRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Nhà cung cấp <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={searchNCCKhachHang}
                                                            onChange={(e) => {
                                                                setSearchNCCKhachHang(e.target.value);
                                                                setShowNCCKhachHangDropdown(true);
                                                                if (e.target.value === '') {
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'NCC_KHACH_HANG': ''
                                                                    }));
                                                                }
                                                            }}
                                                            onFocus={() => setShowNCCKhachHangDropdown(true)}
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm nhà cung cấp..."
                                                            required
                                                        />
                                                        <Building className="w-3 h-3 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                        {searchNCCKhachHang && (
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    setSearchNCCKhachHang('');
                                                                    setCurrentTransaction(prev => ({
                                                                        ...prev,
                                                                        'NCC_KHACH_HANG': ''
                                                                    }));
                                                                    setShowNCCKhachHangDropdown(false);
                                                                }}
                                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                            >
                                                                <X className="w-3 h-3" />
                                                            </button>
                                                        )}

                                                        {showNCCKhachHangDropdown && (
                                                            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                <div className="p-2 border-b border-gray-200 bg-orange-50">
                                                                    <div className="text-xs font-medium text-orange-800 flex items-center">
                                                                        <Building className="w-3 h-3 mr-1" />
                                                                        Danh sách nhà cung cấp
                                                                    </div>
                                                                </div>

                                                                {getFilteredCustomers(searchNCCKhachHang).map((customer, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleNCCKhachHangSelect(customer)}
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
                                                                {getFilteredCustomers(searchNCCKhachHang).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy nhà cung cấp nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Kho nhập - BẮT BUỘC */}
                                                <div className="relative" ref={khoNhapRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Kho nhập <span className="text-red-500">*</span>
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
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm kho nhập..."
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
                                                                        <Warehouse className="w-3 h-3 mr-1" />
                                                                        Danh sách kho
                                                                    </div>
                                                                </div>

                                                                {getFilteredWarehouses(searchKhoNhap).map((warehouse, index) => (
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
                                                                {getFilteredWarehouses(searchKhoNhap).length === 0 && (
                                                                    <div className="p-3 text-center text-xs text-gray-500">
                                                                        Không tìm thấy kho nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Phụ trách nhập kho */}
                                                    <div className="relative" ref={phuTrachNXRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách nhập
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachNX}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachNX(e.target.value);
                                                                    setShowPhuTrachNXDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachNXDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-blue-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachNX && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachNX('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_NHAP_XUAT_KHO': ''
                                                                        }));
                                                                        setShowPhuTrachNXDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachNXDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-blue-50">
                                                                        <div className="text-xs font-medium text-blue-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachNX).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachNXSelect(employee)}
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

                                                    {/* Phụ trách giao nhận */}
                                                    <div className="relative" ref={phuTrachGNRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách giao nhận
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={searchPhuTrachGN}
                                                                onChange={(e) => {
                                                                    setSearchPhuTrachGN(e.target.value);
                                                                    setShowPhuTrachGNDropdown(true);
                                                                    if (e.target.value === '') {
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                    }
                                                                }}
                                                                onFocus={() => setShowPhuTrachGNDropdown(true)}
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all text-xs"
                                                                placeholder="Nhân viên..."
                                                            />
                                                            <Package className="w-3 h-3 text-green-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

                                                            {searchPhuTrachGN && (
                                                                <button
                                                                    type="button"
                                                                    onClick={() => {
                                                                        setSearchPhuTrachGN('');
                                                                        setCurrentTransaction(prev => ({
                                                                            ...prev,
                                                                            'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
                                                                        }));
                                                                        setShowPhuTrachGNDropdown(false);
                                                                    }}
                                                                    className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                                                >
                                                                    <X className="w-3 h-3" />
                                                                </button>
                                                            )}

                                                            {showPhuTrachGNDropdown && (
                                                                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                                                    <div className="p-2 border-b border-gray-200 bg-green-50">
                                                                        <div className="text-xs font-medium text-green-800">
                                                                            Nhân viên
                                                                        </div>
                                                                    </div>

                                                                    {getFilteredEmployees(searchPhuTrachGN).map((employee, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handlePhuTrachGNSelect(employee)}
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
                                                <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                                                Tổng tiền
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                                    <label className="block text-xs font-medium text-green-700 mb-1">Tổng tiền nhập (VNĐ)</label>
                                                    <div className="text-xl font-bold text-green-600">
                                                        {formatCurrency(currentTransaction['TONG_TIEN'])}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Chi tiết hàng hóa */}
                                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                                        <div className="bg-gray-50 rounded-lg p-4 flex-1 flex flex-col">
                                            <div className="flex items-center justify-between border-b border-gray-200 pb-3 mb-4">
                                                <h4 className="text-sm font-semibold text-gray-900 flex items-center">
                                                    <Package className="h-4 w-4 mr-2 text-green-600" />
                                                    Chi tiết hàng hóa ({currentTransactionDetails.length} mục)
                                                </h4>
                                                <div className="flex space-x-2">
                                                    <button
                                                        onClick={() => setShowProductCatalog(true)}
                                                        className="inline-flex items-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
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
                                                                            <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                <Package className="w-4 h-4 text-green-600" />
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

                                                                    {/* Editable Số lượng nhập */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">SL nhập *</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['SL_XUAT_NHAP_THUC_TE']}
                                                                            onChange={(e) => handleDirectEdit(index, 'SL_XUAT_NHAP_THUC_TE', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
                                                                            min="0"
                                                                            step="1"
                                                                            required
                                                                            placeholder="Nhập SL"
                                                                        />
                                                                    </div>

                                                                    {/* Editable Đơn giá nhập */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Đơn giá nhập</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['DON_GIA_NHAP_KHO']}
                                                                            onChange={(e) => handleDirectEdit(index, 'DON_GIA_NHAP_KHO', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
                                                                            min="0"
                                                                            step="1000"
                                                                            placeholder="Đơn giá"
                                                                        />
                                                                    </div>

                                                                    {/* Thành tiền */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                        <div className="text-sm font-semibold text-green-600 px-2 py-1 bg-green-50 rounded">
                                                                            {formatCurrency(detail['THANH_TIEN'])}
                                                                        </div>
                                                                    </div>

                                                                    {/* Actions */}
                                                                    <div className="col-span-12 md:col-span-2 flex space-x-1">
                                                                        <button
                                                                            onClick={() => handleEditPrice(detail['TEN_HANG_HOA_NVL'], currentTransaction['NCC_KHACH_HANG'])}
                                                                            className="p-1 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                                                            title="Chỉnh sửa đơn giá nhập"
                                                                        >
                                                                            <DollarSign className="w-5 h-5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleEditDetail(index)}
                                                                            className="p-1 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                                            title="Chỉnh sửa chi tiết"
                                                                        >
                                                                            <Edit className="w-5 h-5" />
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteDetail(index)}
                                                                            className="p-1 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                                            title="Xóa"
                                                                        >
                                                                            <Trash className="w-5 h-5" />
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
                                                                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-green-500"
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
                                                               className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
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
                                            className={`px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || currentTransactionDetails.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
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
                                                    <span>{isEditMode ? 'Cập nhật phiếu' : 'Lưu phiếu nhập'}</span>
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

            {/* Product Catalog Modal - Giữ nguyên từ code gốc nhưng cập nhật màu sắc cho nhập kho */}
            {showProductCatalog && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Layers className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Danh mục hàng hóa nhập mua
                                            </h3>
                                            <div className="text-sm text-green-100">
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

                            {/* Search và Filters */}
                            <div className="bg-gray-50 border-b border-gray-200">
                                <div className="p-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={searchHangHoa}
                                            onChange={(e) => setSearchHangHoa(e.target.value)}
                                            placeholder={
                                                currentTransaction['NCC_KHACH_HANG']
                                                    ? `Tìm trong hàng hóa của NCC: ${currentTransaction['NCC_KHACH_HANG']}...`
                                                    : "Tìm theo tên, mã nội bộ..."
                                            }
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
                                        />
                                    </div>

                                    {currentTransaction['NCC_KHACH_HANG'] && (
                                        <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                                            <div className="text-sm text-green-700 flex items-center">
                                                <Building className="w-4 h-4 mr-2" />
                                                Chỉ hiển thị hàng hóa có trong bảng giá của NCC: <span className="font-semibold ml-1">{currentTransaction['NCC_KHACH_HANG']}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                <div className="px-4 pb-4">
                                    <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân loại</label>
                                            <select
                                                value={catalogFilters.phanLoai}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanLoai: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500"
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
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500"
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
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500"
                                            >
                                                <option value="all">Tất cả</option>
                                                <option value="inStock">Còn hàng</option>
                                                <option value="outOfStock">Hết hàng</option>
                                                <option value="lowStock">Sắp hết</option>
                                            </select>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Sắp xếp</label>
                                            <select
                                                value={catalogFilters.sortBy}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-green-500"
                                            >
                                                <option value="name">Tên A-Z</option>
                                                <option value="price">Giá cao-thấp</option>
                                                <option value="stock">Tồn kho nhiều</option>
                                            </select>
                                        </div>

                                        <div className="flex items-end">
                                            <button
                                                onClick={() => setCatalogFilters({
                                                    phanLoai: '', phanNhom: '', chatLieu: '', ncc: '',
                                                    tonKho: 'all', sortBy: 'name'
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
                                    {getFilteredProductsAdvanced(searchHangHoa).map((product, index) => {
                                        const isSelected = selectedCatalogProducts.some(p => p['MANOIBO'] === product['MANOIBO']);
                                        const isAlreadyAdded = currentTransactionDetails.some(d => d['MA_HANG_HOA_NVL'] === product['MANOIBO']);
                                        const selectedKho = currentTransaction['KHO_NHAP'];
                                        const { ton, tonToiThieu } = getTonKhoByProduct(product['MANOIBO'], selectedKho);

                                        const priceInfo = currentTransaction['NCC_KHACH_HANG']
                                            ? getPriceFromGianHap(product['TENHANGHOA_VT'], currentTransaction['NCC_KHACH_HANG'])
                                            : null;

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
                                                        ? 'border-green-500 bg-green-50 shadow-md'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                <div className="relative">
                                                    {renderProductImage(product)}

                                                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                                                        {priceInfo && (
                                                            <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full font-medium">
                                                                NCC
                                                            </span>
                                                        )}

                                                        {ton === 0 && (
                                                            <span className="px-2 py-1 bg-red-500 text-white text-xs rounded-full font-medium">
                                                                Hết hàng
                                                            </span>
                                                        )}
                                                        {ton > 0 && ton <= tonToiThieu && (
                                                            <span className="px-2 py-1 bg-yellow-500 text-white text-xs rounded-full font-medium">
                                                                Sắp hết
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

                                                    {priceInfo && priceInfo['QUYCACH'] && (
                                                        <div className="text-xs text-green-600 bg-green-50 px-2 py-1 rounded border border-green-200">
                                                            <div className="font-medium">QC NCC: {priceInfo['QUYCACH']}</div>
                                                            {priceInfo['HESO_QUYDOI'] && (
                                                                <div>Hệ số: {priceInfo['HESO_QUYDOI']}</div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {product['GIANHAP'] && (
                                                        <div className="space-y-1">
                                                            <div className="text-sm text-green-600 font-bold">
                                                                {formatCurrency(product['GIANHAP'])}
                                                            </div>
                                                            {priceInfo && (
                                                                <div className="text-xs space-y-1">
                                                                    <div className="text-green-600 font-medium">
                                                                        Giá NCC: {formatDate(priceInfo['NGAYKHAIGIA'])}
                                                                    </div>
                                                                    {priceInfo['DONGIA_NHAP'] && priceInfo['DONGIA_NHAP'] !== priceInfo['DONGIA_QUYDOI'] && (
                                                                        <div className="text-gray-500">
                                                                            Giá nhập: {formatCurrency(priceInfo['DONGIA_NHAP'])}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                {!isAlreadyAdded && (
                                                    <div className="absolute top-2 right-2">
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center backdrop-blur-sm ${isSelected
                                                            ? 'bg-green-600 border-green-600'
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

                                                <span className={`text-xs font-bold px-2 py-1 rounded ${ton === 0
                                                    ? 'text-red-700 bg-red-100'
                                                    : ton <= tonToiThieu
                                                        ? 'text-yellow-700 bg-yellow-100'
                                                        : 'text-green-700 bg-green-100'
                                                    }`}>
                                                    {ton}
                                                </span>

                                            </div>
                                        );
                                    })}
                                </div>

                                {getFilteredProductsAdvanced(searchHangHoa).length === 0 && (
                                    <div className="text-center py-12">
                                        <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            {currentTransaction['NCC_KHACH_HANG']
                                                ? `Không tìm thấy hàng hóa của NCC ${currentTransaction['NCC_KHACH_HANG']}`
                                                : 'Không tìm thấy hàng hóa'
                                            }
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">
                                            {currentTransaction['NCC_KHACH_HANG']
                                                ? 'NCC này chưa có hàng hóa nào trong bảng giá hoặc không khớp với từ khóa tìm kiếm'
                                                : 'Thử thay đổi từ khóa tìm kiếm hoặc bộ lọc'
                                            }
                                        </p>
                                        <button
                                            onClick={() => {
                                                setSearchHangHoa('');
                                                setCatalogFilters({
                                                    phanLoai: '', phanNhom: '', chatLieu: '', ncc: '',
                                                    tonKho: 'all', sortBy: 'name'
                                                });
                                            }}
                                            className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                        >
                                            <RefreshCw className="w-4 h-4 mr-2" />
                                            Đặt lại bộ lọc
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center space-x-4 text-gray-600">
                                        <span>Hiển thị: {getFilteredProductsAdvanced(searchHangHoa).length}</span>
                                        <span>•</span>
                                        <span>Đã chọn: {selectedCatalogProducts.length}</span>
                                        <span>•</span>
                                        <span>Đã thêm: {currentTransactionDetails.length}</span>
                                    </div>
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={() => {
                                                setShowProductCatalog(false);
                                                setSelectedCatalogProducts([]);
                                                setCatalogFilters({
                                                    phanLoai: '', phanNhom: '', chatLieu: '', ncc: '',
                                                    tonKho: 'all', sortBy: 'name'
                                                });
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
                </div>
            )}

            {/* Add/Edit Detail Modal - Cập nhật cho nhập kho */}
            {showAddDetailModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-5xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {editingDetailIndex >= 0 ? 'Cập nhật chi tiết hàng hóa' : 'Thêm chi tiết hàng hóa nhập'}
                                            </h3>
                                            <div className="text-sm text-green-100">
                                                Nghiệp vụ: Nhập kho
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
                                                    className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    placeholder="Tìm kiếm hàng hóa, vật tư..."
                                                    required
                                                />
                                                <Package className="w-4 h-4 text-green-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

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
                                                        <div className="p-2 border-b border-gray-200 bg-green-50 sticky top-0">
                                                            <div className="text-xs font-medium text-green-800 flex items-center">
                                                                <Package className="w-3 h-3 mr-1" />
                                                                {currentTransaction['NCC_KHACH_HANG']
                                                                    ? `Hàng hóa của NCC: ${currentTransaction['NCC_KHACH_HANG']} (${getFilteredProductsByNCC(searchHangHoa).length} sản phẩm)`
                                                                    : `Danh sách hàng hóa, vật tư (${getFilteredProducts(searchHangHoa).length} kết quả)`
                                                                }
                                                            </div>
                                                        </div>

                                                        {getFilteredProductsByNCC(searchHangHoa).map((product, index) => {
                                                            const selectedKho = currentTransaction['KHO_NHAP'];
                                                            const { ton, tonToiThieu } = getTonKhoByProduct(product['MANOIBO'], selectedKho);
                                                            const priceInfo = currentTransaction['NCC_KHACH_HANG']
                                                                ? getPriceFromGianHap(product['TENHANGHOA_VT'], currentTransaction['NCC_KHACH_HANG'])
                                                                : null;

                                                            return (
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
                                                                        Tồn kho {selectedKho || 'chưa chọn kho'}: {ton}
                                                                        {tonToiThieu > 0 && ton <= tonToiThieu && (
                                                                            <span className="text-red-500"> (Sắp hết)</span>
                                                                        )}
                                                                    </div>
                                                                    {product['GIANHAP'] && (
                                                                        <div className="text-xs text-green-600 mt-1">
                                                                            Giá: {formatCurrency(product['GIANHAP'])}
                                                                            {priceInfo && (
                                                                                <span className="ml-2 text-blue-600">
                                                                                    (Từ bảng giá NCC - {formatDate(priceInfo['NGAYKHAIGIA'])})
                                                                                </span>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                    {priceInfo && priceInfo['QUYCACH'] && (
                                                                        <div className="text-xs text-purple-600 mt-1">
                                                                            Quy cách: {priceInfo['QUYCACH']} • Hệ số QĐ: {priceInfo['HESO_QUYDOI']}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            );
                                                        })}

                                                        {getFilteredProductsByNCC(searchHangHoa).length === 0 && (
                                                            <div className="p-3 text-center text-xs text-gray-500">
                                                                {currentTransaction['NCC_KHACH_HANG']
                                                                    ? `Không có hàng hóa nào của NCC "${currentTransaction['NCC_KHACH_HANG']}" phù hợp với "${searchHangHoa}"`
                                                                    : `Không tìm thấy hàng hóa nào phù hợp với "${searchHangHoa}"`
                                                                }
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
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    min="0"
                                                    step="1"
                                                    placeholder="0"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    SL nhập thực tế <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentDetail['SL_XUAT_NHAP_THUC_TE']}
                                                    onChange={(e) => handleDetailInputChange('SL_XUAT_NHAP_THUC_TE', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    min="0"
                                                    step="0.01"
                                                    required
                                                    placeholder="Nhập số lượng"
                                                />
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
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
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

                                        {/* Đơn giá nhập */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Đơn giá nhập kho (VNĐ) <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="number"
                                                value={currentDetail['DON_GIA_NHAP_KHO']}
                                                onChange={(e) => handleDetailInputChange('DON_GIA_NHAP_KHO', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                min="0"
                                                step="1000"
                                                required
                                                placeholder="Giá nhập từ DMHH.GIANHAP"
                                            />
                                        </div>

                                        {/* Thành tiền */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Thành tiền (VNĐ)
                                            </label>
                                            <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-3">
                                                <div className="text-2xl font-bold text-green-600">
                                                    {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                </div>
                                                <div className="text-xs text-green-500 mt-1">
                                                    Số lượng × Đơn giá nhập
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
                                                                Từ Tồn kho
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tồn kho sau nhập */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn kho sau nhập
                                                    </label>
                                                    <div className="bg-green-50 border-green-200 border rounded-lg px-3 py-3">
                                                        <div className="text-center">
                                                            <div className="text-lg font-bold text-green-600">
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
                                                    Giá trị tồn kho mới
                                                </label>
                                                <div className="bg-orange-50 border border-orange-200 rounded-lg px-3 py-3">
                                                    <div className="text-center">
                                                        <div className="text-lg font-bold text-orange-600">
                                                            {formatCurrency(currentDetail['GIA'] || 0)}
                                                        </div>
                                                        <div className="text-xs text-orange-500 mt-1">
                                                            Tồn kho mới × Đơn giá nhập
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Preview Card */}
                                        <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                                            <h6 className="text-sm font-medium text-green-800 mb-3 flex items-center">
                                                <Eye className="w-4 h-4 mr-2" />
                                                Tóm tắt giao dịch nhập
                                            </h6>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-green-700">Hàng hóa:</span>
                                                    <span className="text-sm font-medium text-green-800 text-right flex-1 ml-2">
                                                        {currentDetail['TEN_HANG_HOA_NVL'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-green-700">Mã nội bộ:</span>
                                                    <span className="text-sm font-medium text-green-800 font-mono">
                                                        {currentDetail['MA_HANG_HOA_NVL'] || '-'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-green-700">Số lượng nhập:</span>
                                                    <span className="text-sm font-medium text-green-800">
                                                        {currentDetail['SL_XUAT_NHAP_THUC_TE'] || 0} {currentDetail['DVT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-green-700">Đơn giá nhập:</span>
                                                    <span className="text-sm font-medium text-green-800">
                                                        {formatCurrency(currentDetail['DON_GIA_NHAP_KHO'] || 0)}
                                                    </span>
                                                </div>
                                                <div className="border-t border-green-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-base font-medium text-green-700">Thành tiền:</span>
                                                        <span className="text-lg font-bold text-green-800">
                                                            {formatCurrency(currentDetail['THANH_TIEN'] || 0)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="border-t border-green-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-green-700">Tồn kho: {currentDetail['TON_ORIGINAL'] || 0} → {currentDetail['TON'] || 0}</span>
                                                        <span className="text-sm font-medium text-green-600">
                                                            ↗ +{Math.abs((currentDetail['TON'] || 0) - (currentDetail['TON_ORIGINAL'] || 0))} {currentDetail['DVT']}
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
                                            currentDetail['DON_GIA_NHAP_KHO'] ? (
                                            <span className="text-green-600 font-medium">✓ Sẵn sàng để lưu</span>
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
                                                !currentDetail['DON_GIA_NHAP_KHO']}
                                            className={`px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE'] ||
                                                !currentDetail['DON_GIA_NHAP_KHO']) ? 'opacity-50 cursor-not-allowed' : ''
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

            {/* Detail View Modal - Giữ nguyên từ code gốc */}
            {showDetailModal && selectedTransactionDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <ArrowDown className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết phiếu nhập kho
                                            </h3>
                                            <div className="text-sm text-green-100 flex items-center space-x-2">
                                                <span>{selectedTransactionDetail.details.length} mục hàng</span>
                                                <span>•</span>
                                                <span className="font-semibold text-white">
                                                    {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-1">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedTransactionDetail.transaction);
                                                }}
                                                className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors flex items-center space-x-1"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span className="text-sm">Chỉnh sửa</span>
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

                            {/* Body - Scrollable Content */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-12 gap-4 h-full">
                                    {/* Cột trái: Thông tin chung - Fixed width */}
                                    <div className="col-span-12 lg:col-span-4 space-y-4">
                                        {/* Thông tin chung */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <FileText className="h-4 w-4 mr-2 text-green-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">Nghiệp vụ</label>
                                                    <span className="inline-flex items-center px-2 py-1 rounded-lg text-lg font-medium w-full justify-center bg-green-50 text-green-700 border border-green-200">
                                                        <ArrowDown className="w-3 h-3 mr-1" />
                                                        Nhập kho
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Số phiếu nhập</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm font-mono text-green-600">
                                                                {selectedTransactionDetail.transaction['SO_PHIEU_NHAP_XUAT']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Ngày nhập</label>
                                                        <div className="bg-white border rounded-lg px-2 py-2">
                                                            <p className="text-xs">
                                                                {formatDate(selectedTransactionDetail.transaction['NGAY_NHAP_XUAT_KHO'])}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                {selectedTransactionDetail.transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Số chứng từ đi kèm</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-xs">
                                                                {selectedTransactionDetail.transaction['SO_CHUNG_TU_DI_KEM']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedTransactionDetail.transaction['NCC_KHACH_HANG'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Nhà cung cấp</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-xs font-medium">
                                                                {selectedTransactionDetail.transaction['NCC_KHACH_HANG']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedTransactionDetail.transaction['DIEN_GIAI'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Diễn giải</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-xs">
                                                                {selectedTransactionDetail.transaction['DIEN_GIAI']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedTransactionDetail.transaction['GHI_CHU_DIEN_GIAI'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Ghi chú diễn giải</label>
                                                        <div className="bg-white border-l-4 border-green-500 rounded-lg px-3 py-2">
                                                            <p className="text-xs text-gray-700">{selectedTransactionDetail.transaction['GHI_CHU_DIEN_GIAI']}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Thông tin kho */}
                                        {(selectedTransactionDetail.transaction['KHO_NHAP'] ||
                                            selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] ||
                                            selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']) && (
                                                <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <Warehouse className="h-4 w-4 mr-2 text-green-600" />
                                                        Thông tin kho
                                                    </h4>

                                                    <div className="space-y-3">
                                                        {selectedTransactionDetail.transaction['KHO_NHAP'] && (
                                                            <div>
                                                                <label className="block text-xs font-medium text-gray-500 mb-1">Kho nhập</label>
                                                                <div className="bg-white border rounded-lg px-2 py-2 flex items-center">
                                                                    <ArrowDown className="w-3 h-3 mr-2 text-green-400" />
                                                                    <span className="text-xs">{selectedTransactionDetail.transaction['KHO_NHAP']}</span>
                                                                </div>
                                                            </div>
                                                        )}

                                                        {(selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] || selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']) && (
                                                            <div className="grid grid-cols-2 gap-2">
                                                                {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Phụ trách nhập</label>
                                                                        <div className="bg-white border rounded-lg px-2 py-2">
                                                                            <p className="text-xs">{selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO']}</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Phụ trách giao nhận</label>
                                                                        <div className="bg-white border rounded-lg px-2 py-2">
                                                                            <p className="text-xs">{selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']}</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )}

                                        {/* Tổng tiền */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <DollarSign className="h-4 w-4 mr-2 text-green-600" />
                                                Tổng tiền nhập
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                                    <label className="block text-xs font-medium text-green-700 mb-1">Tổng tiền</label>
                                                    <p className="text-xl font-bold text-green-600">
                                                        {formatCurrency(selectedTransactionDetail.transaction['TONG_TIEN'])}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải: Chi tiết hàng hóa - Full height scrollable */}
                                    <div className="col-span-12 lg:col-span-8 flex flex-col">
                                        <div className="bg-gray-50 rounded-lg p-4 flex-1 flex flex-col">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Package className="h-4 w-4 mr-2 text-green-600" />
                                                Chi tiết hàng hóa nhập ({selectedTransactionDetail.details.length} mục)
                                            </h4>

                                            <div className="flex-1 overflow-y-auto space-y-3">
                                                {selectedTransactionDetail.details.map((detail, index) => (
                                                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                        <div className="grid grid-cols-12 gap-4">
                                                            {/* Thông tin hàng hóa */}
                                                            <div className="col-span-12 md:col-span-5">
                                                                <div className="flex items-start space-x-3">
                                                                    <div className="w-8 h-8 bg-gradient-to-br from-green-100 to-green-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                        <Package className="w-4 h-4 text-green-600" />
                                                                    </div>
                                                                    <div className="flex-1 min-w-0">
                                                                        <h5 className="font-semibold text-gray-900 text-sm leading-tight">
                                                                            {detail['TEN_HANG_HOA_NVL']}
                                                                        </h5>
                                                                        <div className="grid grid-cols-2 gap-2">
                                                                            <p className="text-xs text-gray-500 font-mono mt-3">
                                                                                {detail['MA_HANG_HOA_NVL']}
                                                                            </p>
                                                                            <span className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-800 mt-2">
                                                                                <Weight className="w-3 h-3 mr-1" />
                                                                                {detail['DVT']}
                                                                            </span>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Số lượng nhập */}
                                                            <div className="col-span-12 md:col-span-3">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="text-center bg-gray-50 rounded-lg p-2">
                                                                        <div className="text-xs text-gray-500 mb-1">SL chứng từ</div>
                                                                        <div className="text-sm font-semibold text-gray-900">
                                                                            {detail['SL_THEO_CHUNG_TU'] || '-'}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center bg-green-50 rounded-lg p-2 border border-green-200">
                                                                        <div className="text-xs text-green-600 mb-1">SL nhập</div>
                                                                        <div className="text-sm font-bold text-green-800">
                                                                            {detail['SL_XUAT_NHAP_THUC_TE']}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Giá và thành tiền */}
                                                            <div className="col-span-12 md:col-span-4">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="bg-green-50 rounded-lg p-2 border border-green-200">
                                                                        <div className="text-xs text-green-600 mb-1">Đơn giá nhập</div>
                                                                        <div className="text-sm font-semibold text-green-700">
                                                                            {formatCurrency(detail['DON_GIA_NHAP_KHO'])}
                                                                        </div>
                                                                    </div>
                                                                    <div className="bg-blue-50 rounded-lg p-3 border border-blue-300">
                                                                        <div className="text-xs text-blue-700 mb-1 font-medium">Thành tiền</div>
                                                                        <div className="text-lg font-bold text-blue-800">
                                                                            {formatCurrency(detail['THANH_TIEN'])}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Tồn kho, Giá tồn và Ghi chú - Additional info */}
                                                        {(detail['TON'] || detail['GIA'] || detail['GHI_CHU']) && (
                                                            <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-gray-100">
                                                                {detail['TON'] && (
                                                                    <div className="bg-purple-50 rounded-lg p-2 border border-purple-200">
                                                                        <div className="text-xs text-purple-600 mb-1">Tồn kho</div>
                                                                        <div className="text-sm font-semibold text-purple-700">{detail['TON']}</div>
                                                                    </div>
                                                                )}
                                                                {detail['GIA'] && (
                                                                    <div className="bg-orange-50 rounded-lg p-2 border border-orange-200">
                                                                        <div className="text-xs text-orange-600 mb-1">Giá tồn</div>
                                                                        <div className="text-sm font-semibold text-orange-700">
                                                                            {formatCurrency(detail['GIA'])}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {detail['GHI_CHU'] && (
                                                                    <div className="bg-yellow-50 rounded-lg p-2 border border-yellow-200">
                                                                        <div className="text-xs text-yellow-600 mb-1">Ghi chú</div>
                                                                        <div className="text-sm text-yellow-700 text-wrap break-words">
                                                                            {detail['GHI_CHU']}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* Thêm thông tin kho nếu cần */}
                                                        {(detail['KHO_XUAT'] || detail['KHO_NHAP']) && (
                                                            <div className="mt-3 pt-3 border-t border-gray-100">
                                                                <div className="grid grid-cols-2 gap-3">
                                                                    {detail['KHO_XUAT'] && (
                                                                        <div className="text-xs text-gray-600">
                                                                            <span className="font-medium">Kho xuất:</span> {detail['KHO_XUAT']}
                                                                        </div>
                                                                    )}
                                                                    {detail['KHO_NHAP'] && (
                                                                        <div className="text-xs text-gray-600">
                                                                            <span className="font-medium">Kho nhập:</span> {detail['KHO_NHAP']}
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

                            {/* Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-2 sm:space-y-0">
                                    <div className="flex space-x-3">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedTransactionDetail.transaction);
                                                }}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span>Chỉnh sửa</span>
                                            </button>
                                        )}
                                        <button
                                            onClick={handleCloseDetailModal}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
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

            {/* Price Edit Modal */}
            {showPriceModal && (
                <div className="fixed inset-0 z-[100]">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-purple-600 to-purple-700 px-4 py-3">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <DollarSign className="h-5 w-5 text-white" />
                                        <h3 className="text-lg font-semibold text-white">
                                            Thêm đơn giá nhập mới {/* Đổi từ "Cập nhật" thành "Thêm mới" */}
                                        </h3>
                                    </div>
                                    <button
                                        onClick={() => setShowPriceModal(false)}
                                        className="text-white hover:text-gray-200"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Body */}
                            <div className="p-4 space-y-4">
                                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                    <div className="text-sm font-medium text-blue-800">
                                        {currentPriceEntry['TENHANGHOA']}
                                    </div>
                                    <div className="text-xs text-blue-600">
                                        NCC: {currentPriceEntry['NCC']} • Mã: {currentPriceEntry['MAHANGHOA']}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Ngày khai giá
                                        </label>
                                        <input
                                            type="date"
                                            value={currentPriceEntry['NGAYKHAIGIA']}
                                            onChange={(e) => setCurrentPriceEntry(prev => ({
                                                ...prev,
                                                'NGAYKHAIGIA': e.target.value
                                            }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Đơn vị nhập
                                        </label>
                                        <select
                                            value={currentPriceEntry['DONVINHAP']}
                                            onChange={(e) => setCurrentPriceEntry(prev => ({
                                                ...prev,
                                                'DONVINHAP': e.target.value
                                            }))}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        >
                                            <option value="">Chọn đơn vị</option>
                                            {getDonViOptions().map((unit, index) => (
                                                <option key={index} value={unit}>{unit}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Đơn giá nhập (VNĐ) <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="number"
                                        value={currentPriceEntry['DONGIA_NHAP']}
                                        onChange={(e) => {
                                            const newPrice = e.target.value;
                                            setCurrentPriceEntry(prev => ({
                                                ...prev,
                                                'DONGIA_NHAP': newPrice,
                                                'DONGIA_QUYDOI': calculateConvertedPrice({
                                                    ...prev,
                                                    'DONGIA_NHAP': newPrice
                                                })
                                            }));
                                        }}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                        min="0"
                                        step="1000"
                                        placeholder="Nhập đơn giá"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Ghi chú
                                    </label>
                                    <textarea
                                        value={currentPriceEntry['GHICHU']}
                                        onChange={(e) => setCurrentPriceEntry(prev => ({
                                            ...prev,
                                            'GHICHU': e.target.value
                                        }))}
                                        rows="2"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 resize-none"
                                        placeholder="Ghi chú về giá..."
                                    />
                                </div>

                                {currentPriceEntry['DONGIA_NHAP'] && (
                                    <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                                        <div className="text-sm font-medium text-green-700">
                                            Đơn giá: {formatCurrency(currentPriceEntry['DONGIA_NHAP'])}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-4 py-3 flex justify-end space-x-3">
                                <button
                                    onClick={() => setShowPriceModal(false)}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                                    disabled={isSavingPrice}
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleSavePriceEntry}
                                    disabled={!currentPriceEntry['DONGIA_NHAP'] || isSavingPrice}
                                    className={`px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${(!currentPriceEntry['DONGIA_NHAP'] || isSavingPrice) ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                >
                                    {isSavingPrice ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Đang lưu...</span>
                                        </>
                                    ) : (
                                        <span>Lưu giá</span>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && transactionToDelete && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                        <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
                            <div className="bg-white px-6 pt-6 pb-4">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                        <Trash className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            Xác nhận xóa phiếu nhập kho
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa phiếu{' '}
                                            <span className="font-semibold text-gray-900">
                                                {transactionToDelete['SO_PHIEU_NHAP_XUAT']}
                                            </span>
                                            ? Hành động này sẽ xóa cả chi tiết hàng hóa và hoàn nguyên tồn kho, không thể hoàn tác.
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                                <button
                                    onClick={handleCloseDeleteConfirmation}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors"
                                    disabled={isDeleting}
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleDeleteTransaction}
                                    disabled={isDeleting}
                                    className={`px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''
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
                                            <span>Xóa</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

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

export default NhapMuaHang;