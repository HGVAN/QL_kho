import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    Box, ShoppingCart, Layers, Mail, Phone, MapPin, Calendar,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye,
    DollarSign, Warehouse, AlertTriangle, TrendingUp, Image,
    Ruler, Weight, Tag, FileText, Upload, Camera, ChevronRight,
    ChevronUp, User
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const DanhMucHangHoa = () => {
    // State Management
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [tonKhoData, setTonKhoData] = useState([]); // Thêm state cho TON_KHO
    // Thêm state cho các bảng phụ
    const [phannhomData, setPhannhomData] = useState([]);
    const [dvtData, setDvtData] = useState([]);

    const [currentProduct, setCurrentProduct] = useState({
        'STT': '',
        'MANOIBO': '',
        'MAGUI_KHACHHANG': '',
        'TENHANGHOA_VT': '',
        'QUYCACH': '',
        'DAI_L': '',
        'RONG_W': '',
        'DAY_T': '',
        'CHATLIEU_KHAC': '',
        'PHANLOAI': '',
        'PHANNHOM': '',
        'THONGTINBOSUNG': '',
        'DONVITINH': '',
        'GIANHAP': '',
        'LICHSU_GIANHAP': '',
        'GIANHAP_TOTNHAT': '',
        'NCC_GIATOT': '',
        'BARCODE': '',
        'HINHANH': '',
        'TON': '',
        'VITRI_LUU': '',
        'TON_TOITHIEU': '',
        'TON_TOIDA': ''
    });

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [productToDelete, setProductToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterGroup, setFilterGroup] = useState('TẤT CẢ');
    const [filterCategory, setFilterCategory] = useState('TẤT CẢ');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedProductDetail, setSelectedProductDetail] = useState(null);

    // State cho group view
    const [groupView, setGroupView] = useState(true);
    const [collapsedGroups, setCollapsedGroups] = useState(new Set());

    // Image upload states
    const [selectedImage, setSelectedImage] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const dropZoneRef = useRef(null);

    const tableRef = useRef(null);

    // Helper functions cho tồn kho
    const getTotalStock = (manoibo) => {
        return tonKhoData
            .filter(item => item['MANOIBO'] === manoibo)
            .reduce((total, item) => total + parseInt(item['TON'] || 0), 0);
    };

    const getStockByWarehouse = (manoibo) => {
        return tonKhoData
            .filter(item => item['MANOIBO'] === manoibo && parseInt(item['TON'] || 0) > 0)
            .map(item => ({
                makho: item['MAKHO'],
                tenkho: item['TENKHO'],
                ton: parseInt(item['TON'] || 0),
                vitri: item['VITRI_LUU'] || ''
            }));
    };

    const getAllStockByWarehouse = (manoibo) => {
        return tonKhoData
            .filter(item => item['MANOIBO'] === manoibo)
            .map(item => ({
                makho: item['MAKHO'],
                tenkho: item['TENKHO'],
                ton: parseInt(item['TON'] || 0),
                vitri: item['VITRI_LUU'] || '',
                tonToiThieu: parseInt(item['TON_TOITHIEU'] || 0),
                tonToiDa: parseInt(item['TON_TOIDA'] || 0)
            }));
    };

    const getOverallStockStatus = (manoibo) => {
        const totalStock = getTotalStock(manoibo);

        // Tính tổng tồn tối thiểu từ tất cả kho
        const totalMinStock = tonKhoData
            .filter(item => item['MANOIBO'] === manoibo)
            .reduce((total, item) => total + parseInt(item['TON_TOITHIEU'] || 0), 0);

        if (totalStock <= 0) return { status: 'empty', color: 'bg-red-50 text-red-700 border border-red-200', text: 'Hết hàng' };
        if (totalStock <= totalMinStock) return { status: 'low', color: 'bg-yellow-50 text-yellow-700 border border-yellow-200', text: 'Sắp hết' };
        return { status: 'good', color: 'bg-green-50 text-green-700 border border-green-200', text: 'Còn hàng' };
    };

    // Component hiển thị thông tin tồn kho chi tiết
    const StockInfoCell = ({ product }) => {
        const totalStock = getTotalStock(product['MANOIBO']);
        const stockList = getStockByWarehouse(product['MANOIBO']);
        const stockStatus = getOverallStockStatus(product['MANOIBO']);

        return (
            <div className="space-y-2">
                {/* Giá nhập */}
                {product['GIANHAP'] && (
                    <div className="text-sm font-semibold text-gray-900 flex items-center">
                        <DollarSign className="w-4 h-4 mr-1 text-green-600" />
                        {formatCurrency(product['GIANHAP'])}
                    </div>
                )}

                {/* Tổng tồn kho */}
                <div className="flex items-center space-x-2">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${stockStatus.color}`}>
                        {stockStatus.text}
                    </span>
                    <span className="text-sm font-mono font-bold text-gray-900">
                        Tổng: {totalStock}
                    </span>
                </div>

                {/* Chi tiết theo kho */}
                {stockList.length > 0 && (
                    <div className="space-y-1">
                        {stockList.slice(0, 2).map((stock, index) => (
                            <div key={index} className="text-xs text-gray-600 bg-gray-50 rounded px-2 py-1">
                                <div className="flex justify-between items-center">
                                    <span className="font-medium">{stock.tenkho}</span>
                                    <span className="font-mono font-bold">{stock.ton}</span>
                                </div>
                                {stock.vitri && (
                                    <div className="text-gray-500 flex items-center mt-1">
                                        <MapPin className="w-3 h-3 mr-1" />
                                        {stock.vitri}
                                    </div>
                                )}
                            </div>
                        ))}

                        {stockList.length > 2 && (
                            <div className="text-xs text-blue-600 cursor-pointer hover:text-blue-800"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    handleViewProductDetail(product['MANOIBO']);
                                }}>
                                +{stockList.length - 2} kho khác...
                            </div>
                        )}
                    </div>
                )}

                {/* Nhà cung cấp giá tốt */}
                {product['NCC_GIATOT'] && (
                    <div className="text-xs text-gray-600">
                        NCC tốt: {product['NCC_GIATOT']}
                    </div>
                )}
            </div>
        );
    };

    // Thêm hàm fetch dữ liệu cho TON_KHO
    const fetchTonKhoData = async () => {
        try {
            const response = await authUtils.apiRequest('TON_KHO', 'Find', {});
            setTonKhoData(response || []);
        } catch (error) {
            console.error('Error fetching ton kho data:', error);
            toast.error('Lỗi khi tải danh sách tồn kho');
        }
    };

    // Thêm hàm fetch dữ liệu cho các bảng phụ
    const fetchPhannhomData = async () => {
        try {
            const response = await authUtils.apiRequest('PHANNHOM_HH', 'Find', {});
            setPhannhomData(response || []);
        } catch (error) {
            console.error('Error fetching phannhom data:', error);
            toast.error('Lỗi khi tải danh sách phân nhóm');
        }
    };

    const fetchDvtData = async () => {
        try {
            const response = await authUtils.apiRequest('DVT', 'Find', {});
            setDvtData(response || []);
        } catch (error) {
            console.error('Error fetching DVT data:', error);
            toast.error('Lỗi khi tải danh sách đơn vị tính');
        }
    };

    // Hàm tạo barcode URL
    const generateBarcodeURL = (text) => {
        const encodedText = encodeURIComponent(text);
        return `https://barcode.tec-it.com/barcode.ashx?data=${encodedText}&code=Code128&multiplebarcodes=false&translate-esc=false&unit=Fit&dpi=96&imagetype=Gif&rotation=0&color=%23000000&bgcolor=%23ffffff&qunit=Mm&quiet=0`;
    };

    // Hàm tạo mã sản phẩm theo phân loại
    const generateProductCodeByPhanloai = (phanloai, keepOldNumber = false, oldCode = '') => {
        if (!phanloai) return '';

        if (keepOldNumber && oldCode) {
            const parts = oldCode.split('-');
            if (parts.length === 2) {
                const oldNumber = parts[1];
                return `${phanloai}-${oldNumber}`;
            }
        }

        const samePhanloaiProducts = products.filter(p =>
            p['MANOIBO'] && p['MANOIBO'].startsWith(phanloai + '-')
        );

        let maxSeq = 0;
        const pattern = new RegExp(`^${phanloai}-(\\d{4})$`);

        samePhanloaiProducts.forEach(prod => {
            const code = prod['MANOIBO'] || '';
            const match = code.match(pattern);
            if (match) {
                const seq = parseInt(match[1], 10);
                if (seq > maxSeq) maxSeq = seq;
            }
        });

        const newSeq = (maxSeq + 1).toString().padStart(4, '0');
        return `${phanloai}-${newSeq}`;
    };

    // Hàm xử lý khi chọn phân nhóm
    const handlePhannhomChange = (selectedPhannhom) => {
        const phannhomInfo = phannhomData.find(item => item['PHANNHOM_SANPHAM'] === selectedPhannhom);

        if (phannhomInfo) {
            let updateData = {
                'PHANNHOM': selectedPhannhom,
                'PHANLOAI': phannhomInfo['PHANNHOMTINHGIA_KHO']
            };

            if (!isEditMode) {
                const newMaNoiBo = generateProductCodeByPhanloai(phannhomInfo['PHANNHOMTINHGIA_KHO'], false);
                updateData['MANOIBO'] = newMaNoiBo;
                const barcodeURL = generateBarcodeURL(newMaNoiBo);
                updateData['BARCODE'] = barcodeURL;
            } else {
                const oldMaNoiBo = currentProduct['MANOIBO'];
                const newMaNoiBo = generateProductCodeByPhanloai(
                    phannhomInfo['PHANNHOMTINHGIA_KHO'],
                    true,
                    oldMaNoiBo
                );
                updateData['MANOIBO'] = newMaNoiBo;
                const barcodeURL = generateBarcodeURL(newMaNoiBo);
                updateData['BARCODE'] = barcodeURL;
            }

            const newTenHangHoa = selectedPhannhom + (currentProduct['THONGTINBOSUNG'] ? ' ' + currentProduct['THONGTINBOSUNG'] : '');
            updateData['TENHANGHOA_VT'] = newTenHangHoa;

            const newMaGuiKhachHang = phannhomInfo['MAPHANNHOM'] + (currentProduct['THONGTINBOSUNG'] ? '-' + currentProduct['THONGTINBOSUNG'] : '');
            updateData['MAGUI_KHACHHANG'] = newMaGuiKhachHang;

            setCurrentProduct(prev => ({
                ...prev,
                ...updateData
            }));
        }
    };

    // Hàm xử lý khi thay đổi thông tin bổ sung
    const handleThongTinBoSungChange = (value) => {
        const phannhomInfo = phannhomData.find(item => item['PHANNHOM_SANPHAM'] === currentProduct['PHANNHOM']);

        if (phannhomInfo) {
            const newTenHangHoa = currentProduct['PHANNHOM'] + (value ? ' ' + value : '');
            const newMaGuiKhachHang = phannhomInfo['MAPHANNHOM'] + (value ? '-' + value : '');

            setCurrentProduct(prev => ({
                ...prev,
                'THONGTINBOSUNG': value,
                'TENHANGHOA_VT': newTenHangHoa,
                'MAGUI_KHACHHANG': newMaGuiKhachHang
            }));
        } else {
            setCurrentProduct(prev => ({
                ...prev,
                'THONGTINBOSUNG': value
            }));
        }
    };

    // Image upload handlers
    const handleImageUpload = async (file) => {
        if (!file) return;

        try {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);

            const toastId = toast.loading("Đang tải ảnh lên...");

            const result = await authUtils.uploadImage(file);

            if (result && result.success && result.url) {
                handleInputChange('HINHANH', result.url);
                setSelectedImage(result.url);
                toast.update(toastId, {
                    render: "Tải ảnh thành công",
                    type: "success",
                    isLoading: false,
                    autoClose: 2000
                });
            } else {
                throw new Error("Không thể lấy URL ảnh");
            }
        } catch (error) {
            console.error('Error uploading image:', error);
            toast.error('Lỗi khi tải ảnh: ' + error.message);
            setSelectedImage(null);
        }
    };

    // Drag and drop handlers
    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];

            const validation = authUtils.validateImage(file);

            if (!validation.isValid) {
                toast.error(validation.errors.join('\n'));
                return;
            }

            setCurrentProduct(prev => ({
                ...prev,
                'FILE_IMAGE': file
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);

            if (authUtils.shouldUploadImmediately) {
                handleImageUpload(file);
            }
        }
    };

    const handleImageChange = (event) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];

            const validation = authUtils.validateImage(file);

            if (!validation.isValid) {
                toast.error(validation.errors.join('\n'));
                return;
            }

            setCurrentProduct(prev => ({
                ...prev,
                'FILE_IMAGE': file
            }));

            const reader = new FileReader();
            reader.onloadend = () => {
                setSelectedImage(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };

    // Hàm xử lý toggle group
    const toggleGroup = (groupName) => {
        const newCollapsedGroups = new Set(collapsedGroups);
        if (newCollapsedGroups.has(groupName)) {
            newCollapsedGroups.delete(groupName);
        } else {
            newCollapsedGroups.add(groupName);
        }
        setCollapsedGroups(newCollapsedGroups);
    };

    // Cập nhật hàm handleViewProductDetail
    const handleViewProductDetail = (productId) => {
        const product = products.find(p => p['MANOIBO'] === productId);
        if (product) {
            setSelectedProductDetail(product);
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin sản phẩm');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedProductDetail(null);
    };

    // Fetch data
    const fetchProducts = async () => {
        try {
            const response = await authUtils.apiRequest('DMHH', 'Find', {});
            setProducts(response || []);
        } catch (error) {
            console.error('Error fetching product list:', error);
            toast.error('Lỗi khi tải danh sách hàng hóa');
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
        fetchProducts();
        fetchPhannhomData();
        fetchDvtData();
        fetchTonKhoData(); // Thêm dòng này
    }, []);

    // Modal handlers
    const handleOpenModal = (product = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (product) {
            setIsEditMode(true);
            setCurrentProduct({
                'STT': product['STT'] || '',
                'MANOIBO': product['MANOIBO'] || '',
                'MAGUI_KHACHHANG': product['MAGUI_KHACHHANG'] || '',
                'TENHANGHOA_VT': product['TENHANGHOA_VT'] || '',
                'QUYCACH': product['QUYCACH'] || '',
                'DAI_L': product['DAI_L'] || '',
                'RONG_W': product['RONG_W'] || '',
                'DAY_T': product['DAY_T'] || '',
                'CHATLIEU_KHAC': product['CHATLIEU_KHAC'] || '',
                'PHANLOAI': product['PHANLOAI'] || '',
                'PHANNHOM': product['PHANNHOM'] || '',
                'THONGTINBOSUNG': product['THONGTINBOSUNG'] || '',
                'DONVITINH': product['DONVITINH'] || '',
                'GIANHAP': product['GIANHAP'] || '',
                'LICHSU_GIANHAP': product['LICHSU_GIANHAP'] || '',
                'GIANHAP_TOTNHAT': product['GIANHAP_TOTNHAT'] || '',
                'NCC_GIATOT': product['NCC_GIATOT'] || '',
                'BARCODE': product['BARCODE'] || '',
                'HINHANH': product['HINHANH'] || '',
                'TON': product['TON'] || '',
                'VITRI_LUU': product['VITRI_LUU'] || '',
                'TON_TOITHIEU': product['TON_TOITHIEU'] || '',
                'TON_TOIDA': product['TON_TOIDA'] || ''
            });
            setSelectedImage(product['HINHANH'] || null);
        } else {
            setIsEditMode(false);
            setCurrentProduct({
                'STT': generateSTT(),
                'MANOIBO': '',
                'MAGUI_KHACHHANG': '',
                'TENHANGHOA_VT': '',
                'QUYCACH': '',
                'DAI_L': '',
                'RONG_W': '',
                'DAY_T': '',
                'CHATLIEU_KHAC': '',
                'PHANLOAI': '',
                'PHANNHOM': '',
                'THONGTINBOSUNG': '',
                'DONVITINH': '',
                'GIANHAP': '',
                'LICHSU_GIANHAP': '',
                'GIANHAP_TOTNHAT': '',
                'NCC_GIATOT': '',
                'BARCODE': '',
                'HINHANH': '',
                'TON': '0',
                'VITRI_LUU': '',
                'TON_TOITHIEU': '0',
                'TON_TOIDA': '1000'
            });
            setSelectedImage(null);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setSelectedImage(null);
    };

    // Generate product code
    const generateSTT = () => {
        return products.length + 1;
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        if (field === 'PHANNHOM') {
            handlePhannhomChange(value);
        } else if (field === 'THONGTINBOSUNG') {
            handleThongTinBoSungChange(value);
        } else {
            setCurrentProduct(prev => ({
                ...prev,
                [field]: value
            }));
        }
    };

    const validateProduct = (product) => {
        const errors = [];
        if (!product['MANOIBO']) errors.push('Mã nội bộ không được để trống');
        if (!product['TENHANGHOA_VT']) errors.push('Tên hàng hóa không được để trống');
        if (!product['PHANNHOM']) errors.push('Phân nhóm không được để trống');
        if (!product['DONVITINH']) errors.push('Đơn vị tính không được để trống');

        if (product['GIANHAP'] && isNaN(parseFloat(product['GIANHAP']))) {
            errors.push('Giá nhập phải là số hợp lệ');
        }

        if (product['TON'] && isNaN(parseInt(product['TON']))) {
            errors.push('Tồn kho phải là số nguyên hợp lệ');
        }

        return errors;
    };

    // Save product
    const handleSaveProduct = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateProduct(currentProduct);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            let productToSave = { ...currentProduct };

            // Handle image upload
            if (productToSave['FILE_IMAGE']) {
                try {
                    const uploadResult = await authUtils.uploadImage(productToSave['FILE_IMAGE']);
                    if (uploadResult && uploadResult.success && uploadResult.url) {
                        productToSave['HINHANH'] = uploadResult.url;
                    } else {
                        throw new Error("Không thể lấy URL ảnh");
                    }
                } catch (error) {
                    toast.error('Lỗi khi tải ảnh: ' + error.message);
                    setIsSubmitting(false);
                    return;
                }
            }

            delete productToSave['FILE_IMAGE'];

            if (isEditMode) {
                await authUtils.apiRequest('DMHH', 'Edit', {
                    "Rows": [productToSave]
                });
                toast.success('Cập nhật thông tin sản phẩm thành công!');
            } else {
                await authUtils.apiRequest('DMHH', 'Add', {
                    "Rows": [productToSave]
                });
                toast.success('Thêm sản phẩm mới thành công!');
            }

            await fetchProducts();
            await fetchTonKhoData(); // Refresh ton kho data
            handleCloseModal();
        } catch (error) {
            console.error('Error saving product:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin sản phẩm'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (product) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa sản phẩm!');
            return;
        }

        setProductToDelete(product);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setProductToDelete(null);
    };

    const handleDeleteProduct = async () => {
        if (!productToDelete) return;

        try {
            setIsDeleting(true);
            await authUtils.apiRequest('DMHH', 'Delete', {
                "Rows": [{ "STT": productToDelete['STT'] }]
            });
            toast.success('Xóa sản phẩm thành công!');
            await fetchProducts();
            await fetchTonKhoData(); // Refresh ton kho data
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting product:', error);
            toast.error('Có lỗi xảy ra khi xóa sản phẩm');
        } finally {
            setIsDeleting(false);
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
        const sortableItems = [...products];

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
    }, [products, sortConfig]);

    // Get unique groups and categories for filtering
    const groups = ['TẤT CẢ', ...new Set(products.map(p => p['PHANNHOM']).filter(Boolean))];
    const categories = ['TẤT CẢ', ...new Set(products.map(p => p['PHANLOAI']).filter(Boolean))];

    // Filtering - cập nhật logic filtering
    const filteredItems = getSortedItems().filter(product => {
        const matchesSearch =
            (product['TENHANGHOA_VT']?.toLowerCase().includes(search.toLowerCase()) ||
                product['MANOIBO']?.toLowerCase().includes(search.toLowerCase()) ||
                product['MAGUI_KHACHHANG']?.toLowerCase().includes(search.toLowerCase()) ||
                product['QUYCACH']?.toLowerCase().includes(search.toLowerCase()) ||
                product['CHATLIEU_KHAC']?.toLowerCase().includes(search.toLowerCase()));

        const matchesGroup = filterGroup === 'TẤT CẢ' || product['PHANNHOM'] === filterGroup;
        const matchesCategory = filterCategory === 'TẤT CẢ' || product['PHANLOAI'] === filterCategory;

        const matchesTab = (() => {
            const totalStock = getTotalStock(product['MANOIBO']);
            const stockStatus = getOverallStockStatus(product['MANOIBO']);

            switch (mainTab) {
                case 'all':
                    return true;
                case 'instock':
                    return totalStock > 0;
                case 'lowstock':
                    return stockStatus.status === 'low';
                case 'outofstock':
                    return totalStock === 0;
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesGroup && matchesCategory && matchesTab;
    });

    // Nhóm sản phẩm theo phân nhóm
    const groupedItems = filteredItems.reduce((groups, product) => {
        const group = product['PHANNHOM'] || 'Chưa phân nhóm';
        if (!groups[group]) {
            groups[group] = [];
        }
        groups[group].push(product);
        return groups;
    }, {});

    // Pagination
    const itemsToDisplay = groupView ? filteredItems : filteredItems.slice((currentPage - 1) * rowsPerPage, currentPage * rowsPerPage);
    const totalPages = groupView ? 1 : Math.ceil(filteredItems.length / rowsPerPage);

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

    // Hàm render hình ảnh sản phẩm
    const renderProductImage = (product) => {
        if (product['HINHANH']) {
            return (
                <img
                    src={product['HINHANH']}
                    alt={product['TENHANGHOA_VT']}
                    className="w-12 h-12 rounded-lg object-cover border border-gray-200"
                    onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                    }}
                />
            );
        }
        return null;
    };

    const getDonViTinhOptions = () => {
        if (dvtData && dvtData.length > 0) {
            return dvtData.map(item => item['DONVITINH']).filter(Boolean);
        }
        return ['Cái', 'Chiếc', 'Bộ', 'Kg', 'Gram', 'Lít', 'Mét', 'M2', 'M3', 'Tấn', 'Hộp', 'Thùng', 'Gói'];
    };

    const getPhannhomOptions = () => {
        if (phannhomData && phannhomData.length > 0) {
            return phannhomData.map(item => item['PHANNHOM_SANPHAM']).filter(Boolean);
        }
        return [];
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
                                            placeholder="Tìm kiếm theo tên, mã, quy cách, chất liệu..."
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
                                    <div className="flex flex-wrap gap-2">
                                        <span className="text-sm font-medium text-gray-700">Phân loại:</span>
                                        {categories.map((category, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setFilterCategory(category)}
                                                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${filterCategory === category
                                                    ? 'bg-green-50 text-green-700 border-green-200 shadow-sm'
                                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                    }`}
                                            >
                                                {category}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Right side buttons */}
                        <div className="flex items-center space-x-2">
                            <button
                                onClick={() => setGroupView(!groupView)}
                                className={`inline-flex items-center px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium transition-colors ${groupView
                                    ? 'bg-blue-50 text-blue-700 border-blue-300'
                                    : 'text-gray-700 bg-white hover:bg-gray-50'
                                    }`}
                            >
                                <Layers className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">{groupView ? 'Nhóm' : 'Danh sách'}</span>
                            </button>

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
                {/* Statistics Cards - Cập nhật logic tính toán */}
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
                                    <Package className={`h-6 w-6 ${mainTab === 'all' ? 'text-blue-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng hàng hóa</p>
                                    <p className="text-2xl font-bold text-gray-900">{products.length}</p>
                                    <p className="text-xs text-gray-500">Toàn bộ danh mục</p>
                                </div>
                                {mainTab === 'all' && (
                                    <CheckCircle className="h-5 w-5 text-blue-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Còn hàng */}
                    <div
                        onClick={() => { setMainTab('instock'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'instock'
                            ? 'border-green-500 ring-2 ring-green-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'instock' ? 'bg-green-100' : 'bg-gray-100'}`}>
                                    <Box className={`h-6 w-6 ${mainTab === 'instock' ? 'text-green-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Còn hàng</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {products.filter(p => getTotalStock(p['MANOIBO']) > 0).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Sản phẩm có tồn</p>
                                </div>
                                {mainTab === 'instock' && (
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Sắp hết hàng */}
                    <div
                        onClick={() => { setMainTab('lowstock'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'lowstock'
                            ? 'border-yellow-500 ring-2 ring-yellow-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'lowstock' ? 'bg-yellow-100' : 'bg-gray-100'}`}>
                                    <AlertTriangle className={`h-6 w-6 ${mainTab === 'lowstock' ? 'text-yellow-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Sắp hết</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {products.filter(p => getOverallStockStatus(p['MANOIBO']).status === 'low').length}
                                    </p>
                                    <p className="text-xs text-gray-500">Cần nhập thêm</p>
                                </div>
                                {mainTab === 'lowstock' && (
                                    <CheckCircle className="h-5 w-5 text-yellow-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Hết hàng */}
                    <div
                        onClick={() => { setMainTab('outofstock'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'outofstock'
                            ? 'border-red-500 ring-2 ring-red-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'outofstock' ? 'bg-red-100' : 'bg-gray-100'}`}>
                                    <X className={`h-6 w-6 ${mainTab === 'outofstock' ? 'text-red-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Hết hàng</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {products.filter(p => getTotalStock(p['MANOIBO']) === 0).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Không còn tồn</p>
                                </div>
                                {mainTab === 'outofstock' && (
                                    <CheckCircle className="h-5 w-5 text-red-600" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    <div className="overflow-x-auto">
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
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Hình ảnh
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('MANOIBO')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Mã & Tên sản phẩm</span>
                                            {getSortIcon('MANOIBO')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thông số kỹ thuật
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('PHANNHOM')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Phân nhóm</span>
                                            {getSortIcon('PHANNHOM')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Giá & Tồn kho
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {/* Render theo group view hoặc list view */}
                                {groupView ? (
                                    // Group View
                                    Object.entries(groupedItems).map(([groupName, groupProducts]) => (
                                        <React.Fragment key={groupName}>
                                            {/* Group Header Row */}
                                            <tr className="bg-gray-50 border-t-2 border-gray-200">
                                                <td colSpan="7" className="px-6 py-3">
                                                    <div
                                                        className="flex items-center justify-between cursor-pointer hover:bg-gray-100 transition-colors rounded-lg px-2 py-1"
                                                        onClick={() => toggleGroup(groupName)}
                                                    >
                                                        <div className="flex items-center space-x-3">
                                                            <div className="flex items-center space-x-2">
                                                                {collapsedGroups.has(groupName) ? (
                                                                    <ChevronRight className="h-5 w-5 text-gray-500" />
                                                                ) : (
                                                                    <ChevronUp className="h-5 w-5 text-gray-500" />
                                                                )}
                                                                <Layers className="h-5 w-5 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-lg font-semibold text-gray-900">{groupName}</h3>
                                                                <p className="text-sm text-gray-500">{groupProducts.length} sản phẩm</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                                            <div className="flex items-center space-x-2">
                                                                <Box className="h-4 w-4" />
                                                                <span>Tồn: {groupProducts.reduce((sum, p) => sum + getTotalStock(p['MANOIBO']), 0)}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <DollarSign className="h-4 w-4" />
                                                                <span>Giá trị: {formatCurrency(groupProducts.reduce((sum, p) => sum + (getTotalStock(p['MANOIBO']) * parseFloat(p['GIANHAP'] || 0)), 0))}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* Group Products */}
                                            {!collapsedGroups.has(groupName) && groupProducts.map((product, index) => (
                                                <tr
                                                    key={`${groupName}-${index}`}
                                                    className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                                    onClick={e => {
                                                        if (!e.target.closest('.action-btn')) {
                                                            handleViewProductDetail(product['MANOIBO']);
                                                        }
                                                    }}
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold group-hover:bg-blue-200">
                                                            {product['STT']}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex-shrink-0 w-16 h-16">
                                                            {renderProductImage(product)}
                                                            <div className={`w-16 h-16 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border border-gray-300 group-hover:from-blue-100 group-hover:to-blue-200 group-hover:border-blue-300 transition-all ${product['HINHANH'] ? 'hidden' : 'flex'}`}>
                                                                <Image className="w-8 h-8 text-gray-500 group-hover:text-blue-600" />
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                                {product['TENHANGHOA_VT']}
                                                            </div>
                                                            <div className="text-xs text-gray-500 font-mono">
                                                                {product['MANOIBO']}
                                                            </div>
                                                            {product['MAGUI_KHACHHANG'] && (
                                                                <div className="text-xs text-gray-500">
                                                                    KH: {product['MAGUI_KHACHHANG']}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="space-y-1">
                                                            {product['QUYCACH'] && (
                                                                <div className="text-xs text-gray-600">
                                                                    <span className="font-medium">Quy cách:</span> {product['QUYCACH']}
                                                                </div>
                                                            )}
                                                            {(product['DAI_L'] || product['RONG_W'] || product['DAY_T']) && (
                                                                <div className="text-xs text-gray-600 flex items-center">
                                                                    <Ruler className="w-3 h-3 mr-1 text-gray-400" />
                                                                    {[product['DAI_L'], product['RONG_W'], product['DAY_T']].filter(Boolean).join(' x ')}
                                                                </div>
                                                            )}
                                                            {product['CHATLIEU_KHAC'] && (
                                                                <div className="text-xs text-gray-600">
                                                                    <span className="font-medium">Chất liệu:</span> {product['CHATLIEU_KHAC']}
                                                                </div>
                                                            )}
                                                            {product['DONVITINH'] && (
                                                                <div className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                                                                    <Weight className="w-3 h-3 mr-1" />
                                                                    {product['DONVITINH']}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="space-y-2">
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                                <Layers className="w-3 h-3 mr-1" />
                                                                {product['PHANNHOM']}
                                                            </span>
                                                            {product['PHANLOAI'] && (
                                                                <div className="text-xs text-gray-600">
                                                                    <Tag className="w-3 h-3 inline mr-1" />
                                                                    {product['PHANLOAI']}
                                                                </div>
                                                            )}
                                                            {product['VITRI_LUU'] && (
                                                                <div className="text-xs text-gray-600 flex items-center">
                                                                    <Warehouse className="w-3 h-3 mr-1 text-gray-400" />
                                                                    {product['VITRI_LUU']}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <StockInfoCell product={product} />
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                        <div className="flex justify-center space-x-1">
                                                            <button
                                                                onClick={() => handleViewProductDetail(product['MANOIBO'])}
                                                                className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                                title="Xem chi tiết"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </button>
                                                            {(isAdmin || isManager) && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleOpenModal(product)}
                                                                        className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                        title="Chỉnh sửa"
                                                                    >
                                                                        <Edit className="h-4 w-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleOpenDeleteConfirmation(product)}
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
                                            ))}
                                        </React.Fragment>
                                    ))
                                ) : (
                                    // List View
                                    itemsToDisplay.length > 0 ? (
                                        itemsToDisplay.map((product, index) => (
                                            <tr
                                                key={index}
                                                className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                                onClick={e => {
                                                    if (!e.target.closest('.action-btn')) {
                                                        handleViewProductDetail(product['MANOIBO']);
                                                    }
                                                }}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 rounded-lg text-sm font-semibold group-hover:bg-blue-200">
                                                        {product['STT']}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex-shrink-0 w-16 h-16">
                                                        {renderProductImage(product)}
                                                        <div className={`w-16 h-16 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border border-gray-300 group-hover:from-blue-100 group-hover:to-blue-200 group-hover:border-blue-300 transition-all ${product['HINHANH'] ? 'hidden' : 'flex'}`}>
                                                            <Image className="w-8 h-8 text-gray-500 group-hover:text-blue-600" />
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                            {product['TENHANGHOA_VT']}
                                                        </div>
                                                        <div className="text-xs text-gray-500 font-mono">
                                                            {product['MANOIBO']}
                                                        </div>
                                                        {product['MAGUI_KHACHHANG'] && (
                                                            <div className="text-xs text-gray-500">
                                                                KH: {product['MAGUI_KHACHHANG']}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-1">
                                                        {product['QUYCACH'] && (
                                                            <div className="text-xs text-gray-600">
                                                                <span className="font-medium">Quy cách:</span> {product['QUYCACH']}
                                                            </div>
                                                        )}
                                                        {(product['DAI_L'] || product['RONG_W'] || product['DAY_T']) && (
                                                            <div className="text-xs text-gray-600 flex items-center">
                                                                <Ruler className="w-3 h-3 mr-1 text-gray-400" />
                                                                {[product['DAI_L'], product['RONG_W'], product['DAY_T']].filter(Boolean).join(' x ')}
                                                            </div>
                                                        )}
                                                        {product['CHATLIEU_KHAC'] && (
                                                            <div className="text-xs text-gray-600">
                                                                <span className="font-medium">Chất liệu:</span> {product['CHATLIEU_KHAC']}
                                                            </div>
                                                        )}
                                                        {product['DONVITINH'] && (
                                                            <div className="inline-flex items-center px-2 py-1 bg-gray-100 rounded text-xs text-gray-700">
                                                                <Weight className="w-3 h-3 mr-1" />
                                                                {product['DONVITINH']}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-2">
                                                        {product['PHANNHOM'] && (
                                                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                                <Layers className="w-3 h-3 mr-1" />
                                                                {product['PHANNHOM']}
                                                            </span>
                                                        )}
                                                        {product['PHANLOAI'] && (
                                                            <div className="text-xs text-gray-600">
                                                                <Tag className="w-3 h-3 inline mr-1" />
                                                                {product['PHANLOAI']}
                                                            </div>
                                                        )}
                                                        {product['VITRI_LUU'] && (
                                                            <div className="text-xs text-gray-600 flex items-center">
                                                                <Warehouse className="w-3 h-3 mr-1 text-gray-400" />
                                                                {product['VITRI_LUU']}
                                                            </div>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <StockInfoCell product={product} />
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                    <div className="flex justify-center space-x-1">
                                                        <button
                                                            onClick={() => handleViewProductDetail(product['MANOIBO'])}
                                                            className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                            title="Xem chi tiết"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        {(isAdmin || isManager) && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleOpenModal(product)}
                                                                    className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                    title="Chỉnh sửa"
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleOpenDeleteConfirmation(product)}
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
                                                        <Package className="w-8 h-8 text-gray-400" />
                                                    </div>
                                                    <div className="text-gray-500">
                                                        <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                        <p className="text-sm">Không tìm thấy sản phẩm nào phù hợp</p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination - chỉ hiển thị khi không phải group view */}
                    {!groupView && filteredItems.length > 0 && (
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

            {/* Enhanced Modal - Full Height */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-6xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header - Fixed */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-5 w-5 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">
                                            {isEditMode ? 'Cập nhật sản phẩm' : 'Thêm sản phẩm mới'}
                                        </h3>
                                    </div>
                                    <button
                                        onClick={handleCloseModal}
                                        className="bg-white/10 hover:bg-white/20 text-white p-2 rounded-lg transition-colors"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body - Scrollable */}
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                                    {/* Cột trái - Hình ảnh sản phẩm */}
                                    <div className="lg:col-span-1 space-y-4">
                                        {/* Preview hình ảnh */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                                Hình ảnh sản phẩm
                                            </h4>

                                            {/* Image preview */}
                                            <div className="w-full h-48 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center mb-4">
                                                {selectedImage ? (
                                                    <img
                                                        src={selectedImage}
                                                        alt="Product preview"
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <div className="text-center">
                                                        <Image className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                        <p className="text-gray-500 text-sm">Chưa có hình ảnh</p>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Upload controls */}
                                            <div
                                                ref={dropZoneRef}
                                                onDragEnter={handleDragEnter}
                                                onDragOver={handleDragOver}
                                                onDragLeave={handleDragLeave}
                                                onDrop={handleDrop}
                                                className={`p-3 border-2 border-dashed rounded-lg flex flex-col items-center justify-center bg-gray-50 transition-all cursor-pointer hover:bg-gray-100 ${isDragging ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}`}
                                            >
                                                <Upload className="h-5 w-5 text-gray-400 mb-1" />
                                                <p className="text-sm text-gray-600 mb-1 text-center">
                                                    {isDragging ? 'Thả ảnh vào đây' : 'Kéo và thả ảnh vào đây hoặc'}
                                                </p>
                                                <label className="cursor-pointer px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition-colors shadow-sm inline-flex items-center">
                                                    <Upload className="h-4 w-4 mr-2" />
                                                    Chọn ảnh
                                                    <input
                                                        type="file"
                                                        className="hidden"
                                                        accept="image/*"
                                                        onChange={handleImageChange}
                                                    />
                                                </label>
                                                <p className="text-xs text-gray-500 mt-3 text-center">
                                                    Tối đa 2MB, định dạng JPG, PNG.
                                                </p>
                                            </div>

                                            {selectedImage && (
                                                <div className="mt-3 flex justify-end">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setSelectedImage(null);
                                                            handleInputChange('HINHANH', '');
                                                        }}
                                                        className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors shadow-sm flex items-center"
                                                    >
                                                        <X className="h-4 w-4 mr-1" />
                                                        Xóa ảnh
                                                    </button>
                                                </div>
                                            )}
                                        </div>

                                        {/* Barcode section */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4">
                                                Barcode
                                            </h4>
                                            <input
                                                type="url"
                                                value={currentProduct['BARCODE']}
                                                onChange={(e) => handleInputChange('BARCODE', e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                                placeholder="Tự động tạo"
                                                readOnly
                                            />
                                            {currentProduct['BARCODE'] && (
                                                <div className="mt-2 flex justify-center">
                                                    <img
                                                        src={currentProduct['BARCODE']}
                                                        alt="Barcode"
                                                        className="h-16 object-contain border border-gray-300 rounded"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                        }}
                                                    />
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Cột giữa - Thông tin cơ bản */}
                                    <div className="lg:col-span-1 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                                                Thông tin cơ bản
                                            </h4>

                                            {/* Phân nhóm và Thông tin bổ sung */}
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Phân nhóm <span className="text-red-500">*</span>
                                                    </label>
                                                    <select
                                                        value={currentProduct['PHANNHOM']}
                                                        onChange={(e) => handleInputChange('PHANNHOM', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        required
                                                    >
                                                        <option value="">Chọn phân nhóm</option>
                                                        {getPhannhomOptions().map((item, index) => (
                                                            <option key={index} value={item}>{item}</option>
                                                        ))}
                                                    </select>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Thông tin bổ sung
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentProduct['THONGTINBOSUNG']}
                                                        onChange={(e) => handleInputChange('THONGTINBOSUNG', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        placeholder="Thông tin bổ sung..."
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Mã nội bộ <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentProduct['MANOIBO']}
                                                        onChange={(e) => handleInputChange('MANOIBO', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                                        readOnly
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Mã gửi khách hàng
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentProduct['MAGUI_KHACHHANG']}
                                                        onChange={(e) => handleInputChange('MAGUI_KHACHHANG', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                                        readOnly
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Tên hàng hóa <span className="text-red-500">*</span>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentProduct['TENHANGHOA_VT']}
                                                        onChange={(e) => handleInputChange('TENHANGHOA_VT', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                                        readOnly
                                                    />
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Phân loại
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentProduct['PHANLOAI']}
                                                            onChange={(e) => handleInputChange('PHANLOAI', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-gray-50"
                                                            readOnly
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Đơn vị tính <span className="text-red-500">*</span>
                                                        </label>
                                                        <select
                                                            value={currentProduct['DONVITINH']}
                                                            onChange={(e) => handleInputChange('DONVITINH', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            required
                                                        >
                                                            <option value="">Chọn đơn vị tính</option>
                                                            {getDonViTinhOptions().map((unit, index) => (
                                                                <option key={index} value={unit}>{unit}</option>
                                                            ))}
                                                        </select>
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Quy cách
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentProduct['QUYCACH']}
                                                            onChange={(e) => handleInputChange('QUYCACH', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Chất liệu
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentProduct['CHATLIEU_KHAC']}
                                                            onChange={(e) => handleInputChange('CHATLIEU_KHAC', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        />
                                                    </div>
                                                </div>

                                                {/* Kích thước */}
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Kích thước (mm)
                                                    </label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <input
                                                            type="number"
                                                            value={currentProduct['DAI_L']}
                                                            onChange={(e) => handleInputChange('DAI_L', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                                            placeholder="Dài (L)"
                                                        />
                                                        <input
                                                            type="number"
                                                            value={currentProduct['RONG_W']}
                                                            onChange={(e) => handleInputChange('RONG_W', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                                            placeholder="Rộng (W)"
                                                        />
                                                        <input
                                                            type="number"
                                                            value={currentProduct['DAY_T']}
                                                            onChange={(e) => handleInputChange('DAY_T', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm"
                                                            placeholder="Dày (T)"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Giá cả và tồn kho */}
                                    <div className="lg:col-span-1 space-y-4">
                                        {/* Thông tin giá cả */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                                                Thông tin giá cả
                                            </h4>

                                            <div className="space-y-4">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Giá nhập (VNĐ)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={currentProduct['GIANHAP']}
                                                            onChange={(e) => handleInputChange('GIANHAP', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            min="0"
                                                            step="1000"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Giá nhập tốt nhất (VNĐ)
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={currentProduct['GIANHAP_TOTNHAT']}
                                                            onChange={(e) => handleInputChange('GIANHAP_TOTNHAT', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            min="0"
                                                            step="1000"
                                                        />
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        NCC giá tốt
                                                    </label>
                                                    <input
                                                        type="text"
                                                        value={currentProduct['NCC_GIATOT']}
                                                        onChange={(e) => handleInputChange('NCC_GIATOT', e.target.value)}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        Lịch sử giá nhập
                                                    </label>
                                                    <textarea
                                                        value={currentProduct['LICHSU_GIANHAP']}
                                                        onChange={(e) => handleInputChange('LICHSU_GIANHAP', e.target.value)}
                                                        rows="3"
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                        placeholder="Ghi chú lịch sử thay đổi giá..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Quản lý tồn kho */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                                                Quản lý tồn kho
                                            </h4>

                                            <div className="space-y-4">
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Tồn kho hiện tại
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={currentProduct['TON']}
                                                            onChange={(e) => handleInputChange('TON', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            min="0"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Vị trí lưu trữ
                                                        </label>
                                                        <input
                                                            type="text"
                                                            value={currentProduct['VITRI_LUU']}
                                                            onChange={(e) => handleInputChange('VITRI_LUU', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            placeholder="Kho A - Kệ 1"
                                                        />
                                                    </div>
                                                </div>

                                                <div className="grid grid-cols-2 gap-3">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Tồn tối thiểu
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={currentProduct['TON_TOITHIEU']}
                                                            onChange={(e) => handleInputChange('TON_TOITHIEU', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            min="0"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-700 mb-2">
                                                            Tồn tối đa
                                                        </label>
                                                        <input
                                                            type="number"
                                                            value={currentProduct['TON_TOIDA']}
                                                            onChange={(e) => handleInputChange('TON_TOIDA', e.target.value)}
                                                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                            min="0"
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                                    <button
                                        onClick={handleCloseModal}
                                        className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        onClick={handleSaveProduct}
                                        disabled={isSubmitting}
                                        className={`w-full sm:w-auto px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center space-x-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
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
                                                <span>Lưu thông tin</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal - Full Height với thông tin tồn kho chi tiết */}
            {showDetailModal && selectedProductDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-7xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết sản phẩm
                                            </h3>
                                            <p className="text-blue-100 text-sm">
                                                {selectedProductDetail['MANOIBO']}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedProductDetail);
                                                }}
                                                className="bg-white/10 hover:bg-white/20 text-white px-3 py-2 rounded-lg transition-colors flex items-center space-x-2"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span>Chỉnh sửa</span>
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
                            <div className="flex-1 overflow-y-auto p-4">
                                <div className="grid grid-cols-12 gap-4">
                                    {/* Cột 1: Thông tin cơ bản và hình ảnh */}
                                    <div className="col-span-12 lg:col-span-3 space-y-4">
                                        {/* Hình ảnh sản phẩm */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Image className="h-5 w-5 mr-2 text-purple-600" />
                                                Hình ảnh sản phẩm
                                            </h4>
                                            {selectedProductDetail['HINHANH'] ? (
                                                <div className="relative">
                                                    <img
                                                        src={selectedProductDetail['HINHANH']}
                                                        alt={selectedProductDetail['TENHANGHOA_VT']}
                                                        className="w-full h-48 object-cover bg-white rounded-lg border border-gray-200"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.nextSibling.style.display = 'flex';
                                                        }}
                                                    />
                                                    <div className="hidden w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                                                        <div className="text-center">
                                                            <Image className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                            <span className="text-gray-500 text-sm">Không thể tải hình ảnh</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-full h-48 bg-gray-200 rounded-lg flex items-center justify-center">
                                                    <div className="text-center">
                                                        <Image className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                        <span className="text-gray-500 text-sm">Chưa có hình ảnh</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>

                                        {/* Thông tin cơ bản */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <FileText className="h-5 w-5 mr-2 text-blue-600" />
                                                Thông tin cơ bản
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Mã nội bộ</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm font-mono text-blue-600">{selectedProductDetail['MANOIBO']}</p>
                                                        </div>
                                                    </div>

                                                    {selectedProductDetail['MAGUI_KHACHHANG'] && (
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-500 mb-1">Mã gửi khách hàng</label>
                                                            <div className="bg-white border rounded-lg px-3 py-2">
                                                                <p className="text-sm font-mono text-gray-900">{selectedProductDetail['MAGUI_KHACHHANG']}</p>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Tên sản phẩm</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-lg font-semibold text-gray-900">{selectedProductDetail['TENHANGHOA_VT']}</p>
                                                    </div>
                                                </div>

                                                {selectedProductDetail['QUYCACH'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Quy cách</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm text-gray-900">{selectedProductDetail['QUYCACH']}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedProductDetail['CHATLIEU_KHAC'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Chất liệu</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm text-gray-900">{selectedProductDetail['CHATLIEU_KHAC']}</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Barcode */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Package className="h-5 w-5 mr-2 text-green-600" />
                                                Barcode sản phẩm
                                            </h4>
                                            {selectedProductDetail['BARCODE'] ? (
                                                <div className="relative">
                                                    <img
                                                        src={selectedProductDetail['BARCODE']}
                                                        alt={`Barcode ${selectedProductDetail['MANOIBO']}`}
                                                        className="w-full h-32 object-contain bg-white rounded-lg border border-gray-200 p-2"
                                                        onError={(e) => {
                                                            e.target.style.display = 'none';
                                                            e.target.nextSibling.style.display = 'flex';
                                                        }}
                                                    />
                                                    <div className="hidden w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                                                        <div className="text-center">
                                                            <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                            <span className="text-gray-500 text-sm">Không thể tải barcode</span>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="w-full h-32 bg-gray-200 rounded-lg flex items-center justify-center">
                                                    <div className="text-center">
                                                        <Package className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                                                        <span className="text-gray-500 text-sm">Chưa có barcode</span>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Cột 2: Thông số kỹ thuật và phân loại */}
                                    <div className="col-span-12 lg:col-span-3 space-y-4">
                                        {/* Thông số kỹ thuật */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Ruler className="h-5 w-5 mr-2 text-green-600" />
                                                Thông số kỹ thuật
                                            </h4>

                                            <div className="space-y-3">
                                                {(selectedProductDetail['DAI_L'] || selectedProductDetail['RONG_W'] || selectedProductDetail['DAY_T']) && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Kích thước (mm)</label>
                                                        <div className="grid grid-cols-3 gap-2">
                                                            {selectedProductDetail['DAI_L'] && (
                                                                <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                                    <div className="text-xs text-gray-500 mb-1">Dài</div>
                                                                    <div className="font-bold text-gray-900">{selectedProductDetail['DAI_L']}</div>
                                                                </div>
                                                            )}
                                                            {selectedProductDetail['RONG_W'] && (
                                                                <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                                    <div className="text-xs text-gray-500 mb-1">Rộng</div>
                                                                    <div className="font-bold text-gray-900">{selectedProductDetail['RONG_W']}</div>
                                                                </div>
                                                            )}
                                                            {selectedProductDetail['DAY_T'] && (
                                                                <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                                    <div className="text-xs text-gray-500 mb-1">Dày</div>
                                                                    <div className="font-bold text-gray-900">{selectedProductDetail['DAY_T']}</div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-2">Phân nhóm</label>
                                                    <span className="inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium bg-blue-50 text-blue-700 border border-blue-200">
                                                        <Layers className="w-4 h-4 mr-2" />
                                                        {selectedProductDetail['PHANNHOM']}
                                                    </span>
                                                </div>

                                                {selectedProductDetail['THONGTINBOSUNG'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Thông tin bổ sung</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm text-gray-900 whitespace-pre-wrap">{selectedProductDetail['THONGTINBOSUNG']}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-2 gap-2">
                                                    {selectedProductDetail['PHANLOAI'] && (
                                                        <div>
                                                            <label className="block text-sm font-medium text-gray-500 mb-2">Phân loại</label>
                                                            <div className="bg-white border rounded-lg px-3 py-2 flex items-center">
                                                                <Tag className="w-4 h-4 mr-2 text-gray-400" />
                                                                <span className="text-sm text-gray-900">{selectedProductDetail['PHANLOAI']}</span>
                                                            </div>
                                                        </div>
                                                    )}

                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Đơn vị tính</label>
                                                        <span className="bg-white border rounded-lg px-3 py-2 flex items-center">
                                                            <Weight className="w-4 h-4 mr-2" />
                                                            {selectedProductDetail['DONVITINH']}
                                                        </span>
                                                    </div>
                                                </div>

                                                {selectedProductDetail['VITRI_LUU'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Vị trí tổng hợp</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2 flex items-center">
                                                            <Warehouse className="w-4 h-4 mr-2 text-gray-400" />
                                                            <span className="text-sm text-gray-900">{selectedProductDetail['VITRI_LUU']}</span>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột 3: Tồn kho chi tiết theo kho */}
                                    <div className="col-span-12 lg:col-span-3 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Warehouse className="h-5 w-5 mr-2 text-indigo-600" />
                                                Tồn kho theo kho
                                            </h4>

                                            {(() => {
                                                const stockList = getAllStockByWarehouse(selectedProductDetail['MANOIBO']);
                                                const totalStock = getTotalStock(selectedProductDetail['MANOIBO']);

                                                return (
                                                    <div className="space-y-4">
                                                        {/* Tổng quan */}
                                                        <div className="bg-white border border-indigo-200 rounded-lg p-4">
                                                            <div className="flex justify-between items-center mb-2">
                                                                <span className="text-sm font-medium text-gray-600">Tổng tồn kho:</span>
                                                                <span className="text-xl font-bold text-indigo-600">{totalStock}</span>
                                                            </div>
                                                            <div className="flex justify-between items-center">
                                                                <span className="text-sm font-medium text-gray-600">Số kho quản lý:</span>
                                                                <span className="text-lg font-semibold text-gray-900">{stockList.length}</span>
                                                            </div>
                                                        </div>

                                                        {/* Chi tiết từng kho */}
                                                        {stockList.length > 0 ? (
                                                            <div className="space-y-2 max-h-96 overflow-y-auto">
                                                                <h5 className="text-sm font-semibold text-gray-800">Chi tiết theo kho:</h5>
                                                                {stockList.map((stock, index) => (
                                                                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-3">
                                                                        <div className="flex justify-between items-center mb-1">
                                                                            <span className="text-sm font-semibold text-gray-900">
                                                                                {stock.tenkho}
                                                                            </span>
                                                                            <span className={`text-lg font-bold ${stock.ton > 0 ? 'text-blue-600' : 'text-red-500'}`}>
                                                                                {stock.ton}
                                                                            </span>
                                                                        </div>
                                                                        <div className="text-xs text-gray-500 font-mono mb-1">
                                                                            {stock.makho}
                                                                        </div>
                                                                        {stock.vitri && (
                                                                            <div className="text-xs text-gray-600 flex items-center mb-2">
                                                                                <MapPin className="w-3 h-3 mr-1" />
                                                                                {stock.vitri}
                                                                            </div>
                                                                        )}
                                                                        <div className="flex justify-between text-xs text-gray-500">
                                                                            <span>Min: {stock.tonToiThieu}</span>
                                                                            <span>Max: {stock.tonToiDa}</span>
                                                                        </div>
                                                                        {stock.ton <= stock.tonToiThieu && (
                                                                            <div className="mt-1 text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                                                                ⚠️ Dưới mức tối thiểu
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div className="text-center py-4 text-gray-500 bg-white border border-gray-200 rounded-lg">
                                                                <Warehouse className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                                                                <p className="text-sm">Chưa khai báo tồn kho</p>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })()}
                                        </div>
                                    </div>

                                    {/* Cột 4: Thông tin giá cả */}
                                    <div className="col-span-12 lg:col-span-3 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <DollarSign className="h-5 w-5 mr-2 text-green-600" />
                                                Thông tin giá cả
                                            </h4>

                                            <div className="space-y-4">
                                                {selectedProductDetail['GIANHAP'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Giá nhập hiện tại</label>
                                                        <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-3">
                                                            <div className="text-2xl font-bold text-green-600">
                                                                {formatCurrency(selectedProductDetail['GIANHAP'])}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedProductDetail['GIANHAP_TOTNHAT'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Giá nhập tốt nhất</label>
                                                        <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
                                                            <div className="text-xl font-bold text-blue-600">
                                                                {formatCurrency(selectedProductDetail['GIANHAP_TOTNHAT'])}
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedProductDetail['NCC_GIATOT'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">NCC giá tốt</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm text-gray-900">{selectedProductDetail['NCC_GIATOT']}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedProductDetail['LICHSU_GIANHAP'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-2">Lịch sử giá nhập</label>
                                                        <div className="bg-white border border-gray-200 rounded-lg p-4 max-h-40 overflow-y-auto">
                                                            <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                                                                {selectedProductDetail['LICHSU_GIANHAP']}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Thống kê nhanh */}
                                                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                                                    <h5 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                        <TrendingUp className="h-5 w-5 mr-2 text-indigo-600" />
                                                        Thống kê nhanh
                                                    </h5>

                                                    <div className="space-y-3">
                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-gray-600">Giá trị tồn kho:</span>
                                                            <span className="font-bold text-indigo-600">
                                                                {formatCurrency(getTotalStock(selectedProductDetail['MANOIBO']) * (selectedProductDetail['GIANHAP'] || 0))}
                                                            </span>
                                                        </div>

                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-gray-600">Trạng thái tổng thể:</span>
                                                            <span className={`font-medium ${getOverallStockStatus(selectedProductDetail['MANOIBO']).status === 'good' ? 'text-green-600' : getOverallStockStatus(selectedProductDetail['MANOIBO']).status === 'low' ? 'text-yellow-600' : 'text-red-600'}`}>
                                                                {getOverallStockStatus(selectedProductDetail['MANOIBO']).text}
                                                            </span>
                                                        </div>

                                                        <div className="flex justify-between items-center">
                                                            <span className="text-sm text-gray-600">Số kho có hàng:</span>
                                                            <span className="font-medium text-blue-600">
                                                                {getStockByWarehouse(selectedProductDetail['MANOIBO']).length}/{getAllStockByWarehouse(selectedProductDetail['MANOIBO']).length}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                                    <div className="flex space-x-3">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedProductDetail);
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

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && productToDelete && (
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
                                            Xác nhận xóa sản phẩm
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa sản phẩm{' '}
                                            <span className="font-semibold text-gray-900">
                                                {productToDelete['TENHANGHOA_VT']}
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
                                    onClick={handleDeleteProduct}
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

export default DanhMucHangHoa;