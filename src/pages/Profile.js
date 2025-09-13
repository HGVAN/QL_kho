import React, { useState, useEffect } from 'react';
import { Pencil, Save, X, KeyRound, Shield, Camera, User, Phone, Mail, Building, MapPin } from 'lucide-react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import authUtils from '../utils/authUtils';

const getImageUrl = (imagePath) => {
    if (!imagePath) return '';

    if (imagePath.startsWith('http') || imagePath.startsWith('data:')) {
        return imagePath;
    }

    if (imagePath.startsWith('DSNV_Images/')) {
        const appName = encodeURIComponent('GOALKHODEMO-668554821');
        const tableName = encodeURIComponent('DSNV');
        const fileName = encodeURIComponent(imagePath);
        return `https://www.appsheet.com/template/gettablefileurl?appName=${appName}&tableName=${tableName}&fileName=${fileName}`;
    }

    return imagePath;
};

const Profile = () => {
    const [loading, setLoading] = useState(true);
    const [editing, setEditing] = useState(false);
    const [changePassword, setChangePassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isChangingPassword, setIsChangingPassword] = useState(false);
    const [userData, setUserData] = useState(null);
    const [imageFile, setImageFile] = useState(null);

    // Loading animation states
    const [loadedSections, setLoadedSections] = useState({
        sidebar: false,
        userInfo: false,
        formFields: false
    });

    const [formData, setFormData] = useState({
        'MANV': '',
        'HOVATEN': '',
        'SODT': '',
        'VITRI': '',
        'PHONGBAN': '',
        'Email': '',
        'Image': '',
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
    });

    useEffect(() => {
        const fetchUserData = async () => {
            try {
                const localUser = authUtils.getUserData();
                if (!localUser || !localUser.username) {
                    toast.error('Phiên đăng nhập đã hết hạn');
                    return;
                }

                const response = await authUtils.apiRequest('DSNV', 'Find', {
                    Properties: {
                        Selector: `Filter(DSNV, [username] = "${localUser.username}")`
                    }
                });

                const user = response[0];
                if (!user) {
                    throw new Error('Không tìm thấy thông tin người dùng');
                }

                setUserData(user);
                setFormData({
                    'MANV': user['MANV'] || '',
                    'HOVATEN': user['HOVATEN'] || '',
                    'SODT': user['SODT'] || '',
                    'VITRI': user['VITRI'] || '',
                    'PHONGBAN': user['PHONGBAN'] || '',
                    'Email': user['Email'] || '',
                    'Image': user['Image'] || '',
                });
            } catch (error) {
                console.error('Error fetching user data:', error);
                toast.error('Không thể tải thông tin người dùng');
            } finally {
                setLoading(false);

                // Trigger staggered loading animations after data is loaded
                setTimeout(() => setLoadedSections(prev => ({ ...prev, sidebar: true })), 100);
                setTimeout(() => setLoadedSections(prev => ({ ...prev, userInfo: true })), 400);
                setTimeout(() => setLoadedSections(prev => ({ ...prev, formFields: true })), 700);
            }
        };

        fetchUserData();
    }, []);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (file.size > 5000000) {
            toast.error('Kích thước ảnh không được vượt quá 5MB');
            return;
        }

        try {
            setImageFile(file);

            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData(prev => ({
                    ...prev,
                    'Image': reader.result
                }));
            };
            reader.readAsDataURL(file);
        } catch (error) {
            console.error('Error handling image:', error);
            toast.error('Không thể đọc file ảnh');
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handlePasswordChange = (e) => {
        setPasswordData({
            ...passwordData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async () => {
        if (isSubmitting) return;

        try {
            setIsSubmitting(true);

            let imageUrl = formData['Image'];
            if (imageFile) {
                try {
                    toast.info('Đang tải ảnh lên...', { autoClose: false, toastId: 'uploadingImage' });
                    const uploadResult = await authUtils.uploadImage(imageFile);
                    if (uploadResult.success) {
                        imageUrl = uploadResult.url;
                    }
                    toast.dismiss('uploadingImage');
                } catch (error) {
                    console.error('Image upload error:', error);
                    toast.dismiss('uploadingImage');
                    toast.error('Không thể tải ảnh lên, nhưng vẫn tiếp tục lưu thông tin khác');
                }
            }

            const updatedData = {
                ...userData,
                ...formData,
                'Image': imageUrl
            };

            await authUtils.apiRequest('DSNV', 'Edit', {
                Rows: [updatedData]
            });

            authUtils.saveAuthData(updatedData);

            toast.success('Cập nhật thông tin thành công');
            setEditing(false);
            setImageFile(null);

            setUserData(updatedData);
        } catch (error) {
            console.error('Update profile error:', error);
            toast.error('Cập nhật thông tin thất bại');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePasswordSubmit = async () => {
        if (isChangingPassword) return;

        if (!passwordData.currentPassword) {
            toast.error('Vui lòng nhập mật khẩu hiện tại');
            return;
        }

        if (!passwordData.newPassword) {
            toast.error('Vui lòng nhập mật khẩu mới');
            return;
        }

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            toast.error('Mật khẩu mới không khớp');
            return;
        }

        if (passwordData.currentPassword !== userData.password) {
            toast.error('Mật khẩu hiện tại không đúng');
            return;
        }

        try {
            setIsChangingPassword(true);

            const updatedUser = {
                ...userData,
                password: passwordData.newPassword
            };

            await authUtils.apiRequest('DSNV', 'Edit', {
                Rows: [updatedUser]
            });

            authUtils.saveAuthData(updatedUser);
            setUserData(updatedUser);

            toast.success('Đổi mật khẩu thành công');
            setChangePassword(false);
            setPasswordData({
                currentPassword: '',
                newPassword: '',
                confirmPassword: '',
            });
        } catch (error) {
            console.error('Password change error:', error);
            toast.error('Đổi mật khẩu thất bại');
        } finally {
            setIsChangingPassword(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center min-h-[60vh]">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-[#E2C484]/20 border-t-[#C9A55C] rounded-full animate-spin"></div>
                    <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-[#E2C484]/60 rounded-full animate-pulse"></div>
                </div>
                <p className="mt-4 text-[#8B7039] font-medium">Đang tải thông tin...</p>
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto">
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-xl overflow-hidden border border-gray-100">
                {/* Header */}
                <div className="bg-gradient-to-r from-[#C9A55C] to-[#E2C484] p-3">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-2xl font-bold text-white">Hồ Sơ Cá Nhân</h1>
                            <p className="text-white/80">Quản lý thông tin cá nhân</p>
                        </div>
                        <button
                            onClick={() => editing ? handleSubmit() : setEditing(true)}
                            disabled={isSubmitting}
                            className={`inline-flex items-center px-6 py-3 rounded-xl text-sm font-medium transition-all duration-200 transform hover:scale-105 ${editing
                                    ? 'bg-white text-[#C9A55C] hover:bg-gray-50 shadow-md'
                                    : 'bg-white/20 text-white hover:bg-white/30 backdrop-blur-sm'
                                } ${isSubmitting ? 'opacity-50 cursor-not-allowed' : ''}`}
                        >
                            {editing ? (
                                <>
                                    {isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-[#C9A55C] border-t-transparent rounded-full animate-spin mr-2"></div>
                                            Đang lưu...
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4 mr-2" />
                                            Lưu thay đổi
                                        </>
                                    )}
                                </>
                            ) : (
                                <>
                                    <Pencil className="w-4 h-4 mr-2" />
                                    Chỉnh sửa
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="p-4">
                    <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
                        {/* Profile Sidebar */}
                        <div
                            className={`xl:col-span-1 transition-all duration-500 ease-out transform ${loadedSections.sidebar ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                                }`}
                        >
                            <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100 sticky top-6">
                                <div className="flex flex-col items-center">
                                    <div className="relative group mb-6">
                                        {formData['Image'] ? (
                                            <img
                                                src={formData['Image'] instanceof File ? URL.createObjectURL(formData['Image']) : getImageUrl(formData['Image'])}
                                                alt="Profile"
                                                className="w-36 h-36 rounded-full object-cover border-4 border-white shadow-lg ring-4 ring-[#E2C484]/20"
                                                onError={(e) => {
                                                    e.target.onerror = null;
                                                    const parent = e.target.parentNode;
                                                    const initials = formData['HOVATEN']?.[0]?.toUpperCase() || userData?.username?.[0]?.toUpperCase() || '?';
                                                    const fallback = document.createElement('div');
                                                    fallback.className = "w-36 h-36 rounded-full bg-gradient-to-br from-[#C9A55C] to-[#E2C484] flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg ring-4 ring-[#E2C484]/20";
                                                    fallback.innerText = initials;
                                                    if (parent) parent.replaceChild(fallback, e.target);
                                                }}
                                            />
                                        ) : (
                                            <div className="w-36 h-36 rounded-full bg-gradient-to-br from-[#C9A55C] to-[#E2C484] flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg ring-4 ring-[#E2C484]/20">
                                                {formData['HOVATEN']?.[0]?.toUpperCase() || userData?.username?.[0]?.toUpperCase() || '?'}
                                            </div>
                                        )}
                                        {editing && (
                                            <label className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-60 rounded-full cursor-pointer opacity-0 group-hover:opacity-100 transition-all duration-200">
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={handleImageChange}
                                                    disabled={isSubmitting}
                                                />
                                                <div className="text-center">
                                                    <Camera className="h-8 w-8 text-white mx-auto mb-1" />
                                                    <span className="text-xs text-white font-medium">Thay đổi</span>
                                                </div>
                                            </label>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-800 text-center mb-2">
                                        {formData['HOVATEN'] || userData?.username}
                                    </h3>
                                    <p className="text-[#C9A55C] font-medium mb-1">
                                        {formData['VITRI']}
                                    </p>
                                    <p className="text-gray-600 text-sm mb-6">
                                        {formData['PHONGBAN']}
                                    </p>

                                    {/* Info Cards */}
                                    <div className="w-full space-y-3 mb-6">
                                        <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-3 rounded-xl flex items-center">
                                            <User className="w-5 h-5 text-blue-600 mr-3" />
                                            <div>
                                                <p className="text-xs text-blue-600 font-medium">Mã NV</p>
                                                <p className="text-sm font-semibold text-blue-800">{formData['MANV']}</p>
                                            </div>
                                        </div>

                                        {formData['SODT'] && (
                                            <div className="bg-gradient-to-r from-green-50 to-green-100 p-3 rounded-xl flex items-center">
                                                <Phone className="w-5 h-5 text-green-600 mr-3" />
                                                <div>
                                                    <p className="text-xs text-green-600 font-medium">Số điện thoại</p>
                                                    <p className="text-sm font-semibold text-green-800">{formData['SODT']}</p>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="w-full space-y-3">
                                        <button
                                            onClick={() => setChangePassword(true)}
                                            disabled={isSubmitting}
                                            className="w-full inline-flex items-center justify-center px-4 py-3 border-2 border-[#C9A55C] rounded-xl text-sm font-medium text-[#C9A55C] hover:bg-[#FFF8E7] transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <KeyRound className="w-4 h-4 mr-2" />
                                            Đổi mật khẩu
                                        </button>

                                        {userData?.['Phân quyền'] === 'Admin' && (
                                            <div className="flex items-center justify-center bg-gradient-to-r from-amber-50 to-amber-100 text-amber-700 px-4 py-3 rounded-xl border border-amber-200">
                                                <Shield className="w-4 h-4 mr-2" />
                                                <span className="text-sm font-semibold">Quản trị viên</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Profile Content */}
                        <div
                            className={`xl:col-span-3 transition-all duration-500 ease-out transform ${loadedSections.userInfo ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                                }`}
                        >
                            <div className="bg-white rounded-2xl p-4 shadow-lg border border-gray-100">
                                <h2 className="text-2xl font-bold text-gray-800 mb-8 flex items-center">
                                    <div className="w-1 h-8 bg-gradient-to-b from-[#C9A55C] to-[#E2C484] rounded-full mr-4"></div>
                                    Thông tin chi tiết
                                </h2>

                                <div
                                    className={`grid grid-cols-1 md:grid-cols-2 gap-8 transition-all duration-500 ease-out transform ${loadedSections.formFields ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
                                        }`}
                                >
                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <User className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Mã nhân viên
                                        </label>
                                        <input
                                            type="text"
                                            name="MANV"
                                            value={formData['MANV']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập mã nhân viên"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <User className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Họ và tên
                                        </label>
                                        <input
                                            type="text"
                                            name="HOVATEN"
                                            value={formData['HOVATEN']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập họ và tên"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <Phone className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Số điện thoại
                                        </label>
                                        <input
                                            type="tel"
                                            name="SODT"
                                            value={formData['SODT']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập số điện thoại"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <Mail className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Email
                                        </label>
                                        <input
                                            type="email"
                                            name="Email"
                                            value={formData['Email']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập địa chỉ email"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <MapPin className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Vị trí
                                        </label>
                                        <input
                                            type="text"
                                            name="VITRI"
                                            value={formData['VITRI']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập vị trí công việc"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="flex items-center text-sm font-semibold text-gray-700 mb-3">
                                            <Building className="w-4 h-4 mr-2 text-[#C9A55C]" />
                                            Phòng ban
                                        </label>
                                        <input
                                            type="text"
                                            name="PHONGBAN"
                                            value={formData['PHONGBAN']}
                                            onChange={handleInputChange}
                                            disabled={!editing || isSubmitting}
                                            className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50 disabled:text-gray-600"
                                            placeholder="Nhập phòng ban"
                                        />
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-gray-200">
                                    <div className="bg-gray-50 rounded-xl p-4 flex items-center">
                                        <div className="flex-shrink-0 w-10 h-10 bg-[#C9A55C] rounded-full flex items-center justify-center mr-4">
                                            <User className="w-5 h-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-medium text-gray-700">Tên đăng nhập</p>
                                            <p className="text-lg font-semibold text-gray-900">{userData?.username}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Change Password Modal */}
            {changePassword && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all duration-300 scale-100">
                        <div className="bg-gradient-to-r from-[#C9A55C] to-[#E2C484] p-6 rounded-t-2xl">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold text-white flex items-center">
                                    <KeyRound className="w-6 h-6 mr-2" />
                                    Đổi mật khẩu
                                </h3>
                                <button
                                    onClick={() => !isChangingPassword && setChangePassword(false)}
                                    disabled={isChangingPassword}
                                    className="text-white/80 hover:text-white disabled:opacity-50 transition-colors"
                                >
                                    <X className="w-6 h-6" />
                                </button>
                            </div>
                            <p className="text-white/80 text-sm mt-2">Thay đổi mật khẩu để bảo mật tài khoản</p>
                        </div>

                        <div className="p-6 space-y-6">
                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Mật khẩu hiện tại <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="currentPassword"
                                    value={passwordData.currentPassword}
                                    onChange={handlePasswordChange}
                                    disabled={isChangingPassword}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50"
                                    placeholder="Nhập mật khẩu hiện tại"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Mật khẩu mới <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="newPassword"
                                    value={passwordData.newPassword}
                                    onChange={handlePasswordChange}
                                    disabled={isChangingPassword}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50"
                                    placeholder="Nhập mật khẩu mới"
                                    required
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="block text-sm font-semibold text-gray-700">
                                    Xác nhận mật khẩu mới <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="password"
                                    name="confirmPassword"
                                    value={passwordData.confirmPassword}
                                    onChange={handlePasswordChange}
                                    disabled={isChangingPassword}
                                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#C9A55C] focus:border-transparent transition-all duration-200 disabled:bg-gray-50"
                                    placeholder="Nhập lại mật khẩu mới"
                                    required
                                />
                            </div>
                        </div>

                        <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
                            <button
                                onClick={() => setChangePassword(false)}
                                disabled={isChangingPassword}
                                className="px-6 py-3 border-2 border-gray-300 rounded-xl text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                Hủy bỏ
                            </button>
                            <button
                                onClick={handlePasswordSubmit}
                                disabled={isChangingPassword}
                                className="px-6 py-3 bg-gradient-to-r from-[#C9A55C] to-[#E2C484] text-white rounded-xl text-sm font-medium hover:shadow-lg transform hover:scale-105 transition-all duration-200 flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
                            >
                                {isChangingPassword ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                                        Đang xử lý...
                                    </>
                                ) : (
                                    <>
                                        <KeyRound className="w-4 h-4 mr-2" />
                                        Xác nhận
                                    </>
                                )}
                            </button>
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
                toastClassName="rounded-xl"
            />

            {/* Custom CSS for animations */}
            <style jsx>{`
               @keyframes fadeIn {
                   from {
                       opacity: 0;
                       transform: translateY(20px);
                   }
                   to {
                       opacity: 1;
                       transform: translateY(0);
                   }
               }
               
               @keyframes scaleIn {
                   from {
                       opacity: 0;
                       transform: scale(0.9);
                   }
                   to {
                       opacity: 1;
                       transform: scale(1);
                   }
               }
               
               .animate-fadeIn {
                   animation: fadeIn 0.3s ease-out;
               }
               
               .animate-scaleIn {
                   animation: scaleIn 0.3s ease-out;
               }
               
               /* Custom scrollbar */
               ::-webkit-scrollbar {
                   width: 6px;
               }
               
               ::-webkit-scrollbar-track {
                   background: #f1f1f1;
                   border-radius: 3px;
               }
               
               ::-webkit-scrollbar-thumb {
                   background: #C9A55C;
                   border-radius: 3px;
               }
               
               ::-webkit-scrollbar-thumb:hover {
                   background: #B69348;
               }

               /* Hover effects for form inputs */
               .form-input:hover:not(:disabled) {
                   box-shadow: 0 0 0 3px rgba(201, 165, 92, 0.1);
               }

               /* Loading skeleton effect */
               .skeleton {
                   background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                   background-size: 200% 100%;
                   animation: loading 1.5s infinite;
               }

               @keyframes loading {
                   0% {
                       background-position: 200% 0;
                   }
                   100% {
                       background-position: -200% 0;
                   }
               }

               /* Gradient text effect */
               .gradient-text {
                   background: linear-gradient(135deg, #C9A55C, #E2C484);
                   -webkit-background-clip: text;
                   -webkit-text-fill-color: transparent;
                   background-clip: text;
               }

               /* Button hover effects */
               .btn-primary {
                   background: linear-gradient(135deg, #C9A55C, #E2C484);
                   transition: all 0.3s ease;
               }

               .btn-primary:hover {
                   box-shadow: 0 8px 25px rgba(201, 165, 92, 0.3);
                   transform: translateY(-2px);
               }

               /* Card hover effects */
               .info-card {
                   transition: all 0.3s ease;
               }

               .info-card:hover {
                   transform: translateY(-2px);
                   box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
               }

               /* Input focus effects */
               .form-input:focus {
                   box-shadow: 0 0 0 3px rgba(201, 165, 92, 0.1);
                   border-color: #C9A55C;
               }

               /* Profile image hover effect */
               .profile-image-container {
                   position: relative;
                   overflow: hidden;
               }

               .profile-image-overlay {
                   position: absolute;
                   top: 0;
                   left: 0;
                   right: 0;
                   bottom: 0;
                   background: rgba(0, 0, 0, 0.6);
                   display: flex;
                   align-items: center;
                   justify-content: center;
                   opacity: 0;
                   transition: opacity 0.3s ease;
                   border-radius: 50%;
               }

               .profile-image-container:hover .profile-image-overlay {
                   opacity: 1;
               }

               /* Status badge animation */
               .status-badge {
                   animation: pulse 2s infinite;
               }

               @keyframes pulse {
                   0% {
                       box-shadow: 0 0 0 0 rgba(201, 165, 92, 0.4);
                   }
                   70% {
                       box-shadow: 0 0 0 10px rgba(201, 165, 92, 0);
                   }
                   100% {
                       box-shadow: 0 0 0 0 rgba(201, 165, 92, 0);
                   }
               }

               /* Modal backdrop blur effect */
               .modal-backdrop {
                   backdrop-filter: blur(8px);
                   background: rgba(0, 0, 0, 0.5);
               }

               /* Success/Error message styling */
               .toast-success {
                   background: linear-gradient(135deg, #10B981, #34D399) !important;
               }

               .toast-error {
                   background: linear-gradient(135deg, #EF4444, #F87171) !important;
               }

               .toast-info {
                   background: linear-gradient(135deg, #3B82F6, #60A5FA) !important;
               }
           `}</style>
        </div>
    );
};

export default Profile;