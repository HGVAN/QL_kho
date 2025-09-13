import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
    Plus, Edit, Trash, Search, Filter, Image, X, Upload, CheckCircle,
    UserCircle, User, Shield, UserCheck
} from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';
import { useNavigate } from 'react-router-dom';

const NhanVien = () => {
    // State Management
    const navigate = useNavigate();

    const [employees, setEmployees] = useState([]);
    const [currentEmployee, setCurrentEmployee] = useState({
        'MANV': '',
        'HOVATEN': '',
        'SODT': '',
        'VITRI': '',
        'PHONGBAN': '',
        'username': '',
        'password': '',
        'Phân quyền': 'Nhân viên',
        'Email': '',
        'Image': ''
    });

    const [showModal, setShowModal] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
    const [employeeToDelete, setEmployeeToDelete] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showFilters, setShowFilters] = useState(false);
    const [sortConfig, setSortConfig] = useState({ key: null, direction: 'ascending' });
    const [isEditMode, setIsEditMode] = useState(false);
    const [filterDepartment, setFilterDepartment] = useState('TẤT CẢ');
    const [filterPosition, setFilterPosition] = useState('TẤT CẢ');
    const [filterRole, setFilterRole] = useState('TẤT CẢ');
    const [selectedImage, setSelectedImage] = useState(null);
    const [isAdmin, setIsAdmin] = useState(false);
    const [isManager, setIsManager] = useState(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const dropZoneRef = useRef(null);
    const tableRef = useRef(null);
    const [isDragging, setIsDragging] = useState(false);
    const [mainTab, setMainTab] = useState('all');
    const [showSearch, setShowSearch] = useState(false);

    const handleViewEmployeeDetail = (employeeId) => {
        navigate(`/nhanvien/chitiet/${employeeId}`);
    };

    // Fetch data
    const fetchEmployees = async () => {
        try {
            const response = await authUtils.apiRequest('DSNV', 'Find', {});
            setEmployees(response || []);
        } catch (error) {
            console.error('Error fetching employee list:', error);
            toast.error('Lỗi khi tải danh sách nhân viên');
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
        fetchEmployees();
    }, []);

    // Image upload handler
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
                handleInputChange('Image', result.url);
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

            setCurrentEmployee(prev => ({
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

    // Modal handlers
    const handleOpenModal = (employee = null) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền thực hiện chức năng này!');
            return;
        }

        if (employee) {
            setIsEditMode(true);
            setCurrentEmployee({
                'MANV': employee['MANV'] || '',
                'HOVATEN': employee['HOVATEN'] || '',
                'SODT': employee['SODT'] || '',
                'VITRI': employee['VITRI'] || '',
                'PHONGBAN': employee['PHONGBAN'] || '',
                'username': employee['username'] || '',
                'password': employee['password'] || '',
                'Phân quyền': employee['Phân quyền'] || 'Nhân viên',
                'Email': employee['Email'] || '',
                'Image': employee['Image'] || ''
            });
            setSelectedImage(employee['Image'] || null);
        } else {
            setIsEditMode(false);
            setCurrentEmployee({
                'MANV': generateEmployeeCode(),
                'HOVATEN': '',
                'SODT': '',
                'VITRI': '',
                'PHONGBAN': '',
                'username': '',
                'password': '',
                'Phân quyền': 'Nhân viên',
                'Email': '',
                'Image': ''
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

    // Generate employee code
    const generateEmployeeCode = () => {
        const prefix = 'NV';

        let maxSeq = 0;
        const pattern = new RegExp(`^${prefix}(\\d{4})$`);

        employees.forEach(emp => {
            const code = emp['MANV'] || '';
            const match = code.match(pattern);
            if (match) {
                const seq = parseInt(match[1], 10);
                if (seq > maxSeq) maxSeq = seq;
            }
        });

        const newSeq = (maxSeq + 1).toString().padStart(4, '0');
        return `${prefix}${newSeq}`;
    };

    // Form handlers
    const handleInputChange = (field, value) => {
        setCurrentEmployee(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleImageChange = (event) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];

            const validation = authUtils.validateImage(file);

            if (!validation.isValid) {
                toast.error(validation.errors.join('\n'));
                return;
            }

            setCurrentEmployee(prev => ({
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

    const validateEmployee = (employee) => {
        const errors = [];
        if (!employee['MANV']) errors.push('Mã nhân viên không được để trống');
        if (!employee['HOVATEN']) errors.push('Họ và tên không được để trống');
        if (!employee['Email']) errors.push('Email không được để trống');
        if (!employee['SODT']) errors.push('Số điện thoại không được để trống');
        if (!employee['username']) errors.push('Tên đăng nhập không được để trống');
        if (!employee['password']) errors.push('Mật khẩu không được để trống');

        if (employee['Email'] && !/\S+@\S+\.\S+/.test(employee['Email'])) {
            errors.push('Email không hợp lệ');
        }

        if (employee['SODT'] && !/^[0-9]{10,11}$/.test(employee['SODT'])) {
            errors.push('Số điện thoại không hợp lệ (10-11 số)');
        }

        return errors;
    };

    // Save employee
    const handleSaveEmployee = async () => {
        if (isSubmitting || (!isAdmin && !isManager)) {
            if (!isAdmin && !isManager) {
                toast.error('Bạn không có quyền thực hiện chức năng này!');
            }
            return;
        }

        try {
            setIsSubmitting(true);
            const errors = validateEmployee(currentEmployee);
            if (errors.length > 0) {
                toast.error(errors.join('\n'));
                setIsSubmitting(false);
                return;
            }

            let employeeToSave = { ...currentEmployee };

            if (employeeToSave['FILE_IMAGE']) {
                try {
                    const uploadResult = await authUtils.uploadImage(employeeToSave['FILE_IMAGE']);
                    if (uploadResult && uploadResult.success && uploadResult.url) {
                        employeeToSave['Image'] = uploadResult.url;
                    } else {
                        throw new Error("Không thể lấy URL ảnh");
                    }
                } catch (error) {
                    toast.error('Lỗi khi tải ảnh: ' + error.message);
                    setIsSubmitting(false);
                    return;
                }
            }

            delete employeeToSave['FILE_IMAGE'];

            if (isEditMode) {
                await authUtils.apiRequest('DSNV', 'Edit', {
                    "Rows": [employeeToSave]
                });
                toast.success('Cập nhật thông tin nhân viên thành công!');
            } else {
                await authUtils.apiRequest('DSNV', 'Add', {
                    "Rows": [employeeToSave]
                });
                toast.success('Thêm nhân viên mới thành công!');
            }

            await fetchEmployees();
            handleCloseModal();
        } catch (error) {
            console.error('Error saving employee:', error);
            toast.error('Có lỗi xảy ra: ' + (error.message || 'Không thể lưu thông tin nhân viên'));
        } finally {
            setIsSubmitting(false);
        }
    };

    // Delete handlers
    const handleOpenDeleteConfirmation = (employee) => {
        if (!isAdmin && !isManager) {
            toast.error('Bạn không có quyền xóa nhân viên!');
            return;
        }

        setEmployeeToDelete(employee);
        setShowDeleteConfirmation(true);
    };

    const handleCloseDeleteConfirmation = () => {
        setShowDeleteConfirmation(false);
        setEmployeeToDelete(null);
    };

    const handleDeleteEmployee = async () => {
        if (!employeeToDelete) return;

        try {
            setIsDeleting(true);
            await authUtils.apiRequest('DSNV', 'Delete', {
                "Rows": [{ "MANV": employeeToDelete['MANV'] }]
            });
            toast.success('Xóa nhân viên thành công!');
            await fetchEmployees();
            handleCloseDeleteConfirmation();
        } catch (error) {
            console.error('Error deleting employee:', error);
            toast.error('Có lỗi xảy ra khi xóa nhân viên');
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
        const sortableItems = [...employees];

        sortableItems.sort((a, b) => {
            const getPriority = (role) => {
                if (role === 'Admin') return 0;
                if (role === 'Quản lý') return 1;
                return 2;
            };
            const priA = getPriority(a['Phân quyền']);
            const priB = getPriority(b['Phân quyền']);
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
    }, [employees, sortConfig]);

    // Get unique departments, positions and roles for filtering from existing data
    const departments = ['TẤT CẢ', ...new Set(employees.map(emp => emp['PHONGBAN']).filter(Boolean))];
    const positions = ['TẤT CẢ', ...new Set(employees.map(emp => emp['VITRI']).filter(Boolean))];
    const roles = ['TẤT CẢ', 'Admin', 'Quản lý', 'Nhân viên'];

    // Filtering
    const filteredItems = getSortedItems().filter(employee => {
        const matchesSearch =
            (employee['HOVATEN']?.toLowerCase().includes(search.toLowerCase()) ||
                employee['MANV']?.toLowerCase().includes(search.toLowerCase()) ||
                employee['Email']?.toLowerCase().includes(search.toLowerCase()) ||
                employee['SODT']?.toLowerCase().includes(search.toLowerCase()));

        const matchesDepartment = filterDepartment === 'TẤT CẢ' || employee['PHONGBAN'] === filterDepartment;
        const matchesPosition = filterPosition === 'TẤT CẢ' || employee['VITRI'] === filterPosition;
        const matchesRole = filterRole === 'TẤT CẢ' || employee['Phân quyền'] === filterRole;

        const matchesTab = (() => {
            switch (mainTab) {
                case 'all':
                    return true;
                case 'admin':
                    return employee['Phân quyền'] === 'Admin';
                case 'manager':
                    return employee['Phân quyền'] === 'Quản lý';
                case 'employee':
                    return employee['Phân quyền'] === 'Nhân viên';
                default:
                    return true;
            }
        })();

        return matchesSearch && matchesDepartment && matchesPosition && matchesRole && matchesTab;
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
            return null;
        }
        return sortConfig.direction === 'ascending' ? '↑' : '↓';
    };

    const getRoleBadgeColor = (role) => {
        switch (role) {
            case 'Admin':
                return 'bg-red-100 text-red-800 border border-red-200';
            case 'Quản lý':
                return 'bg-blue-100 text-blue-800 border border-blue-200';
            case 'Nhân viên':
                return 'bg-green-100 text-green-800 border border-green-200';
            default:
                return 'bg-gray-100 text-gray-800 border border-gray-200';
        }
    };

    return (
        <div className="h-[calc(100vh-7rem)]">
            <div className="mx-auto">
                <div className="bg-white rounded-xl shadow-sm p-5 mb-6 border border-gray-100">
                    {/* Header Section */}
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                        <h1 className="text-2xl font-bold text-gray-800">Quản Lý Nhân Viên</h1>
                        <div className="flex flex-wrap gap-2">
                            <button
                                onClick={() => setShowSearch(!showSearch)}
                                className={`px-4 py-2 border rounded-lg flex items-center gap-2 transition-colors shadow-sm ${showSearch || search
                                    ? 'bg-indigo-50 text-indigo-700 border-indigo-300'
                                    : 'text-gray-700 bg-white border-gray-300 hover:bg-gray-50'
                                    }`}
                            >
                                <Search className="w-4 h-4" />
                            </button>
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
                                    Thêm nhân viên
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Search and Filter Section */}
                    <div className="mb-6 space-y-4">
                        {/* Search Section */}
                        {showSearch && (
                            <div className="bg-blue-50 p-4 rounded-lg border border-blue-200 transition-all duration-300 ease-in-out mb-4">
                                <div className="flex items-center justify-between mb-3">
                                    <h3 className="text-sm font-medium text-blue-800 flex items-center">
                                        <Search className="w-4 h-4 mr-2" />
                                        Tìm kiếm nhân viên
                                    </h3>
                                    {search && (
                                        <button
                                            onClick={() => {
                                                setSearch('');
                                                setCurrentPage(1);
                                            }}
                                            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
                                        >
                                            <X className="w-3 h-3" />
                                            Xóa tìm kiếm
                                        </button>
                                    )}
                                </div>
                                <div className="relative">
                                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-blue-400" />
                                    <input
                                        type="text"
                                        placeholder="Tìm kiếm theo tên, mã, email hoặc số điện thoại..."
                                        className="w-full pl-10 pr-4 py-3 border border-blue-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all bg-white"
                                        value={search}
                                        onChange={(e) => {
                                            setSearch(e.target.value);
                                            setCurrentPage(1);
                                        }}
                                        autoFocus
                                    />
                                </div>
                                {search && (
                                    <div className="mt-3 text-sm text-blue-700">
                                        <span className="font-medium">Tìm thấy:</span> {filteredItems.length} nhân viên
                                    </div>
                                )}
                            </div>
                        )}

                        {showFilters && (
                            <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {/* Department filter */}
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Lọc theo phòng ban:</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {departments.map((dept, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setFilterDepartment(dept)}
                                                    className={`px-3 py-1.5 rounded-full text-sm ${filterDepartment === dept
                                                        ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {dept}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Position filter */}
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Lọc theo vị trí:</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {positions.map((pos, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setFilterPosition(pos)}
                                                    className={`px-3 py-1.5 rounded-full text-sm ${filterPosition === pos
                                                        ? 'bg-blue-100 text-blue-800 border border-blue-200'
                                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {pos}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Role filter */}
                                    <div>
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Lọc theo phân quyền:</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {roles.map((role, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setFilterRole(role)}
                                                    className={`px-3 py-1.5 rounded-full text-sm ${filterRole === role
                                                        ? 'bg-green-100 text-green-800 border border-green-200'
                                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {role}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Statistics cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
                        {/* Tất cả nhân viên */}
                        <div
                            onClick={() => { setMainTab('all'); setCurrentPage(1); }}
                            className={`relative group cursor-pointer transition-all duration-200 transform hover:scale-105 ${mainTab === 'all'
                                ? 'bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg ring-2 ring-indigo-300'
                                : 'bg-white hover:bg-indigo-50 text-gray-700 hover:text-indigo-700 border border-gray-200 hover:border-indigo-300'
                                } rounded-xl p-4 shadow-sm hover:shadow-md`}
                        >
                            <div className="flex flex-col items-center space-y-2">
                                <div className={`p-2 rounded-lg ${mainTab === 'all'
                                    ? 'bg-white/20'
                                    : 'bg-indigo-100 group-hover:bg-indigo-200'
                                    }`}>
                                    <User className={`h-5 w-5 ${mainTab === 'all' ? 'text-white' : 'text-indigo-600'
                                        }`} />
                                </div>
                                <div className="text-center">
                                    <p className={`text-xs font-medium mb-1 ${mainTab === 'all' ? 'text-white/90' : 'text-gray-600 group-hover:text-indigo-600'
                                        }`}>
                                        Tất cả
                                    </p>
                                    <p className={`text-lg font-bold ${mainTab === 'all' ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        {employees.length}
                                    </p>
                                </div>
                            </div>
                            {mainTab === 'all' && (
                                <div className="absolute top-1 right-1">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                            )}
                        </div>

                        {/* Admin */}
                        <div
                            onClick={() => { setMainTab('admin'); setCurrentPage(1); }}
                            className={`relative group cursor-pointer transition-all duration-200 transform hover:scale-105 ${mainTab === 'admin'
                                ? 'bg-gradient-to-br from-red-500 to-red-600 text-white shadow-lg ring-2 ring-red-300'
                                : 'bg-white hover:bg-red-50 text-gray-700 hover:text-red-700 border border-gray-200 hover:border-red-300'
                                } rounded-xl p-4 shadow-sm hover:shadow-md`}
                        >
                            <div className="flex flex-col items-center space-y-2">
                                <div className={`p-2 rounded-lg ${mainTab === 'admin'
                                    ? 'bg-white/20'
                                    : 'bg-red-100 group-hover:bg-red-200'
                                    }`}>
                                    <Shield className={`h-5 w-5 ${mainTab === 'admin' ? 'text-white' : 'text-red-600'
                                        }`} />
                                </div>
                                <div className="text-center">
                                    <p className={`text-xs font-medium mb-1 ${mainTab === 'admin' ? 'text-white/90' : 'text-gray-600 group-hover:text-red-600'
                                        }`}>
                                        Admin
                                    </p>
                                    <p className={`text-lg font-bold ${mainTab === 'admin' ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        {employees.filter(emp => emp['Phân quyền'] === 'Admin').length}
                                    </p>
                                </div>
                            </div>
                            {mainTab === 'admin' && (
                                <div className="absolute top-1 right-1">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                            )}
                        </div>

                        {/* Quản lý */}
                        <div
                            onClick={() => { setMainTab('manager'); setCurrentPage(1); }}
                            className={`relative group cursor-pointer transition-all duration-200 transform hover:scale-105 ${mainTab === 'manager'
                                ? 'bg-gradient-to-br from-blue-500 to-blue-600 text-white shadow-lg ring-2 ring-blue-300'
                                : 'bg-white hover:bg-blue-50 text-gray-700 hover:text-blue-700 border border-gray-200 hover:border-blue-300'
                                } rounded-xl p-4 shadow-sm hover:shadow-md`}
                        >
                            <div className="flex flex-col items-center space-y-2">
                                <div className={`p-2 rounded-lg ${mainTab === 'manager'
                                    ? 'bg-white/20'
                                    : 'bg-blue-100 group-hover:bg-blue-200'
                                    }`}>
                                    <UserCheck className={`h-5 w-5 ${mainTab === 'manager' ? 'text-white' : 'text-blue-600'
                                        }`} />
                                </div>
                                <div className="text-center">
                                    <p className={`text-xs font-medium mb-1 ${mainTab === 'manager' ? 'text-white/90' : 'text-gray-600 group-hover:text-blue-600'
                                        }`}>
                                        Quản lý
                                    </p>
                                    <p className={`text-lg font-bold ${mainTab === 'manager' ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        {employees.filter(emp => emp['Phân quyền'] === 'Quản lý').length}
                                    </p>
                                </div>
                            </div>
                            {mainTab === 'manager' && (
                                <div className="absolute top-1 right-1">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                            )}
                        </div>

                        {/* Nhân viên */}
                        <div
                            onClick={() => { setMainTab('employee'); setCurrentPage(1); }}
                            className={`relative group cursor-pointer transition-all duration-200 transform hover:scale-105 ${mainTab === 'employee'
                                ? 'bg-gradient-to-br from-green-500 to-green-600 text-white shadow-lg ring-2 ring-green-300'
                                : 'bg-white hover:bg-green-50 text-gray-700 hover:text-green-700 border border-gray-200 hover:border-green-300'
                                } rounded-xl p-4 shadow-sm hover:shadow-md`}
                        >
                            <div className="flex flex-col items-center space-y-2">
                                <div className={`p-2 rounded-lg ${mainTab === 'employee'
                                    ? 'bg-white/20'
                                    : 'bg-green-100 group-hover:bg-green-200'
                                    }`}>
                                    <UserCircle className={`h-5 w-5 ${mainTab === 'employee' ? 'text-white' : 'text-green-600'
                                        }`} />
                                </div>
                                <div className="text-center">
                                    <p className={`text-xs font-medium mb-1 ${mainTab === 'employee' ? 'text-white/90' : 'text-gray-600 group-hover:text-green-600'
                                        }`}>
                                        Nhân viên
                                    </p>
                                    <p className={`text-lg font-bold ${mainTab === 'employee' ? 'text-white' : 'text-gray-900'
                                        }`}>
                                        {employees.filter(emp => emp['Phân quyền'] === 'Nhân viên').length}
                                    </p>
                                </div>
                            </div>
                            {mainTab === 'employee' && (
                                <div className="absolute top-1 right-1">
                                    <CheckCircle className="h-4 w-4 text-white" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Table Section */}
                    <div className="overflow-x-auto" ref={tableRef}>
                        <table className="min-w-full divide-y divide-gray-200 bg-white rounded-xl shadow-md overflow-hidden">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('MANV')}>
                                        Mã NV {getSortIcon('MANV')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('HOVATEN')}>
                                        Họ và Tên {getSortIcon('HOVATEN')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('SODT')}>
                                        SĐT {getSortIcon('SODT')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('Email')}>
                                        Email {getSortIcon('Email')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('VITRI')}>
                                        Vị trí {getSortIcon('VITRI')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('PHONGBAN')}>
                                        Phòng ban {getSortIcon('PHONGBAN')}
                                    </th>
                                    <th scope="col"
                                        className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer"
                                        onClick={() => requestSort('Phân quyền')}>
                                        Phân quyền {getSortIcon('Phân quyền')}
                                    </th>
                                    <th scope="col" className="px-4 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider text-center">
                                        Thao tác
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {paginatedItems.length > 0 ? (
                                    paginatedItems.map((employee, index) => (
                                        <tr
                                            key={index}
                                            className={`
                          group transition-all duration-150
                          ${index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}
                          hover:bg-indigo-50 hover:shadow-lg cursor-pointer
                          rounded-xl
                      `}
                                            style={{
                                                boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                                borderBottom: '1px solid #f3f4f6'
                                            }}
                                            onClick={e => {
                                                if (
                                                    e.target.tagName !== 'INPUT' &&
                                                    !e.target.closest('.action-btn')
                                                ) {
                                                    handleViewEmployeeDetail(employee['MANV']);
                                                }
                                            }}
                                        >
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700 font-medium group-hover:text-indigo-700">
                                                {employee['MANV']}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 group-hover:text-indigo-700">
                                                <div className="flex items-center gap-3">
                                                    {employee['Image'] ? (
                                                        <div className="w-10 h-10 relative flex-shrink-0">
                                                            <img
                                                                src={employee['Image']}
                                                                alt={employee['HOVATEN']}
                                                                className="w-10 h-10 object-cover rounded-full border border-gray-200 shadow"
                                                            />
                                                        </div>
                                                    ) : (
                                                        <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full border border-gray-200 flex-shrink-0">
                                                            <Image className="w-5 h-5 text-gray-400" />
                                                        </div>
                                                    )}
                                                    <span className="truncate">{employee['HOVATEN']}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {employee['SODT'] || '—'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                <div className="max-w-xs truncate">{employee['Email'] || '—'}</div>
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {employee['VITRI'] || '—'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                {employee['PHONGBAN'] || '—'}
                                            </td>
                                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-700">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(employee['Phân quyền'])}`}>
                                                    {employee['Phân quyền'] || 'Nhân viên'}
                                                </span>
                                            </td>
                                            <td
                                                className="px-4 py-4 whitespace-nowrap text-sm text-gray-500 text-center bg-white"
                                                onClick={e => e.stopPropagation()}
                                            >
                                                <div className="flex justify-center space-x-2">
                                                    {(isAdmin || isManager) && (
                                                        <>
                                                            <button
                                                                onClick={() => handleOpenModal(employee)}
                                                                className="action-btn text-indigo-600 hover:text-indigo-900 p-1.5 rounded-full hover:bg-indigo-50"
                                                                title="Sửa thông tin nhân viên"
                                                            >
                                                                <Edit className="h-4 w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => handleOpenDeleteConfirmation(employee)}
                                                                className="action-btn text-red-600 hover:text-red-900 p-1.5 rounded-full hover:bg-red-50"
                                                                title="Xóa nhân viên"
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
                                        <td colSpan="8" className="px-4 py-6 text-center text-sm text-gray-500 bg-white rounded-b-xl">
                                            Không tìm thấy nhân viên nào phù hợp với tiêu chí tìm kiếm
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* Pagination controls */}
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
                                        trong tổng số <span className="font-medium">{filteredItems.length}</span> nhân viên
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

                                        {/* Page number buttons */}
                                        {[...Array(totalPages)].map((_, index) => {
                                            const pageNumber = index + 1;
                                            const isInRange =
                                                pageNumber <= 2 ||
                                                pageNumber > totalPages - 2 ||
                                                (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1);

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

            {/* Add/Edit Employee Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex flex-col bg-white overflow-hidden">
                    {/* Header */}
                    <header className="flex justify-between items-center px-4 py-3 bg-white border-b border-gray-200 shadow-sm">
                        <div className="flex items-center gap-3 flex-1 min-w-0">
                            <button
                                onClick={handleCloseModal}
                                className="p-2 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                                </svg>
                            </button>

                            <h1 className="text-base font-semibold text-gray-800 truncate sm:text-lg md:text-xl">
                                {isEditMode ? 'Cập nhật thông tin nhân viên' : 'Thêm nhân viên mới'}
                            </h1>
                        </div>

                        <div className="flex items-center gap-2 flex-shrink-0">
                            <button
                                onClick={handleCloseModal}
                                className="p-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors flex items-center sm:px-4 sm:py-2"
                                disabled={isSubmitting}
                            >
                                <X className="h-4 w-4" />
                                <span className="hidden sm:inline sm:ml-1.5">Hủy</span>
                            </button>

                            <button
                                onClick={handleSaveEmployee}
                                disabled={isSubmitting}
                                className={`px-3 py-2 bg-indigo-600 text-white rounded-lg ${isSubmitting
                                    ? 'opacity-50 cursor-not-allowed'
                                    : 'hover:bg-indigo-700'
                                    } flex items-center gap-1.5 transition-all sm:px-4`}
                            >
                                {isSubmitting ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span className="text-sm sm:text-base">Lưu...</span>
                                    </>
                                ) : (
                                    <>
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                        </svg>
                                        <span className="text-sm sm:text-base">Lưu nhân viên</span>
                                    </>
                                )}
                            </button>
                        </div>
                    </header>

                    {/* Main Content Area with Scroll */}
                    <div className="flex-1 overflow-y-auto">
                        <div className="mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                {/* Left Column - Avatar */}
                                <div className="lg:col-span-1 flex flex-col items-center">
                                    <div className="w-full bg-white rounded-xl overflow-hidden shadow-md border border-gray-200 mb-5">
                                        <div className="p-4 flex flex-col items-center">
                                            {/* Company Logo */}
                                            <div className="mb-3 flex items-center">
                                                <img src="/logo1.png" alt="Company Logo" className="h-12" />
                                            </div>

                                            {/* Company Name */}
                                            <div className="text-center mb-4">
                                                <p className="text-xs text-gray-700 font-medium">CÔNG TY CỔ PHẦN TẬP ĐOÀN WOWS</p>
                                            </div>

                                            {/* Photo Frame */}
                                            <div className="w-32 h-40 border border-gray-300 bg-gray-50 mb-3 flex items-center justify-center overflow-hidden">
                                                {selectedImage ? (
                                                    <img
                                                        src={selectedImage}
                                                        alt="Employee preview"
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <User className="h-16 w-16 text-gray-300" />
                                                )}
                                            </div>

                                            {/* Employee ID */}
                                            <div className="w-full border-t border-b border-gray-200 py-1 text-center mb-3">
                                                <p className="text-xs text-gray-600">ID: {currentEmployee['MANV'] || '00000'}</p>
                                            </div>

                                            {/* Employee Name */}
                                            <div className="text-center mb-1">
                                                <h3 className="font-bold text-base uppercase text-gray-800">
                                                    {currentEmployee['HOVATEN'] || 'TÊN NHÂN VIÊN'}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    {currentEmployee['VITRI'] || 'Vị trí'}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Photo Upload Controls */}
                                    <div className="w-full bg-white rounded-xl overflow-hidden shadow-sm border border-gray-200 p-4">
                                        <h3 className="text-sm font-medium text-gray-700 mb-3">Hình ảnh nhân viên</h3>

                                        <div
                                            ref={dropZoneRef}
                                            onDragEnter={handleDragEnter}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            className={`p-3 border-2 border-dashed rounded-lg flex flex-col items-center justify-center bg-gray-50 transition-all cursor-pointer hover:bg-gray-100 ${isDragging ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'}`}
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
                                                        handleInputChange('Image', '');
                                                    }}
                                                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm text-red-600 hover:bg-red-50 transition-colors shadow-sm flex items-center"
                                                >
                                                    <X className="h-4 w-4 mr-1" />
                                                    Xóa ảnh
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Right Columns - Form Fields */}
                                <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Column 1 */}
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Mã nhân viên <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['MANV']}
                                                onChange={(e) => handleInputChange('MANV', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Mã nhân viên"
                                                readOnly={isEditMode}
                                                required
                                            />
                                            {isEditMode && (
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Mã nhân viên không thể thay đổi sau khi đã tạo.
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Họ và tên <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['HOVATEN']}
                                                onChange={(e) => handleInputChange('HOVATEN', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Họ và tên nhân viên"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Số điện thoại <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['SODT']}
                                                onChange={(e) => handleInputChange('SODT', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Số điện thoại"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Email <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="email"
                                                value={currentEmployee['Email']}
                                                onChange={(e) => handleInputChange('Email', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Email"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Vị trí/Chức vụ
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['VITRI']}
                                                onChange={(e) => handleInputChange('VITRI', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Nhập vị trí/chức vụ"
                                            />
                                        </div>
                                    </div>

                                    {/* Column 2 */}
                                    <div className="space-y-5">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Phòng ban
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['PHONGBAN']}
                                                onChange={(e) => handleInputChange('PHONGBAN', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Nhập phòng ban"
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Tên đăng nhập <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="text"
                                                value={currentEmployee['username']}
                                                onChange={(e) => handleInputChange('username', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Tên đăng nhập"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Mật khẩu <span className="text-red-500">*</span>
                                            </label>
                                            <input
                                                type="password"
                                                value={currentEmployee['password']}
                                                onChange={(e) => handleInputChange('password', e.target.value)}
                                                className="p-3 border border-gray-300 rounded-lg w-full focus:ring-indigo-500 focus:border-indigo-500"
                                                placeholder="Mật khẩu"
                                                required
                                            />
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Phân quyền
                                            </label>
                                            <div className="grid grid-cols-1 gap-3">
                                                {['Admin', 'Quản lý', 'Nhân viên'].map((role) => {
                                                    const isActive = currentEmployee['Phân quyền'] === role;
                                                    let bgColor = 'bg-gray-100 hover:bg-gray-200';
                                                    let textColor = 'text-gray-700';

                                                    if (isActive) {
                                                        if (role === 'Admin') {
                                                            bgColor = 'bg-red-100 hover:bg-red-200';
                                                            textColor = 'text-red-700';
                                                        } else if (role === 'Quản lý') {
                                                            bgColor = 'bg-blue-100 hover:bg-blue-200';
                                                            textColor = 'text-blue-700';
                                                        } else if (role === 'Nhân viên') {
                                                            bgColor = 'bg-green-100 hover:bg-green-200';
                                                            textColor = 'text-green-700';
                                                        }
                                                    }

                                                    return (
                                                        <button
                                                            key={role}
                                                            type="button"
                                                            onClick={() => handleInputChange('Phân quyền', role)}
                                                            className={`p-3 border rounded-lg transition-all ${isActive
                                                                ? `${bgColor} border-transparent font-medium ${textColor}`
                                                                : 'border-gray-300 text-gray-500 hover:bg-gray-50'
                                                                }`}
                                                        >
                                                            {role}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {showDeleteConfirmation && employeeToDelete && (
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
                                    Bạn có chắc chắn muốn xóa nhân viên <span className="font-bold">{employeeToDelete['HOVATEN']}</span>?
                                </p>
                                <p className="text-sm text-red-600 mt-2">
                                    Hành động này không thể hoàn tác và sẽ xóa tất cả thông tin của nhân viên này.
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
                                    onClick={handleDeleteEmployee}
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
                                            Xóa nhân viên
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

export default NhanVien;