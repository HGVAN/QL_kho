import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Calendar, X, CheckCircle,
    DollarSign, Package, Layers, Mail, Phone, MapPin, FileText,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye,
    TrendingUp, Building, Weight, Scale, Hash, User, Truck
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const GiaNhap = () => {
    // State Management
    const navigate = useNavigate();

    const [priceEntries, setPriceEntries] = useState([]);
    const [currentEntry, setCurrentEntry] = useState({
        'STT': '',
        'NGAYKHAIGIA': '',
        'MAHANGHOA': '',
        'TENHANGHOA': '',
        'QUYCACH': '',
        'DONVINHAP': '',
        'DVT_QUYDOI': '',
        'KHOILUONG': '',
        'HESO_QUYDOI': '',
        'DONGIA_NHAP': '',
        'DONGIA_QUYDOI': '',
        'MANCC': '',
        'NCC': '',
        'GHICHU': ''
    });

    // Thêm state cho dữ liệu lookup
    const [dmhhData, setDmhhData] = useState([]);
    const [dvtData, setDvtData] = useState([]);
    const [supplierData, setSupplierData] = useState([]);

    // State cho dropdown search
    const [showProductDropdown, setShowProductDropdown] = useState(false);
    const [showSupplierDropdown, setShowSupplierDropdown] = useState(false);
    const [productSearchTerm, setProductSearchTerm] = useState('');
    const [supplierSearchTerm, setSupplierSearchTerm] = useState('');

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [entryToDelete, setEntryToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterSupplier, setFilterSupplier] = useState('TẤT CẢ');
    const [filterMonth, setFilterMonth] = useState('TẤT CẢ');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);

    // Thêm state cho modal chi tiết
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedEntryDetail, setSelectedEntryDetail] = useState(null);

    const tableRef = useRef(null);

    const productDropdownRef = useRef(null);
    const supplierDropdownRef = useRef(null);

    // Fetch lookup data
    const fetchLookupData = async () => {
        try {
            // Fetch DMHH data
            const dmhhResponse = await authUtils.apiRequest('DMHH', 'Find', {});
            setDmhhData(dmhhResponse || []);

            // Fetch DVT data
            const dvtResponse = await authUtils.apiRequest('DVT', 'Find', {});
            setDvtData(dvtResponse || []);

            // Fetch Supplier data
            const supplierResponse = await authUtils.apiRequest('DSKH_NCC', 'Find', {});
            setSupplierData(supplierResponse || []);
        } catch (error) {
            console.error('Error fetching lookup data:', error);
            toast.error('Lỗi khi tải dữ liệu tra cứu');
        }
    };

    // Xem chi tiết
    const handleViewEntryDetail = (stt) => {
        const entry = priceEntries.find(p => p['STT'] === stt);
        if (entry) {
            setSelectedEntryDetail(entry);
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin giá nhập');
        }
    };

    // Đóng modal chi tiết
    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedEntryDetail(null);
    };

    // Fetch data
    const fetchPriceEntries = async () => {
        try {
            const response = await authUtils.apiRequest('GIANHAP', 'Find', {});
            setPriceEntries(response || []);
        } catch (error) {
            console.error('Error fetching price entries:', error);
            toast.error('Lỗi khi tải danh sách giá nhập');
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
        fetchPriceEntries();
        fetchLookupData(); // Thêm dòng này
    }, []);

    // Filter products based on search term
    const filteredProducts = dmhhData.filter(product =>
        product['TENHANGHOA_VT']?.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
        product['MANOIBO']?.toLowerCase().includes(productSearchTerm.toLowerCase())
    );

    // Filter suppliers based on search term
    const filteredSuppliers = supplierData.filter(supplier =>
        supplier['TENKHACHHANG']?.toLowerCase().includes(supplierSearchTerm.toLowerCase()) ||
        supplier['MAKH_NCC']?.toLowerCase().includes(supplierSearchTerm.toLowerCase())
    );

    // Handle product selection
    const handleProductSelect = (product) => {
        setCurrentEntry(prev => ({
            ...prev,
            'TENHANGHOA': product['TENHANGHOA_VT'] || '',
            'MAHANGHOA': product['MANOIBO'] || '',
            'QUYCACH': product['QUYCACH'] || '',
            'DVT_QUYDOI': product['DONVITINH'] || ''
        }));
        setProductSearchTerm(product['TENHANGHOA_VT'] || '');
        setShowProductDropdown(false);

        // Tính lại đơn giá quy đổi
        calculateConvertedPrice({
            ...currentEntry,
            'DVT_QUYDOI': product['DONVITINH'] || ''
        });
    };

    // Handle supplier selection
    const handleSupplierSelect = (supplier) => {
        setCurrentEntry(prev => ({
            ...prev,
            'NCC': supplier['TENKHACHHANG'] || '',
            'MANCC': supplier['MAKH_NCC'] || ''
        }));
        setSupplierSearchTerm(supplier['TENKHACHHANG'] || '');
        setShowSupplierDropdown(false);
    };

    // Calculate converted price
    const calculateConvertedPrice = (entry) => {
        const donGiaNhap = parseFloat(entry['DONGIA_NHAP'] || 0);
        const donViNhap = entry['DONVINHAP'];
        const dvtQuydoi = entry['DVT_QUYDOI'];
        const hesoQuydoi = parseFloat(entry['HESO_QUYDOI'] || 1);

        if (donGiaNhap && donViNhap && dvtQuydoi) {
            if (donViNhap === dvtQuydoi) {
                // Nếu đơn vị nhập và đơn vị quy đổi trùng nhau
                return donGiaNhap.toString();
            } else {
                // Nếu khác nhau, chia cho hệ số quy đổi
                return (donGiaNhap / hesoQuydoi).toString();
            }
        }
        return '';
    };

    // Format date cho input type="date" (yyyy-mm-dd)
    const formatDateForInput = (dateString) => {
        if (!dateString) return '';

        const date = new Date(dateString);
        if (isNaN(date.getTime())) return '';

        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');

        return `${year}-${month}-${day}`;
    };

    // Modal handlers
    const handleOpenModal = (entry = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (entry) {
            setIsEditMode(true);
            setCurrentEntry({
                'STT': entry['STT'] || '',
                'NGAYKHAIGIA': formatDateForInput(entry['NGAYKHAIGIA'] || ''),
                'MAHANGHOA': entry['MAHANGHOA'] || '',
                'TENHANGHOA': entry['TENHANGHOA'] || '',
                'QUYCACH': entry['QUYCACH'] || '',
                'DONVINHAP': entry['DONVINHAP'] || '',
                'DVT_QUYDOI': entry['DVT_QUYDOI'] || '',
                'KHOILUONG': entry['KHOILUONG'] || '',
                'HESO_QUYDOI': entry['HESO_QUYDOI'] || '',
                'DONGIA_NHAP': entry['DONGIA_NHAP'] || '',
                'DONGIA_QUYDOI': entry['DONGIA_QUYDOI'] || '',
                'MANCC': entry['MANCC'] || '',
                'NCC': entry['NCC'] || '',
                'GHICHU': entry['GHICHU'] || ''
            });
            setProductSearchTerm(entry['TENHANGHOA'] || '');
            setSupplierSearchTerm(entry['NCC'] || '');
        } else {
            setIsEditMode(false);
            setCurrentEntry({
                'STT': generateSTT(),
                'NGAYKHAIGIA': new Date().toISOString().split('T')[0],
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
            setProductSearchTerm('');
            setSupplierSearchTerm('');
        }
        setShowModal(true);
        setShowProductDropdown(false);
        setShowSupplierDropdown(false);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setShowProductDropdown(false);
        setShowSupplierDropdown(false);
        setProductSearchTerm('');
        setSupplierSearchTerm('');
    };

    // Generate STT
    const generateSTT = () => {
        return priceEntries.length + 1;
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentEntry(prev => {
            const updated = { ...prev, [field]: value };

            // Tự động tính đơn giá quy đổi khi thay đổi các trường liên quan
            if (field === 'DONGIA_NHAP' || field === 'HESO_QUYDOI' || field === 'DONVINHAP' || field === 'DVT_QUYDOI') {
                updated['DONGIA_QUYDOI'] = calculateConvertedPrice(updated);
            }

            return updated;
        });
    };

    const validateEntry = (entry) => {
        const errors = [];
        if (!entry['NGAYKHAIGIA']) errors.push('Ngày khai giá không được để trống');
        if (!entry['MAHANGHOA']) errors.push('Mã hàng hóa không được để trống');
        if (!entry['TENHANGHOA']) errors.push('Tên hàng hóa không được để trống');
        if (!entry['DONVINHAP']) errors.push('Đơn vị nhập không được để trống');
        if (!entry['DONGIA_NHAP']) errors.push('Đơn giá nhập không được để trống');

        if (entry['DONGIA_NHAP'] && isNaN(parseFloat(entry['DONGIA_NHAP']))) {
            errors.push('Đơn giá nhập phải là số hợp lệ');
        }

        if (entry['HESO_QUYDOI'] && isNaN(parseFloat(entry['HESO_QUYDOI']))) {
            errors.push('Hệ số quy đổi phải là số hợp lệ');
        }

        return errors;
    };

    // Save entry
    const handleSaveEntry = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateEntry(currentEntry);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            // Lưu vào bảng GIANHAP
            if (isEditMode) {
                await authUtils.apiRequest('GIANHAP', 'Edit', {
                    "Rows": [currentEntry]
                });
            } else {
                await authUtils.apiRequest('GIANHAP', 'Add', {
                    "Rows": [currentEntry]
                });
            }

            // Cập nhật bảng DMHH
            await updateDMHHPrices(currentEntry);

            toast.success(isEditMode ? 'Cập nhật thông tin giá nhập thành công!' : 'Thêm giá nhập mới thành công!');
            await fetchPriceEntries();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving entry:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin giá nhập'));
        } finally {
            setIsSubmitting(false);
        }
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

    // Hàm tính giá tốt nhất từ lịch sử - cập nhật để trả về tên NCC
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
            // Nếu mã NCC khớp với entry hiện tại
            if (currentEntry && currentEntry['MANCC'] === maNccGiaTot) {
                tenNccGiaTot = currentEntry['NCC'];
            } else {
                // Tìm trong danh sách supplier data
                const supplier = supplierData.find(s => s['MAKH_NCC'] === maNccGiaTot);
                tenNccGiaTot = supplier ? supplier['TENKHACHHANG'] : maNccGiaTot;
            }
        }

        return {
            giaThapNhat: giaThapNhat === Infinity ? 0 : giaThapNhat,
            nccGiaTot: tenNccGiaTot
        };
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (entry) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa giá nhập!');
            return;
        }

        setEntryToDelete(entry);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setEntryToDelete(null);
    };

    // Cập nhật hàm delete
    const handleDeleteEntry = async () => {
        if (!entryToDelete) return;

        try {
            setIsDeleting(true);

            // Xóa khỏi bảng GIANHAP
            await authUtils.apiRequest('GIANHAP', 'Delete', {
                "Rows": [{ "STT": entryToDelete['STT'] }]
            });

            // Cập nhật lại DMHH sau khi xóa
            await updateDMHHAfterDelete(entryToDelete);

            toast.success('Xóa giá nhập thành công!');
            await fetchPriceEntries();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting entry:', error);
            toast.error('Có lỗi xảy ra khi xóa giá nhập');
        } finally {
            setIsDeleting(false);
        }
    };

    // Hàm cập nhật DMHH sau khi xóa
    const updateDMHHAfterDelete = async (deletedEntry) => {
        try {
            const maHangHoa = deletedEntry['MAHANGHOA'];

            // Lấy tất cả giá nhập còn lại của sản phẩm này
            const remainingPrices = await authUtils.apiRequest('GIANHAP', 'Find', {});
            const filteredPrices = remainingPrices ? remainingPrices.filter(price =>
                price['MAHANGHOA'] === maHangHoa
            ) : [];

            // Tìm sản phẩm trong DMHH
            const dmhhResponse = await authUtils.apiRequest('DMHH', 'Find', {});

            if (!dmhhResponse || dmhhResponse.length === 0) {
                return;
            }

            const currentProduct = dmhhResponse.find(product =>
                product['MANOIBO'] === maHangHoa
            );

            if (!currentProduct) {
                return;
            }

            const sttDMHH = currentProduct['STT'];
            let updateData;

            if (filteredPrices.length === 0) {
                // Không còn giá nào, reset về 0
                updateData = {
                    'STT': sttDMHH,
                    'GIANHAP': '0',
                    'LICHSU_GIANHAP': '',
                    'GIANHAP_TOTNHAT': '0',
                    'NCC_GIATOT': ''
                };
            } else {
                // Tái tạo lịch sử từ các giá còn lại - lưu MANCC trong lịch sử
                const lichSuMoi = filteredPrices.map(price =>
                    `${price['MANCC']} (${formatDate(price['NGAYKHAIGIA'])}) - ${price['DONGIA_NHAP']}`
                ).join('\n');

                // Tìm giá mới nhất (theo ngày)
                const latestPrice = filteredPrices.reduce((latest, current) => {
                    return new Date(current['NGAYKHAIGIA']) > new Date(latest['NGAYKHAIGIA'])
                        ? current : latest;
                });

                // Tính giá tốt nhất - truyền latestPrice để có thể map mã thành tên
                const { giaThapNhat, nccGiaTot } = calculateBestPrice(lichSuMoi, latestPrice);

                updateData = {
                    'STT': sttDMHH,
                    'GIANHAP': latestPrice['DONGIA_NHAP'],
                    'LICHSU_GIANHAP': lichSuMoi,
                    'GIANHAP_TOTNHAT': giaThapNhat.toString(),
                    'NCC_GIATOT': nccGiaTot // Đây sẽ là tên NCC
                };
            }

            // Cập nhật DMHH
            await authUtils.apiRequest('DMHH', 'Edit', {
                "Rows": [updateData]
            });

        } catch (error) {
            console.error('Lỗi khi cập nhật DMHH sau khi xóa:', error);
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
        const sortableItems = [...priceEntries];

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
    }, [priceEntries, sortConfig]);

    // Get unique suppliers and months for filtering
    const suppliers = ['TẤT CẢ', ...new Set(priceEntries.map(p => p['NCC']).filter(Boolean))];
    const months = ['TẤT CẢ', ...new Set(priceEntries.map(p => {
        if (p['NGAYKHAIGIA']) {
            const date = new Date(p['NGAYKHAIGIA']);
            return `${date.getMonth() + 1}/${date.getFullYear()}`;
        }
        return null;
    }).filter(Boolean))];

    // Filtering
    const filteredItems = getSortedItems().filter(entry => {
        const matchesSearch = (
            entry['TENHANGHOA']?.toLowerCase().includes(search.toLowerCase()) ||
            entry['MAHANGHOA']?.toLowerCase().includes(search.toLowerCase()) ||
            entry['NCC']?.toLowerCase().includes(search.toLowerCase()) ||
            entry['MANCC']?.toLowerCase().includes(search.toLowerCase()) ||
            entry['QUYCACH']?.toLowerCase().includes(search.toLowerCase())
        );

        const matchesSupplier = filterSupplier === 'TẤT CẢ' || entry['NCC'] === filterSupplier;

        const matchesMonth = filterMonth === 'TẤT CẢ' || (() => {
            if (entry['NGAYKHAIGIA']) {
                const date = new Date(entry['NGAYKHAIGIA']);
                const entryMonth = `${date.getMonth() + 1}/${date.getFullYear()}`;
                return entryMonth === filterMonth;
            }
            return false;
        })();

        const matchesTab = (() => {
            const today = new Date();
            const entryDate = new Date(entry['NGAYKHAIGIA']);
            const daysDiff = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));

            switch (mainTab) {
                case 'all':
                    return true;
                case 'recent':
                    return daysDiff <= 7;
                case 'thisMonth':
                    return entryDate.getMonth() === today.getMonth() && entryDate.getFullYear() === today.getFullYear();
                case 'lastMonth':
                    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1);
                    return entryDate.getMonth() === lastMonth.getMonth() && entryDate.getFullYear() === lastMonth.getFullYear();
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesSupplier && matchesMonth && matchesTab;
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

    const getDonViOptions = () => {
        return dvtData.map(dvt => dvt['DONVITINH']).filter(Boolean);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with white background */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Search and Filter sections */}
                        <div className="flex-1">
                            {/* Search Section */}
                            {showSearch && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 mr-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm theo tên hàng hóa, mã, nhà cung cấp..."
                                            className="w-full pl-10 pr-4 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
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

                            {/* Filter Section */}
                            {showFilters && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 p-1 mr-1">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="flex flex-wrap gap-2">
                                            <span className="text-sm font-medium text-gray-700">Nhà cung cấp:</span>
                                            {suppliers.slice(0, 5).map((supplier, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setFilterSupplier(supplier)}
                                                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${filterSupplier === supplier
                                                        ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm'
                                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                        }`}
                                                >
                                                    {supplier}
                                                </button>
                                            ))}
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            <span className="text-sm font-medium text-gray-700">Tháng:</span>
                                            {months.slice(0, 5).map((month, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setFilterMonth(month)}
                                                    className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${filterMonth === month
                                                        ? 'bg-green-50 text-green-700 border-green-200 shadow-sm'
                                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                        }`}
                                                >
                                                    {month}
                                                </button>
                                            ))}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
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
                                    <DollarSign className={`h-6 w-6 ${mainTab === 'all' ? 'text-blue-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng giá nhập</p>
                                    <p className="text-2xl font-bold text-gray-900">{priceEntries.length}</p>
                                    <p className="text-xs text-gray-500">Toàn bộ bảng giá</p>
                                </div>
                                {mainTab === 'all' && (
                                    <CheckCircle className="h-5 w-5 text-blue-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Gần đây */}
                    <div
                        onClick={() => { setMainTab('recent'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'recent'
                            ? 'border-green-500 ring-2 ring-green-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'recent' ? 'bg-green-100' : 'bg-gray-100'}`}>
                                    <TrendingUp className={`h-6 w-6 ${mainTab === 'recent' ? 'text-green-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">7 ngày gần đây</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {priceEntries.filter(p => {
                                            const today = new Date();
                                            const entryDate = new Date(p['NGAYKHAIGIA']);
                                            const daysDiff = Math.floor((today - entryDate) / (1000 * 60 * 60 * 24));
                                            return daysDiff <= 7;
                                        }).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Cập nhật mới</p>
                                </div>
                                {mainTab === 'recent' && (
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tháng này */}
                    <div
                        onClick={() => { setMainTab('thisMonth'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'thisMonth'
                            ? 'border-purple-500 ring-2 ring-purple-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'thisMonth' ? 'bg-purple-100' : 'bg-gray-100'}`}>
                                    <Calendar className={`h-6 w-6 ${mainTab === 'thisMonth' ? 'text-purple-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tháng này</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {priceEntries.filter(p => {
                                            const today = new Date();
                                            const entryDate = new Date(p['NGAYKHAIGIA']);
                                            return entryDate.getMonth() === today.getMonth() &&
                                                entryDate.getFullYear() === today.getFullYear();
                                        }).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Giá hiện tại</p>
                                </div>
                                {mainTab === 'thisMonth' && (
                                    <CheckCircle className="h-5 w-5 text-purple-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tháng trước */}
                    <div
                        onClick={() => { setMainTab('lastMonth'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'lastMonth'
                            ? 'border-orange-500 ring-2 ring-orange-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'lastMonth' ? 'bg-orange-100' : 'bg-gray-100'}`}>
                                    <FileText className={`h-6 w-6 ${mainTab === 'lastMonth' ? 'text-orange-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tháng trước</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {priceEntries.filter(p => {
                                            const today = new Date();
                                            const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1);
                                            const entryDate = new Date(p['NGAYKHAIGIA']);
                                            return entryDate.getMonth() === lastMonth.getMonth() &&
                                                entryDate.getFullYear() === lastMonth.getFullYear();
                                        }).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Lịch sử giá</p>
                                </div>
                                {mainTab === 'lastMonth' && (
                                    <CheckCircle className="h-5 w-5 text-orange-600" />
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
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('STT')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>STT</span>
                                            {getSortIcon('STT')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('NGAYKHAIGIA')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Ngày khai giá</span>
                                            {getSortIcon('NGAYKHAIGIA')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('MAHANGHOA')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Mã & Tên hàng hóa</span>
                                            {getSortIcon('MAHANGHOA')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Đơn vị & Quy đổi
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('DONGIA_NHAP')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Đơn giá</span>
                                            {getSortIcon('DONGIA_NHAP')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('NCC')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Nhà cung cấp</span>
                                            {getSortIcon('NCC')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((entry, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewEntryDetail(entry['STT']);
                                                }
                                            }}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold group-hover:bg-blue-200">
                                                    {entry['STT']}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                                                    <div>
                                                        <div className="text-sm font-medium text-gray-900">
                                                            {formatDate(entry['NGAYKHAIGIA'])}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {new Date(entry['NGAYKHAIGIA']).toLocaleDateString('vi-VN', { weekday: 'long' })}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                        {entry['TENHANGHOA']}
                                                    </div>
                                                    <div className="text-xs text-gray-500 font-mono">
                                                        {entry['MAHANGHOA']}
                                                    </div>
                                                    {entry['QUYCACH'] && (
                                                        <div className="text-xs text-gray-500">
                                                            Quy cách: {entry['QUYCACH']}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="flex items-center space-x-2">
                                                        <span className="inline-flex items-center px-2 py-1 bg-blue-100 rounded text-xs text-blue-700">
                                                            <Package className="w-3 h-3 mr-1" />
                                                            {entry['DONVINHAP']}
                                                        </span>
                                                        {entry['DVT_QUYDOI'] && (
                                                            <span className="inline-flex items-center px-2 py-1 bg-green-100 rounded text-xs text-green-700">
                                                                <Scale className="w-3 h-3 mr-1" />
                                                                {entry['DVT_QUYDOI']}
                                                            </span>
                                                        )}
                                                    </div>
                                                    {entry['HESO_QUYDOI'] && (
                                                        <div className="text-xs text-gray-600">
                                                            <span className="font-medium">Hệ số:</span> {entry['HESO_QUYDOI']}
                                                        </div>
                                                    )}
                                                    {entry['KHOILUONG'] && (
                                                        <div className="text-xs text-gray-600 flex items-center">
                                                            <Weight className="w-3 h-3 mr-1 text-gray-400" />
                                                            {entry['KHOILUONG']} kg
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    <div className="text-sm font-semibold text-green-600 flex items-center">
                                                        <DollarSign className="w-4 h-4 mr-1" />
                                                        {formatCurrency(entry['DONGIA_NHAP'])}
                                                    </div>
                                                    {entry['DONGIA_QUYDOI'] && (
                                                        <div className="text-xs text-gray-600">
                                                            Quy đổi: {formatCurrency(entry['DONGIA_QUYDOI'])}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-medium text-gray-900 flex items-center">
                                                        <Building className="w-4 h-4 mr-1 text-blue-600" />
                                                        {entry['NCC']}
                                                    </div>
                                                    {entry['MANCC'] && (
                                                        <div className="text-xs text-gray-500 font-mono">
                                                            Mã: {entry['MANCC']}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-center space-x-1">
                                                    <button
                                                        onClick={() => handleViewEntryDetail(entry['STT'])}
                                                        className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(entry)}
                                                                className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(entry)}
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
                                        <td colSpan="7" className="px-6 py-12 text-center">
                                            <div className="flex flex-col items-center justify-center space-y-3">
                                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                                                    <DollarSign className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Không tìm thấy giá nhập nào phù hợp</p>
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
                                {paginatedItems.map((entry, index) => (
                                    <div
                                        key={index}
                                        className="p-4 hover:bg-blue-50 cursor-pointer transition-colors"
                                        onClick={e => {
                                            if (!e.target.closest('.action-btn')) {
                                                handleViewEntryDetail(entry['STT']);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold">
                                                        {entry['STT']}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-semibold text-gray-900 mb-1 truncate">
                                                            {entry['TENHANGHOA']}
                                                        </h3>
                                                        <div className="text-xs text-gray-500 font-mono">
                                                            {entry['MAHANGHOA']}
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-2 mb-3">
                                                    <div className="text-xs text-gray-600">
                                                        <Calendar className="w-3 h-3 inline mr-1" />
                                                        {formatDate(entry['NGAYKHAIGIA'])}
                                                    </div>
                                                    <div className="text-xs text-gray-600">
                                                        <Building className="w-3 h-3 inline mr-1" />
                                                        {entry['NCC']}
                                                    </div>
                                                </div>

                                                <div className="space-y-1 text-xs text-gray-600">
                                                    <div className="font-semibold text-green-600 text-sm">
                                                        {formatCurrency(entry['DONGIA_NHAP'])}
                                                    </div>
                                                    <div>ĐV nhập: {entry['DONVINHAP']}</div>
                                                    {entry['DVT_QUYDOI'] && (
                                                        <div>ĐV quy đổi: {entry['DVT_QUYDOI']}</div>
                                                    )}
                                                    {entry['QUYCACH'] && (
                                                        <div>Quy cách: {entry['QUYCACH']}</div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="ml-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                                <div className="flex flex-col space-y-1">
                                                    <button
                                                        onClick={() => handleViewEntryDetail(entry['STT'])}
                                                        className="action-btn p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(entry)}
                                                                className="action-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(entry)}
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
                                    <DollarSign className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Không tìm thấy giá nhập nào.</p>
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

            {/* Enhanced Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-4 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                        <div className="inline-block w-full max-w-5xl mx-auto bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-4 sm:px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <DollarSign className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-base sm:text-lg font-semibold text-white">
                                                {isEditMode ? 'Cập nhật giá nhập' : 'Thêm giá nhập mới'}
                                            </h3>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleCloseModal}
                                        className="bg-white/10 hover:bg-white/20 text-white p-1.5 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body */}
                            <div className="px-4 sm:px-6 py-4 sm:py-6 max-h-[75vh] overflow-y-auto">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    {/* Cột trái - Thông tin cơ bản */}
                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Package className="h-5 w-5 mr-2 text-blue-600" />
                                                Thông tin cơ bản
                                            </h4>

                                            <div className="space-y-4">
                                                {/* STT và Ngày khai giá - cùng hàng */}
                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            <Calendar className="w-4 h-4 inline mr-1" />
                                                            Ngày khai giá <span className="text-red-500">*</span>
                                                        </label>
                                                        <input
                                                            type="date"
                                                            value={currentEntry['NGAYKHAIGIA']}
                                                            onChange={(e) => handleInputChange('NGAYKHAIGIA', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            required
                                                        />
                                                    </div>

                                                    {/* Mã hàng hóa - Auto filled */}
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            <Hash className="w-4 h-4 inline mr-1" />
                                                            Mã hàng hóa <span className="text-red-500">*</span>
                                                        </label>
                                                        <div className="relative">
                                                            <input
                                                                type="text"
                                                                value={currentEntry['MAHANGHOA']}
                                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                                                                required
                                                                readOnly
                                                            />
                                                            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Tên hàng hóa - Dropdown with search */}
                                                <div className="relative" ref={productDropdownRef}>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <Package className="w-4 h-4 inline mr-1" />
                                                        Tên hàng hóa <span className="text-red-500">*</span>
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={productSearchTerm}
                                                            onChange={(e) => {
                                                                setProductSearchTerm(e.target.value);
                                                                setShowProductDropdown(true);
                                                            }}
                                                            onFocus={() => setShowProductDropdown(true)}
                                                            className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            placeholder="Tìm kiếm tên hàng hóa..."
                                                            required
                                                        />
                                                        <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />

                                                        {showProductDropdown && (
                                                            <div className="absolute z-[60] w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                                                {filteredProducts.length > 0 ? (
                                                                    filteredProducts.map((product, index) => (
                                                                        <div
                                                                            key={index}
                                                                            onClick={() => handleProductSelect(product)}
                                                                            className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                                                                        >
                                                                            <div className="font-medium text-gray-900 text-sm">
                                                                                {product['TENHANGHOA_VT']}
                                                                            </div>
                                                                            <div className="text-xs text-gray-500 font-mono mt-1">
                                                                                Mã: {product['MANOIBO']}
                                                                            </div>
                                                                            {product['QUYCACH'] && (
                                                                                <div className="text-xs text-gray-400 mt-1">
                                                                                    Quy cách: {product['QUYCACH']}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    ))
                                                                ) : (
                                                                    <div className="px-4 py-3 text-gray-500 text-center text-sm">
                                                                        Không tìm thấy hàng hóa
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Quy cách */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <Layers className="w-4 h-4 inline mr-1" />
                                                        Quy cách
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentEntry['QUYCACH']}
                                                        onChange={(e) => handleInputChange('QUYCACH', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        placeholder="Nhập quy cách đóng gói..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Đơn vị */}
                                        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Scale className="h-5 w-5 mr-2 text-green-600" />
                                                Đơn vị & Quy đổi
                                            </h4>

                                            {/* Đơn vị nhập và ĐVT quy đổi - cùng một hàng */}
                                            <div className="grid grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Đơn vị nhập <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        value={currentEntry['DONVINHAP']}
                                                        onChange={(e) => handleInputChange('DONVINHAP', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        required
                                                    >
                                                        <option value="">Chọn ĐV nhập</option>
                                                        {getDonViOptions().map((unit, index) => (
                                                            <option key={index} value={unit}>{unit}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        ĐVT quy đổi
                                                    </label>
                                                    <div className="relative">
                                                        <input
                                                            type="text"
                                                            value={currentEntry['DVT_QUYDOI']}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                                                            readOnly
                                                        />
                                                        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                            <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Khối lượng và Hệ số quy đổi - cùng một hàng */}
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <Weight className="w-4 h-4 inline mr-1" />
                                                        Khối lượng
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={currentEntry['KHOILUONG']}
                                                        onChange={(e) => handleInputChange('KHOILUONG', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        min="0"
                                                        step="1"
                                                        placeholder="0"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <Hash className="w-4 h-4 inline mr-1" />
                                                        Hệ số quy đổi
                                                    </label>
                                                    <input
                                                        type="number"
                                                        value={currentEntry['HESO_QUYDOI']}
                                                        onChange={(e) => handleInputChange('HESO_QUYDOI', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        min="0"
                                                        step="1"
                                                        placeholder="10"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Đơn vị & Giá cả */}
                                    <div className="space-y-6">


                                        {/* Giá cả */}
                                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-xl p-4 border border-yellow-100">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <DollarSign className="h-5 w-5 mr-2 text-yellow-600" />
                                                Thông tin giá
                                            </h4>

                                            {/* Đơn giá nhập */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Đơn giá nhập (VNĐ) <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="number"
                                                        value={currentEntry['DONGIA_NHAP']}
                                                        onChange={(e) => handleInputChange('DONGIA_NHAP', e.target.value)}
                                                        className="w-full px-3 py-2 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        min="0"
                                                        step="1000"
                                                        required
                                                        placeholder="0"
                                                    />
                                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-sm font-medium">
                                                        ₫
                                                    </div>
                                                </div>
                                                {currentEntry['DONGIA_NHAP'] && (
                                                    <div className="mt-2 p-3 bg-green-50 rounded-lg border border-green-200">
                                                        <p className="text-sm text-green-700 font-semibold flex items-center">
                                                            <DollarSign className="w-4 h-4 mr-1" />
                                                            {formatCurrency(currentEntry['DONGIA_NHAP'])}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Đơn giá quy đổi */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Đơn giá quy đổi (VNĐ)
                                                </label>
                                                {currentEntry['DONGIA_QUYDOI'] && (
                                                    <div className="mt-2 p-3 bg-blue-50 rounded-lg border border-blue-200">
                                                        <p className="text-sm text-blue-700 font-semibold flex items-center">
                                                            <DollarSign className="w-4 h-4 mr-1" />
                                                            {formatCurrency(currentEntry['DONGIA_QUYDOI'])}
                                                        </p>
                                                    </div>
                                                )}
                                                <div className="mt-2 p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                    <p className="text-xs text-slate-600 flex items-center">
                                                        {currentEntry['DONVINHAP'] && currentEntry['DVT_QUYDOI'] ? (
                                                            currentEntry['DONVINHAP'] === currentEntry['DVT_QUYDOI'] ? (
                                                                <>
                                                                    <CheckCircle className="w-3 h-3 mr-1 text-green-500" />
                                                                    Đơn vị trùng nhau = Đơn giá nhập
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <ArrowUpDown className="w-3 h-3 mr-1 text-blue-500" />
                                                                    Đơn giá nhập ÷ Hệ số quy đổi
                                                                </>
                                                            )
                                                        ) : (
                                                            <>
                                                                <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                                                                Tự động tính khi có đầy đủ thông tin
                                                            </>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Nhà cung cấp */}
                                        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Building className="h-5 w-5 mr-2 text-purple-600" />
                                                Nhà cung cấp
                                            </h4>

                                            {/* Tên nhà cung cấp - Dropdown with search */}
                                            <div className="relative mb-4" ref={supplierDropdownRef}>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <User className="w-4 h-4 inline mr-1" />
                                                    Tên nhà cung cấp
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        value={supplierSearchTerm}
                                                        onChange={(e) => {
                                                            setSupplierSearchTerm(e.target.value);
                                                            setShowSupplierDropdown(true);
                                                        }}
                                                        onFocus={() => setShowSupplierDropdown(true)}
                                                        className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        placeholder="Tìm kiếm nhà cung cấp..."
                                                    />
                                                    <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />

                                                    {showSupplierDropdown && (
                                                        <div className="absolute z-[60] w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-xl max-h-60 overflow-y-auto">
                                                            {filteredSuppliers.length > 0 ? (
                                                                filteredSuppliers.map((supplier, index) => (
                                                                    <div
                                                                        key={index}
                                                                        onClick={() => handleSupplierSelect(supplier)}
                                                                        className="px-4 py-3 hover:bg-blue-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
                                                                    >
                                                                        <div className="font-medium text-gray-900 text-sm">
                                                                            {supplier['TENKHACHHANG']}
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 font-mono mt-1">
                                                                            Mã: {supplier['MAKH_NCC']}
                                                                        </div>
                                                                        {supplier['DIACHI'] && (
                                                                            <div className="text-xs text-gray-400 mt-1 truncate">
                                                                                <MapPin className="w-3 h-3 inline mr-1" />
                                                                                {supplier['DIACHI']}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <div className="px-4 py-3 text-gray-500 text-center text-sm">
                                                                    Không tìm thấy nhà cung cấp
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Mã NCC - Auto filled */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <Hash className="w-4 h-4 inline mr-1" />
                                                    Mã nhà cung cấp
                                                </label>
                                                <div className="relative">
                                                    <input
                                                        type="text"
                                                        value={currentEntry['MANCC']}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600 cursor-not-allowed"
                                                        readOnly
                                                    />
                                                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                                        <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Ghi chú */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <FileText className="w-4 h-4 inline mr-1" />
                                                    Ghi chú
                                                </label>
                                                <textarea
                                                    value={currentEntry['GHICHU']}
                                                    onChange={(e) => handleInputChange('GHICHU', e.target.value)}
                                                    rows="3"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all resize-none"
                                                    placeholder="Ghi chú về giá nhập, điều kiện thanh toán, chất lượng hàng hóa..."
                                                />
                                                <div className="mt-2 text-xs text-gray-500 flex items-center justify-between">
                                                    <span className="flex items-center">
                                                        <ExternalLink className="w-3 h-3 mr-1" />
                                                        Thông tin bổ sung
                                                    </span>
                                                    <span>{currentEntry['GHICHU']?.length || 0}/500</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="bg-gradient-to-r from-gray-50 to-gray-100 px-4 sm:px-6 py-4 border-t border-gray-200">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">

                                    {/* Buttons */}
                                    <div className="flex space-x-3">
                                        <button
                                            onClick={handleCloseModal}
                                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium flex items-center space-x-2"
                                        >
                                            <X className="w-4 h-4" />
                                            <span>Hủy</span>
                                        </button>
                                        <button
                                            onClick={handleSaveEntry}
                                            disabled={isSubmitting}
                                            className={`px-8 py-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white rounded-lg font-medium transition-all duration-200 flex items-center justify-center space-x-2 shadow-lg transform hover:scale-105 ${isSubmitting ? 'opacity-50 cursor-not-allowed scale-100' : ''
                                                }`}
                                        >
                                            {isSubmitting ? (
                                                <>
                                                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    <span>{isEditMode ? 'Đang cập nhật...' : 'Đang lưu...'}</span>
                                                </>
                                            ) : (
                                                <>
                                                    <CheckCircle className="h-4 w-4" />
                                                    <span>{isEditMode ? 'Cập nhật' : 'Lưu thông tin'}</span>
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

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && entryToDelete && (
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
                                            Xác nhận xóa giá nhập
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa giá nhập{' '}
                                            <span className="font-semibold text-gray-900">
                                                {entryToDelete['TENHANGHOA']}
                                            </span>
                                            ? Hành động này không thể hoàn tác.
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
                                    onClick={handleDeleteEntry}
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

            {/* Detail Modal */}
            {showDetailModal && selectedEntryDetail && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-4 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                        <div className="inline-block w-full max-w-4xl mx-auto bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <DollarSign className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-white">
                                                Chi tiết giá nhập
                                            </h3>
                                            <p className="text-blue-100 text-sm">
                                                STT: {selectedEntryDetail['STT']}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedEntryDetail);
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
                            <div className="px-6 py-6 max-h-[70vh] overflow-y-auto">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Cột 1: Thông tin hàng hóa */}
                                    <div className="space-y-6">
                                        <div className="bg-gray-50 rounded-xl p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Package className="h-5 w-5 mr-2 text-blue-600" />
                                                Thông tin hàng hóa
                                            </h4>

                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Ngày khai giá</label>
                                                    <div className="flex items-center mt-1">
                                                        <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                        <p className="text-lg font-semibold text-gray-900">
                                                            {formatDate(selectedEntryDetail['NGAYKHAIGIA'])}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Mã hàng hóa</label>
                                                    <p className="text-lg font-mono bg-gray-100 px-3 py-2 rounded-lg mt-1">
                                                        {selectedEntryDetail['MAHANGHOA']}
                                                    </p>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Tên hàng hóa</label>
                                                    <p className="text-lg font-semibold text-gray-900">{selectedEntryDetail['TENHANGHOA']}</p>
                                                </div>

                                                {selectedEntryDetail['QUYCACH'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Quy cách</label>
                                                        <p className="text-gray-900">{selectedEntryDetail['QUYCACH']}</p>
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Đơn vị nhập</label>
                                                        <span className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium mt-1">
                                                            <Package className="w-3 h-3 mr-1" />
                                                            {selectedEntryDetail['DONVINHAP']}
                                                        </span>
                                                    </div>
                                                    {selectedEntryDetail['DVT_QUYDOI'] && (
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-500">ĐVT quy đổi</label>
                                                            <span className="inline-flex items-center px-3 py-1 bg-green-50 text-green-700 rounded-lg text-sm font-medium mt-1">
                                                                <Scale className="w-3 h-3 mr-1" />
                                                                {selectedEntryDetail['DVT_QUYDOI']}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {(selectedEntryDetail['KHOILUONG'] || selectedEntryDetail['HESO_QUYDOI']) && (
                                                    <div className="grid grid-cols-2 gap-4">
                                                        {selectedEntryDetail['KHOILUONG'] && (
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-500">Khối lượng</label>
                                                                <div className="flex items-center mt-1">
                                                                    <Weight className="w-4 h-4 mr-2 text-gray-400" />
                                                                    <span className="font-semibold">{selectedEntryDetail['KHOILUONG']} kg</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                        {selectedEntryDetail['HESO_QUYDOI'] && (
                                                            <div>
                                                                <label className="block text-sm font-medium text-gray-500">Hệ số quy đổi</label>
                                                                <div className="flex items-center mt-1">
                                                                    <Hash className="w-4 h-4 mr-2 text-gray-400" />
                                                                    <span className="font-semibold">{selectedEntryDetail['HESO_QUYDOI']}</span>
                                                                </div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột 2: Giá cả và nhà cung cấp */}
                                    <div className="space-y-6">
                                        <div className="bg-gray-50 rounded-xl p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                                                Thông tin giá
                                            </h4>

                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Đơn giá nhập</label>
                                                    <p className="text-2xl font-bold text-green-600">
                                                        {formatCurrency(selectedEntryDetail['DONGIA_NHAP'])}
                                                    </p>
                                                </div>

                                                {selectedEntryDetail['DONGIA_QUYDOI'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Đơn giá quy đổi</label>
                                                        <p className="text-xl font-semibold text-blue-600">
                                                            {formatCurrency(selectedEntryDetail['DONGIA_QUYDOI'])}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="bg-gray-50 rounded-xl p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Building className="h-5 w-5 mr-2 text-purple-600" />
                                                Nhà cung cấp
                                            </h4>

                                            <div className="space-y-4">
                                                {selectedEntryDetail['MANCC'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Mã nhà cung cấp</label>
                                                        <p className="text-lg font-mono bg-gray-100 px-3 py-2 rounded-lg mt-1">
                                                            {selectedEntryDetail['MANCC']}
                                                        </p>
                                                    </div>
                                                )}

                                                {selectedEntryDetail['NCC'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Tên nhà cung cấp</label>
                                                        <p className="text-lg font-semibold text-gray-900">
                                                            {selectedEntryDetail['NCC']}
                                                        </p>
                                                    </div>
                                                )}

                                                {selectedEntryDetail['GHICHU'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500">Ghi chú</label>
                                                        <div className="bg-white rounded-lg p-3 border-l-4 border-blue-500 mt-1">
                                                            <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                                                                {selectedEntryDetail['GHICHU']}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-6 py-4 flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                                <div className="flex space-x-3">
                                    {(isAdmin || isManager) && (
                                        <button
                                            onClick={() => {
                                                handleCloseDetailModal();
                                                handleOpenModal(selectedEntryDetail);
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
            )}

            {/* Click outside handler for dropdowns */}
            {(showProductDropdown || showSupplierDropdown) && (
                <div
                    className="fixed inset-0 z-40"
                    onClick={() => {
                        setShowProductDropdown(false);
                        setShowSupplierDropdown(false);
                    }}
                ></div>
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

export default GiaNhap;