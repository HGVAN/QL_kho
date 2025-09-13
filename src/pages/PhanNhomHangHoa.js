import React, { useState, useEffect, useCallback } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Package, X, CheckCircle,
    ArrowUpDown, Eye, FileText
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';

const PhanNhomHangHoa = () => {
    const [groups, setGroups] = useState([]);
    const [currentGroup, setCurrentGroup] = useState({
        'STT': '',
        'MAPHANNHOM': '',
        'PHANNHOM_SANPHAM': '',
        'PHANNHOMTINHGIA_KHO': ''
    });

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [groupToDelete, setGroupToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [showSearch, setShowSearch] = useState(false);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedGroupDetail, setSelectedGroupDetail] = useState(null);

    const [showFilters, setShowFilters] = useState(false); // Thêm dòng này
    const [filterPhanNhomTinhGia, setFilterPhanNhomTinhGia] = useState('TẤT CẢ'); // Thêm dòng này

    // Fetch data
    const fetchGroups = async () => {
        try {
            const response = await authUtils.apiRequest('PHANNHOM_HH', 'Find', {});
            setGroups(response || []);
        } catch (error) {
            console.error('Error fetching groups list:', error);
            toast.error('Lỗi khi tải danh sách phân nhóm hàng hóa');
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
        fetchGroups();
    }, []);

    // Modal handlers
    const handleOpenModal = (group = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (group) {
            setIsEditMode(true);
            setCurrentGroup({
                'STT': group['STT'] || '',
                'MAPHANNHOM': group['MAPHANNHOM'] || '',
                'PHANNHOM_SANPHAM': group['PHANNHOM_SANPHAM'] || '',
                'PHANNHOMTINHGIA_KHO': group['PHANNHOMTINHGIA_KHO'] || ''
            });
        } else {
            setIsEditMode(false);
            const nextSTT = (groups.length + 1).toString();
            const nextCode = `PN-${nextSTT.padStart(3, '0')}`;

            setCurrentGroup({
                'STT': nextSTT,
                'MAPHANNHOM': nextCode,
                'PHANNHOM_SANPHAM': '',
                'PHANNHOMTINHGIA_KHO': ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentGroup(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Save group
    const handleSaveGroup = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            return;
        }

        try {
            setIsSubmitting(true);

            if (!currentGroup['MAPHANNHOM'] || !currentGroup['PHANNHOM_SANPHAM']) {
                toast.error('Vui lòng điền đầy đủ thông tin');
                setIsSubmitting(false);
                return;
            }

            if (isEditMode) {
                await authUtils.apiRequest('PHANNHOM_HH', 'Edit', {
                    "Rows": [currentGroup]
                });
                toast.success('Cập nhật phân nhóm thành công!');
            } else {
                await authUtils.apiRequest('PHANNHOM_HH', 'Add', {
                    "Rows": [currentGroup]
                });
                toast.success('Thêm phân nhóm mới thành công!');
            }

            await fetchGroups();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving group:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin phân nhóm'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (group) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa phân nhóm!');
            return;
        }
        setGroupToDelete(group);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setGroupToDelete(null);
    };

    const handleDeleteGroup = async () => {
        if (!groupToDelete) return;

        try {
            setIsDeleting(true);
            await authUtils.apiRequest('PHANNHOM_HH', 'Delete', {
                "Rows": [{ "STT": groupToDelete['STT'] }]
            });
            toast.success('Xóa phân nhóm thành công!');
            await fetchGroups();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting group:', error);
            toast.error('Có lỗi xảy ra khi xóa phân nhóm');
        } finally {
            setIsDeleting(false);
        }
    };

    // View detail
    const handleViewGroupDetail = (groupId) => {
        const group = groups.find(g => g['MAPHANNHOM'] === groupId);
        if (group) {
            setSelectedGroupDetail(group);
            setShowDetailModal(true);
        }
    };

    const handleCloseDetailModal = () => {
        setShowDetailModal(false);
        setSelectedGroupDetail(null);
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
        const sortableItems = [...groups];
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
    }, [groups, sortConfig]);


    // Get unique PHANNHOMTINHGIA_KHO for filtering
    const getUniquePhanNhomTinhGia = () => {
        const unique = ['TẤT CẢ', ...new Set(groups.map(group => group['PHANNHOMTINHGIA_KHO']).filter(Boolean))];
        return unique;
    };

    // Filtering
    const filteredItems = getSortedItems().filter(group => {
        const matchesSearch =
            (group['PHANNHOM_SANPHAM']?.toLowerCase().includes(search.toLowerCase()) ||
                group['MAPHANNHOM']?.toLowerCase().includes(search.toLowerCase()) ||
                group['PHANNHOMTINHGIA_KHO']?.toLowerCase().includes(search.toLowerCase()));

        const matchesPhanNhomTinhGia = filterPhanNhomTinhGia === 'TẤT CẢ' ||
            group['PHANNHOMTINHGIA_KHO'] === filterPhanNhomTinhGia;

        return matchesSearch && matchesPhanNhomTinhGia;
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

    const getSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200 shadow-sm">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between py-4 space-y-4 sm:space-y-0">
                        <div className="flex-1 pr-1">

                            {/* Search Section */}
                            {showSearch && (
                                <div className="bg-gray-50 rounded-xl border border-gray-200">
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Tìm kiếm theo mã, tên phân nhóm..."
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
                                        {getUniquePhanNhomTinhGia().map((phanNhom, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setFilterPhanNhomTinhGia(phanNhom)}
                                                className={`px-4 py-1 rounded-lg text-sm font-medium border transition-all ${filterPhanNhomTinhGia === phanNhom
                                                    ? 'bg-blue-50 text-blue-700 border-blue-200 shadow-sm'
                                                    : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50 hover:border-gray-400'
                                                    }`}
                                            >
                                                {phanNhom}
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
                                    Thêm phân nhóm
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="mx-auto px-4 sm:px-6 lg:px-8 py-6">
                {/* Statistics Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-blue-100">
                                    <Package className="h-6 w-6 text-blue-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Tổng phân nhóm</p>
                                    <p className="text-2xl font-bold text-gray-900">{groups.length}</p>
                                    <p className="text-xs text-gray-500">Nhóm đang có</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-green-100">
                                    <CheckCircle className="h-6 w-6 text-green-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Đang sử dụng</p>
                                    <p className="text-2xl font-bold text-gray-900">{groups.filter(g => g['PHANNHOM_SANPHAM']).length}</p>
                                    <p className="text-xs text-gray-500">Có tên phân nhóm</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-purple-100">
                                    <Search className="h-6 w-6 text-purple-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Kết quả tìm kiếm</p>
                                    <p className="text-2xl font-bold text-gray-900">{filteredItems.length}</p>
                                    <p className="text-xs text-gray-500">Phân nhóm hiển thị</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
                        <div className="p-6">
                            <div className="flex items-center">
                                <div className="p-3 rounded-xl bg-orange-100">
                                    <FileText className="h-6 w-6 text-orange-600" />
                                </div>
                                <div className="ml-4 flex-1">
                                    <p className="text-sm font-medium text-gray-600">Trang hiện tại</p>
                                    <p className="text-2xl font-bold text-gray-900">{currentPage}/{totalPages}</p>
                                    <p className="text-xs text-gray-500">{rowsPerPage} mục/trang</p>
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
                                        onClick={() => requestSort('MAPHANNHOM')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Mã phân nhóm</span>
                                            {getSortIcon('MAPHANNHOM')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('PHANNHOM_SANPHAM')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Tên phân nhóm</span>
                                            {getSortIcon('PHANNHOM_SANPHAM')}
                                        </div>
                                    </th>
                                    <th
                                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-200 transition-colors"
                                        onClick={() => requestSort('PHANNHOMTINHGIA_KHO')}
                                    >
                                        <div className="flex items-center space-x-1">
                                            <span>Phân nhóm tính giá</span>
                                            {getSortIcon('PHANNHOMTINHGIA_KHO')}
                                        </div>
                                    </th>
                                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((group, index) => (
                                        <tr
                                            key={index}
                                            className="hover:bg-blue-50 cursor-pointer transition-colors group"
                                            onClick={e => {
                                                if (!e.target.closest('.action-btn')) {
                                                    handleViewGroupDetail(group['MAPHANNHOM']);
                                                }
                                            }}
                                        >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-semibold text-gray-900">
                                                    {group['STT']}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200 transition-colors">
                                                        <Package className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <div className="ml-4">
                                                        <div className="text-sm font-semibold text-gray-900 font-mono group-hover:text-blue-600">
                                                            {group['MAPHANNHOM']}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm font-medium text-gray-900 group-hover:text-blue-600">
                                                    {group['PHANNHOM_SANPHAM'] || (
                                                        <span className="text-gray-400 italic">Chưa có tên</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-sm text-gray-900">
                                                    {group['PHANNHOMTINHGIA_KHO'] || (
                                                        <span className="text-gray-400 italic">-</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-center" onClick={e => e.stopPropagation()}>
                                                <div className="flex justify-center space-x-1">
                                                    <button
                                                        onClick={() => handleViewGroupDetail(group['MAPHANNHOM'])}
                                                        className="action-btn text-blue-600 hover:text-blue-900 p-2 rounded-lg hover:bg-blue-50 transition-all"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(group)}
                                                                className="action-btn text-emerald-600 hover:text-emerald-900 p-2 rounded-lg hover:bg-emerald-50 transition-all"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(group)}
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
                                                    <Package className="w-8 h-8 text-gray-400" />
                                                </div>
                                                <div className="text-gray-500">
                                                    <p className="text-lg font-medium text-gray-900">Không có dữ liệu</p>
                                                    <p className="text-sm">Không tìm thấy phân nhóm nào phù hợp</p>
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
                                {paginatedItems.map((group, index) => (
                                    <div
                                        key={index}
                                        className="p-4 hover:bg-blue-50 cursor-pointer transition-colors"
                                        onClick={e => {
                                            if (!e.target.closest('.action-btn')) {
                                                handleViewGroupDetail(group['MAPHANNHOM']);
                                            }
                                        }}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center space-x-3 mb-2">
                                                    <div className="flex-shrink-0 w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                        <Package className="w-5 h-5 text-blue-600" />
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h3 className="text-sm font-medium text-gray-900">
                                                            {group['PHANNHOM_SANPHAM']}
                                                        </h3>
                                                        <p className="text-sm text-gray-600 font-mono">
                                                            {group['PHANNHOMTINHGIA_KHO']} || {group['MAPHANNHOM']}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="ml-4 flex-shrink-0" onClick={e => e.stopPropagation()}>
                                                <div className="flex space-x-1">
                                                    <button
                                                        onClick={() => handleViewGroupDetail(group['MAPHANNHOM'])}
                                                        className="action-btn p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                                                        title="Xem chi tiết"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(group)}
                                                                className="action-btn p-2 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                                title="Chỉnh sửa"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(group)}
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
                                    <Package className="w-8 h-8 text-gray-400" />
                                </div>
                                <h3 className="text-lg font-medium text-gray-900 mb-1">Không có dữ liệu</h3>
                                <p className="text-sm text-gray-500">Không tìm thấy phân nhóm nào.</p>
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
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-4 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                        <div className="inline-block w-full max-w-md mx-auto bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle">
                            {/* Modal Header */}
                            <div className="bg-gradient-to-r from-slate-900 to-slate-800 px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-5 w-5 text-white" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-white">
                                            {isEditMode ? 'Cập nhật phân nhóm' : 'Thêm phân nhóm mới'}
                                        </h3>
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
                            <div className="px-6 py-6 space-y-4">
                                {/* STT */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        STT
                                    </label>
                                    <input
                                        type="text"
                                        value={currentGroup['STT']}
                                        onChange={(e) => handleInputChange('STT', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder="1"
                                    />
                                </div>

                                {/* Mã phân nhóm */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Mã phân nhóm <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={currentGroup['MAPHANNHOM']}
                                        onChange={(e) => handleInputChange('MAPHANNHOM', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all font-mono"
                                        placeholder="PN-001"
                                        readOnly={isEditMode}
                                    />
                                    {isEditMode && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            Mã không thể thay đổi sau khi đã tạo
                                        </p>
                                    )}
                                </div>

                                {/* Tên phân nhóm */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Tên phân nhóm <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={currentGroup['PHANNHOM_SANPHAM']}
                                        onChange={(e) => handleInputChange('PHANNHOM_SANPHAM', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder="Nhập tên phân nhóm..."
                                        required
                                    />
                                </div>

                                {/* Phân nhóm tính giá kho */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Phân nhóm tính giá kho
                                    </label>
                                    <input
                                        type="text"
                                        value={currentGroup['PHANNHOMTINHGIA_KHO']}
                                        onChange={(e) => handleInputChange('PHANNHOMTINHGIA_KHO', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                        placeholder="Nhập phân nhóm tính giá..."
                                    />
                                </div>
                            </div>

                            {/* Modal Footer */}
                            <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3">
                                <button
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleSaveGroup}
                                    disabled={isSubmitting}
                                    className={`px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors flex items-center space-x-2 ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''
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
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && groupToDelete && (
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
                                            Xác nhận xóa phân nhóm
                                        </h3>
                                        <p className="text-sm text-gray-500 mt-1">
                                            Bạn có chắc chắn muốn xóa phân nhóm{' '}
                                            <span className="font-semibold text-gray-900">
                                                "{groupToDelete['PHANNHOM_SANPHAM']}" ({groupToDelete['MAPHANNHOM']})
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
                                    onClick={handleDeleteGroup}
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
            {showDetailModal && selectedGroupDetail && (
                <div className="fixed inset-0 z-50 overflow-y-auto">
                    <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-4 text-center sm:block sm:p-0">
                        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity backdrop-blur-sm"></div>

                        <div className="inline-block w-full max-w-2xl mx-auto bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle">
                            {/* Header */}
                            <div className="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-3">
                                        <div className="bg-white/10 backdrop-blur-sm rounded-lg p-2">
                                            <Package className="h-6 w-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-semibold text-white">
                                                Chi tiết phân nhóm
                                            </h3>
                                            <p className="text-blue-100 text-sm">
                                                {selectedGroupDetail['PHANNHOMTINHGIA_KHO']}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        {(isAdmin || isManager) && (
                                            <button
                                                onClick={() => {
                                                    handleCloseDetailModal();
                                                    handleOpenModal(selectedGroupDetail);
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
                            <div className="px-6 py-6">
                                <div className="bg-gray-50 rounded-xl p-4">
                                    <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                        <FileText className="h-5 w-5 mr-2 text-blue-600" />
                                        Thông tin cơ bản
                                    </h4>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-500">STT</label>
                                            <p className="text-lg font-mono bg-gray-100 px-3 py-1 rounded-lg">
                                                {selectedGroupDetail['STT'] || '-'}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-500">Mã phân nhóm</label>
                                            <p className="text-lg font-mono bg-gray-100 px-3 py-1 rounded-lg">
                                                {selectedGroupDetail['MAPHANNHOM']}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-500">Tên phân nhóm</label>
                                            <p className="text-lg font-semibold bg-gray-100 px-3 py-1 rounded-lg">
                                                {selectedGroupDetail['PHANNHOM_SANPHAM'] || (
                                                    <span className="text-gray-400 italic">Chưa có tên</span>
                                                )}
                                            </p>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-500">Phân nhóm tính giá kho</label>
                                            <p className="text-lg font-mono bg-gray-100 px-3 py-1 rounded-lg">
                                                {selectedGroupDetail['PHANNHOMTINHGIA_KHO'] || (
                                                    <span className="text-gray-400 italic">Chưa có thông tin</span>
                                                )}
                                            </p>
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
                                                handleOpenModal(selectedGroupDetail);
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

                                <div className="text-sm text-gray-500">
                                    Mã phân nhóm: <span className="font-mono font-medium">{selectedGroupDetail['MAPHANNHOM']}</span>
                                </div>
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

export default PhanNhomHangHoa;