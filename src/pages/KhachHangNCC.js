import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Building2, X, CheckCircle,
    Users, UserCheck, Building, Mail, Phone, MapPin, Calendar,
    ExternalLink, MoreHorizontal, ChevronDown, ArrowUpDown, Eye, CreditCard
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const KhachHangNCC = () => {
    // State Management
    const navigate = useNavigate();

    const [customers, setCustomers] = useState([]);
    const [currentCustomer, setCurrentCustomer] = useState({
        'STT': '',
        'PHANNHOM': 'KH', // Đổi từ 'Khách hàng' thành 'KH'
        'MAKH_NCC': '',
        'TENKHACHHANG': '',
        'TENVIETTAT': '',
        'MST': '',
        'DIACHI': '',
        'SDT': '',
        'NGAYTHANHLAP': '',
        'EMAIL': '',
        'THONGTIN_THANHTOAN': ''
    });

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [customerToDelete, setCustomerToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterGroup, setFilterGroup] = useState('TẤT CẢ');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);

    // Thêm vào phần State Management
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedCustomerDetail, setSelectedCustomerDetail] = useState(null);

    const tableRef = useRef(null);

    // Cập nhật hàm handleViewCustomerDetail
    const handleViewCustomerDetail = (customerId) => {
        const customer = customers.find(c => c['MAKH_NCC'] === customerId);
        if (customer) {
            setSelectedCustomerDetail(customer);
            setShowDetailModal(true);
        } else {
            toast.error('Không tìm thấy thông tin khách hàng');
        }
    };

    // Thêm hàm đóng modal chi tiết
    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedCustomerDetail(null);
    };

    // Fetch data
    const fetchCustomers = async () => {
        try {
            const response = await authUtils.apiRequest('DSKH_NCC', 'Find', {});
            setCustomers(response || []);
        } catch (error) {
            console.error('Error fetching customer list:', error);
            toast.error('Lỗi khi tải danh sách khách hàng');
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
        fetchCustomers();
    }, []);

    // Modal handlers
    const handleOpenModal = (customer = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (customer) {
            setIsEditMode(true);
            setCurrentCustomer({
                'STT': customer['STT'] || '',
                'PHANNHOM': customer['PHANNHOM'] || 'Khách hàng',
                'MAKH_NCC': customer['MAKH_NCC'] || '',
                'TENKHACHHANG': customer['TENKHACHHANG'] || '',
                'TENVIETTAT': customer['TENVIETTAT'] || '',
                'MST': customer['MST'] || '',
                'DIACHI': customer['DIACHI'] || '',
                'SDT': customer['SDT'] || '',
                'NGAYTHANHLAP': customer['NGAYTHANHLAP'] || '',
                'EMAIL': customer['EMAIL'] || '',
                'THONGTIN_THANHTOAN': customer['THONGTIN_THANHTOAN'] || ''
            });
        } else {
            setIsEditMode(false);
            setCurrentCustomer({
                'STT': generateSTT(),
                'PHANNHOM': 'Khách hàng',
                'MAKH_NCC': generateCustomerCode(),
                'TENKHACHHANG': '',
                'TENVIETTAT': '',
                'MST': '',
                'DIACHI': '',
                'SDT': '',
                'NGAYTHANHLAP': new Date().toISOString().split('T')[0],
                'EMAIL': '',
                'THONGTIN_THANHTOAN': ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
    };

    // Generate customer code
    const generateSTT = () => {
        return customers.length + 1;
    };

    const generateCustomerCode = () => {
        const prefix = currentCustomer['PHANNHOM'] === 'NCC' ? 'NCC' : 'KH';

        let maxSeq = 0;
        const pattern = new RegExp(`^${prefix}-(\\d{4})$`);

        customers.forEach(cust => {
            const code = cust['MAKH_NCC'] || '';
            const match = code.match(pattern);
            if (match) {
                const seq = parseInt(match[1], 10);
                if (seq > maxSeq) maxSeq = seq;
            }
        });

        const newSeq = (maxSeq + 1).toString().padStart(4, '0');
        return `${prefix}-${newSeq}`;
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentCustomer(prev => {
            const updated = {
                ...prev,
                [field]: value
            };

            // Auto-generate new code when group changes
            if (field === 'PHANNHOM' && !isEditMode) {
                const prefix = value === 'NCC' ? 'NCC' : 'KH'; // Đổi từ 'Nhà cung cấp' thành 'NCC'
                let maxSeq = 0;
                const pattern = new RegExp(`^${prefix}-(\\d{4})$`);

                customers.forEach(cust => {
                    const code = cust['MAKH_NCC'] || '';
                    const match = code.match(pattern);
                    if (match) {
                        const seq = parseInt(match[1], 10);
                        if (seq > maxSeq) maxSeq = seq;
                    }
                });

                const newSeq = (maxSeq + 1).toString().padStart(4, '0');
                updated['MAKH_NCC'] = `${prefix}-${newSeq}`;
            }

            return updated;
        });
    };

    const validateCustomer = (customer) => {
        const errors = [];
        if (!customer['MAKH_NCC']) errors.push('Mã khách hàng/NCC không được để trống');
        if (!customer['TENKHACHHANG']) errors.push('Tên khách hàng không được để trống');
        if (!customer['EMAIL']) errors.push('Email không được để trống');
        if (!customer['SDT']) errors.push('Số điện thoại không được để trống');

        if (customer['EMAIL'] && !/\S+@\S+\.\S+/.test(customer['EMAIL'])) {
            errors.push('Email không hợp lệ');
        }

        if (customer['SDT'] && !/^[0-9]{10,11}$/.test(customer['SDT'])) {
            errors.push('Số điện thoại không hợp lệ (10-11 số)');
        }

        return errors;
    };

    // Save customer
    const handleSaveCustomer = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateCustomer(currentCustomer);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            if (isEditMode) {
                await authUtils.apiRequest('DSKH_NCC', 'Edit', {
                    "Rows": [currentCustomer]
                });
                toast.success('Cập nhật thông tin khách hàng thành công!');
            } else {
                await authUtils.apiRequest('DSKH_NCC', 'Add', {
                    "Rows": [currentCustomer]
                });
                toast.success('Thêm khách hàng mới thành công!');
            }

            await fetchCustomers();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving customer:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin khách hàng'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (customer) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa khách hàng!');
            return;
        }

        setCustomerToDelete(customer);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setCustomerToDelete(null);
    };

    const handleDeleteCustomer = async () => {
        if (!customerToDelete) return;

        try {
            setIsDeleting(true);
            await authUtils.apiRequest('DSKH_NCC', 'Delete', {
                "Rows": [{ "MAKH_NCC": customerToDelete['MAKH_NCC'] }]
            });
            toast.success('Xóa khách hàng thành công!');
            await fetchCustomers();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting customer:', error);
            toast.error('Có lỗi xảy ra khi xóa khách hàng');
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
        const sortableItems = [...customers];

        sortableItems.sort((a, b) => {
            // Priority sorting by group
            const getPriority = (group) => {
                if (group === 'Khách hàng') return 0;
                if (group === 'Nhà cung cấp') return 1;
                return 2;
            };
            const priA = getPriority(a['PHANNHOM']);
            const priB = getPriority(b['PHANNHOM']);
            if (priA !== priB) return priA - priB;

            if (sortConfig.key) {
                const keyA = a[sortConfig.key] || '';
                const keyB = b[sortConfig.key] || '';
                if (keyA < keyB) return sortConfig.direction === 'ascending' ? -1 : 1;
                if (keyA > keyB) return sortConfig.direction === 'ascending' ? 1 : -1;
            }
            return 0;
        });
        return sortableItems;
    }, [customers, sortConfig]);

    // Get unique groups for filtering
    const groups = ['TẤT CẢ', 'KH', 'NCC']; // Đổi từ 'Khách hàng', 'Nhà cung cấp'

    // Filtering
    const filteredItems = getSortedItems().filter(customer => {
        const matchesSearch =
            (customer['TENKHACHHANG']?.toLowerCase().includes(search.toLowerCase()) ||
                customer['MAKH_NCC']?.toLowerCase().includes(search.toLowerCase()) ||
                customer['EMAIL']?.toLowerCase().includes(search.toLowerCase()) ||
                customer['SDT']?.toLowerCase().includes(search.toLowerCase()) ||
                customer['TENVIETTAT']?.toLowerCase().includes(search.toLowerCase()));

        const matchesGroup = filterGroup === 'TẤT CẢ' || customer['PHANNHOM'] === filterGroup;

        const matchesTab = (() => {
            switch (mainTab) {
                case 'all':
                    return true;
                case 'customers':
                    return customer['PHANNHOM'] === 'KH'; // Đổi từ 'Khách hàng'
                case 'suppliers':
                    return customer['PHANNHOM'] === 'NCC'; // Đổi từ 'Nhà cung cấp'
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesGroup && matchesTab;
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

    const getGroupBadgeColor = (group) => {
        switch (group) {
            case 'KH': // Đổi từ 'Khách hàng'
                return 'bg-blue-50 text-blue-700 border border-blue-200';
            case 'NCC': // Đổi từ 'Nhà cung cấp'
                return 'bg-emerald-50 text-emerald-700 border border-emerald-200';
            default:
                return 'bg-gray-50 text-gray-700 border border-gray-200';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header with white background */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        {/* Search and Filter sections - show when toggled */}
                        <div className="flex-1">
                            {/* Search Section */}
                            {showSearch && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 mr-1">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm theo tên, mã, email, SĐT..."
                                            className="w-full pl-10 pr-4 py-1 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                            value={search}
                                            onChange={(e) => {
                                                setSearch(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            autoFocus
                                        />
                                    </div>
                                    {search && (
                                        <div className="mt-3 text-sm text-green-600 bg-blue-50 rounded-lg px-3 py-2">
                                            Tìm thấy <span className="font-semibold">{filteredItems.length}</span> kết quả
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Filter Section */}
                            {showFilters && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200 p-1 mr-1">
                                    <div className="flex flex-wrap gap-2">
                                        {groups.map((group, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setFilterGroup(group)}
                                                className={`px-4 py-1 rounded-lg text-sm font-medium border transition-all ${filterGroup === group
                                                    ? 'bg-green-50 text-green-700 border-green-200 shadow-sm'
                                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                    }`}
                                            >
                                                {group}
                                            </button>
                                        ))}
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
                                    className="inline-flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm font-medium transition-colors shadow-lg"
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
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                    {/* Tất cả */}
                    <div
                        onClick={() => { setMainTab('all'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'all'
                            ? 'border-green-500 ring-2 ring-green-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'all' ? 'bg-green-100' : 'bg-gray-100'
                                    }`}>
                                    <Users className={`h-6 w-6 ${mainTab === 'all' ? 'text-green-600' : 'text-gray-600'
                                        }`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng quan</p>
                                    <p className="text-2xl font-bold text-gray-900">{customers.length}</p>
                                    <p className="text-xs text-gray-500">Khách hàng & NCC</p>
                                </div>
                                {mainTab === 'all' && (
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Khách hàng */}
                    <div
                        onClick={() => { setMainTab('customers'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'customers'
                            ? 'border-green-500 ring-2 ring-green-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'customers' ? 'bg-green-100' : 'bg-gray-100'
                                    }`}>
                                    <UserCheck className={`h-6 w-6 ${mainTab === 'customers' ? 'text-green-600' : 'text-gray-600'
                                        }`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Khách hàng</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {customers.filter(cust => cust['PHANNHOM'] === 'KH').length}
                                    </p>
                                    <p className="text-xs text-gray-500">Đối tác mua hàng</p>
                                </div>
                                {mainTab === 'customers' && (
                                    <CheckCircle className="h-5 w-5 text-green-600" />
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Nhà cung cấp */}
                    <div
                        onClick={() => { setMainTab('suppliers'); setCurrentPage(1); }}
                        className={`bg-white rounded-xl border cursor-pointer transition-all transform hover:scale-105 ${mainTab === 'suppliers'
                            ? 'border-emerald-500 ring-2 ring-emerald-100 shadow-lg'
                            : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                            }`}
                    >
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className={`p-3 rounded-xl ${mainTab === 'suppliers' ? 'bg-emerald-100' : 'bg-gray-100'
                                    }`}>
                                    <Building className={`h-6 w-6 ${mainTab === 'suppliers' ? 'text-emerald-600' : 'text-gray-600'
                                        }`} />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Nhà cung cấp</p>
                                    <p className="text-2xl font-bold text-gray-900">
                                        {customers.filter(cust => cust['PHANNHOM'] === 'NCC').length}
                                    </p>
                                    <p className="text-xs text-gray-500">Đối tác cung ứng</p>
                                </div>
                                {mainTab === 'suppliers' && (
                                    <CheckCircle className="h-5 w-5 text-emerald-600" />
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
                    {/* Desktop Table */}
                    <div className="hidden md:block overflow-x-auto">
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
                                        onClick={() => requestSort('PHANNHOM')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Phân nhóm</span>
                                            {getSortIcon('PHANNHOM')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('MAKH_NCC')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Mã KH/NCC</span>
                                            {getSortIcon('MAKH_NCC')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('TENKHACHHANG')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Thông tin khách hàng</span>
                                            {getSortIcon('TENKHACHHANG')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Liên hệ
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((customer, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-green-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewCustomerDetail(customer['MAKH_NCC']);
                                                }
                                            }}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-blue-700 rounded-lg text-sm font-semibold group-hover:bg-blue-200">
                                                    {customer['STT']}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getGroupBadgeColor(customer['PHANNHOM'])}`}>
                                                    {customer['PHANNHOM'] === 'KH' ? (
                                                        <UserCheck className="w-3 h-3 mr-1" />
                                                    ) : (
                                                        <Building className="w-3 h-3 mr-1" />
                                                    )}
                                                    {customer['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 w-10 h-10">
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg border border-gray-300 group-hover:from-blue-100 group-hover:to-blue-200 group-hover:border-blue-300 transition-all">
                                                            <Building2 className="w-5 h-5 text-gray-500 group-hover:text-green-600" />
                                                        </div>
                                                    </div>
                                                    <div className="ml-3">
                                                        <div className="text-sm font-semibold text-gray-900 group-hover:text-green-600">
                                                            {customer['MAKH_NCC']}
                                                        </div>
                                                        <div className="text-xs text-gray-500">
                                                            {customer['TENVIETTAT'] || 'N/A'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div>
                                                    <div className="text-sm font-semibold text-gray-900 group-hover:text-green-600">
                                                        {customer['TENKHACHHANG']}
                                                    </div>
                                                    {customer['MST'] && (
                                                        <div className="text-xs text-gray-500 mt-1">
                                                            <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                                                                MST: {customer['MST']}
                                                            </span>
                                                        </div>
                                                    )}
                                                    {customer['DIACHI'] && (
                                                        <div className="text-xs text-gray-600 flex items-center mt-1">
                                                            <MapPin className="w-3 h-3 mr-1 text-gray-400" />
                                                            <span className="truncate max-w-xs">{customer['DIACHI']}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="space-y-1">
                                                    {customer['SDT'] && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                                            <span className="font-mono">{customer['SDT']}</span>
                                                        </div>
                                                    )}
                                                    {customer['EMAIL'] && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                            <span className="truncate max-w-xs">{customer['EMAIL']}</span>
                                                        </div>
                                                    )}
                                                    {customer['NGAYTHANHLAP'] && (
                                                        <div className="flex items-center text-xs text-gray-500">
                                                            <Calendar className="w-3 h-3 mr-1 text-gray-400" />
                                                            <span>{new Date(customer['NGAYTHANHLAP']).toLocaleDateString('vi-VN')}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-center space-x-1">
                                                    <button
                                                        onClick={() => handleViewCustomerDetail(customer['MAKH_NCC'])}
                                                        className="action-btn text-green-600 hover:text-blue-900 p-2 rounded-lg hover:bg-green-50 transition-all"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(customer)}
                                                                className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(customer)}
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
                                                    <Building2 className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Không tìm thấy khách hàng/nhà cung cấp nào phù hợp</p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Mobile List View */}
                    <div className="md:hidden">
                        {paginatedItems.length > 0 ? (
                            <div className="divide-y divide-gray-200">
                                {paginatedItems.map((customer, index) => (
                                    <div
                                        key={index}
                                        className="p-4 hover:bg-green-50 cursor-pointer transition-colors"
                                        onClick={e => {
                                            if (!e.target.closest('.action-btn')) {
                                                handleViewCustomerDetail(customer['MAKH_NCC']);
                                            }
                                        }}
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-2 mb-2">
                                                    <div className="flex items-center justify-center w-6 h-6 bg-green-100 text-blue-700 rounded-lg text-xs font-semibold">
                                                        {customer['STT']}
                                                    </div>
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getGroupBadgeColor(customer['PHANNHOM'])}`}>
                                                        {customer['PHANNHOM']}
                                                    </span>
                                                </div>

                                                <h3 className="text-sm font-semibold text-gray-900 mb-1">
                                                    {customer['TENKHACHHANG']}
                                                </h3>

                                                <div className="text-sm text-gray-500 mb-2">
                                                    <span className="font-mono bg-gray-100 px-2 py-1 rounded text-xs">
                                                        {customer['MAKH_NCC']}
                                                    </span>
                                                    {customer['TENVIETTAT'] && (
                                                        <span className="ml-2 text-xs">({customer['TENVIETTAT']})</span>
                                                    )}
                                                </div>

                                                <div className="space-y-1">
                                                    {customer['SDT'] && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Phone className="w-3 h-3 mr-2 text-gray-400" />
                                                            <span className="font-mono">{customer['SDT']}</span>
                                                        </div>
                                                    )}
                                                    {customer['EMAIL'] && (
                                                        <div className="flex items-center text-sm text-gray-600">
                                                            <Mail className="w-3 h-3 mr-2 text-gray-400" />
                                                            <span className="truncate">{customer['EMAIL']}</span>
                                                        </div>
                                                    )}
                                                    {customer['DIACHI'] && (
                                                        <div className="flex items-start text-sm text-gray-600">
                                                            <MapPin className="w-3 h-3 mr-2 mt-0.5 text-gray-400" />
                                                            <span className="line-clamp-2">{customer['DIACHI']}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="ml-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                                <div className="flex flex-col space-y-1">
                                                    <button
                                                        onClick={() => handleViewCustomerDetail(customer['MAKH_NCC'])}
                                                        className="action-btn p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(customer)}
                                                                className="action-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(customer)}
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
                                    <Building2 className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Không tìm thấy khách hàng/nhà cung cấp nào.</p>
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

            {/* Enhanced Modal - Full Height */}
            {showModal && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-5xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Modal Header - Fixed */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Building2 className="h-5 w-5 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">
                                            {isEditMode ? 'Cập nhật thông tin' : 'Thêm khách hàng/NCC mới'}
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
                                <div className="grid grid-cols-12 gap-4">
                                    {/* Cột trái - Thông tin cơ bản */}
                                    <div className="col-span-12 lg:col-span-6 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                                                Thông tin cơ bản
                                            </h4>

                                            {/* STT */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    STT
                                                </label>
                                                <input
                                                    type="number"
                                                    value={currentCustomer['STT']}
                                                    onChange={(e) => handleInputChange('STT', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                />
                                            </div>

                                            {/* Phân nhóm */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Phân nhóm <span className="text-red-500">*</span>
                                                </label>
                                                <div className="grid grid-cols-2 gap-3">
                                                    {[
                                                        { value: 'KH', label: 'Khách hàng', icon: UserCheck, color: 'blue' },
                                                        { value: 'NCC', label: 'Nhà cung cấp', icon: Building, color: 'emerald' }
                                                    ].map((group) => {
                                                        const Icon = group.icon;
                                                        const isSelected = currentCustomer['PHANNHOM'] === group.value;
                                                        return (
                                                            <button
                                                                key={group.value}
                                                                type="button"
                                                                onClick={() => handleInputChange('PHANNHOM', group.value)}
                                                                className={`px-4 py-3 text-sm rounded-lg border transition-all flex items-center justify-center space-x-2 ${isSelected
                                                                        ? group.color === 'blue'
                                                                            ? 'bg-blue-50 border-blue-500 text-blue-700 ring-2 ring-blue-200'
                                                                            : 'bg-emerald-50 border-emerald-500 text-emerald-700 ring-2 ring-emerald-200'
                                                                        : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
                                                                    }`}
                                                            >
                                                                <Icon className="w-4 h-4" />
                                                                <span className="font-medium">{group.label}</span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>

                                            {/* Mã khách hàng/NCC */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Mã khách hàng/NCC <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={currentCustomer['MAKH_NCC']}
                                                    onChange={(e) => handleInputChange('MAKH_NCC', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    readOnly={isEditMode}
                                                />
                                                {isEditMode && (
                                                    <p className="text-xs text-gray-500 mt-1">
                                                        Mã không thể thay đổi sau khi đã tạo
                                                    </p>
                                                )}
                                            </div>

                                            {/* Tên viết tắt */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tên viết tắt
                                                </label>
                                                <input
                                                    type="text"
                                                    value={currentCustomer['TENVIETTAT']}
                                                    onChange={(e) => handleInputChange('TENVIETTAT', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    placeholder="Tên rút gọn..."
                                                />
                                            </div>

                                            {/* Tên khách hàng */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Tên khách hàng <span className="text-red-500">*</span>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={currentCustomer['TENKHACHHANG']}
                                                    onChange={(e) => handleInputChange('TENKHACHHANG', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    required
                                                    placeholder="Tên đầy đủ của khách hàng/NCC..."
                                                />
                                            </div>

                                            {/* Mã số thuế */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Mã số thuế
                                                </label>
                                                <input
                                                    type="text"
                                                    value={currentCustomer['MST']}
                                                    onChange={(e) => handleInputChange('MST', e.target.value)}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    placeholder="Mã số thuế (nếu có)..."
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột phải - Thông tin liên hệ */}
                                    <div className="col-span-12 lg:col-span-6 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-2 mb-4">
                                                Thông tin liên hệ
                                            </h4>

                                            {/* Số điện thoại */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Số điện thoại <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input
                                                        type="text"
                                                        value={currentCustomer['SDT']}
                                                        onChange={(e) => handleInputChange('SDT', e.target.value)}
                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                        required
                                                        placeholder="0123456789"
                                                    />
                                                </div>
                                            </div>

                                            {/* Email */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Email <span className="text-red-500">*</span>
                                                </label>
                                                <div className="relative">
                                                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input
                                                        type="email"
                                                        value={currentCustomer['EMAIL']}
                                                        onChange={(e) => handleInputChange('EMAIL', e.target.value)}
                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                        required
                                                        placeholder="example@email.com"
                                                    />
                                                </div>
                                            </div>

                                            {/* Ngày thành lập */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Ngày thành lập
                                                </label>
                                                <div className="relative">
                                                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                                    <input
                                                        type="date"
                                                        value={currentCustomer['NGAYTHANHLAP']}
                                                        onChange={(e) => handleInputChange('NGAYTHANHLAP', e.target.value)}
                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                    />
                                                </div>
                                            </div>

                                            {/* Địa chỉ */}
                                            <div className="mb-4">
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Địa chỉ
                                                </label>
                                                <div className="relative">
                                                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <textarea
                                                        value={currentCustomer['DIACHI']}
                                                        onChange={(e) => handleInputChange('DIACHI', e.target.value)}
                                                        rows="3"
                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                        placeholder="Địa chỉ chi tiết..."
                                                    />
                                                </div>
                                            </div>

                                            {/* Thông tin thanh toán */}
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Thông tin thanh toán
                                                </label>
                                                <div className="relative">
                                                    <CreditCard className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                                                    <textarea
                                                        value={currentCustomer['THONGTIN_THANHTOAN']}
                                                        onChange={(e) => handleInputChange('THONGTIN_THANHTOAN', e.target.value)}
                                                        rows="4"
                                                        className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all"
                                                        placeholder="Số tài khoản, ngân hàng, thông tin thanh toán khác..."
                                                    />
                                                </div>
                                            </div>
                                        </div>

                                        {/* Preview Card */}
                                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-200">
                                            <h5 className="text-sm font-medium text-blue-800 mb-3 flex items-center">
                                                <Eye className="w-4 h-4 mr-2" />
                                                Xem trước
                                            </h5>
                                            <div className="space-y-2">
                                                <div className="flex items-center space-x-2">
                                                    {currentCustomer['PHANNHOM'] === 'KH' ? (
                                                        <UserCheck className="w-4 h-4 text-blue-600" />
                                                    ) : (
                                                        <Building className="w-4 h-4 text-emerald-600" />
                                                    )}
                                                    <span className="text-sm font-medium text-gray-900">
                                                        {currentCustomer['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <span className="text-sm font-medium text-blue-800">
                                                        {currentCustomer['TENKHACHHANG'] || 'Chưa nhập tên'}
                                                    </span>
                                                    {currentCustomer['TENVIETTAT'] && (
                                                        <span className="text-sm text-blue-600 ml-2">
                                                            ({currentCustomer['TENVIETTAT']})
                                                        </span>
                                                    )}
                                                </div>
                                                <div className="text-xs font-mono text-blue-700">
                                                    {currentCustomer['MAKH_NCC'] || 'Mã tự động'}
                                                </div>
                                                {currentCustomer['EMAIL'] && (
                                                    <div className="text-xs text-blue-600">
                                                        📧 {currentCustomer['EMAIL']}
                                                    </div>
                                                )}
                                                {currentCustomer['SDT'] && (
                                                    <div className="text-xs text-blue-600">
                                                        📞 {currentCustomer['SDT']}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Modal Footer - Fixed */}
                            <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex-shrink-0">
                                <div className="flex flex-col sm:flex-row justify-between items-center space-y-3 sm:space-y-0">
                                    <div className="text-sm text-gray-600">
                                        {currentCustomer['TENKHACHHANG'] && currentCustomer['EMAIL'] && currentCustomer['SDT'] ? (
                                            <span className="text-green-600 font-medium">✓ Sẵn sàng để lưu</span>
                                        ) : (
                                            <span className="text-yellow-600 font-medium">⚠ Vui lòng điền đầy đủ thông tin bắt buộc</span>
                                        )}
                                    </div>

                                    <div className="flex space-x-3">
                                        <button
                                            onClick={handleCloseModal}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                        >
                                            Hủy
                                        </button>
                                        <button
                                            onClick={handleSaveCustomer}
                                            disabled={isSubmitting || !currentCustomer['TENKHACHHANG'] || !currentCustomer['EMAIL'] || !currentCustomer['SDT']}
                                            className={`px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${(isSubmitting || !currentCustomer['TENKHACHHANG'] || !currentCustomer['EMAIL'] || !currentCustomer['SDT'])
                                                    ? 'opacity-50 cursor-not-allowed' : ''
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
                                                    <span>Lưu thông tin</span>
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

            {/* Delete Confirmation Modal - Compact */}
            {showDeleteConfirmation && customerToDelete && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-4">
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full">
                            <div className="px-6 pt-6 pb-4">
                                <div className="flex items-center">
                                    <div className="flex-shrink-0 w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                        <Trash className="h-6 w-6 text-red-600" />
                                    </div>
                                    <div className="ml-4">
                                        <h3 className="text-lg font-semibold text-gray-900">
                                            Xác nhận xóa
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa{' '}
                                            <span className="font-semibold text-gray-900">
                                                {customerToDelete['TENKHACHHANG']}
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
                                    onClick={handleDeleteCustomer}
                                    disabled={isDeleting}
                                    className={`px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2 ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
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

            {/* Detail Modal - Full Height */}
            {showDetailModal && selectedCustomerDetail && (
                <div className="fixed inset-0 z-50">
                    <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                    <div className="fixed inset-0 flex items-center justify-center p-2">
                        <div className="w-full h-full max-w-6xl bg-white rounded-lg shadow-2xl flex flex-col overflow-hidden">
                            {/* Header - Fixed */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-4 py-3 flex-shrink-0">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            {selectedCustomerDetail['PHANNHOM'] === 'KH' ? (
                                                <UserCheck className="h-5 w-5 text-white" />
                                            ) : (
                                                <Building className="h-5 w-5 text-white" />
                                            )}
                                        </div>
                                        <div>
                                            <h3 className="text-lg font-semibold text-white">
                                                Chi tiết {selectedCustomerDetail['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                            </h3>
                                            <p className="text-blue-100 text-sm">
                                                {selectedCustomerDetail['MAKH_NCC']}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedCustomerDetail);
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
                                    {/* Cột 1: Thông tin cơ bản */}
                                    <div className="col-span-12 lg:col-span-6 space-y-4">
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Building2 className="h-5 w-5 mr-2 text-blue-600" />
                                                Thông tin cơ bản
                                            </h4>

                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">STT</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-lg font-semibold text-gray-900">{selectedCustomerDetail['STT']}</p>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Phân nhóm</label>
                                                    <span className={`inline-flex items-center px-3 py-2 rounded-lg text-sm font-medium ${getGroupBadgeColor(selectedCustomerDetail['PHANNHOM'])}`}>
                                                        {selectedCustomerDetail['PHANNHOM'] === 'KH' ? (
                                                            <UserCheck className="w-4 h-4 mr-2" />
                                                        ) : (
                                                            <Building className="w-4 h-4 mr-2" />
                                                        )}
                                                        {selectedCustomerDetail['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                                    </span>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Mã KH/NCC</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-lg font-mono text-blue-600">{selectedCustomerDetail['MAKH_NCC']}</p>
                                                    </div>
                                                </div>

                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500 mb-1">Tên đầy đủ</label>
                                                    <div className="bg-white border rounded-lg px-3 py-2">
                                                        <p className="text-lg font-semibold text-gray-900">{selectedCustomerDetail['TENKHACHHANG']}</p>
                                                    </div>
                                                </div>

                                                {selectedCustomerDetail['TENVIETTAT'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Tên viết tắt</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm text-gray-900">{selectedCustomerDetail['TENVIETTAT']}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedCustomerDetail['MST'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Mã số thuế</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <p className="text-sm font-mono text-gray-900">{selectedCustomerDetail['MST']}</p>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedCustomerDetail['NGAYTHANHLAP'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Ngày thành lập</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2 flex items-center">
                                                            <Calendar className="w-4 h-4 mr-2 text-gray-400" />
                                                            <p className="text-sm text-gray-900">
                                                                {new Date(selectedCustomerDetail['NGAYTHANHLAP']).toLocaleDateString('vi-VN')}
                                                            </p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Cột 2: Thông tin liên hệ và thanh toán */}
                                    <div className="col-span-12 lg:col-span-6 space-y-4">
                                        {/* Thông tin liên hệ */}
                                        <div className="bg-gray-50 rounded-lg p-4">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <Phone className="h-5 w-5 mr-2 text-green-600" />
                                                Thông tin liên hệ
                                            </h4>

                                            <div className="space-y-3">
                                                {selectedCustomerDetail['SDT'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Số điện thoại</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <div className="flex items-center">
                                                                <Phone className="w-4 h-4 mr-2 text-gray-400" />
                                                                <a
                                                                    href={`tel:${selectedCustomerDetail['SDT']}`}
                                                                    className="text-blue-600 hover:text-blue-800 font-mono font-medium"
                                                                >
                                                                    {selectedCustomerDetail['SDT']}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedCustomerDetail['EMAIL'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Email</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <div className="flex items-center">
                                                                <Mail className="w-4 h-4 mr-2 text-gray-400" />
                                                                <a
                                                                    href={`mailto:${selectedCustomerDetail['EMAIL']}`}
                                                                    className="text-blue-600 hover:text-blue-800"
                                                                >
                                                                    {selectedCustomerDetail['EMAIL']}
                                                                </a>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {selectedCustomerDetail['DIACHI'] && (
                                                    <div>
                                                        <label className="block text-sm font-medium text-gray-500 mb-1">Địa chỉ</label>
                                                        <div className="bg-white border rounded-lg px-3 py-2">
                                                            <div className="flex items-start">
                                                                <MapPin className="w-4 h-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                                                                <p className="text-sm text-gray-900">{selectedCustomerDetail['DIACHI']}</p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Thông tin thanh toán */}
                                        {selectedCustomerDetail['THONGTIN_THANHTOAN'] && (
                                            <div className="bg-gray-50 rounded-lg p-4">
                                                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                    <CreditCard className="h-5 w-5 mr-2 text-purple-600" />
                                                    Thông tin thanh toán
                                                </h4>
                                                <div className="bg-white border border-gray-200 rounded-lg p-4">
                                                    <div className="flex items-start">
                                                        <CreditCard className="w-4 h-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                                                        <div className="flex-1">
                                                            <pre className="text-sm text-gray-700 whitespace-pre-wrap font-sans">
                                                                {selectedCustomerDetail['THONGTIN_THANHTOAN']}
                                                            </pre>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}

                                        {/* Thống kê nhanh */}
                                        <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-lg p-4 border border-indigo-200">
                                            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                                <UserCheck className="h-5 w-5 mr-2 text-indigo-600" />
                                                Thống kê nhanh
                                            </h4>

                                            <div className="space-y-3">
                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Loại đối tác:</span>
                                                    <span className={`font-medium ${selectedCustomerDetail['PHANNHOM'] === 'KH' ? 'text-blue-600' : 'text-emerald-600'}`}>
                                                        {selectedCustomerDetail['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Trạng thái thông tin:</span>
                                                    <span className="font-medium text-green-600">
                                                        {(selectedCustomerDetail['SDT'] && selectedCustomerDetail['EMAIL']) ? 'Đầy đủ' : 'Thiếu thông tin'}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Có MST:</span>
                                                    <span className={`font-medium ${selectedCustomerDetail['MST'] ? 'text-green-600' : 'text-gray-400'}`}>
                                                        {selectedCustomerDetail['MST'] ? 'Có' : 'Không'}
                                                    </span>
                                                </div>

                                                <div className="flex justify-between items-center">
                                                    <span className="text-sm text-gray-600">Thông tin thanh toán:</span>
                                                    <span className={`font-medium ${selectedCustomerDetail['THONGTIN_THANHTOAN'] ? 'text-green-600' : 'text-gray-400'}`}>
                                                        {selectedCustomerDetail['THONGTIN_THANHTOAN'] ? 'Đã cập nhật' : 'Chưa có'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Cards */}
                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-blue-400 hover:bg-blue-50 transition-all cursor-pointer">
                                                <div className="text-center">
                                                    <Phone className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                                                    <p className="text-xs text-gray-600">Liên hệ nhanh</p>
                                                    <p className="text-xs font-medium text-blue-600 mt-1">Gọi điện</p>
                                                </div>
                                            </div>

                                            <div className="bg-white border-2 border-dashed border-gray-300 rounded-lg p-4 hover:border-green-400 hover:bg-green-50 transition-all cursor-pointer">
                                                <div className="text-center">
                                                    <Mail className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                                                    <p className="text-xs text-gray-600">Gửi email</p>
                                                    <p className="text-xs font-medium text-green-600 mt-1">Liên hệ</p>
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
                                                    handleOpenModal(selectedCustomerDetail);
                                                }}
                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
                                            >
                                                <Edit className="h-4 w-4" />
                                                <span>Chỉnh sửa</span>
                                            </button>
                                        )}

                                        {/* Quick Action Buttons */}
                                        {selectedCustomerDetail['SDT'] && (
                                            <a
                                                href={`tel:${selectedCustomerDetail['SDT']}`}
                                                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
                                            >
                                                <Phone className="h-4 w-4" />
                                                <span>Gọi điện</span>
                                            </a>
                                        )}

                                        {selectedCustomerDetail['EMAIL'] && (
                                            <a
                                                href={`mailto:${selectedCustomerDetail['EMAIL']}`}
                                                className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2"
                                            >
                                                <Mail className="h-4 w-4" />
                                                <span>Email</span>
                                            </a>
                                        )}

                                        <button
                                            onClick={handleCloseDetailModal}
                                            className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                        >
                                            Đóng
                                        </button>
                                    </div>

                                    <div className="text-sm text-gray-500 flex items-center space-x-2">
                                        <span>Mã:</span>
                                        <span className="font-mono font-medium text-blue-600">{selectedCustomerDetail['MAKH_NCC']}</span>
                                        <span>•</span>
                                        <span className={`font-medium ${getGroupBadgeColor(selectedCustomerDetail['PHANNHOM']).includes('blue') ? 'text-blue-600' : 'text-emerald-600'}`}>
                                            {selectedCustomerDetail['PHANNHOM'] === 'KH' ? 'Khách hàng' : 'Nhà cung cấp'}
                                        </span>
                                        {selectedCustomerDetail['MST'] && (
                                            <>
                                                <span>•</span>
                                                <span className="text-gray-400">MST: {selectedCustomerDetail['MST']}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && customerToDelete && (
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
                                            Xác nhận xóa
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa{' '}
                                            <span className="font-semibold text-gray-900">
                                                {customerToDelete['TENKHACHHANG']}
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
                                    onClick={handleDeleteCustomer}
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

export default KhachHangNCC;