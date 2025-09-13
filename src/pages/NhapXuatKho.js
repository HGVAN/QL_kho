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

const NhapXuatKho = () => {
    // State Management
    const navigate = useNavigate();

    // Bảng cha và con
    const [transactions, setTransactions] = useState([]); // NHAPXUATKHO
    const [transactionDetails, setTransactionDetails] = useState([]); // NHAPXUATKHO_CHITIET
    const [businessTypes, setBusinessTypes] = useState([]);
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]); // DSKH_NCC
    const [warehouses, setWarehouses] = useState([]); // KHAIBAOKHO
    const [projects, setProjects] = useState([]); // KHAIBAOCONGTRINH_DONHANG - MỚI THÊM

    // Thêm state để lưu dữ liệu bảng GIANHAP
    const [priceList, setPriceList] = useState([]);

    // Current transaction state - CẬP NHẬT THEO CẤU TRÚC BẢNG
    const [currentTransaction, setCurrentTransaction] = useState({
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': '',
        'NGAY_NHAP_XUAT_KHO': '',
        'SO_CHUNG_TU_DI_KEM': '',
        'MA_CONG_TRINH': '',
        'GHI_CHU_DIEN_GIAI': '',
        'DIEN_GIAI': '',
        'NCC_KHACH_HANG': '', // THÊM MỚI
        'KHO_XUAT': '',
        'KHO_NHAP': '',
        'TONG_TIEN': 0,
        'PHU_TRACH_NHAP_XUAT_KHO': '',
        'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
    });

    // Search states for dropdowns
    const [searchKhoNhap, setSearchKhoNhap] = useState('');
    const [searchKhoXuat, setSearchKhoXuat] = useState('');
    const [showKhoNhapDropdown, setShowKhoNhapDropdown] = useState(false);
    const [showKhoXuatDropdown, setShowKhoXuatDropdown] = useState(false);
    const [searchNCCKhachHang, setSearchNCCKhachHang] = useState(''); // MỚI
    const [searchCongTrinh, setSearchCongTrinh] = useState(''); // MỚI
    const [showNCCKhachHangDropdown, setShowNCCKhachHangDropdown] = useState(false); // MỚI
    const [showCongTrinhDropdown, setShowCongTrinhDropdown] = useState(false); // MỚI
    const [showProductCatalog, setShowProductCatalog] = useState(false);
    const [selectedCatalogProducts, setSelectedCatalogProducts] = useState([]);

    // Current transaction details
    const [currentTransactionDetails, setCurrentTransactionDetails] = useState([]);
    const [currentDetail, setCurrentDetail] = useState({
        'ID': '',
        'SO_PHIEU_NHAP_XUAT': '',
        'NGHIEP_VU': '',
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
    const [filterBusinessType, setFilterBusinessType] = useState('TẤT CẢ');
    const [filterDateFrom, setFilterDateFrom] = useState('');
    const [filterDateTo, setFilterDateTo] = useState('');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);
    const [selectedTransactionDetail, setSelectedTransactionDetail] = useState(null);
    const [editingDetailIndex, setEditingDetailIndex] = useState(-1);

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

    // Thêm ref cho dropdown hàng hóa
    const hangHoaRef = useRef(null);

    // Thêm ref cho các dropdown mới
    const phuTrachNXRef = useRef(null);
    const phuTrachGNRef = useRef(null);

    const nccKhachHangRef = useRef(null); // MỚI
    const congTrinhRef = useRef(null); // MỚI

    const tableRef = useRef(null);
    const khoNhapRef = useRef(null);
    const khoXuatRef = useRef(null);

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
            setTransactions(response || []);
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

    const fetchBusinessTypes = async () => {
        try {
            const response = await authUtils.apiRequest('NGHIEPVU_KHO', 'Find', {});
            setBusinessTypes(response || []);
        } catch (error) {
            console.error('Error fetching business types:', error);
            toast.error('Lỗi khi tải danh sách nghiệp vụ');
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
            toast.error('Lỗi khi tải danh sách khách hàng/nhà cung cấp');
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
        fetchBusinessTypes();
        fetchProducts();
        fetchCustomers();
        fetchWarehouses();
        fetchEmployees();
        fetchProjects();
        fetchPriceList(); // THÊM MỚI
    }, []);

    // Cập nhật useEffect cho click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (khoNhapRef.current && !khoNhapRef.current.contains(event.target)) {
                setShowKhoNhapDropdown(false);
            }
            if (khoXuatRef.current && !khoXuatRef.current.contains(event.target)) {
                setShowKhoXuatDropdown(false);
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
            // THÊM MỚI
            if (nccKhachHangRef.current && !nccKhachHangRef.current.contains(event.target)) {
                setShowNCCKhachHangDropdown(false);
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

    // Generate transaction number - TĂNG LIÊN TỤC THEO LOẠI
    const generateTransactionNumber = (businessType, date) => {
        if (!businessType || !date) return '';

        // Xác định loại nghiệp vụ và tạo mã tương ứng
        const businessTypeData = businessTypes.find(bt => bt['NGHIEPVUKHO'] === businessType);
        let typeCode = 'NX'; // Mặc định

        if (businessTypeData) {
            const nghiepvu = businessTypeData['NGHIEPVU']?.toLowerCase() || '';
            if (nghiepvu.includes('nhập')) {
                typeCode = 'NK';
            } else if (nghiepvu.includes('xuất')) {
                typeCode = 'XK';
            }
        }

        const dateObj = new Date(date);
        const year = String(dateObj.getFullYear()).slice(-2);
        const month = String(dateObj.getMonth() + 1).padStart(2, '0');
        const day = String(dateObj.getDate()).padStart(2, '0');
        const dateFormat = `${year}${month}${day}`;

        // Tìm tất cả phiếu cùng loại (NK hoặc XK) - KHÔNG PHÂN BIỆT NGÀY
        const sameTypeTransactions = transactions.filter(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            return soPhieu.startsWith(`${typeCode}-`);
        });

        // Lấy số sequence cao nhất của loại này
        let maxSequence = 0;
        sameTypeTransactions.forEach(t => {
            const soPhieu = t['SO_PHIEU_NHAP_XUAT'] || '';
            // Format: NK-250806-059 -> lấy số 059
            const match = soPhieu.match(new RegExp(`^${typeCode}-(\\d{6})-(\\d+)$`));
            if (match) {
                const sequence = parseInt(match[2]) || '';
                if (sequence > maxSequence) {
                    maxSequence = sequence;
                }
            }
        });

        // Tạo số sequence tiếp theo
        const nextSequence = String(maxSequence + 1).padStart(3, '0');
        return `${typeCode}-${dateFormat}-${nextSequence}`;
    };

    // Generate transaction description - MỚI
    const generateTransactionDescription = (businessType) => {
        if (!businessType) return '';
        return `${businessType} ()`;
    };

    // Calculate amounts for details
    const calculateDetailAmounts = (quantity, unitPriceImport, unitPriceExport) => {
        const qty = parseFloat(quantity) || '';
        const priceImport = parseFloat(unitPriceImport) || '';
        const priceExport = parseFloat(unitPriceExport) || '';

        let amount = 0;
        if (priceImport > 0) {
            amount = qty * priceImport;
        } else if (priceExport > 0) {
            amount = qty * priceExport;
        }

        return amount;
    };

    // Calculate total amounts for transaction
    const calculateTransactionTotals = (details) => {
        const total = details.reduce((sum, detail) => sum + (parseFloat(detail['THANH_TIEN']) || ''), 0);
        return total;
    };

    // Filter functions for dropdowns
    const getFilteredWarehouses = (searchTerm) => {
        if (!searchTerm) return warehouses; // Hiển thị tất cả thay vì .slice(0, 10)
        return warehouses.filter(warehouse =>
            warehouse['TENKHO']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            warehouse['MAKHO']?.toLowerCase().includes(searchTerm.toLowerCase())
        ); // Bỏ .slice(0, 10)
    };

    const getFilteredCustomers = (searchTerm) => {
        if (!searchTerm) return customers; // Hiển thị tất cả thay vì .slice(0, 10)
        return customers.filter(customer =>
            customer['TENKHACHHANG']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            customer['MAKH_NCC']?.toLowerCase().includes(searchTerm.toLowerCase())
        ); // Bỏ .slice(0, 10)
    };

    // Function để filter employees
    const getFilteredEmployees = (searchTerm) => {
        if (!searchTerm) return employees; // Hiển thị tất cả thay vì .slice(0, 10)
        return employees.filter(employee =>
            employee['HOVATEN']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            employee['MANV']?.toLowerCase().includes(searchTerm.toLowerCase())
        ); // Bỏ .slice(0, 10)
    };

    // Function để filter projects
    const getFilteredProjects = (searchTerm) => {
        if (!searchTerm) return projects; // Hiển thị tất cả thay vì .slice(0, 10)
        return projects.filter(project =>
            project['TENCONGTRINH']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            project['MACONGTRINH']?.toLowerCase().includes(searchTerm.toLowerCase())
        ); // Bỏ .slice(0, 10)
    };

    // Function để filter hàng hóa
    const getFilteredProducts = (searchTerm) => {
        if (!searchTerm) {
            // Khi không có từ khóa tìm kiếm, hiển thị TẤT CẢ hàng hóa
            return products;
        }

        // Khi có từ khóa tìm kiếm, lọc và hiển thị TẤT CẢ kết quả phù hợp
        const filtered = products.filter(product =>
            product['TENHANGHOA_VT']?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            product['MANOIBO']?.toLowerCase().includes(searchTerm.toLowerCase())
        );

        console.log('Filtered products:', filtered.length, 'from total:', products.length);
        return filtered; // Không giới hạn số lượng
    };

    // Hàm lọc sản phẩm nâng cao
    const getFilteredProductsAdvanced = (searchTerm) => {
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

            // Lọc theo NCC
            const matchesNCC = !catalogFilters.ncc ||
                product['NCC_GIATOT']?.includes(catalogFilters.ncc);

            // Lọc theo tồn kho
            const stock = parseFloat(product['TON']) || 0;
            const minStock = parseFloat(product['TON_TOITHIEU']) || 0;
            const matchesTonKho = (() => {
                switch (catalogFilters.tonKho) {
                    case 'inStock': return stock > 0;
                    case 'outOfStock': return stock === 0;
                    case 'lowStock': return stock > 0 && stock <= minStock;
                    default: return true;
                }
            })();

            return matchesSearch && matchesPhanLoai && matchesPhanNhom &&
                matchesChatLieu && matchesNCC && matchesTonKho;
        });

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

    // Function để lấy giá từ bảng GIANHAP theo NCC và ngày mới nhất
    const getPriceFromGianHap = (tenHangHoa, nccName) => {
        if (!tenHangHoa || !nccName || !priceList.length) return null;

        // Tìm tất cả bản ghi có TENHANGHOA và NCC phù hợp
        const matchingPrices = priceList.filter(price =>
            price['TENHANGHOA'] === tenHangHoa &&
            price['NCC'] === nccName
        );

        if (matchingPrices.length === 0) return null;

        // Sắp xếp theo NGAYKHAIGIA mới nhất
        const sortedPrices = matchingPrices.sort((a, b) =>
            new Date(b['NGAYKHAIGIA']) - new Date(a['NGAYKHAIGIA'])
        );

        return sortedPrices[0]; // Lấy bản ghi mới nhất
    };

    // Function để lấy danh sách hàng hóa theo NCC (CHỈ ÁP DỤNG KHI NHẬP MUA HÀNG)
    const getFilteredProductsByNCC = (searchTerm) => {
        const isNhapMuaHang = currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng');
        const selectedNCC = currentTransaction['NCC_KHACH_HANG'];

        if (!isNhapMuaHang || !selectedNCC) {
            // Nếu không phải "Nhập mua hàng" hoặc chưa chọn NCC, trả về logic cũ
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
                'GIANHAP': priceInfo ? priceInfo['DONGIA_QUYDOI'] : product['GIANHAP'], // Ưu tiên DONGIA_QUYDOI
                'DONGIA_NHAP_GIATOT': priceInfo ? priceInfo['DONGIA_NHAP'] : null,
                'NGAYKHAIGIA': priceInfo ? priceInfo['NGAYKHAIGIA'] : null,
                'QUYCACH_NCC': priceInfo ? priceInfo['QUYCACH'] : null,
                'HESO_QUYDOI': priceInfo ? priceInfo['HESO_QUYDOI'] : null
            };
        });
    };

    // Cập nhật hàm getFilteredProductsAdvanced cho Product Catalog
    const getFilteredProductsAdvancedByNCC = (searchTerm) => {
        const isNhapMuaHang = currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng');
        const selectedNCC = currentTransaction['NCC_KHACH_HANG'];

        if (!isNhapMuaHang || !selectedNCC) {
            // Nếu không phải "Nhập mua hàng" hoặc chưa chọn NCC, trả về logic cũ
            return getFilteredProductsAdvanced(searchTerm);
        }

        // Lấy sản phẩm theo NCC
        let filtered = getFilteredProductsByNCC(searchTerm);

        // Áp dụng các bộ lọc khác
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

            // Lọc theo tồn kho
            const stock = parseFloat(product['TON']) || 0;
            const minStock = parseFloat(product['TON_TOITHIEU']) || 0;
            const matchesTonKho = (() => {
                switch (catalogFilters.tonKho) {
                    case 'inStock': return stock > 0;
                    case 'outOfStock': return stock === 0;
                    case 'lowStock': return stock > 0 && stock <= minStock;
                    default: return true;
                }
            })();

            return matchesPhanLoai && matchesPhanNhom &&
                matchesChatLieu && matchesTonKho;
        });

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
                        // Fallback khi không load được ảnh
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
                'NGHIEP_VU': transaction['NGHIEP_VU'] || '',
                'NGAY_NHAP_XUAT_KHO': transaction['NGAY_NHAP_XUAT_KHO'] || '',
                'SO_CHUNG_TU_DI_KEM': transaction['SO_CHUNG_TU_DI_KEM'] || '',
                'MA_CONG_TRINH': transaction['MA_CONG_TRINH'] || '',
                'GHI_CHU_DIEN_GIAI': transaction['GHI_CHU_DIEN_GIAI'] || '',
                'DIEN_GIAI': transaction['DIEN_GIAI'] || '',
                'KHO_XUAT': transaction['KHO_XUAT'] || '',
                'KHO_NHAP': transaction['KHO_NHAP'] || '',
                'TONG_TIEN': transaction['TONG_TIEN'] || '',
                'PHU_TRACH_NHAP_XUAT_KHO': transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || ''
            });

            // Set search values for existing data
            setSearchKhoNhap(transaction['KHO_NHAP'] || '');
            setSearchKhoXuat(transaction['KHO_XUAT'] || '');
            setSearchPhuTrachNX(transaction['PHU_TRACH_NHAP_XUAT_KHO'] || '');
            setSearchPhuTrachGN(transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] || '');
            setSearchNCCKhachHang(transaction['NCC_KHACH_HANG'] || '');

            // Load transaction details
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transaction['SO_PHIEU_NHAP_XUAT']);
            setCurrentTransactionDetails(details);

            // Tìm tên công trình từ mã công trình
            const project = projects.find(p => p['MACONGTRINH'] === transaction['MA_CONG_TRINH']);
            setSearchCongTrinh(project ? project['TENCONGTRINH'] : transaction['MA_CONG_TRINH'] || '');
        } else {
            setIsEditMode(false);
            const today = new Date().toISOString().split('T')[0];
            setCurrentTransaction({
                'SO_PHIEU_NHAP_XUAT': '',
                'NGHIEP_VU': '',
                'NGAY_NHAP_XUAT_KHO': today,
                'SO_CHUNG_TU_DI_KEM': '',
                'MA_CONG_TRINH': '',
                'GHI_CHU_DIEN_GIAI': '',
                'DIEN_GIAI': '',
                'KHO_XUAT': '',
                'KHO_NHAP': '',
                'TONG_TIEN': 0,
                'PHU_TRACH_NHAP_XUAT_KHO': '',
                'PHU_TRACH_GIAO_HANG_NHAN_HANG': ''
            });
            setCurrentTransactionDetails([]);
            setSearchKhoNhap('');
            setSearchKhoXuat('');
            setSearchPhuTrachNX('');
            setSearchPhuTrachGN('');
            setSearchNCCKhachHang(''); // THÊM MỚI
            setSearchCongTrinh(''); // THÊM MỚI
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentTransactionDetails([]);
        setShowKhoNhapDropdown(false);
        setShowKhoXuatDropdown(false);
        setShowPhuTrachNXDropdown(false);
        setShowPhuTrachGNDropdown(false);
        // THÊM MỚI
        setShowNCCKhachHangDropdown(false);
        setShowCongTrinhDropdown(false);
        setSearchKhoNhap('');
        setSearchKhoXuat('');
        setSearchPhuTrachNX('');
        setSearchPhuTrachGN('');
        setSearchNCCKhachHang(''); // THÊM MỚI
        setSearchCongTrinh(''); // THÊM MỚI
    };

    // Form handlers for transaction - CẬP NHẬT
    const handleInputChange = (field, value) => {
        setCurrentTransaction(prev => {
            const updated = { ...prev, [field]: value };

            // Auto-generate transaction number and description when business type or date changes
            if (field === 'NGHIEP_VU' || field === 'NGAY_NHAP_XUAT_KHO') {
                if (updated['NGHIEP_VU'] && updated['NGAY_NHAP_XUAT_KHO'] && !isEditMode) {
                    updated['SO_PHIEU_NHAP_XUAT'] = generateTransactionNumber(updated['NGHIEP_VU'], updated['NGAY_NHAP_XUAT_KHO']);
                }

                if (field === 'NGHIEP_VU' && value) {
                    updated['DIEN_GIAI'] = generateTransactionDescription(value);
                }
            }

            return updated;
        });
    };

    // Warehouse selection handlers - MỚI
    const handleKhoNhapSelect = (warehouse) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_NHAP': warehouse['TENKHO']
        }));
        setSearchKhoNhap(warehouse['TENKHO']);
        setShowKhoNhapDropdown(false);
    };

    const handleKhoXuatSelect = (item, type) => {
        let displayName = '';
        if (type === 'warehouse') {
            displayName = item['TENKHO'];
        } else if (type === 'customer') {
            displayName = item['TENKHACHHANG'];
        }

        setCurrentTransaction(prev => ({
            ...prev,
            'KHO_XUAT': displayName
        }));
        setSearchKhoXuat(displayName);
        setShowKhoXuatDropdown(false);
    };

    // Handler functions cho selection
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

    // Handler function cho MA_CONG_TRINH
    const handleCongTrinhSelect = (project) => {
        setCurrentTransaction(prev => ({
            ...prev,
            'MA_CONG_TRINH': project['MACONGTRINH']
        }));
        setSearchCongTrinh(project['TENCONGTRINH']);
        setShowCongTrinhDropdown(false);
    };

    // Cập nhật hàm handleHangHoaSelect để sử dụng giá từ GIANHAP
    const handleHangHoaSelect = (product) => {
        setCurrentDetail(prev => {
            const updated = { ...prev, 'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'] };

            // Auto-fill product info
            updated['MA_HANG_HOA_NVL'] = product['MANOIBO'] || '';
            updated['DVT'] = product['DONVITINH'] || '';

            // Lấy tồn kho hiện tại từ DMHH.TON
            const currentTon = parseFloat(product['TON']) || 0;
            updated['TON_ORIGINAL'] = currentTon;
            updated['TON'] = currentTon;

            // Lấy giá - Ưu tiên từ GIANHAP nếu có
            const currentPrice = parseFloat(product['GIANHAP']) || 0;
            updated['GIA'] = currentTon * currentPrice;

            // Load lịch sử phiếu
            const history = getProductHistory(product['TENHANGHOA_VT']);
            setProductHistory(history);
            setShowProductHistory(true);

            // Tự động điền đơn giá dựa trên nghiệp vụ
            if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')) {
                updated['DON_GIA_NHAP_KHO'] = currentPrice;
                updated['DON_GIA_XUAT_KHO'] = 0;
            } else if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                const calculatedExportPrice = calculateExportPrice(product['TENHANGHOA_VT'], history);
                updated['DON_GIA_XUAT_KHO'] = calculatedExportPrice;
                updated['DON_GIA_NHAP_KHO'] = 0;
            }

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
            'NGHIEP_VU': currentTransaction['NGHIEP_VU'],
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

        // Set đầy đủ thông tin chi tiết
        setCurrentDetail({
            ...detail,
            // Đảm bảo có đầy đủ thông tin cần thiết
            'TON_ORIGINAL': detail['TON_ORIGINAL'] || detail['TON'] || 0
        });

        // Set tên hàng hóa cho search
        setSearchHangHoa(detail['TEN_HANG_HOA_NVL'] || '');

        // Load lịch sử phiếu nếu có tên hàng hóa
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

        // Recalculate totals
        const total = calculateTransactionTotals(updatedDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));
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

                    // Lấy tồn kho hiện tại từ DMHH.TON
                    const currentTon = parseFloat(selectedProduct['TON']) || 0;
                    updated['TON_ORIGINAL'] = currentTon;
                    updated['TON'] = currentTon;

                    // Lấy giá nhập từ DMHH.GIANHAP
                    const currentPrice = parseFloat(selectedProduct['GIANHAP']) || 0;
                    updated['GIA'] = currentTon * currentPrice;

                    // Load lịch sử phiếu
                    const history = getProductHistory(value);
                    setProductHistory(history);
                    setShowProductHistory(true);

                    // Tự động điền đơn giá dựa trên nghiệp vụ
                    if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')) {
                        updated['DON_GIA_NHAP_KHO'] = currentPrice;
                        updated['DON_GIA_XUAT_KHO'] = 0;
                    } else if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                        // Tính giá xuất tự động dựa trên lịch sử
                        const calculatedExportPrice = calculateExportPrice(value, history);
                        console.log('Calculated export price result:', calculatedExportPrice);
                        updated['DON_GIA_XUAT_KHO'] = calculatedExportPrice;
                        updated['DON_GIA_NHAP_KHO'] = 0;
                    }
                } else {
                    setProductHistory([]);
                    setShowProductHistory(false);
                }
            }

            // Validation cho số lượng - KIỂM TRA SỐ ÂM VÀ XUẤT VƯỢT TỒN
            if (field === 'SL_XUAT_NHAP_THUC_TE') {
                const quantity = parseFloat(value) || 0;

                // Kiểm tra số âm
                if (quantity < 0) {
                    return prev;
                }

                // Kiểm tra xuất vượt tồn cho nghiệp vụ xuất
                if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                    const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;

                    if (quantity > originalTon) {
                        return prev;
                    }
                }
            }

            // Validation cho giá - KHÔNG CHO PHÉP SỐ ÂM
            if ((field === 'DON_GIA_NHAP_KHO' || field === 'DON_GIA_XUAT_KHO') && parseFloat(value) < 0) {
                return prev;
            }

            // Tính toán khi thay đổi số lượng hoặc giá
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_NHAP_KHO' || field === 'DON_GIA_XUAT_KHO') {
                const quantity = parseFloat(updated['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceImport = parseFloat(updated['DON_GIA_NHAP_KHO']) || 0;
                const priceExport = parseFloat(updated['DON_GIA_XUAT_KHO']) || '';

                // Lấy tồn kho gốc
                const originalTon = parseFloat(updated['TON_ORIGINAL']) || 0;

                // Tính thành tiền
                let amount = 0;
                let newTon = originalTon;
                let newGia = 0;

                if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập') && priceImport > 0) {
                    amount = quantity * priceImport;
                    newTon = originalTon + quantity;
                    newGia = newTon * priceImport;
                } else if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') && priceExport > 0) {
                    amount = quantity * priceExport;
                    newTon = Math.max(0, originalTon - quantity);
                    newGia = newTon * priceExport;
                }

                // Cập nhật các giá trị tính toán
                updated['THANH_TIEN'] = amount;
                updated['TON'] = newTon;
                updated['GIA'] = newGia;
            }

            return updated;
        });
    };

    // Component hiển thị lịch sử phiếu - CẬP NHẬT BỐ CỤC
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

                                        {/* Body - Grid thông tin */}
                                        <div className="grid grid-cols-5 gap-3 items-center">
                                            {/* Số lượng */}
                                            <div className={`text-center px-2 py-2 rounded ${isImport ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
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
                                                <div className={`font-medium text-xs ${isImport ? 'text-green-600' : 'text-red-600'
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
                                <div className="bg-red-100 rounded-lg p-2">
                                    <div className="text-xs text-red-600 mb-1">Phiếu xuất</div>
                                    <div className="font-bold text-red-800">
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

    const handleSaveDetail = () => {
        if (!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE']) {
            toast.error('Vui lòng chọn hàng hóa và nhập số lượng thực tế');
            return;
        }

        if (!currentDetail['DON_GIA_NHAP_KHO'] && !currentDetail['DON_GIA_XUAT_KHO']) {
            toast.error('Vui lòng nhập đơn giá');
            return;
        }

        const updatedDetail = {
            'ID': editingDetailIndex >= 0 ? currentDetail['ID'] : `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + 1}`,
            'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
            'NGHIEP_VU': currentTransaction['NGHIEP_VU'],
            'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
            'MA_HANG_HOA_NVL': currentDetail['MA_HANG_HOA_NVL'],
            'TEN_HANG_HOA_NVL': currentDetail['TEN_HANG_HOA_NVL'],
            'DVT': currentDetail['DVT'],
            'SL_THEO_CHUNG_TU': parseFloat(currentDetail['SL_THEO_CHUNG_TU']) || '',
            'SL_XUAT_NHAP_THUC_TE': parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) || '',
            'DON_GIA_NHAP_KHO': parseFloat(currentDetail['DON_GIA_NHAP_KHO']) || '',
            'DON_GIA_XUAT_KHO': parseFloat(currentDetail['DON_GIA_XUAT_KHO']) || '',
            'THANH_TIEN': parseFloat(currentDetail['THANH_TIEN']) || '',
            'TON': parseFloat(currentDetail['TON']) || '',
            'GIA': parseFloat(currentDetail['GIA']) || '',
            'GHI_CHU': currentDetail['GHI_CHU'] || ''
        };

        let updatedDetails;
        if (editingDetailIndex >= 0) {
            // Editing existing detail
            updatedDetails = [...currentTransactionDetails];
            updatedDetails[editingDetailIndex] = updatedDetail;
        } else {
            // Adding new detail
            updatedDetails = [...currentTransactionDetails, updatedDetail];
        }

        setCurrentTransactionDetails(updatedDetails);

        // Recalculate totals
        const total = calculateTransactionTotals(updatedDetails);
        setCurrentTransaction(prev => ({
            ...prev,
            'TONG_TIEN': total
        }));

        setShowAddDetailModal(false);
        setEditingDetailIndex(-1);

        // Reset current detail
        setCurrentDetail({
            'ID': '',
            'SO_PHIEU_NHAP_XUAT': '',
            'NGHIEP_VU': '',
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
        const requirements = getBusinessTypeRequirements(transaction['NGHIEP_VU']);

        if (!transaction['NGHIEP_VU']) errors.push('Nghiệp vụ không được để trống');
        if (!transaction['NGAY_NHAP_XUAT_KHO']) errors.push('Ngày nhập/xuất không được để trống');
        if (!transaction['SO_PHIEU_NHAP_XUAT']) errors.push('Số phiếu không được để trống');

        // Kiểm tra trường bắt buộc theo nghiệp vụ
        if (requirements.requireNCC && !transaction['NCC_KHACH_HANG']) {
            errors.push('NCC / Khách hàng là bắt buộc cho nghiệp vụ này');
        }

        if (requirements.requireCongTrinh && !transaction['MA_CONG_TRINH']) {
            errors.push('Mã công trình là bắt buộc cho nghiệp vụ này');
        }

        if (requirements.showKhoXuat && !transaction['KHO_XUAT']) {
            errors.push('Kho xuất là bắt buộc cho nghiệp vụ này');
        }

        if (details.length === 0) errors.push('Phải có ít nhất một chi tiết hàng hóa');

        return errors;
    };

    // Function cập nhật tồn kho DMHH - SỬ DỤNG STT LÀM KEY, MATCH THEO TENHANGHOA_VT
    const updateProductStock = async (tenHangHoa, quantityChange, isImport = true) => {
        try {
            // Tìm sản phẩm trong danh sách theo TENHANGHOA_VT
            const product = products.find(p => p['TENHANGHOA_VT'] === tenHangHoa);

            if (!product) {
                console.warn(`Không tìm thấy sản phẩm với TENHANGHOA_VT: ${tenHangHoa}`);
                return;
            }

            const currentStock = parseFloat(product['TON']) || '';
            let newStock;

            if (isImport) {
                // Nhập kho: tăng tồn
                newStock = currentStock + parseFloat(quantityChange);
            } else {
                // Xuất kho: giảm tồn
                newStock = currentStock - parseFloat(quantityChange);
            }

            // Đảm bảo tồn kho không âm
            newStock = Math.max(0, newStock);

            // Cập nhật DMHH - SỬ DỤNG STT LÀM KEY
            await authUtils.apiRequest('DMHH', 'Edit', {
                "Rows": [{
                    "STT": product['STT'], // SỬ DỤNG STT LÀM PRIMARY KEY
                    "TON": newStock
                }]
            });

            // Cập nhật local state
            setProducts(prev => prev.map(p =>
                p['STT'] === product['STT']
                    ? { ...p, 'TON': newStock }
                    : p
            ));

            console.log(`Đã cập nhật tồn kho ${tenHangHoa} (STT: ${product['STT']}): ${currentStock} → ${newStock}`);
        } catch (error) {
            console.error('Lỗi khi cập nhật tồn kho DMHH:', error);
            throw error;
        }
    };

    // Function xử lý batch update tồn kho
    const batchUpdateProductStock = async (stockUpdates) => {
        try {
            // stockUpdates: [{ tenHangHoa, quantityChange, isImport }]
            const updatePromises = stockUpdates.map(update =>
                updateProductStock(update.tenHangHoa, update.quantityChange, update.isImport)
            );

            await Promise.all(updatePromises);
        } catch (error) {
            console.error('Lỗi khi cập nhật batch tồn kho:', error);
            throw error;
        }
    };

    // Cập nhật hàm handleSaveTransaction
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
                'NGHIEP_VU': currentTransaction['NGHIEP_VU'],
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

            const isImportTransaction = currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập');

            if (isEditMode) {
                // === SỬA PHIẾU ===

                // 1. Lấy chi tiết cũ từ database
                const oldDetails = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === currentTransaction['SO_PHIEU_NHAP_XUAT']);
                const oldTransaction = transactions.find(t => t['SO_PHIEU_NHAP_XUAT'] === currentTransaction['SO_PHIEU_NHAP_XUAT']);
                const wasImport = oldTransaction?.['NGHIEP_VU']?.toLowerCase().includes('nhập');

                // 2. Tính toán sự thay đổi tồn kho cho từng sản phẩm
                const stockAdjustments = new Map(); // Map<tenHangHoa, adjustment>

                // Hoàn nguyên tồn kho từ chi tiết cũ
                oldDetails.forEach(detail => {
                    const tenHangHoa = detail['TEN_HANG_HOA_NVL'];
                    const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;

                    if (!stockAdjustments.has(tenHangHoa)) {
                        stockAdjustments.set(tenHangHoa, 0);
                    }

                    // Hoàn nguyên: nếu là nhập cũ thì trừ đi, nếu là xuất cũ thì cộng lại
                    if (wasImport) {
                        stockAdjustments.set(tenHangHoa, stockAdjustments.get(tenHangHoa) - quantity);
                    } else {
                        stockAdjustments.set(tenHangHoa, stockAdjustments.get(tenHangHoa) + quantity);
                    }
                });

                // Áp dụng tồn kho từ chi tiết mới
                currentTransactionDetails.forEach(detail => {
                    const tenHangHoa = detail['TEN_HANG_HOA_NVL'];
                    const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;

                    if (!stockAdjustments.has(tenHangHoa)) {
                        stockAdjustments.set(tenHangHoa, 0);
                    }

                    // Áp dụng mới: nếu là nhập mới thì cộng, nếu là xuất mới thì trừ
                    if (isImportTransaction) {
                        stockAdjustments.set(tenHangHoa, stockAdjustments.get(tenHangHoa) + quantity);
                    } else {
                        stockAdjustments.set(tenHangHoa, stockAdjustments.get(tenHangHoa) - quantity);
                    }
                });

                // 3. Cập nhật tồn kho DMHH
                for (const [tenHangHoa, adjustment] of stockAdjustments.entries()) {
                    if (adjustment !== 0) {
                        const product = products.find(p => p['TENHANGHOA_VT'] === tenHangHoa);
                        if (product) {
                            const currentStock = parseFloat(product['TON']) || 0;
                            const newStock = Math.max(0, currentStock + adjustment);

                            await authUtils.apiRequest('DMHH', 'Edit', {
                                "Rows": [{
                                    "STT": product['STT'],
                                    "TON": newStock
                                }]
                            });

                            console.log(`Cập nhật tồn kho ${tenHangHoa}: ${currentStock} + (${adjustment}) = ${newStock}`);
                        }
                    }
                }

                // 4. Cập nhật transaction
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Edit', {
                    "Rows": [transactionData]
                });

                // 5. Xóa chi tiết cũ
                if (oldDetails.length > 0) {
                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                        "Rows": oldDetails.map(d => ({ "ID": d['ID'] }))
                    });
                }

                // 6. Thêm chi tiết mới
                if (currentTransactionDetails.length > 0) {
                    const detailsToAdd = currentTransactionDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_NHAP_XUAT': detail['SO_PHIEU_NHAP_XUAT'],
                        'NGHIEP_VU': detail['NGHIEP_VU'],
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
                        'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                        'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                        'DVT': detail['DVT'],
                        'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                        'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                        'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_NHAP_KHO']) || 0,
                        'DON_GIA_XUAT_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || '',
                        'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                        'TON': parseFloat(detail['TON']) || 0,
                        'GIA': parseFloat(detail['GIA']) || 0,
                        'GHI_CHU': detail['GHI_CHU'] || ''
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });
                }

                toast.success('Cập nhật phiếu nhập xuất thành công!');

            } else {
                // === THÊM PHIẾU MỚI ===

                // 1. Thêm transaction
                await authUtils.apiRequestKHO('NHAPXUATKHO', 'Add', {
                    "Rows": [transactionData]
                });

                // 2. Thêm chi tiết
                if (currentTransactionDetails.length > 0) {
                    const detailsToAdd = currentTransactionDetails.map(detail => ({
                        'ID': detail['ID'],
                        'SO_PHIEU_NHAP_XUAT': detail['SO_PHIEU_NHAP_XUAT'],
                        'NGHIEP_VU': detail['NGHIEP_VU'],
                        'NGAY_NHAP_XUAT_KHO': detail['NGAY_NHAP_XUAT_KHO'],
                        'MA_HANG_HOA_NVL': detail['MA_HANG_HOA_NVL'],
                        'TEN_HANG_HOA_NVL': detail['TEN_HANG_HOA_NVL'],
                        'DVT': detail['DVT'],
                        'SL_THEO_CHUNG_TU': parseFloat(detail['SL_THEO_CHUNG_TU']) || 0,
                        'SL_XUAT_NHAP_THUC_TE': parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0,
                        'DON_GIA_NHAP_KHO': parseFloat(detail['DON_GIA_NHAP_KHO']) || 0,
                        'DON_GIA_XUAT_KHO': parseFloat(detail['DON_GIA_XUAT_KHO']) || '',
                        'THANH_TIEN': parseFloat(detail['THANH_TIEN']) || 0,
                        'TON': parseFloat(detail['TON']) || 0,
                        'GIA': parseFloat(detail['GIA']) || 0,
                        'GHI_CHU': detail['GHI_CHU'] || ''
                    }));

                    await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Add', {
                        "Rows": detailsToAdd
                    });

                    // 3. Cập nhật tồn kho DMHH cho phiếu mới
                    for (const detail of currentTransactionDetails) {
                        const tenHangHoa = detail['TEN_HANG_HOA_NVL'];
                        const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;

                        const product = products.find(p => p['TENHANGHOA_VT'] === tenHangHoa);
                        if (product) {
                            const currentStock = parseFloat(product['TON']) || 0;
                            let newStock;

                            if (isImportTransaction) {
                                newStock = currentStock + quantity;
                            } else {
                                newStock = Math.max(0, currentStock - quantity);
                            }

                            await authUtils.apiRequest('DMHH', 'Edit', {
                                "Rows": [{
                                    "STT": product['STT'],
                                    "TON": newStock
                                }]
                            });

                            console.log(`Thêm mới - Cập nhật tồn kho ${tenHangHoa}: ${currentStock} → ${newStock}`);
                        }
                    }
                }

                toast.success('Thêm phiếu nhập xuất mới thành công!');
            }

            // Refresh data
            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts(); // Refresh để có tồn kho mới nhất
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
            toast.error('Bạn không có quyền xóa phiếu nhập xuất!');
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

            // 1. Lấy chi tiết để hoàn nguyên tồn kho
            const details = transactionDetails.filter(d => d['SO_PHIEU_NHAP_XUAT'] === transactionToDelete['SO_PHIEU_NHAP_XUAT']);
            const wasImport = transactionToDelete['NGHIEP_VU']?.toLowerCase().includes('nhập');

            // 2. Hoàn nguyên tồn kho DMHH
            if (details.length > 0) {
                const revertUpdates = details.map(detail => ({
                    tenHangHoa: detail['TEN_HANG_HOA_NVL'], // SỬ DỤNG TEN_HANG_HOA_NVL
                    quantityChange: parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || '',
                    isImport: !wasImport // Đảo ngược để hoàn nguyên
                }));

                await batchUpdateProductStock(revertUpdates);
                console.log('Đã hoàn nguyên tồn kho DMHH khi xóa phiếu');
            }

            // 3. Xóa chi tiết (sử dụng ID làm key)
            if (details.length > 0) {
                await authUtils.apiRequestKHO('NHAPXUATKHO_CHITIET', 'Delete', {
                    "Rows": details.map(d => ({ "ID": d['ID'] }))
                });
            }

            // 4. Xóa phiếu chính (sử dụng SO_PHIEU_NHAP_XUAT làm key)
            await authUtils.apiRequestKHO('NHAPXUATKHO', 'Delete', {
                "Rows": [{ "SO_PHIEU_NHAP_XUAT": transactionToDelete['SO_PHIEU_NHAP_XUAT'] }]
            });

            toast.success('Xóa phiếu nhập xuất thành công!');

            // Refresh data
            await fetchTransactions();
            await fetchTransactionDetails();
            await fetchProducts(); // Refresh để có tồn kho mới nhất
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting transaction:', error);
            toast.error('Có lỗi xảy ra khi xóa phiếu nhập xuất');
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
            toast.error('Không tìm thấy thông tin phiếu nhập xuất');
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

    // Get unique business types for filtering
    const businessTypeOptions = ['TẤT CẢ', ...new Set(businessTypes.map(bt => bt['NGHIEPVUKHO']).filter(Boolean))];

    // Filtering
    const filteredItems = getSortedItems().filter(transaction => {
        const matchesSearch = (
            (transaction['SO_PHIEU_NHAP_XUAT']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['TEN_HANG_HOA_NVL']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['MA_HANG_HOA_NVL']?.toLowerCase().includes(search.toLowerCase()) ||
                transaction['DIEN_GIAI']?.toLowerCase().includes(search.toLowerCase()))
        );

        const matchesBusinessType = filterBusinessType === 'TẤT CẢ' || transaction['NGHIEP_VU'] === filterBusinessType;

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

        const matchesTab = (() => {
            switch (mainTab) {
                case 'all':
                    return true;
                case 'import':
                    return transaction['NGHIEP_VU']?.toLowerCase().includes('nhập');
                case 'export':
                    return transaction['NGHIEP_VU']?.toLowerCase().includes('xuất');
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesBusinessType && matchesDateRange && matchesTab;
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
            const currentTon = parseFloat(product['TON']) || 0;
            const currentPrice = parseFloat(product['GIANHAP']) || 0;

            // Load lịch sử phiếu cho từng sản phẩm
            const history = getProductHistory(product['TENHANGHOA_VT']);

            let donGiaNhap = 0;
            let donGiaXuat = 0;

            // Tự động điền đơn giá dựa trên nghiệp vụ - LOGIC GIỐNG NHU THÊM CHI TIẾT
            if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')) {
                donGiaNhap = currentPrice;
                donGiaXuat = 0;
            } else if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                // Tính giá xuất tự động dựa trên lịch sử - GIỐNG LOGIC TRONG THÊM CHI TIẾT
                const calculatedExportPrice = calculateExportPrice(product['TENHANGHOA_VT'], history);
                donGiaXuat = calculatedExportPrice;
                donGiaNhap = 0;
            }

            // Tạo chi tiết với đầy đủ thông tin
            return {
                'ID': `${currentTransaction['SO_PHIEU_NHAP_XUAT']}_${currentTransactionDetails.length + index + 1}`,
                'SO_PHIEU_NHAP_XUAT': currentTransaction['SO_PHIEU_NHAP_XUAT'],
                'NGHIEP_VU': currentTransaction['NGHIEP_VU'],
                'NGAY_NHAP_XUAT_KHO': currentTransaction['NGAY_NHAP_XUAT_KHO'],
                'MA_HANG_HOA_NVL': product['MANOIBO'] || '',
                'TEN_HANG_HOA_NVL': product['TENHANGHOA_VT'],
                'DVT': product['DONVITINH'] || '',
                'SL_THEO_CHUNG_TU': 0,
                'SL_XUAT_NHAP_THUC_TE': 0, // Để người dùng nhập
                'DON_GIA_NHAP_KHO': donGiaNhap,
                'DON_GIA_XUAT_KHO': donGiaXuat,
                'THANH_TIEN': 0, // Sẽ tính khi nhập số lượng
                'TON_ORIGINAL': currentTon, // LƯU GIÁ TRỊ GỐC
                'TON': currentTon,
                'GIA': currentTon * (donGiaNhap || donGiaXuat || currentPrice),
                'GHI_CHU': ''
            };
        });

        // Thêm vào danh sách chi tiết
        setCurrentTransactionDetails(prev => [...prev, ...newDetails]);

        // Đóng modal và reset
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

                if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                    const maxValue = parseFloat(detail['TON_ORIGINAL']) || 0;
                    if (numValue > maxValue) return prev;
                }
            }

            if ((field === 'DON_GIA_NHAP_KHO' || field === 'DON_GIA_XUAT_KHO') && parseFloat(value) < 0) {
                return prev;
            }

            // Cập nhật giá trị
            detail[field] = value;

            // Tính toán lại nếu cần
            if (field === 'SL_XUAT_NHAP_THUC_TE' || field === 'DON_GIA_NHAP_KHO' || field === 'DON_GIA_XUAT_KHO') {
                const quantity = parseFloat(detail['SL_XUAT_NHAP_THUC_TE']) || 0;
                const priceImport = parseFloat(detail['DON_GIA_NHAP_KHO']) || 0;
                const priceExport = parseFloat(detail['DON_GIA_XUAT_KHO']) || 0;
                const originalTon = parseFloat(detail['TON_ORIGINAL']) || 0;

                let amount = 0;
                let newTon = originalTon;
                let newGia = 0;

                if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập') && priceImport > 0) {
                    amount = quantity * priceImport;
                    newTon = originalTon + quantity;
                    newGia = newTon * priceImport;
                } else if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') && priceExport > 0) {
                    amount = quantity * priceExport;
                    newTon = Math.max(0, originalTon - quantity);
                    newGia = newTon * priceExport;
                }

                detail['THANH_TIEN'] = amount;
                detail['TON'] = newTon;
                detail['GIA'] = newGia;
            }

            updated[index] = detail;
            return updated;
        });

        // Tính lại tổng tiền
        setTimeout(() => {
            const total = calculateTransactionTotals(currentTransactionDetails);
            setCurrentTransaction(prev => ({
                ...prev,
                'TONG_TIEN': total
            }));
        }, 0);
    };


    // Thêm function để kiểm tra loại nghiệp vụ
    const getBusinessTypeRequirements = (nghiepVu) => {
        if (!nghiepVu) return {};

        const lowerNghiepVu = nghiepVu.toLowerCase();

        if (lowerNghiepVu.includes('nhập mua hàng')) {
            return {
                showKhoNhap: true,
                showKhoXuat: false,
                requireNCC: true,
                requireCongTrinh: false
            };
        } else if (lowerNghiepVu.includes('xuất bán hàng')) {
            return {
                showKhoNhap: false,
                showKhoXuat: true,
                requireNCC: false,
                requireCongTrinh: true
            };
        } else {
            // Mặc định cho các nghiệp vụ khác
            return {
                showKhoNhap: true,
                showKhoXuat: true,
                requireNCC: false,
                requireCongTrinh: false
            };
        }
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

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with white background */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Page Title */}
                        <div className="flex items-center space-x-3">
                            <div className="bg-blue-100 rounded-lg p-2">
                                <Warehouse className="h-6 w-6 text-blue-600" />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Nhập Xuất Kho</h1>
                                <p className="text-sm text-gray-500">Quản lý phiếu nhập xuất kho</p>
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
                                            placeholder="Tìm kiếm theo số phiếu, mã hàng, tên hàng..."
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                    {search && (
                                        <div className="mt-3 text-sm text-blue-600 bg-blue-50 rounded-lg px-3 py-2">
                                            Tìm thấy <span className="font-semibold">{filteredItems.length}</span> kết quả
                                        </div>
                                    )}
                                </div>
                            )}

                            {showFilters && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 p-4 mr-1 space-y-3">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Nghiệp vụ</label>
                                            <select
                                                value={filterBusinessType}
                                                onChange={(e) => setFilterBusinessType(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                {businessTypeOptions.map((type, index) => (
                                                    <option key={index} value={type}>{type}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Từ ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateFrom}
                                                onChange={(e) => setFilterDateFrom(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Đến ngày</label>
                                            <input
                                                type="date"
                                                value={filterDateTo}
                                                onChange={(e) => setFilterDateTo(e.target.value)}
                                                className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                                    ? 'bg-blue-50 text-blue-700 border-blue-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Search className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Tìm kiếm</span>
                            </button>

                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${showFilters
                                    ? 'bg-blue-50 text-blue-700 border-blue-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Filter className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">Bộ lọc</span>
                            </button>

                            {(isAdmin || isManager) && (
                                <button
                                    onClick={() => handleOpenModal()}
                                    className="inline-flex items-center px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Thêm mới
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
                    {/* Tất cả */}
                    <div
                        onClick={() => { setMainTab('all'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'all'
                            ? 'border-blue-500 ring-2 ring-blue-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'all' ? 'bg-blue-100' : 'bg-gray-100'}`}>
                                    <Warehouse className={`h-6 w-6 ${mainTab === 'all' ? 'text-blue-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phiếu</p>
                                    <p className="text-2xl font-bold text-gray-900">{transactions.length}</p>
                                    <p className="text-xs text-gray-500">Tất cả giao dịch</p>
                                </div>
                                {mainTab === 'all' && (
                                    <CheckCircle className="h-5 w-5 text-blue-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Phiếu nhập */}
                    <div
                        onClick={() => { setMainTab('import'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'import'
                            ? 'border-green-500 ring-2 ring-green-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'import' ? 'bg-green-100' : 'bg-gray-100'}`}>
                                    <ArrowDown className={`h-6 w-6 ${mainTab === 'import' ? 'text-green-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Phiếu nhập</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {transactions.filter(t => t['NGHIEP_VU']?.toLowerCase().includes('nhập')).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Nhập kho</p>
                                </div>
                                {mainTab === 'import' && (
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Phiếu xuất */}
                    <div
                        onClick={() => { setMainTab('export'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'export'
                            ? 'border-red-500 ring-2 ring-red-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'export' ? 'bg-red-100' : 'bg-gray-100'}`}>
                                    <ArrowUp className={`h-6 w-6 ${mainTab === 'export' ? 'text-red-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Phiếu xuất</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {transactions.filter(t => t['NGHIEP_VU']?.toLowerCase().includes('xuất')).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Xuất kho</p>
                                </div>
                                {mainTab === 'export' && (
                                    <CheckCircle className="h-5 w-5 text-red-600" />
                                )}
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
                                        onClick={() => requestSort('NGHIEP_VU')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Nghiệp vụ</span>
                                            {getSortIcon('NGHIEP_VU')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('NGAY_NHAP_XUAT_KHO')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Ngày N/X</span>
                                            {getSortIcon('NGAY_NHAP_XUAT_KHO')}
                                        </div>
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
                                            className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewTransactionDetail(transaction['SO_PHIEU_NHAP_XUAT']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                    {transaction['SO_PHIEU_NHAP_XUAT']}
                                                </div>
                                                {transaction['SO_CHUNG_TU_DI_KEM'] && (
                                                    <div className="text-xs text-gray-500">
                                                        CT: {transaction['SO_CHUNG_TU_DI_KEM']}
                                                    </div>
                                                )}
                                                {transaction['MA_CONG_TRINH'] && (
                                                    <div className="text-xs text-gray-500">
                                                        Mã CT: {transaction['MA_CONG_TRINH']}
                                                    </div>
                                                )}

                                                <div className="text-xs text-blue-600 font-medium">
                                                    {transaction.detailCount} mục hàng
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${transaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                    ? 'bg-green-50 text-green-700 border border-green-200'
                                                    : transaction['NGHIEP_VU']?.toLowerCase().includes('xuất')
                                                        ? 'bg-red-50 text-red-700 border border-red-200'
                                                        : 'bg-gray-50 text-gray-700 border border-gray-200'
                                                    }`}>
                                                    {transaction['NGHIEP_VU']?.toLowerCase().includes('nhập') ? (
                                                        <ArrowDown className="w-3 h-3 mr-1" />
                                                    ) : transaction['NGHIEP_VU']?.toLowerCase().includes('xuất') ? (
                                                        <ArrowUp className="w-3 h-3 mr-1" />
                                                    ) : (
                                                        <RefreshCw className="w-3 h-3 mr-1" />
                                                    )}
                                                    {transaction['NGHIEP_VU']}
                                                </span>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="flex items-center text-sm text-gray-900">
                                                    <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                    {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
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
                                                        <div className="text-xs text-blue-600 italic">
                                                            +{transaction.detailCount - 2} mục khác...
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-blue-600">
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
                                                    <Warehouse className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Không tìm thấy phiếu nhập xuất nào phù hợp</p>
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
                                        className="p-4 hover:bg-blue-50 cursor-pointer transition-colors"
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
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border border-gray-300">
                                                            <Warehouse className="w-5 h-5 text-gray-500" />
                                                        </div>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {transaction['SO_PHIEU_NHAP_XUAT']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500">
                                                            {formatDate(transaction['NGAY_NHAP_XUAT_KHO'])}
                                                        </div>
                                                        <div className="text-xs text-blue-600 font-medium">
                                                            {transaction.detailCount} mục hàng
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2 mb-3">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${transaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                                        : 'bg-red-50 text-red-700 border border-red-200'
                                                        }`}>
                                                        {transaction['NGHIEP_VU']?.toLowerCase().includes('nhập') ? (
                                                            <ArrowDown className="w-3 h-3 mr-1" />
                                                        ) : (
                                                            <ArrowUp className="w-3 h-3 mr-1" />
                                                        )}
                                                        {transaction['NGHIEP_VU']}
                                                    </span>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="font-semibold text-blue-600">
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
                                    <Warehouse className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Không tìm thấy phiếu nhập xuất nào.</p>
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
                                        className="ml-2 border border-gray-300 rounded-lg px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                                                        ? 'bg-blue-600 text-white shadow-lg'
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

            {/* Add/Edit Modal - Full Height - CẬP NHẬT THÔNG TIN KHO */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header - Fixed */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <Warehouse className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật phiếu nhập xuất' : 'Thêm phiếu nhập xuất mới'}
                                            </h3>
                                            <div className="text-sm text-white flex items-center space-x-2">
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
                                                <FileText className="h-4 w-4 mr-2 text-blue-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Nghiệp vụ */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Nghiệp vụ <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        value={currentTransaction['NGHIEP_VU']}
                                                        onChange={(e) => handleInputChange('NGHIEP_VU', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                                        required
                                                    >
                                                        <option value="">Chọn nghiệp vụ</option>
                                                        {businessTypes.map((bt, index) => (
                                                            <option key={index} value={bt['NGHIEPVUKHO']}>
                                                                {bt['NGHIEPVUKHO']}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Số phiếu nhập xuất */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Số phiếu nhập/xuất
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentTransaction['SO_PHIEU_NHAP_XUAT']}
                                                            onChange={(e) => handleInputChange('SO_PHIEU_NHAP_XUAT', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50 text-xs font-mono"
                                                            readOnly
                                                            placeholder="Tự động tạo"
                                                        />
                                                    </div>
                                                    {/* Ngày nhập xuất */}
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Ngày N/X <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={currentTransaction['NGAY_NHAP_XUAT_KHO']}
                                                            onChange={(e) => handleInputChange('NGAY_NHAP_XUAT_KHO', e.target.value)}
                                                            className="w-full px-2 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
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
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                    />
                                                </div>
                                                {/* Mã công trình - SỬA THÀNH DROPDOWN */}
                                                <div className="relative" ref={congTrinhRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Mã công trình {getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).requireCongTrinh && <span className="text-red-500">*</span>}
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
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm công trình hoặc nhập mã..."
                                                            required={getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).requireCongTrinh}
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

                                                {/* Diễn giải */}
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        Diễn giải
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentTransaction['DIEN_GIAI']}
                                                        onChange={(e) => handleInputChange('DIEN_GIAI', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs bg-gray-50"
                                                        readOnly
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
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs resize-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Thông tin kho - CẬP NHẬT LOGIC THEO NGHIỆP VỤ */}
                                        <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                            <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                <Warehouse className="h-4 w-4 mr-2 text-purple-600" />
                                                Thông tin kho
                                            </h4>

                                            <div className="space-y-3">
                                                {/* Kho nhập - Chỉ hiển thị khi cần thiết */}
                                                {getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).showKhoNhap && (
                                                    <div className="relative" ref={khoNhapRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Kho nhập {getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).requireKhoNhap && <span className="text-red-500">*</span>}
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
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                                placeholder="Tìm kiếm kho nhập..."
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
                                                                    <div className="p-2 border-b border-gray-200 bg-blue-50">
                                                                        <div className="text-xs font-medium text-blue-800 flex items-center">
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
                                                )}

                                                {/* NCC-Khách hàng - CẬP NHẬT LOGIC BẮT BUỘC */}
                                                <div className="relative" ref={nccKhachHangRef}>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">
                                                        NCC / Khách hàng {getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).requireNCC && <span className="text-red-500">*</span>}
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
                                                            className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                            placeholder="Tìm kiếm NCC/Khách hàng..."
                                                            required={getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).requireNCC}
                                                        />
                                                        <Package className="w-3 h-3 text-orange-400 absolute left-3 top-1/2 transform -translate-y-1/2" />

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
                                                                        <Package className="w-3 h-3 mr-1" />
                                                                        NCC / Khách hàng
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
                                                                        Không tìm thấy NCC/Khách hàng nào
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Kho xuất - Chỉ hiển thị khi cần thiết */}
                                                {getBusinessTypeRequirements(currentTransaction['NGHIEP_VU']).showKhoXuat && (
                                                    <div className="relative" ref={khoXuatRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Kho xuất <span className="text-red-500">*</span>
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
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                                placeholder="Tìm kiếm kho xuất hoặc nhà cung cấp..."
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
                                                                    {/* Kho section */}
                                                                    <div className="p-2 border-b border-gray-200 bg-purple-50">
                                                                        <div className="text-xs font-medium text-purple-800 flex items-center">
                                                                            <Warehouse className="w-3 h-3 mr-1" />
                                                                            Danh sách kho
                                                                        </div>
                                                                    </div>
                                                                    {getFilteredWarehouses(searchKhoXuat).map((warehouse, index) => (
                                                                        <div
                                                                            key={`warehouse-${index}`}
                                                                            onClick={() => handleKhoXuatSelect(warehouse, 'warehouse')}
                                                                            className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100"
                                                                        >
                                                                            <div className="text-xs font-medium text-gray-900">
                                                                                {warehouse['TENKHO']}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500">
                                                                                Mã: {warehouse['MAKHO']}
                                                                            </div>
                                                                        </div>
                                                                    ))}

                                                                    {/* Customer section */}
                                                                    <div className="p-2 border-b border-gray-200 bg-orange-50">
                                                                        <div className="text-xs font-medium text-orange-800 flex items-center">
                                                                            <Package className="w-3 h-3 mr-1" />
                                                                            Nhà cung cấp / Khách hàng
                                                                        </div>
                                                                    </div>
                                                                    {getFilteredCustomers(searchKhoXuat).map((customer, index) => (
                                                                        <div
                                                                            key={`customer-${index}`}
                                                                            onClick={() => handleKhoXuatSelect(customer, 'customer')}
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

                                                                    {(getFilteredWarehouses(searchKhoXuat).length === 0 && getFilteredCustomers(searchKhoXuat).length === 0) && (
                                                                        <div className="p-3 text-center text-xs text-gray-500">
                                                                            Không tìm thấy kho hoặc nhà cung cấp nào
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-2 gap-2">
                                                    {/* Phụ trách nhập xuất kho */}
                                                    <div className="relative" ref={phuTrachNXRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách N/X kho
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
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                                placeholder="Tìm kiếm nhân viên..."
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
                                                                        <div className="text-xs font-medium text-blue-800 flex items-center">
                                                                            <Package className="w-3 h-3 mr-1" />
                                                                            Danh sách nhân viên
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
                                                                                Mã NV: {employee['MANV']}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                    {getFilteredEmployees(searchPhuTrachNX).length === 0 && (
                                                                        <div className="p-3 text-center text-xs text-gray-500">
                                                                            Không tìm thấy nhân viên nào
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    {/* Phụ trách giao nhận */}
                                                    <div className="relative" ref={phuTrachGNRef}>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">
                                                            Phụ trách giao/nhận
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
                                                                className="w-full pl-8 pr-8 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-xs"
                                                                placeholder="Tìm kiếm nhân viên..."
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
                                                                        <div className="text-xs font-medium text-green-800 flex items-center">
                                                                            <Package className="w-3 h-3 mr-1" />
                                                                            Danh sách nhân viên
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
                                                                                Mã NV: {employee['MANV']}
                                                                            </div>
                                                                        </div>
                                                                    ))}
                                                                    {getFilteredEmployees(searchPhuTrachGN).length === 0 && (
                                                                        <div className="p-3 text-center text-xs text-gray-500">
                                                                            Không tìm thấy nhân viên nào
                                                                        </div>
                                                                    )}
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
                                                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                                    <label className="block text-xs font-medium text-blue-700 mb-1">Tổng tiền (VNĐ)</label>
                                                    <div className="text-xl font-bold text-blue-600">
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
                                                        className="inline-flex items-center px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
                                                    >
                                                        <Layers className="w-3 h-3 mr-1" />
                                                        Chọn từ danh mục
                                                    </button>
                                                    {/* <button
                                                        onClick={handleAddDetail}
                                                        className="inline-flex items-center px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-medium transition-colors shadow-sm"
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
                                                                            <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                                <Package className="w-4 h-4 text-blue-600" />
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

                                                                    {/* Editable Số lượng */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">SL thực tế *</label>
                                                                        <input
                                                                            type="number"
                                                                            value={detail['SL_XUAT_NHAP_THUC_TE']}
                                                                            onChange={(e) => handleDirectEdit(index, 'SL_XUAT_NHAP_THUC_TE', e.target.value)}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                                            min="0"
                                                                            max={currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')
                                                                                ? detail['TON_ORIGINAL'] || 999999
                                                                                : 999999
                                                                            }
                                                                            step="1"
                                                                            required
                                                                            placeholder="Nhập SL"
                                                                        />
                                                                        {/* Hiển thị thông tin tồn kho cho nghiệp vụ xuất */}
                                                                        {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') && detail['TON_ORIGINAL'] && (
                                                                            <div className="text-xs text-orange-600 mt-1">
                                                                                Tồn kho: {detail['TON_ORIGINAL']} {detail['DVT']}
                                                                            </div>
                                                                        )}
                                                                    </div>

                                                                    {/* Editable Đơn giá */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">
                                                                            {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập') ? 'Đơn giá nhập' : 'Đơn giá xuất'}
                                                                        </label>
                                                                        <input
                                                                            type="number"
                                                                            value={currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                                                ? detail['DON_GIA_NHAP_KHO']
                                                                                : detail['DON_GIA_XUAT_KHO']
                                                                            }
                                                                            onChange={(e) => handleDirectEdit(index,
                                                                                currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                                                    ? 'DON_GIA_NHAP_KHO'
                                                                                    : 'DON_GIA_XUAT_KHO',
                                                                                e.target.value
                                                                            )}
                                                                            className="w-full px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
                                                                            min="0"
                                                                            step="1000"
                                                                            placeholder="Đơn giá"
                                                                        />
                                                                    </div>

                                                                    {/* Thành tiền */}
                                                                    <div className="col-span-12 md:col-span-2">
                                                                        <label className="block text-xs text-gray-500 mb-1">Thành tiền</label>
                                                                        <div className="text-sm font-semibold text-blue-600 px-2 py-1 bg-blue-50 rounded">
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
                                                                        className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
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
                                                            <button
                                                                onClick={handleAddDetail}
                                                                className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors"
                                                            >
                                                                <Plus className="w-4 h-4 mr-2" />
                                                                Thêm hàng hóa đầu tiên
                                                            </button>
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
                                            className={`px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || currentTransactionDetails.length === 0) ? 'opacity-50 cursor-not-allowed' : ''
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
                                                    <span>{isEditMode ? 'Cập nhật phiếu' : 'Lưu phiếu'}</span>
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
            {/* Product Catalog Modal */}
            {showProductCatalog && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header*/}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Layers className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Danh mục hàng hóa
                                            </h3>
                                            <div className="text-sm text-blue-100">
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
                                {/* Search Bar */}
                                <div className="p-4">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            value={searchHangHoa}
                                            onChange={(e) => setSearchHangHoa(e.target.value)}
                                            placeholder={
                                                currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
                                                    ? `Tìm trong hàng hóa của NCC: ${currentTransaction['NCC_KHACH_HANG']}...`
                                                    : "Tìm theo tên, mã nội bộ, barcode..."
                                            }
                                            className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>

                                    {/* Thông báo về bộ lọc NCC */}
                                    {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG'] && (
                                        <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                                            <div className="text-sm text-blue-700 flex items-center">
                                                <Package className="w-4 h-4 mr-2" />
                                                Chỉ hiển thị hàng hóa có trong bảng giá của NCC: <span className="font-semibold ml-1">{currentTransaction['NCC_KHACH_HANG']}</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Filters */}
                                <div className="px-4 pb-4">
                                    <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                                        {/* Phân loại */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân loại</label>
                                            <select
                                                value={catalogFilters.phanLoai}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanLoai: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('PHANLOAI').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Phân nhóm */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Phân nhóm</label>
                                            <select
                                                value={catalogFilters.phanNhom}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, phanNhom: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('PHANNHOM').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Chất liệu */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Chất liệu</label>
                                            <select
                                                value={catalogFilters.chatLieu}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, chatLieu: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                <option value="">Tất cả</option>
                                                {getUniqueValues('CHATLIEU_KHAC').map((value, idx) => (
                                                    <option key={idx} value={value}>{value}</option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Tồn kho */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Tình trạng tồn</label>
                                            <select
                                                value={catalogFilters.tonKho}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, tonKho: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                <option value="all">Tất cả</option>
                                                <option value="inStock">Còn hàng</option>
                                                <option value="outOfStock">Hết hàng</option>
                                                <option value="lowStock">Sắp hết</option>
                                            </select>
                                        </div>

                                        {/* Sắp xếp */}
                                        <div>
                                            <label className="block text-xs font-medium text-gray-700 mb-1">Sắp xếp theo</label>
                                            <select
                                                value={catalogFilters.sortBy}
                                                onChange={(e) => setCatalogFilters(prev => ({ ...prev, sortBy: e.target.value }))}
                                                className="w-full px-2 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500"
                                            >
                                                <option value="name">Tên A-Z</option>
                                                <option value="price">Giá cao-thấp</option>
                                                <option value="stock">Tồn kho nhiều</option>
                                            </select>
                                        </div>

                                        {/* Reset filters */}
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

                            {/* Product Grid với hình ảnh */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                    {getFilteredProductsAdvancedByNCC(searchHangHoa).map((product, index) => {
                                        const isSelected = selectedCatalogProducts.some(p => p['MANOIBO'] === product['MANOIBO']);
                                        const isAlreadyAdded = currentTransactionDetails.some(d => d['MA_HANG_HOA_NVL'] === product['MANOIBO']);
                                        const stock = parseFloat(product['TON']) || 0;
                                        const minStock = parseFloat(product['TON_TOITHIEU']) || 0;

                                        // Kiểm tra có thông tin giá từ NCC không
                                        const priceInfo = currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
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
                                                        ? 'border-blue-500 bg-blue-50 shadow-md'
                                                        : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                            >
                                                {/* Product Image */}
                                                <div className="relative">
                                                    {renderProductImage(product)}
                                                    {/* Fallback placeholder khi ảnh lỗi */}
                                                    <div
                                                        className="w-full h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center border absolute top-0 left-0"
                                                        style={{ display: 'none' }}
                                                    >
                                                        <Package className="w-8 h-8 text-gray-400" />
                                                    </div>

                                                    {/* Overlay với thông tin nhanh */}
                                                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity">
                                                        <div className="absolute bottom-2 left-2 right-2">
                                                            <div className="text-xs text-white font-medium">
                                                                {product['BARCODE'] && `BC: ${product['BARCODE']}`}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Status badges */}
                                                    <div className="absolute top-2 left-2 flex flex-col space-y-1">
                                                        {/* Badge NCC nếu có thông tin từ bảng giá */}
                                                        {priceInfo && (
                                                            <span className="px-2 py-1 bg-blue-500 text-white text-xs rounded-full font-medium">
                                                                NCC
                                                            </span>
                                                        )}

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
                                                        {product['GIANHAP_TOTNHAT'] && (
                                                            <span className="px-2 py-1 bg-green-500 text-white text-xs rounded-full font-medium">
                                                                Giá tốt
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Product Info */}
                                                <div className="p-3 space-y-2">
                                                    <h4 className="font-semibold text-sm text-gray-900 line-clamp-2 leading-tight min-h-[2.5rem]">
                                                        {product['TENHANGHOA_VT']}
                                                    </h4>

                                                    <div className="text-xs text-gray-500 font-mono">
                                                        {product['MANOIBO']}
                                                    </div>

                                                    {/* Quy cách từ NCC nếu có */}
                                                    {priceInfo && priceInfo['QUYCACH'] && (
                                                        <div className="text-xs text-purple-600 bg-purple-50 px-2 py-1 rounded border border-purple-200">
                                                            <div className="font-medium">QC NCC: {priceInfo['QUYCACH']}</div>
                                                            {priceInfo['HESO_QUYDOI'] && (
                                                                <div>Hệ số: {priceInfo['HESO_QUYDOI']}</div>
                                                            )}
                                                        </div>
                                                    )}

                                                    {/* Quy cách từ DMHH nếu không có từ NCC */}
                                                    {!priceInfo && product['QUYCACH'] && (
                                                        <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                                            {product['QUYCACH']}
                                                        </div>
                                                    )}

                                                    {/* Thông tin kích thước */}
                                                    {(product['DAI_L'] || product['RONG_W'] || product['DAY_T']) && (
                                                        <div className="text-xs text-gray-600 flex items-center space-x-1">
                                                            <Ruler className="w-3 h-3" />
                                                            <span>
                                                                {[product['DAI_L'], product['RONG_W'], product['DAY_T']]
                                                                    .filter(Boolean).join(' × ')}
                                                            </span>
                                                        </div>
                                                    )}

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

                                                    {/* Giá với thông tin từ NCC */}
                                                    {product['GIANHAP'] && (
                                                        <div className="space-y-1">
                                                            <div className="text-sm text-blue-600 font-bold">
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

                                                    {/* Phân loại */}
                                                    <div className="flex flex-wrap gap-1">
                                                        {product['PHANLOAI'] && (
                                                            <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded">
                                                                {product['PHANLOAI']}
                                                            </span>
                                                        )}
                                                        {product['PHANNHOM'] && (
                                                            <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded">
                                                                {product['PHANNHOM']}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Checkbox */}
                                                {!isAlreadyAdded && (
                                                    <div className="absolute top-2 right-2">
                                                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center backdrop-blur-sm ${isSelected
                                                            ? 'bg-blue-600 border-blue-600'
                                                            : 'bg-white/90 border-gray-300'
                                                            }`}>
                                                            {isSelected && (
                                                                <CheckCircle className="w-4 h-4 text-white" />
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Already added badge */}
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

                                {/* Empty State */}
                                {getFilteredProductsAdvancedByNCC(searchHangHoa).length === 0 && (
                                    <div className="text-center py-12">
                                        <Package className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
                                                ? `Không tìm thấy hàng hóa của NCC ${currentTransaction['NCC_KHACH_HANG']}`
                                                : 'Không tìm thấy hàng hóa'
                                            }
                                        </h3>
                                        <p className="text-sm text-gray-500 mb-4">
                                            {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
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
                                            className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                        >
                                            <RefreshCw className="w-4 h-4 mr-2" />
                                            Đặt lại bộ lọc
                                        </button>
                                    </div>
                                )}
                            </div>

                            {/* Footer với thống kê */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex items-center justify-between text-sm">
                                    <div className="flex items-center space-x-4 text-gray-600">
                                        <span>Hiển thị: {getFilteredProductsAdvancedByNCC(searchHangHoa).length}</span>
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
                                        {/* {selectedCatalogProducts.length > 0 && (
                                            <button
                                                onClick={handleAddSelectedProducts}
                                                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                                            >
                                                <Plus className="h-4 w-4" />
                                                <span>Thêm {selectedCatalogProducts.length} sản phẩm</span>
                                            </button>
                                        )} */}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal - Giữ nguyên như code cũ */}
            {showDetailModal && selectedTransactionDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-1.5">
                                            <Warehouse className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết phiếu nhập xuất
                                            </h3>
                                            <div className="text-sm text-blue-100 flex items-center space-x-2">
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
                                                <FileText className="h-4 w-4 mr-2 text-blue-600" />
                                                Thông tin chung
                                            </h4>

                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-xs font-medium text-gray-500 mb-1">Nghiệp vụ</label>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-lg text-lg font-medium w-full justify-center ${selectedTransactionDetail.transaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                        ? 'bg-green-50 text-green-700 border border-green-200'
                                                        : 'bg-red-50 text-red-700 border border-red-200'
                                                        }`}>
                                                        {selectedTransactionDetail.transaction['NGHIEP_VU']?.toLowerCase().includes('nhập') ? (
                                                            <ArrowDown className="w-3 h-3 mr-1" />
                                                        ) : (
                                                            <ArrowUp className="w-3 h-3 mr-1" />
                                                        )}
                                                        {selectedTransactionDetail.transaction['NGHIEP_VU']}
                                                    </span>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Số phiếu nhập/xuất</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm font-mono text-blue-600">
                                                                {selectedTransactionDetail.transaction['SO_PHIEU_NHAP_XUAT']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Ngày N/X</label>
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

                                                {selectedTransactionDetail.transaction['MA_CONG_TRINH'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Mã công trình</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-xs">
                                                                {selectedTransactionDetail.transaction['MA_CONG_TRINH']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedTransactionDetail.transaction['NCC_KHACH_HANG'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">NCC / Khách hàng</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-xs">
                                                                {selectedTransactionDetail.transaction['NCC_KHACH_HANG']}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedTransactionDetail.transaction['DIEN_GIAI'] && (
                                                    <div>
                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Diễn giải</label>
                                                        <div className="bg-white border-l-4 border-green-500 rounded-lg px-3 py-2">
                                                            <p className="text-xs text-gray-700">{selectedTransactionDetail.transaction['DIEN_GIAI']}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Thông tin kho */}
                                        {(selectedTransactionDetail.transaction['KHO_XUAT'] || selectedTransactionDetail.transaction['KHO_NHAP'] ||
                                            selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] || selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']) && (
                                                <div className="bg-gray-50 rounded-lg p-4 h-fit">
                                                    <h4 className="text-sm font-semibold text-gray-900 mb-3 flex items-center">
                                                        <Warehouse className="h-4 w-4 mr-2 text-purple-600" />
                                                        Thông tin kho
                                                    </h4>

                                                    <div className="space-y-3">
                                                        {(selectedTransactionDetail.transaction['KHO_XUAT'] || selectedTransactionDetail.transaction['KHO_NHAP']) && (
                                                            <div className="grid grid-cols-1 gap-2">
                                                                {selectedTransactionDetail.transaction['KHO_XUAT'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Kho xuất / Mã NCC</label>
                                                                        <div className="bg-white border rounded-lg px-2 py-2 flex items-center">
                                                                            <ArrowUp className="w-3 h-3 mr-2 text-red-400" />
                                                                            <span className="text-xs">{selectedTransactionDetail.transaction['KHO_XUAT']}</span>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {selectedTransactionDetail.transaction['KHO_NHAP'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Kho nhập</label>
                                                                        <div className="bg-white border rounded-lg px-2 py-2 flex items-center">
                                                                            <ArrowDown className="w-3 h-3 mr-2 text-green-400" />
                                                                            <span className="text-xs">{selectedTransactionDetail.transaction['KHO_NHAP']}</span>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {(selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] || selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG']) && (
                                                            <div className="grid grid-cols-2 gap-2">
                                                                {selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Phụ trách N/X kho</label>
                                                                        <div className="bg-white border rounded-lg px-2 py-2">
                                                                            <p className="text-xs">{selectedTransactionDetail.transaction['PHU_TRACH_NHAP_XUAT_KHO']}</p>
                                                                        </div>
                                                                    </div>
                                                                )}
                                                                {selectedTransactionDetail.transaction['PHU_TRACH_GIAO_HANG_NHAN_HANG'] && (
                                                                    <div>
                                                                        <label className="block text-xs font-medium text-gray-500 mb-1">Phụ trách giao/nhận</label>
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
                                                Tổng tiền
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="bg-blue-50 rounded-lg p-3 border border-blue-200">
                                                    <label className="block text-xs font-medium text-blue-700 mb-1">Tổng tiền</label>
                                                    <p className="text-xl font-bold text-blue-600">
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
                                                Chi tiết hàng hóa ({selectedTransactionDetail.details.length} mục)
                                            </h4>

                                            <div className="flex-1 overflow-y-auto space-y-3">
                                                {selectedTransactionDetail.details.map((detail, index) => (
                                                    <div key={index} className="bg-white rounded-lg p-4 border border-gray-200 hover:shadow-sm transition-shadow">
                                                        <div className="grid grid-cols-12 gap-4">
                                                            {/* Thông tin hàng hóa */}
                                                            <div className="col-span-12 md:col-span-5">
                                                                <div className="flex items-start space-x-3">
                                                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-100 to-blue-200 rounded-lg flex items-center justify-center flex-shrink-0">
                                                                        <Package className="w-4 h-4 text-blue-600" />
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

                                                            {/* Số lượng */}
                                                            <div className="col-span-12 md:col-span-3">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div className="text-center bg-gray-50 rounded-lg p-2">
                                                                        <div className="text-xs text-gray-500 mb-1">SL chứng từ</div>
                                                                        <div className="text-sm font-semibold text-gray-900">
                                                                            {detail['SL_THEO_CHUNG_TU'] || '-'}
                                                                        </div>
                                                                    </div>
                                                                    <div className="text-center bg-blue-50 rounded-lg p-2 border border-blue-200">
                                                                        <div className="text-xs text-blue-600 mb-1">SL thực tế</div>
                                                                        <div className="text-sm font-bold text-blue-800">
                                                                            {detail['SL_XUAT_NHAP_THUC_TE']}
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {/* Giá và thành tiền */}
                                                            <div className="col-span-12 md:col-span-4">
                                                                <div className="grid grid-cols-2 gap-2">
                                                                    <div>
                                                                        {detail['DON_GIA_NHAP_KHO'] && (
                                                                            <div className="bg-green-50 rounded-lg p-2 border border-green-200">
                                                                                <div className="text-xs text-green-600 mb-1">Đơn giá nhập</div>
                                                                                <div className="text-sm font-semibold text-green-700">
                                                                                    {formatCurrency(detail['DON_GIA_NHAP_KHO'])}
                                                                                </div>
                                                                            </div>
                                                                        )}
                                                                        {detail['DON_GIA_XUAT_KHO'] && (
                                                                            <div className="bg-red-50 rounded-lg p-2 border border-red-200">
                                                                                <div className="text-xs text-red-600 mb-1">Đơn giá xuất</div>
                                                                                <div className="text-sm font-semibold text-red-700">
                                                                                    {formatCurrency(detail['DON_GIA_XUAT_KHO'])}
                                                                                </div>
                                                                            </div>
                                                                        )}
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
                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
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

            {/* Add/Edit Detail Modal - CẬP NHẬT THEO YÊU CẦU */}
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
                                                {editingDetailIndex >= 0 ? 'Cập nhật chi tiết hàng hóa' : 'Thêm chi tiết hàng hóa'}
                                            </h3>
                                            <div className="text-sm text-green-100">
                                                Nghiệp vụ: {currentTransaction['NGHIEP_VU']}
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
                                                        // Cho phép clear khi xóa hết text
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

                                                {/* Nút clear */}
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
                                                                {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
                                                                    ? `Hàng hóa của NCC: ${currentTransaction['NCC_KHACH_HANG']} (${getFilteredProductsByNCC(searchHangHoa).length} sản phẩm)`
                                                                    : `Danh sách hàng hóa, vật tư (${getFilteredProducts(searchHangHoa).length} kết quả)`
                                                                }
                                                            </div>
                                                        </div>

                                                        {(currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
                                                            ? getFilteredProductsByNCC(searchHangHoa)
                                                            : getFilteredProducts(searchHangHoa)
                                                        ).map((product, index) => {
                                                            const priceInfo = currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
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
                                                                        Mã: {product['MANOIBO']} • ĐVT: {product['DONVITINH']} • Tồn: {product['TON']}
                                                                    </div>
                                                                    {product['GIANHAP'] && (
                                                                        <div className="text-xs text-blue-600 mt-1">
                                                                            Giá: {formatCurrency(product['GIANHAP'])}
                                                                            {priceInfo && (
                                                                                <span className="ml-2 text-green-600">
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

                                                        {(currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
                                                            ? getFilteredProductsByNCC(searchHangHoa)
                                                            : getFilteredProducts(searchHangHoa)
                                                        ).length === 0 && (
                                                                <div className="p-3 text-center text-xs text-gray-500">
                                                                    {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập mua hàng') && currentTransaction['NCC_KHACH_HANG']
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
                                            {/* SL xuất nhập thực tế - CẬP NHẬT VALIDATION */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                        ? 'SL nhập thực tế'
                                                        : 'SL xuất thực tế'
                                                    } <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={currentDetail['SL_XUAT_NHAP_THUC_TE']}
                                                        onChange={(e) => {
                                                            const value = e.target.value;
                                                            const numValue = parseFloat(value);

                                                            // Kiểm tra và hiển thị warning nếu cần
                                                            if (value !== '' && numValue < 0) {
                                                                // Không cho phép số âm
                                                                return;
                                                            }

                                                            if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')) {
                                                                const maxValue = parseFloat(currentDetail['TON_ORIGINAL']) || 0;
                                                                if (value !== '' && numValue > maxValue) {
                                                                    // Không cho phép vượt tồn kho
                                                                    return;
                                                                }
                                                            }

                                                            handleDetailInputChange('SL_XUAT_NHAP_THUC_TE', value);
                                                        }}
                                                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 transition-all ${
                                                            // Kiểm tra validation để đổi màu border
                                                            (() => {
                                                                const value = parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) || 0;
                                                                if (value < 0) return 'border-red-300 focus:ring-red-500 focus:border-red-500';
                                                                if (currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') &&
                                                                    value > (parseFloat(currentDetail['TON_ORIGINAL']) || 0)) {
                                                                    return 'border-red-300 focus:ring-red-500 focus:border-red-500';
                                                                }
                                                                return 'border-gray-300 focus:ring-green-500 focus:border-green-500';
                                                            })()
                                                            }`}
                                                        min="0"
                                                        max={currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất')
                                                            ? currentDetail['TON_ORIGINAL'] || 999999
                                                            : 999999
                                                        }
                                                        step="0.01"
                                                        required
                                                        placeholder="0"
                                                    />
                                                </div>

                                                {/* Hiển thị thông báo validation */}
                                                {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') && (
                                                    <div className="mt-1">
                                                        <div className={`text-xs ${parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0)
                                                            ? 'text-red-600 font-medium'
                                                            : 'text-orange-600'
                                                            }`}>
                                                            Tối đa có thể xuất: {currentDetail['TON_ORIGINAL'] || 0} {currentDetail['DVT']}
                                                            {parseFloat(currentDetail['SL_XUAT_NHAP_THUC_TE']) > parseFloat(currentDetail['TON_ORIGINAL'] || 0) && (
                                                                <span className="block text-red-600 font-medium mt-1">
                                                                    ⚠ Số lượng xuất vượt quá tồn kho!
                                                                </span>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Validation cho số âm */}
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

                                        {/* Đơn giá - CHỈ HIỂN THỊ THEO NGHIỆP VỤ */}
                                        {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập') && (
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
                                        )}

                                        {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('xuất') && (
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Đơn giá xuất kho (VNĐ) <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentDetail['DON_GIA_XUAT_KHO']}
                                                    onChange={(e) => handleDetailInputChange('DON_GIA_XUAT_KHO', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    min="0"
                                                    step="1000"
                                                    required
                                                    placeholder="Tự động tính từ lịch sử nhập xuất"
                                                />

                                                {/* Hiển thị thông tin cách tính giá */}
                                                {currentDetail['TEN_HANG_HOA_NVL'] && productHistory.length > 0 && (
                                                    <div className="mt-2 p-2 bg-blue-50 rounded border border-blue-200">
                                                        <div className="text-xs text-blue-700">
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
                                        )}

                                        {/* Thành tiền */}
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Thành tiền (VNĐ)
                                            </label>
                                            <div className="bg-blue-50 border border-blue-200 rounded-lg px-3 py-3">
                                                <div className="text-2xl font-bold text-blue-600">
                                                    {formatCurrency(currentDetail['THANH_TIEN'] || '')}
                                                </div>
                                                <div className="text-xs text-blue-500 mt-1">
                                                    Số lượng × Đơn giá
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
                                                                {currentDetail['TON_ORIGINAL'] || currentDetail['TON'] || ''}
                                                            </div>
                                                            <div className="text-xs text-gray-500 mt-1">
                                                                Từ DMHH.TON
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tồn kho sau giao dịch */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tồn kho sau {currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập') ? 'nhập' : 'xuất'}
                                                    </label>
                                                    <div className={`border rounded-lg px-3 py-3 ${currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                        ? 'bg-green-50 border-green-200'
                                                        : 'bg-red-50 border-red-200'
                                                        }`}>
                                                        <div className="text-center">
                                                            <div className={`text-lg font-bold ${currentTransaction['NGHIEP_VU']?.toLowerCase().includes('nhập')
                                                                ? 'text-green-600'
                                                                : 'text-red-600'
                                                                }`}>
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
                                                            {formatCurrency(currentDetail['GIA'] || '')}
                                                        </div>
                                                        <div className="text-xs text-orange-500 mt-1">
                                                            Tồn kho mới × Đơn giá
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Preview Card */}
                                        <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                                            <h6 className="text-sm font-medium text-blue-800 mb-3 flex items-center">
                                                <Eye className="w-4 h-4 mr-2" />
                                                Tóm tắt giao dịch
                                            </h6>
                                            <div className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-blue-700">Hàng hóa:</span>
                                                    <span className="text-sm font-medium text-blue-800 text-right flex-1 ml-2">
                                                        {currentDetail['TEN_HANG_HOA_NVL'] || 'Chưa chọn'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-blue-700">Mã nội bộ:</span>
                                                    <span className="text-sm font-medium text-blue-800 font-mono">
                                                        {currentDetail['MA_HANG_HOA_NVL'] || '-'}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-blue-700">Số lượng:</span>
                                                    <span className="text-sm font-medium text-blue-800">
                                                        {currentDetail['SL_XUAT_NHAP_THUC_TE'] || ''} {currentDetail['DVT']}
                                                    </span>
                                                </div>
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-blue-700">Đơn giá:</span>
                                                    <span className="text-sm font-medium text-blue-800">
                                                        {formatCurrency(currentDetail['DON_GIA_NHAP_KHO'] || currentDetail['DON_GIA_XUAT_KHO'] || '')}
                                                    </span>
                                                </div>
                                                <div className="border-t border-blue-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-base font-medium text-blue-700">Thành tiền:</span>
                                                        <span className="text-lg font-bold text-blue-800">
                                                            {formatCurrency(currentDetail['THANH_TIEN'] || '')}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="border-t border-blue-200 pt-2 mt-2">
                                                    <div className="flex justify-between items-center">
                                                        <span className="text-sm text-blue-700">Tồn kho: {currentDetail['TON_ORIGINAL'] || ''} → {currentDetail['TON'] || ''}</span>
                                                        <span className={`text-sm font-medium ${(currentDetail['TON'] || '') > (currentDetail['TON_ORIGINAL'] || '')
                                                            ? 'text-green-600'
                                                            : 'text-red-600'
                                                            }`}>
                                                            {(currentDetail['TON'] || '') > (currentDetail['TON_ORIGINAL'] || '') ? '↗' : '↘'}
                                                            {Math.abs((currentDetail['TON'] || '') - (currentDetail['TON_ORIGINAL'] || ''))} {currentDetail['DVT']}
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
                                            (currentDetail['DON_GIA_NHAP_KHO'] || currentDetail['DON_GIA_XUAT_KHO']) ? (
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
                                                (!currentDetail['DON_GIA_NHAP_KHO'] && !currentDetail['DON_GIA_XUAT_KHO'])}
                                            className={`px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(!currentDetail['TEN_HANG_HOA_NVL'] || !currentDetail['SL_XUAT_NHAP_THUC_TE'] ||
                                                (!currentDetail['DON_GIA_NHAP_KHO'] && !currentDetail['DON_GIA_XUAT_KHO'])) ? 'opacity-50 cursor-not-allowed' : ''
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
                                            Xác nhận xóa phiếu nhập xuất
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa phiếu{' '}
                                            <span className="font-semibold text-gray-900">
                                                {transactionToDelete['SO_PHIEU_NHAP_XUAT']}
                                            </span>
                                            ? Hành động này sẽ xóa cả chi tiết hàng hóa và không thể hoàn tác.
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

export default NhapXuatKho;