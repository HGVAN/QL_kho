import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    Box, ShoppingCart, Layers, Mail, Phone, MapPin, Calendar,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye,
    DollarSign, Warehouse, AlertTriangle, TrendingUp, Image,
    Ruler, Weight, Tag, FileText, Upload, Camera, ChevronRight,
    ChevronUp, User, Database, List, Grid
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const QuanLyTonKho = () => {
    const navigate = useNavigate();

    // State Management
    const [tonKhoData, setTonKhoData] = useState([]);
    const [khoData, setKhoData] = useState([]);
    const [dmhhData, setDmhhData] = useState([]);

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [itemToDelete, setItemToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterKho, setFilterKho] = useState('TẤT CẢ');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);

    // Modal states
    const [selectedKho, setSelectedKho] = useState('');
    const [selectedProducts, setSelectedProducts] = useState([]);
    const [availableProducts, setAvailableProducts] = useState([]);
    const [selectAllProducts, setSelectAllProducts] = useState(false);

    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedItemDetail, setSelectedItemDetail] = useState(null);

    // Group view states
    const [groupView, setGroupView] = useState(true);
    const [collapsedGroups, setCollapsedGroups] = useState(new Set());

    // Current item for modal
    const [currentItem, setCurrentItem] = useState({
        'ID': '',
        'MANOIBO': '',
        'TENHANGHOA_VT': '',
        'MAKHO': '',
        'TENKHO': '',
        'TON': '',
        'TON_TOITHIEU': '',
        'TON_TOIDA': '',
        'VITRI_LUU': ''
    });

    // Fetch functions
    const fetchTonKhoData = async () => {
        try {
            const response = await authUtils.apiRequest('TON_KHO', 'Find', {});
            setTonKhoData(response || []);
        } catch (error) {
            console.error('Error fetching ton kho data:', error);
            toast.error('Lỗi khi tải danh sách tồn kho');
        }
    };

    const fetchKhoData = async () => {
        try {
            const response = await authUtils.apiRequest('KHAIBAOKHO', 'Find', {});
            setKhoData(response || []);
        } catch (error) {
            console.error('Error fetching kho data:', error);
            toast.error('Lỗi khi tải danh sách kho');
        }
    };

    const fetchDmhhData = async () => {
        try {
            const response = await authUtils.apiRequest('DMHH', 'Find', {});
            setDmhhData(response || []);
        } catch (error) {
            console.error('Error fetching DMHH data:', error);
            toast.error('Lỗi khi tải danh sách hàng hóa');
        }
    };

    // Generate ID function
    const generateID = (makho, manoibo) => {
        return `${makho}_${manoibo}`;
    };

    // Handle kho selection
    const handleKhoChange = (makho) => {
        setSelectedKho(makho);
        const khoInfo = khoData.find(k => k['MAKHO'] === makho);
        if (khoInfo) {
            setCurrentItem(prev => ({
                ...prev,
                'MAKHO': makho,
                'TENKHO': khoInfo['TENKHO']
            }));
        }

        // Filter available products (exclude products already in this kho)
        const existingProductsInKho = tonKhoData
            .filter(item => item['MAKHO'] === makho)
            .map(item => item['MANOIBO']);

        const available = dmhhData.filter(product =>
            !existingProductsInKho.includes(product['MANOIBO'])
        );
        setAvailableProducts(available);
        setSelectedProducts([]);
        setSelectAllProducts(false);
    };

    // Handle product selection
    const handleProductSelection = (manoibo, checked) => {
        if (checked) {
            const product = dmhhData.find(p => p['MANOIBO'] === manoibo);
            if (product) {
                setSelectedProducts(prev => [...prev, product]);
            }
        } else {
            setSelectedProducts(prev => prev.filter(p => p['MANOIBO'] !== manoibo));
        }
    };

    // Handle select all products
    const handleSelectAllProducts = (checked) => {
        setSelectAllProducts(checked);
        if (checked) {
            setSelectedProducts([...availableProducts]);
        } else {
            setSelectedProducts([]);
        }
    };

    // Modal handlers
    const handleOpenModal = (item = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (item) {
            setIsEditMode(true);
            setCurrentItem({ ...item });
        } else {
            setIsEditMode(false);
            setCurrentItem({
                'ID': '',
                'MANOIBO': '',
                'TENHANGHOA_VT': '',
                'MAKHO': '',
                'TENKHO': '',
                'TON': '',
                'TON_TOITHIEU': '',
                'TON_TOIDA': '',
                'VITRI_LUU': ''
            });
            setSelectedKho('');
            setSelectedProducts([]);
            setAvailableProducts([]);
            setSelectAllProducts(false);
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setSelectedKho('');
        setSelectedProducts([]);
        setAvailableProducts([]);
        setSelectAllProducts(false);
    };

    // Save function
    const handleSave = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);

            if (isEditMode) {
                // Update existing item
                await authUtils.apiRequest('TON_KHO', 'Edit', {
                    "Rows": [currentItem]
                });

                // Đồng bộ VITRI_LUU sang DMHH khi cập nhật
                await updateDMHHViTriLuu(currentItem['MANOIBO']);

                toast.success('Cập nhật thông tin tồn kho thành công!');
            } else {
                // Add new items
                if (!selectedKho) {
                    toast.error('Vui lòng chọn kho!');
                    setIsSubmitting(false);
                    return;
                }

                if (selectedProducts.length === 0) {
                    toast.error('Vui lòng chọn ít nhất một sản phẩm!');
                    setIsSubmitting(false);
                    return;
                }

                const khoInfo = khoData.find(k => k['MAKHO'] === selectedKho);
                const newItems = selectedProducts.map(product => ({
                    'ID': generateID(selectedKho, product['MANOIBO']),
                    'MANOIBO': product['MANOIBO'],
                    'TENHANGHOA_VT': product['TENHANGHOA_VT'],
                    'MAKHO': selectedKho,
                    'TENKHO': khoInfo['TENKHO'],
                    'TON': '',
                    'TON_TOITHIEU': product['TON_TOITHIEU'] || '',
                    'TON_TOIDA': product['TON_TOIDA'] || '',
                    'VITRI_LUU': ''
                }));

                await authUtils.apiRequest('TON_KHO', 'Add', {
                    "Rows": newItems
                });

                // Đồng bộ VITRI_LUU cho tất cả sản phẩm mới thêm
                for (const product of selectedProducts) {
                    await updateDMHHViTriLuu(product['MANOIBO']);
                }

                toast.success(`Thêm ${newItems.length} sản phẩm vào kho thành công!`);
            }

            await fetchTonKhoData();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Hàm cập nhật VITRI_LUU trong bảng DMHH
    const updateDMHHViTriLuu = async (manoibo) => {
        try {
            // Lấy tất cả bản ghi TON_KHO của sản phẩm này
            const productTonKhoList = tonKhoData.filter(item => item['MANOIBO'] === manoibo);

            // Tạo chuỗi VITRI_LUU tổng hợp
            const vitriLuuArray = [];

            productTonKhoList.forEach(item => {
                if (item['VITRI_LUU']) {
                    const vitriFormatted = `${item['MAKHO']}-${item['VITRI_LUU']}`;
                    if (!vitriLuuArray.includes(vitriFormatted)) {
                        vitriLuuArray.push(vitriFormatted);
                    }
                }
            });

            // Nếu đang cập nhật item hiện tại trong modal edit
            if (isEditMode && currentItem['MANOIBO'] === manoibo && currentItem['VITRI_LUU']) {
                const currentVitri = `${currentItem['MAKHO']}-${currentItem['VITRI_LUU']}`;
                if (!vitriLuuArray.includes(currentVitri)) {
                    vitriLuuArray.push(currentVitri);
                }
            }

            const finalViTriLuu = vitriLuuArray.join(', ');

            // Tìm sản phẩm trong DMHH để cập nhật
            const dmhhProduct = dmhhData.find(p => p['MANOIBO'] === manoibo);
            if (dmhhProduct) {
                const updatedProduct = {
                    ...dmhhProduct,
                    'VITRI_LUU': finalViTriLuu
                };

                // Cập nhật DMHH
                await authUtils.apiRequest('DMHH', 'Edit', {
                    "Rows": [updatedProduct]
                });

                // Cập nhật local dmhhData để đồng bộ
                setDmhhData(prev =>
                    prev.map(item =>
                        item['MANOIBO'] === manoibo
                            ? { ...item, 'VITRI_LUU': finalViTriLuu }
                            : item
                    )
                );
            }
        } catch (error) {
            console.error('Error updating DMHH VITRI_LUU:', error);
            // Không throw error để không cản trở việc lưu TON_KHO
            console.warn('Không thể cập nhật vị trí lưu trữ trong danh mục hàng hóa');
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (item) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa!');
            return;
        }
        setItemToDelete(item);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setItemToDelete(null);
    };

    // Updated delete function
    const handleDelete = async () => {
        if (!itemToDelete) return;

        try {
            setIsDeleting(true);

            // Lưu thông tin trước khi xóa
            const deletedManoibo = itemToDelete['MANOIBO'];

            await authUtils.apiRequest('TON_KHO', 'Delete', {
                "Rows": [{ "ID": itemToDelete['ID'] }]
            });

            // Cập nhật lại TON_KHO data trước khi đồng bộ DMHH
            await fetchTonKhoData();

            // Đồng bộ VITRI_LUU trong DMHH sau khi xóa
            setTimeout(async () => {
                await updateDMHHViTriLuu(deletedManoibo);
            }, 500); // Delay nhỏ để đảm bảo fetchTonKhoData hoàn thành

            toast.success('Xóa thành công!');
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting:', error);
            toast.error('Có lỗi xảy ra khi xóa');
        } finally {
            setIsDeleting(false);
        }
    };

    // View detail
    const handleViewDetail = (itemId) => {
        const item = tonKhoData.find(i => i['ID'] === itemId);
        if (item) {
            setSelectedItemDetail(item);
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin');
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedItemDetail(null);
    };

    // Thêm hàm xử lý thay đổi vị trí lưu trữ
    const handleViTriLuuChange = (value) => {
        setCurrentItem(prev => ({
            ...prev,
            'VITRI_LUU': value
        }));
    };

    // Sorting and filtering
    const requestSort = (key) => {
        let direction = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const getSortedItems = useCallback(() => {
        const sortableItems = [...tonKhoData];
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
    }, [tonKhoData, sortConfig]);

    // Get unique kho list
    const khoList = ['TẤT CẢ', ...new Set(tonKhoData.map(item => item['TENKHO']).filter(Boolean))];

    // Filtering
    const filteredItems = getSortedItems().filter(item => {
        const matchesSearch = (
            item['TENHANGHOA_VT']?.toLowerCase().includes(search.toLowerCase()) ||
            item['MANOIBO']?.toLowerCase().includes(search.toLowerCase()) ||
            item['TENKHO']?.toLowerCase().includes(search.toLowerCase()) ||
            item['MAKHO']?.toLowerCase().includes(search.toLowerCase())
        );

        const matchesKho = filterKho === 'TẤT CẢ' || item['TENKHO'] === filterKho;

        const matchesTab = (() => {
            switch (mainTab) {
                case 'all':
                    return true;
                case 'instock':
                    return parseInt(item['TON'] || 0) > 0;
                case 'lowstock':
                    return parseInt(item['TON'] || 0) <= parseInt(item['TON_TOITHIEU'] || 0);
                case 'outofstock':
                    return parseInt(item['TON'] || 0) === 0;
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesKho && matchesTab;
    });

    // Group items by warehouse
    const groupedItems = filteredItems.reduce((groups, item) => {
        const group = item['TENKHO'] || 'Chưa phân kho';
        if (!groups[group]) {
            groups[group] = [];
        }
        groups[group].push(item);
        return groups;
    }, {});

    // Toggle group
    const toggleGroup = (groupName) => {
        const newCollapsedGroups = new Set(collapsedGroups);
        if (newCollapsedGroups.has(groupName)) {
            newCollapsedGroups.delete(groupName);
        } else {
            newCollapsedGroups.add(groupName);
        }
        setCollapsedGroups(newCollapsedGroups);
    };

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

    // Utility functions
    const getSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    const getStockStatusColor = (ton, tonToiThieu) => {
        const stock = parseInt(ton || 0);
        const minStock = parseInt(tonToiThieu || 0);

        if (stock <= 0) return 'bg-red-50 text-red-700 border border-red-200';
        if (stock <= minStock) return 'bg-yellow-50 text-yellow-700 border border-yellow-200';
        return 'bg-green-50 text-green-700 border border-green-200';
    };

    const getStockStatusText = (ton, tonToiThieu) => {
        const stock = parseInt(ton || 0);
        const minStock = parseInt(tonToiThieu || 0);

        if (stock <= 0) return 'Hết hàng';
        if (stock > 0 && stock <= minStock) return 'Sắp hết';
        return 'Còn hàng';
    };

    const formatCurrency = (value) => {
        if (!value) return '0 ₫';
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(value);
    };

    // Initialize data
    useEffect(() => {
        const checkUserPermission = () => {
            const userData = authUtils.getUserData();
            const isAdminUser = userData && userData['Phân quyền'] === 'Admin';
            const isManagerUser = userData && userData['Phân quyền'] === 'Quản lý';
            setIsAdmin(isAdminUser);
            setIsManager(isManagerUser);
        };

        checkUserPermission();
        fetchTonKhoData();
        fetchKhoData();
        fetchDmhhData();
    }, []);

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        <div className="flex-1">
                            {/* Search Section */}
                            {showSearch && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 mr-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm theo tên sản phẩm, mã sản phẩm, tên kho, mã kho..."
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
                                        <span className="text-sm font-medium text-gray-700">Kho:</span>
                                        {khoList.map((kho, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setFilterKho(kho)}
                                                className={`px-3 py-1 rounded-lg text-xs font-medium border transition-all ${filterKho === kho
                                                    ? 'bg-green-50 text-green-700 border-green-200 shadow-sm'
                                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                    }`}
                                            >
                                                {kho}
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
                                <Database className="w-4 h-4 mr-2" />
                                <span className="hidden sm:inline">{groupView ? 'Theo kho' : 'Danh sách'}</span>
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
                                    Khai báo tồn kho
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    {/* Tổng số items */}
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
                                    <Database className={`h-6 w-6 ${mainTab === 'all' ? 'text-blue-600' : 'text-gray-600'}`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng tồn kho</p>
                                    <p className="text-2xl font-bold text-gray-900">{tonKhoData.length}</p>
                                    <p className="text-xs text-gray-500">Tất cả items</p>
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
                                        {tonKhoData.filter(item => parseInt(item['TON'] || 0) > 0).length}
                                    </p>
                                    <p className="text-xs text-gray-500">Items có tồn</p>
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
                                        {tonKhoData.filter(item => {
                                            const ton = parseInt(item['TON'] || 0);
                                            const tonToiThieu = parseInt(item['TON_TOITHIEU'] || 0);
                                            return ton > 0 && ton <= tonToiThieu;
                                        }).length}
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
                                        {tonKhoData.filter(item => parseInt(item['TON'] || 0) === 0).length}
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
                                        onClick={() => requestSort('MAKHO')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Kho</span>
                                            {getSortIcon('MAKHO')}
                                        </div>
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
                                        Vị trí lưu trữ
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('TON')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Tồn kho</span>
                                            {getSortIcon('TON')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {groupView ? (
                                    // Group View by Warehouse
                                    Object.entries(groupedItems).map(([groupName, groupItems]) => (
                                        <React.Fragment key={groupName}>
                                            {/* Group Header Row */}
                                            <tr className="bg-gray-50 border-t-2 border-gray-200">
                                                <td colSpan="5" className="px-6 py-3">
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
                                                                <Warehouse className="h-5 w-5 text-blue-600" />
                                                            </div>
                                                            <div>
                                                                <h3 className="text-lg font-semibold text-gray-900">{groupName}</h3>
                                                                <p className="text-sm text-gray-500">{groupItems.length} sản phẩm</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                                            <div className="flex items-center space-x-2">
                                                                <Box className="h-4 w-4" />
                                                                <span>Tổng tồn: {groupItems.reduce((sum, item) => sum + parseInt(item['TON'] || 0), 0)}</span>
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <AlertTriangle className="h-4 w-4" />
                                                                <span>Cảnh báo: {groupItems.filter(item => parseInt(item['TON'] || 0) <= parseInt(item['TON_TOITHIEU'] || 0)).length}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>

                                            {/* Group Items */}
                                            {!collapsedGroups.has(groupName) && groupItems.map((item, index) => (
                                                <tr
                                                    key={`${groupName}-${index}`}
                                                    className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                                    onClick={e => {
                                                        if (!e.target.closest('.action-btn')) {
                                                            handleViewDetail(item['ID']);
                                                        }
                                                    }}
                                                >
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                                <Warehouse className="h-5 w-5 text-blue-600" />
                                                            </div>
                                                            <div className="ml-4">
                                                                <div className="text-sm font-medium text-gray-900">{item['TENKHO']}</div>
                                                                <div className="text-sm text-gray-500 font-mono">{item['MAKHO']}</div>
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div>
                                                            <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                                {item['TENHANGHOA_VT']}
                                                            </div>
                                                            <div className="text-xs text-gray-500 font-mono">
                                                                {item['MANOIBO']}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-sm text-gray-900">
                                                            {item['VITRI_LUU'] ? (
                                                                <div className="flex items-center">
                                                                    <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                                                                    {item['VITRI_LUU']}
                                                                </div>
                                                            ) : (
                                                                <span className="text-gray-400 italic">Chưa có vị trí</span>
                                                            )}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="space-y-2">
                                                            <div className="flex items-center space-x-2">
                                                                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStockStatusColor(item['TON'], item['TON_TOITHIEU'])}`}>
                                                                    {getStockStatusText(item['TON'], item['TON_TOITHIEU'])}
                                                                </span>
                                                                <span className="text-sm font-mono text-gray-900">
                                                                    {item['TON'] || 0}
                                                                </span>
                                                            </div>
                                                            <div className="text-xs text-gray-500">
                                                                Min: {item['TON_TOITHIEU'] || 0} | Max: {item['TON_TOIDA'] || 0}
                                                            </div>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                        <div className="flex justify-center space-x-1">
                                                            <button
                                                                onClick={() => handleViewDetail(item['ID'])}
                                                                className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                                title="Xem chi tiết"
                                                            >
                                                                <Eye className="h-4 w-4" />
                                                            </button>
                                                            {(isAdmin || isManager) && (
                                                                <>
                                                                    <button
                                                                        onClick={() => handleOpenModal(item)}
                                                                        className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                        title="Chỉnh sửa"
                                                                    >
                                                                        <Edit className="h-4 w-4" />
                                                                    </button>
                                                                    <button
                                                                        onClick={() => handleOpenDeleteConfirmation(item)}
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
                                        itemsToDisplay.map((item, index) => (
                                            <tr
                                                key={index}
                                                className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                                onClick={e => {
                                                    if (!e.target.closest('.action-btn')) {
                                                        handleViewDetail(item['ID']);
                                                    }
                                                }}
                                            >
                                                <td className="px-6 py-4 whitespace-nowrap">
                                                    <div className="flex items-center">
                                                        <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                            <Warehouse className="h-5 w-5 text-blue-600" />
                                                        </div>
                                                        <div className="ml-4">
                                                            <div className="text-sm font-medium text-gray-900">{item['TENKHO']}</div>
                                                            <div className="text-sm text-gray-500 font-mono">{item['MAKHO']}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div>
                                                        <div className="text-sm font-semibold text-gray-900 group-hover:text-blue-600">
                                                            {item['TENHANGHOA_VT']}
                                                        </div>
                                                        <div className="text-xs text-gray-500 font-mono">
                                                            {item['MANOIBO']}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="text-sm text-gray-900">
                                                        {item['VITRI_LUU'] ? (
                                                            <div className="flex items-center">
                                                                <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                                                                {item['VITRI_LUU']}
                                                            </div>
                                                        ) : (
                                                            <span className="text-gray-400 italic">Chưa có vị trí</span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="space-y-2">
                                                        <div className="flex items-center space-x-2">
                                                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStockStatusColor(item['TON'], item['TON_TOITHIEU'])}`}>
                                                                {getStockStatusText(item['TON'], item['TON_TOITHIEU'])}
                                                            </span>
                                                            <span className="text-sm font-mono text-gray-900">
                                                                {item['TON'] || 0}
                                                            </span>
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            Min: {item['TON_TOITHIEU'] || 0} | Max: {item['TON_TOIDA'] || 0}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                    <div className="flex justify-center space-x-1">
                                                        <button
                                                            onClick={() => handleViewDetail(item['ID'])}
                                                            className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                            title="Xem chi tiết"
                                                        >
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        {(isAdmin || isManager) && (
                                                            <>
                                                                <button
                                                                    onClick={() => handleOpenModal(item)}
                                                                    className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                    title="Chỉnh sửa"
                                                                >
                                                                    <Edit className="h-4 w-4" />
                                                                </button>
                                                                <button
                                                                    onClick={() => handleOpenDeleteConfirmation(item)}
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
                                                        <Database className="w-8 h-8 text-gray-400" />
                                                    </div>
                                                    <div className="text-gray-500">
                                                        <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                        <p className="text-sm">Không tìm thấy thông tin tồn kho nào</p>
                                                    </div>
                                                </div>
                                            </td>
                                        </tr>
                                    )
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination */}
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

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full max-w-4xl bg-white rounded-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Database className="h-5 w-5 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">
                                            {isEditMode ? 'Cập nhật tồn kho' : 'Khai báo tồn kho mới'}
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

                            {/* Modal Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {isEditMode ? (
                                    // Edit Mode - Single Item
                                    <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Kho
                                                </label>
                                                <div className="bg-gray-50 border rounded-lg px-3 py-2">
                                                    <p className="text-sm text-gray-900">{currentItem['TENKHO']} ({currentItem['MAKHO']})</p>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Sản phẩm
                                                </label>
                                                <div className="bg-gray-50 border rounded-lg px-3 py-2">
                                                    <p className="text-sm font-semibold text-gray-900">{currentItem['TENHANGHOA_VT']}</p>
                                                    <p className="text-xs text-gray-500 font-mono">{currentItem['MANOIBO']}</p>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Vị trí lưu trữ
                                                </label>
                                                <input
                                                    type="text"
                                                    value={currentItem['VITRI_LUU']}
                                                    onChange={(e) => setCurrentItem(prev => ({
                                                        ...prev,
                                                        'VITRI_LUU': e.target.value
                                                    }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                    placeholder="Ví dụ: Kệ A1-01"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Số lượng tồn
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentItem['TON']}
                                                    onChange={(e) => setCurrentItem(prev => ({
                                                        ...prev,
                                                        'TON': e.target.value
                                                    }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                    min="0"
                                                />
                                            </div>

                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tồn tối thiểu
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentItem['TON_TOITHIEU']}
                                                    onChange={(e) => setCurrentItem(prev => ({
                                                        ...prev,
                                                        'TON_TOITHIEU': e.target.value
                                                    }))}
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
                                                    value={currentItem['TON_TOIDA']}
                                                    onChange={(e) => setCurrentItem(prev => ({
                                                        ...prev,
                                                        'TON_TOIDA': e.target.value
                                                    }))}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                    min="0"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    // Add Mode - Multiple Selection
                                    <div className="space-y-6">
                                        {/* Step 1: Select Warehouse */}
                                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                                                <Warehouse className="h-5 w-5 mr-2" />
                                                Bước 1: Chọn kho
                                            </h4>
                                            <select
                                                value={selectedKho}
                                                onChange={(e) => handleKhoChange(e.target.value)}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                                required
                                            >
                                                <option value="">Chọn kho...</option>
                                                {khoData.map((kho, index) => (
                                                    <option key={index} value={kho['MAKHO']}>
                                                        {kho['TENKHO']} ({kho['MAKHO']})
                                                    </option>
                                                ))}
                                            </select>
                                        </div>

                                        {/* Step 2: Select Products */}
                                        {selectedKho && (
                                            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                                                <div className="flex items-center justify-between mb-4">
                                                    <h4 className="text-lg font-semibold text-green-900 flex items-center">
                                                        <Package className="h-5 w-5 mr-2" />
                                                        Bước 2: Chọn sản phẩm ({selectedProducts.length}/{availableProducts.length})
                                                    </h4>
                                                    <label className="flex items-center space-x-2">
                                                        <input
                                                            type="checkbox"
                                                            checked={selectAllProducts}
                                                            onChange={(e) => handleSelectAllProducts(e.target.checked)}
                                                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                        />
                                                        <span className="text-sm font-medium text-green-700">Chọn tất cả</span>
                                                    </label>
                                                </div>

                                                <div className="max-h-64 overflow-y-auto space-y-2 border border-gray-200 rounded-lg p-3 bg-white">
                                                    {availableProducts.length > 0 ? (
                                                        availableProducts.map((product, index) => (
                                                            <label key={index} className="flex items-center space-x-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer">
                                                                <input
                                                                    type="checkbox"
                                                                    checked={selectedProducts.some(p => p['MANOIBO'] === product['MANOIBO'])}
                                                                    onChange={(e) => handleProductSelection(product['MANOIBO'], e.target.checked)}
                                                                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                                                                />
                                                                <div className="flex-1">
                                                                    <div className="text-sm font-medium text-gray-900">
                                                                        {product['TENHANGHOA_VT']}
                                                                    </div>
                                                                    <div className="text-xs text-gray-500 font-mono">
                                                                        {product['MANOIBO']}
                                                                    </div>
                                                                    {product['PHANNHOM'] && (
                                                                        <div className="text-xs text-blue-600">
                                                                            {product['PHANNHOM']}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            </label>
                                                        ))
                                                    ) : (
                                                        <div className="text-center py-4 text-gray-500">
                                                            Không có sản phẩm nào khả dụng cho kho này
                                                        </div>
                                                    )}
                                                </div>

                                                {selectedProducts.length > 0 && (
                                                    <div className="mt-4 p-3 bg-white border border-green-200 rounded-lg">
                                                        <h5 className="text-sm font-medium text-green-800 mb-2">
                                                            Sản phẩm đã chọn ({selectedProducts.length}):
                                                        </h5>
                                                        <div className="flex flex-wrap gap-2">
                                                            {selectedProducts.map((product, index) => (
                                                                <span
                                                                    key={index}
                                                                    className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full"
                                                                >
                                                                    {product['MANOIBO']}
                                                                    <button
                                                                        onClick={() => handleProductSelection(product['MANOIBO'], false)}
                                                                        className="ml-1 text-blue-600 hover:text-blue-800"
                                                                    >
                                                                        <X className="w-3 h-3" />
                                                                    </button>
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Modal Footer */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-end space-y-3 sm:space-y-0 sm:space-x-3">
                                    <button
                                        onClick={handleCloseModal}
                                        className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                    >
                                        Hủy
                                    </button>
                                    <button
                                        onClick={handleSave}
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
                                                <span>{isEditMode ? 'Cập nhật' : 'Khai báo tồn kho'}</span>
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {showDetailModal && selectedItemDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full max-w-4xl bg-white rounded-lg shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Database className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết tồn kho
                                            </h3>
                                            <p className="text-blue-100 text-sm">
                                                {selectedItemDetail['ID']}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedItemDetail);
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

                            {/* Body */}
                            <div className="flex-1 overflow-y-auto p-6">
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Left Column - Warehouse Info */}
                                    <div className="space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Warehouse className="h-5 w-5 mr-2 text-blue-600" />
                                                Thông tin kho
                                            </h4>
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Tên kho</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-sm font-semibold text-gray-900">{selectedItemDetail['TENKHO']}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Mã kho</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-sm font-mono text-blue-600">{selectedItemDetail['MAKHO']}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Vị trí lưu trữ</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        {selectedItemDetail['VITRI_LUU'] ? (
                                                            <p className="text-sm text-gray-900 flex items-center">
                                                                <MapPin className="w-4 h-4 mr-1 text-gray-400" />
                                                                {selectedItemDetail['VITRI_LUU']}
                                                            </p>
                                                        ) : (
                                                            <p className="text-sm text-gray-400 italic">Chưa có vị trí</p>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Product Info */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Package className="h-5 w-5 mr-2 text-green-600" />
                                                Thông tin sản phẩm
                                            </h4>
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Tên sản phẩm</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-sm font-semibold text-gray-900">{selectedItemDetail['TENHANGHOA_VT']}</p>
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Mã nội bộ</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-sm font-mono text-blue-600">{selectedItemDetail['MANOIBO']}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right Column - Stock Info */}
                                    <div className="space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Box className="h-5 w-5 mr-2 text-purple-600" />
                                                Thông tin tồn kho
                                            </h4>
                                            <div className="space-y-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-2">Trạng thái tồn kho</label>
                                                    <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium ${getStockStatusColor(selectedItemDetail['TON'], selectedItemDetail['TON_TOITHIEU'])}`}>
                                                        {getStockStatusText(selectedItemDetail['TON'], selectedItemDetail['TON_TOITHIEU'])}
                                                    </span>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-2">Mức tồn kho</label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                            <div className="text-xs text-gray-500 mb-1">Hiện tại</div>
                                                            <div className="text-xl font-bold text-gray-900">{selectedItemDetail['TON'] || 0}</div>
                                                        </div>
                                                        <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                            <div className="text-xs text-gray-500 mb-1">Tối thiểu</div>
                                                            <div className="text-xl font-bold text-yellow-600">{selectedItemDetail['TON_TOITHIEU'] || 0}</div>
                                                        </div>
                                                        <div className="text-center bg-white border rounded-lg px-2 py-3">
                                                            <div className="text-xs text-gray-500 mb-1">Tối đa</div>
                                                            <div className="text-xl font-bold text-green-600">{selectedItemDetail['TON_TOIDA'] || 0}</div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Statistics */}
                                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <TrendingUp className="h-5 w-5 mr-2 text-indigo-600" />
                                                Thống kê nhanh
                                            </h4>
                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Mức an toàn:</span>
                                                    <span className={`font-medium ${parseInt(selectedItemDetail['TON'] || 0) > parseInt(selectedItemDetail['TON_TOITHIEU'] || 0) ? 'text-green-600' : 'text-red-600'}`}>
                                                        {parseInt(selectedItemDetail['TON'] || 0) > parseInt(selectedItemDetail['TON_TOITHIEU'] || 0) ? 'Đạt' : 'Không đạt'}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Khả năng nhập thêm:</span>
                                                    <span className="font-medium text-blue-600">
                                                        {Math.max(0, (selectedItemDetail['TON_TOIDA'] || 0) - (selectedItemDetail['TON'] || 0))} đơn vị
                                                    </span>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Tỷ lệ tồn kho:</span>
                                                    <span className="font-medium text-purple-600">
                                                        {selectedItemDetail['TON_TOIDA'] > 0
                                                            ? Math.round((selectedItemDetail['TON'] || 0) / selectedItemDetail['TON_TOIDA'] * 100)
                                                            : 0}%
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                                    <div className="flex space-x-3">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedItemDetail);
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
            {showDeleteConfirmation && itemToDelete && (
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
                                            Xác nhận xóa tồn kho
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa thông tin tồn kho của sản phẩm{' '}
                                            <span className="font-semibold text-gray-900">
                                                {itemToDelete['TENHANGHOA_VT']}
                                            </span>{' '}
                                            tại kho <span className="font-semibold text-gray-900">
                                                {itemToDelete['TENKHO']}
                                            </span>? Hành động này không thể hoàn tác.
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
                                    onClick={handleDelete}
                                    disabled={isDeleting}
                                    className={`px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''
                                        }`}
                                >
                                    {isDeleting ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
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

export default QuanLyTonKho;