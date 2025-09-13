import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Edit, Trash, Search, Filter, X } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';

const LuongCauHinh = () => {
    // State Management
    const [thuNhaps, setThuNhaps] = useState([]);
    const [currentThuNhap, setCurrentThuNhap] = useState({
        'IDTHUNHAP': '',
        'TÊN THU NHẬP': '',
        'ĐƠN VỊ TÍNH': '',
        'LƯƠNG': 0,
        'GHI CHÚ': ''
    });
    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [thuNhapToDelete, setThuNhapToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterDonViTinh, setFilterDonViTinh] = useState('TẤT CẢ');
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const tableRef = useRef(null);
    const [donViTinhList, setDonViTinhList] = useState(['VND', '%', 'Tháng', 'Ngày']);
    const [newDonViTinh, setNewDonViTinh] = useState('');
    const [showAddDonViTinh, setShowAddDonViTinh] = useState(false);

    // Fetch data
    const fetchThuNhaps = async () => {
        try {
            const response = await authUtils.apiRequest('THUNHAP', 'Find', {});
            setThuNhaps(response);

            // Tạo danh sách đơn vị tính từ dữ liệu
            const donViTinhs = [...new Set(response.map(tn => tn['ĐƠN VỊ TÍNH']).filter(Boolean))];
            if (donViTinhs.length > 0) {
                setDonViTinhList([...donViTinhList, ...donViTinhs.filter(d => !donViTinhList.includes(d))]);
            }
        } catch (error) {
            console.error('Error fetching salary list:', error);
            toast.error('Lỗi khi tải danh sách lương');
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
        fetchThuNhaps();
    }, []);

    // Modal handlers
    const handleOpenModal = (thuNhap = null) => {
        // Nếu không phải admin hoặc quản lý thì không cho phép mở modal
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (thuNhap) {
            setIsEditMode(true);
            setCurrentThuNhap({
                'IDTHUNHAP': thuNhap['IDTHUNHAP'] || '',
                'TÊN THU NHẬP': thuNhap['TÊN THU NHẬP'] || '',
                'ĐƠN VỊ TÍNH': thuNhap['ĐƠN VỊ TÍNH'] || '',
                'LƯƠNG': thuNhap['LƯƠNG'] || 0,
                'GHI CHÚ': thuNhap['GHI CHÚ'] || ''
            });
        } else {
            setIsEditMode(false);
            setCurrentThuNhap({
                'IDTHUNHAP': generateNewID(),
                'TÊN THU NHẬP': '',
                'ĐƠN VỊ TÍNH': 'VND',
                'LƯƠNG': 0,
                'GHI CHÚ': ''
            });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setIsEditMode(false);
        setCurrentThuNhap({
            'IDTHUNHAP': '',
            'TÊN THU NHẬP': '',
            'ĐƠN VỊ TÍNH': '',
            'LƯƠNG': 0,
            'GHI CHÚ': ''
        });
    };

    // Tạo IDTHUNHAP mới
    const generateNewID = () => {
        if (thuNhaps.length === 0) return 'TN001';

        // Tìm ID lớn nhất hiện tại
        const ids = thuNhaps.map(tn => tn['IDTHUNHAP'] || '');
        const numericParts = ids
            .filter(id => id.startsWith('TN'))
            .map(id => parseInt(id.replace('TN', ''), 10))
            .filter(num => !isNaN(num));

        if (numericParts.length === 0) return 'TN001';

        const maxID = Math.max(...numericParts);
        return `TN${(maxID + 1).toString().padStart(3, '0')}`;
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        let processedValue = value;

        // Nếu là trường LƯƠNG, chuyển đổi sang số
        if (field === 'LƯƠNG') {
            const numValue = parseFloat(value);
            processedValue = isNaN(numValue) ? 0 : numValue;
        }

        setCurrentThuNhap(prev => ({
            ...prev,
            [field]: processedValue
        }));
    };

    const validateThuNhap = (thuNhap) => {
        const errors = [];
        if (!thuNhap['IDTHUNHAP']) errors.push('Mã thu nhập không được để trống');
        if (!thuNhap['TÊN THU NHẬP']) errors.push('Tên thu nhập không được để trống');
        if (!thuNhap['ĐƠN VỊ TÍNH']) errors.push('Đơn vị tính không được để trống');

        // Kiểm tra LƯƠNG phải là số
        if (isNaN(parseFloat(thuNhap['LƯƠNG']))) {
            errors.push('Lương phải là số');
        }

        return errors;
    };

    // Save thuNhap
    const handleSaveThuNhap = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateThuNhap(currentThuNhap);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            // Create a copy of thuNhap to process
            let thuNhapToSave = { ...currentThuNhap };

            if (isEditMode) {
                // Edit existing thuNhap
                await authUtils.apiRequest('THUNHAP', 'Edit', {
                    "Rows": [thuNhapToSave]
                });
                toast.success('Cập nhật thông tin lương thành công!');
            } else {
                // Create new thuNhap
                const existingThuNhaps = await authUtils.apiRequest('THUNHAP', 'Find', {});

                // Check if IDTHUNHAP already exists
                const exists = existingThuNhaps.some(tn =>
                    tn['IDTHUNHAP'] === thuNhapToSave['IDTHUNHAP']
                );

                if (exists) {
                    toast.error('Mã thu nhập này đã tồn tại!');
                    setIsSubmitting(false);
                    return;
                }

                await authUtils.apiRequest('THUNHAP', 'Add', {
                    "Rows": [thuNhapToSave]
                });
                toast.success('Thêm thu nhập mới thành công!');
            }

            await fetchThuNhaps();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving salary:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin thu nhập'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (thuNhap) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa thu nhập!');
            return;
        }

        setThuNhapToDelete(thuNhap);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setThuNhapToDelete(null);
    };

    const handleDeleteThuNhap = async () => {
        if (!thuNhapToDelete) return;

        try {
            setIsDeleting(true);
            await authUtils.apiRequest('THUNHAP', 'Delete', {
                "Rows": [{ "IDTHUNHAP": thuNhapToDelete['IDTHUNHAP'] }]
            });
            toast.success('Xóa thu nhập thành công!');
            await fetchThuNhaps();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting salary:', error);
            toast.error('Có lỗi xảy ra khi xóa thu nhập');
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
        const sortableItems = [...thuNhaps];
        if (sortConfig.key) {
            sortableItems.sort((a, b) => {
                const keyA = a[sortConfig.key] || '';
                const keyB = b[sortConfig.key] || '';

                if (keyA < keyB) {
                    return sortConfig.direction === 'ascending' ? -1 : 1;
                }
                if (keyA > keyB) {
                    return sortConfig.direction === 'ascending' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [thuNhaps, sortConfig]);

    // Get unique đơn vị tính for filtering
    const donViTinhs = ['TẤT CẢ', ...new Set(thuNhaps.map(tn => tn['ĐƠN VỊ TÍNH']).filter(Boolean))];

    // Filtering
    const filteredItems = getSortedItems().filter(thuNhap => {
        const matchesSearch =
            (thuNhap['IDTHUNHAP']?.toLowerCase().includes(search.toLowerCase()) ||
                thuNhap['TÊN THU NHẬP']?.toLowerCase().includes(search.toLowerCase()) ||
                thuNhap['GHI CHÚ']?.toLowerCase().includes(search.toLowerCase()));

        const matchesDonViTinh = filterDonViTinh === 'TẤT CẢ' || thuNhap['ĐƠN VỊ TÍNH'] === filterDonViTinh;

        return matchesSearch && matchesDonViTinh;
    });

    // Pagination
    const paginatedItems = filteredItems.slice(
        (currentPage - 1) * rowsPerPage,
        currentPage * rowsPerPage
    );

    // Tính tổng số trang
    const totalPages = Math.ceil(filteredItems.length / rowsPerPage);

    // Thêm hàm xử lý chuyển trang
    const handlePageChange = (page) => {
        setCurrentPage(page);
        // Cuộn lên đầu bảng khi chuyển trang
        if (tableRef.current) {
            tableRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    };

    // Thêm hàm xử lý khi thay đổi số hàng trên mỗi trang
    const handleRowsPerPageChange = (e) => {
        setRowsPerPage(parseInt(e.target.value));
        setCurrentPage(1);  // Reset về trang đầu tiên
    };

    // Get sort direction icon
    const getSortIcon = (key) => {
        if (sortConfig.key !== key) {
            return null;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    // Thêm đơn vị tính mới
    const handleAddDonViTinh = () => {
        if (!newDonViTinh.trim()) return;

        if (donViTinhList.includes(newDonViTinh.trim())) {
            toast.warning('Đơn vị tính này đã tồn tại!');
            return;
        }

        setDonViTinhList([...donViTinhList, newDonViTinh.trim()]);
        handleInputChange('ĐƠN VỊ TÍNH', newDonViTinh.trim());
        setNewDonViTinh('');
        setShowAddDonViTinh(false);
    };
// Add this handler function to your component
const handleCopyThuNhap = (thuNhap) => {
    if (!isAdmin && !isManager) {
        toast.error('Bạn không có quyền thực hiện chức năng này!');
        return;
    }

    setIsEditMode(false); // Set to ADD mode
    const newId = generateNewID();
    setCurrentThuNhap({
        'IDTHUNHAP': newId,
        'TÊN THU NHẬP': `${thuNhap['TÊN THU NHẬP']} (Sao chép)`,
        'ĐƠN VỊ TÍNH': thuNhap['ĐƠN VỊ TÍNH'] || '',
        'LƯƠNG': thuNhap['LƯƠNG'] || 0,
        'GHI CHÚ': thuNhap['GHI CHÚ'] || ''
    });
    setShowModal(true);
    toast.info('Đã sao chép thông tin. Vui lòng chỉnh sửa và lưu.');
};
    // Format currency
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(value);
    };

    // Format display value based on unit
    const formatValue = (value, unit) => {
        if (unit === 'VND') {
            return formatCurrency(value);
        } else if (unit === '%') {
            return `${value}%`;
        } else {
            return value.toString();
        }
    };

    return (
        <div className="h-[calc(100vh-7rem)]">
            <div className="mx-auto">
                <div className="bg-white rounded-xl shadow-sm p-5 mb-6 border border-gray-100">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <h1 className="text-2xl font-bold text-gray-800">Cấu Hình Lương</h1>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setShowFilters(!showFilters)}
                                className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2 transition-colors shadow-sm"
                            >
                                <Filter className="w-4 h-4" />
                                {showFilters ? "Ẩn bộ lọc" : "Bộ lọc"}
                            </button>
                            {(isAdmin || isManager) && (
                                <button
                                    onClick={() => handleOpenModal()}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    Thêm thu nhập
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Search and Filter Section */}
                    <div className="mb-6 space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Tìm kiếm theo mã, tên hoặc ghi chú..."
                                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>

                        {showFilters && (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div>
                                    <h3 className="text-sm font-medium text-gray-700 mb-3">Lọc theo đơn vị tính:</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {donViTinhs.map((dvt, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setFilterDonViTinh(dvt)}
                                                className={`px-3 py-1.5 rounded-full text-sm ${filterDonViTinh === dvt
                                                    ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                    }`}
                                            >
                                                {dvt}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Statistics cards */}
                    <div className="grid grid-cols-2 md:grid-cols-2 gap-4 mb-6">
                        <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                            <h3 className="text-sm text-blue-700 mb-1">Tổng số thu nhập</h3>
                            <p className="text-2xl font-bold text-blue-800">{thuNhaps.length}</p>
                        </div>

                        <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                            <h3 className="text-sm text-green-700 mb-1">Số loại đơn vị tính</h3>
                            <p className="text-2xl font-bold text-green-800">
                                {new Set(thuNhaps.map(tn => tn['ĐƠN VỊ TÍNH']).filter(Boolean)).size}
                            </p>
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="overflow-x-auto" ref={tableRef}>
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col"
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('IDTHUNHAP')}>
                                        Mã thu nhập {getSortIcon('IDTHUNHAP')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('TÊN THU NHẬP')}>
                                        Tên thu nhập {getSortIcon('TÊN THU NHẬP')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('ĐƠN VỊ TÍNH')}>
                                        Đơn vị tính {getSortIcon('ĐƠN VỊ TÍNH')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('LƯƠNG')}>
                                        Lương {getSortIcon('LƯƠNG')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        Ghi chú
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((thuNhap, index) => (
                                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                                {thuNhap['IDTHUNHAP']}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {thuNhap['TÊN THU NHẬP']}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {thuNhap['ĐƠN VỊ TÍNH'] || '—'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 text-right">
                                                {formatValue(thuNhap['LƯƠNG'] || 0, thuNhap['ĐƠN VỊ TÍNH'])}
                                            </td>
                                            <td className="px-4 py-4 text-sm text-gray-700">
                                                <div className="max-w-xs truncate">{thuNhap['GHI CHÚ'] || '—'}</div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 text-center">
                                                <div className="flex justify-center space-x-2">
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleCopyThuNhap(thuNhap)}
                                                                className="text-blue-600 hover:text-blue-900 p-1.5 rounded-full hover:bg-blue-50"
                                                                title="Sao chép thu nhập"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                                                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
                                                                </svg>
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenModal(thuNhap)}
                                                                className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded-full hover:bg-indigo-50"
                                                                title="Sửa thông tin thu nhập"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(thuNhap)}
                                                                className="text-red-600 hover:text-red-900 p-1.5 rounded-full hover:bg-red-50"
                                                                title="Xóa thu nhập"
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
                                        <td colSpan="6" className="px-4 py-6 text-center text-sm text-gray-500">
                                            Không tìm thấy thu nhập nào phù hợp với tiêu chí tìm kiếm
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Phân trang */}
                    {filteredItems.length > 0 && (
                        <div className="bg-white px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
                            <div className="flex-1 flex justify-between sm:hidden">
                                <button
                                    onClick={() => handlePageChange(currentPage - 1)}
                                    disabled={currentPage === 1}
                                    className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    Trước
                                </button>
                                <button
                                    onClick={() => handlePageChange(currentPage + 1)}
                                    disabled={currentPage === totalPages}
                                    className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-700 hover:bg-gray-50'
                                        }`}
                                >
                                    Sau
                                </button>
                            </div>
                            <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                                <div>
                                    <p className="text-sm text-gray-700">
                                        Hiển thị <span className="font-medium">{(currentPage - 1) * rowsPerPage + 1}</span> đến{' '}
                                        <span className="font-medium">
                                            {Math.min(currentPage * rowsPerPage, filteredItems.length)}
                                        </span>{' '}
                                        trong tổng số <span className="font-medium">{filteredItems.length}</span> thu nhập
                                    </p>
                                </div>
                                <div className="flex items-center">
                                    <div className="mr-4">
                                        <select
                                            value={rowsPerPage}
                                            onChange={handleRowsPerPageChange}
                                            className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
                                        >
                                            <option value={5}>5 dòng/trang</option>
                                            <option value={10}>10 dòng/trang</option>
                                            <option value={20}>20 dòng/trang</option>
                                            <option value={50}>50 dòng/trang</option>
                                        </select>
                                    </div>
                                    <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                        <button
                                            onClick={() => handlePageChange(currentPage - 1)}
                                            disabled={currentPage === 1}
                                            className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                                                }`}
                                        >
                                            <span className="sr-only">Trang trước</span>
                                            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>

                                        {/* Tạo các nút cho từng trang */}
                                        {[...Array(totalPages)].map((_, index) => {
                                            const pageNumber = index + 1;
                                            const isInRange =
                                                pageNumber <= 2 ||
                                                pageNumber > totalPages - 2 ||
                                                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1);

                                            // Hiển thị nút trang hoặc dấu chấm lửng
                                            if (isInRange) {
                                                return (
                                                    <button
                                                        key={index}
                                                        onClick={() => handlePageChange(pageNumber)}
                                                        aria-current={currentPage === pageNumber ? "page" : undefined}
                                                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === pageNumber
                                                                ? 'z-10 bg-indigo-50 border-indigo-500 text-indigo-600'
                                                                : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                                                            }`}
                                                    >
                                                        {pageNumber}
                                                    </button>
                                                );
                                            } else if (
                                                (pageNumber === 3 && currentPage > 4) ||
                                                (pageNumber === totalPages - 2 && currentPage < totalPages - 3)
                                            ) {
                                                return (
                                                    <span
                                                        key={index}
                                                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                                                    >
                                                        ...
                                                    </span>
                                                );
                                            }
                                            return null;
                                        })}

                                        <button
                                            onClick={() => handlePageChange(currentPage + 1)}
                                            disabled={currentPage === totalPages}
                                            className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300 cursor-not-allowed' : 'text-gray-500 hover:bg-gray-50'
                                                }`}
                                        >
                                            <span className="sr-only">Trang sau</span>
                                            <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                                                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
                                            </svg>
                                        </button>
                                    </nav>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit ThuNhap Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-6">
                        <div className="flex justify-between items-center border-b border-gray-200 pb-4 mb-5">
                            <h2 className="text-xl font-bold text-gray-800">
                                {isEditMode ? 'Cập nhật thông tin thu nhập' : 'Thêm thu nhập mới'}
                            </h2>
                            <button
                                onClick={handleCloseModal}
                                className="text-gray-500 hover:text-gray-700 focus:outline-none"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Mã thu nhập */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Mã thu nhập <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={currentThuNhap['IDTHUNHAP']}
                                        onChange={(e) => handleInputChange('IDTHUNHAP', e.target.value)}
                                        className={`p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500 ${isEditMode ? 'bg-gray-100' : ''}`}
                                        placeholder="Mã thu nhập"
                                        readOnly={isEditMode}
                                        required
                                    />
                                    {isEditMode && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            Mã thu nhập không thể thay đổi sau khi đã tạo.
                                        </p>
                                    )}
                                </div>

                                {/* Tên thu nhập */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Tên thu nhập <span className="text-red-500">*</span>
                                    </label>
                                    <input
                                        type="text"
                                        value={currentThuNhap['TÊN THU NHẬP']}
                                        onChange={(e) => handleInputChange('TÊN THU NHẬP', e.target.value)}
                                        className="p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                        placeholder="Nhập tên thu nhập"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {/* Đơn vị tính */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Đơn vị tính <span className="text-red-500">*</span>
                                    </label>
                                    <div className="relative">
                                        {!showAddDonViTinh ? (
                                            <div className="flex items-center">
                                                <select
                                                    value={currentThuNhap['ĐƠN VỊ TÍNH']}
                                                    onChange={(e) => handleInputChange('ĐƠN VỊ TÍNH', e.target.value)}
                                                    className="p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                    required
                                                >
                                                    <option value="">-- Chọn đơn vị tính --</option>
                                                    {donViTinhList.map((dvt, index) => (
                                                        <option key={index} value={dvt}>
                                                            {dvt}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type="button"
                                                    onClick={() => setShowAddDonViTinh(true)}
                                                    className="ml-2 px-3 py-2.5 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors"
                                                    title="Thêm đơn vị tính mới"
                                                >
                                                    <Plus className="h-4 w-4" />
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="flex items-center">
                                                <input
                                                    type="text"
                                                    value={newDonViTinh}
                                                    onChange={(e) => setNewDonViTinh(e.target.value)}
                                                    className="p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                    placeholder="Nhập đơn vị tính mới"
                                                    autoFocus
                                                />
                                                <button
                                                    type="button"
                                                    onClick={handleAddDonViTinh}
                                                    className="ml-2 px-3 py-2.5 bg-green-50 text-green-600 rounded-lg hover:bg-green-100 transition-colors"
                                                    title="Lưu đơn vị tính mới"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                                    </svg>
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setShowAddDonViTinh(false);
                                                        setNewDonViTinh('');
                                                    }}
                                                    className="ml-1 px-3 py-2.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors"
                                                    title="Hủy"
                                                >
                                                    <X className="h-4 w-4" />
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Lương */}
                           {/* Lương */}
<div>
    <label className="block text-sm font-medium text-gray-700 mb-1">
        Lương <span className="text-red-500">*</span>
    </label>
    <div className="relative">
        <input
            type="number"
            value={currentThuNhap['LƯƠNG']}
            onChange={(e) => handleInputChange('LƯƠNG', e.target.value)}
            className="p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Nhập mức lương"
            min="0"
            step={currentThuNhap['ĐƠN VỊ TÍNH'] === '%' ? '0.1' : '1000'}
            required
        />
        {currentThuNhap['ĐƠN VỊ TÍNH'] && (
            <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                {currentThuNhap['ĐƠN VỊ TÍNH']}
            </span>
        )}
    </div>
    <p className="text-xs text-gray-500 mt-1">
        {currentThuNhap['ĐƠN VỊ TÍNH'] === 'VND' 
            ? `Nhập số tiền (${formatCurrency(currentThuNhap['LƯƠNG'] || 0).replace('₫', 'VND')})` 
            : currentThuNhap['ĐƠN VỊ TÍNH'] === '%' 
                ? 'Nhập tỷ lệ phần trăm' 
                : 'Nhập giá trị'}
    </p>
</div>
                            </div>

                            {/* Ghi chú */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Ghi chú
                                </label>
                                <textarea
                                    value={currentThuNhap['GHI CHÚ']}
                                    onChange={(e) => handleInputChange('GHI CHÚ', e.target.value)}
                                    className="p-2.5 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                    placeholder="Nhập ghi chú (không bắt buộc)"
                                    rows="3"
                                />
                            </div>
                        </div>

                        {/* Footer with buttons */}
                        <div className="flex justify-end gap-3 pt-5 mt-6 border-t border-gray-200">
                            <button
                                onClick={handleCloseModal}
                                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors shadow-sm flex items-center"
                                disabled={isSubmitting}
                            >
                                <X className="h-4 w-4 mr-1" />
                                Hủy
                            </button>
                            <button
                                onClick={handleSaveThuNhap}
                                disabled={isSubmitting}
                                className={`px-5 py-2 bg-indigo-600 text-white rounded-lg ${isSubmitting
                                    ? 'opacity-50 cursor-not-allowed'
                                    : 'hover:bg-indigo-700 hover:shadow-md'
                                    } flex items-center gap-2 transition-all`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Đang lưu...
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        Lưu thu nhập
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && thuNhapToDelete && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
                        <div className="flex justify-between items-center border-b border-gray-200 pb-4 mb-5">
                            <h2 className="text-xl font-bold text-gray-800">Xác nhận xóa</h2>
                            <button
                                onClick={handleCloseDeleteConfirmation}
                                className="text-gray-500 hover:text-gray-700 focus:outline-none"
                                disabled={isDeleting}
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5">
                            <div className="bg-red-50 border border-red-100 rounded-lg p-4">
                                <p className="text-red-700">
                                    Bạn có chắc chắn muốn xóa thu nhập <span className="font-bold">{thuNhapToDelete['TÊN THU NHẬP']}</span>?
                                </p>
                                <p className="text-sm text-red-600 mt-2">
                                    Hành động này không thể hoàn tác và sẽ xóa tất cả thông tin của thu nhập này.
                                </p>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                                <button
                                    onClick={handleCloseDeleteConfirmation}
                                    className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors shadow-sm"
                                    disabled={isDeleting}
                                >
                                    Hủy
                                </button>
                                <button
                                    onClick={handleDeleteThuNhap}
                                    disabled={isDeleting}
                                    className={`px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 flex items-center gap-2 transition-colors shadow-sm ${isDeleting ? 'opacity-50 cursor-not-allowed' : ''}`}
                                >
                                    {isDeleting ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            Đang xóa...
                                        </>
                                    ) : (
                                        <>
                                            <Trash className="h-4 w-4" />
                                            Xóa thu nhập
                                        </>
                                    )}
                                </button>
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

export default LuongCauHinh;