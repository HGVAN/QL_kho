import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import authUtils from '../utils/authUtils';
import config from '../config/config';
import { toast } from 'react-toastify';
import { Card, CardContent } from '../components/ui/card';
import { Eye, EyeOff, User, Lock, Package, BarChart3, CheckCircle, Truck } from 'lucide-react';

const LoginPage = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [formData, setFormData] = useState({
        username: '',
        password: ''
    });

    const [rememberMe, setRememberMe] = useState(false);

    useEffect(() => {
        if (authUtils.isAuthenticated()) {
            const returnUrl = localStorage.getItem('returnUrl');
            if (returnUrl) {
                localStorage.removeItem('returnUrl');
                navigate(returnUrl);
            } else {
                navigate(config.ROUTES.DASHBOARD);
            }
        }

        // Tự động điền lại nếu đã lưu
        const remembered = localStorage.getItem('rememberedUser');
        if (remembered) {
            const { username, password } = JSON.parse(remembered);
            setFormData({ username, password });
            setRememberMe(true);
        }
    }, [navigate]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.username || !formData.password) {
            toast.error('Vui lòng nhập đầy đủ thông tin đăng nhập!');
            return;
        }

        setLoading(true);
        try {
            const user = await authUtils.login(formData.username, formData.password);
            toast.success(`Xin chào ${user.username}!`);

            // Lưu thông tin nếu chọn "Ghi nhớ đăng nhập"
            if (rememberMe) {
                localStorage.setItem('rememberedUser', JSON.stringify({
                    username: formData.username,
                    password: formData.password
                }));
            } else {
                localStorage.removeItem('rememberedUser');
            }

            setTimeout(() => {
                const returnUrl = localStorage.getItem('returnUrl');
                if (returnUrl) {
                    localStorage.removeItem('returnUrl');
                    navigate(returnUrl);
                } else {
                    navigate(config.ROUTES.DASHBOARD);
                }
            }, 300);
        } catch (error) {
            toast.error(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-gradient-to-br from-slate-50 to-blue-50">
            {/* Left panel - Warehouse branding */}
            <div className="hidden lg:block lg:w-3/5 bg-gradient-to-br from-emerald-800 via-teal-700 to-cyan-800 relative overflow-hidden">
                {/* Background pattern - warehouse grid */}
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: `
                            linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)
                        `,
                        backgroundSize: '60px 60px'
                    }}></div>
                </div>

                {/* Floating warehouse elements */}
                <div className="absolute top-20 left-10 opacity-20">
                    <Package className="w-32 h-32 text-white transform rotate-12" />
                </div>
                <div className="absolute bottom-32 right-16 opacity-20">
                    <Truck className="w-28 h-28 text-white transform -rotate-12" />
                </div>
                <div className="absolute top-1/3 right-20 opacity-20">
                    <BarChart3 className="w-24 h-24 text-white transform rotate-45" />
                </div>

                <div className="absolute inset-0 flex flex-col justify-center items-center z-20 p-12">
                    {/* Logo warehouse */}
                    <div className="flex items-center justify-center mb-8">
                        <div className="w-24 h-24 bg-gradient-to-br from-emerald-400 to-teal-300 rounded-2xl flex items-center justify-center shadow-2xl">
                            <Package className="w-12 h-12 text-emerald-800" />
                        </div>
                    </div>

                    <div className="text-center space-y-6">
                        <h1 className="text-5xl font-bold text-white leading-tight">
                            Hệ thống
                            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-cyan-200">
                                Quản lý Kho
                            </span>
                        </h1>
                        <p className="text-xl text-emerald-100 max-w-lg leading-relaxed">
                            Giải pháp toàn diện cho quản lý kho bãi, nhập xuất hàng hóa và theo dõi tồn kho thông minh
                        </p>

                        {/* Key Features */}
                        <div className="grid grid-cols-2 gap-6 max-w-md mx-auto mt-12">
                            <div className="flex flex-col items-center space-y-3 text-emerald-100">
                                <div className="w-16 h-16 bg-emerald-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-emerald-400/30">
                                    <Package className="w-8 h-8 text-emerald-300" />
                                </div>
                                <span className="text-sm font-medium">Quản lý hàng hóa</span>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-emerald-100">
                                <div className="w-16 h-16 bg-emerald-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-emerald-400/30">
                                    <BarChart3 className="w-8 h-8 text-emerald-300" />
                                </div>
                                <span className="text-sm font-medium">Báo cáo thống kê</span>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-emerald-100">
                                <div className="w-16 h-16 bg-emerald-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-emerald-400/30">
                                    <CheckCircle className="w-8 h-8 text-emerald-300" />
                                </div>
                                <span className="text-sm font-medium">Kiểm soát chất lượng</span>
                            </div>
                            <div className="flex flex-col items-center space-y-3 text-emerald-100">
                                <div className="w-16 h-16 bg-emerald-500/20 backdrop-blur-sm rounded-2xl flex items-center justify-center border border-emerald-400/30">
                                    <Truck className="w-8 h-8 text-emerald-300" />
                                </div>
                                <span className="text-sm font-medium">Vận chuyển</span>
                            </div>
                        </div>

                        <div className="mt-12 p-6 bg-white/10 backdrop-blur-sm rounded-2xl border border-white/20">
                            <p className="text-emerald-200 text-lg font-medium">
                                "Tối ưu hóa quy trình kho bãi với công nghệ hiện đại"
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right panel - Login form */}
            <div className="w-full lg:w-2/5 flex items-center justify-center p-6">
                <div className="w-full max-w-lg">

                    <Card className="border-0 shadow-2xl bg-white/95 backdrop-blur-sm rounded-3xl overflow-hidden">
                        <CardContent className="p-10">
                            <div className="text-center mb-8">
                                {/* Login icon */}
                                <div className="w-20 h-20 bg-gradient-to-br from-emerald-600 to-teal-500 rounded-3xl mx-auto flex items-center justify-center shadow-xl mb-6">
                                    <Lock className="w-10 h-10 text-white" />
                                </div>
                                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                                    Đăng nhập
                                </h1>
                                <p className="text-gray-600">
                                    Truy cập hệ thống quản lý kho
                                </p>
                            </div>

                            {location.state?.from && (
                                <div className="mb-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 border-l-4 border-emerald-500 rounded-xl">
                                    <p className="text-emerald-700 text-sm">
                                        Bạn cần đăng nhập để truy cập <strong>{location.state.from}</strong>
                                    </p>
                                </div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <label
                                        htmlFor="username"
                                        className="block text-sm font-semibold text-gray-700"
                                    >
                                        Tên đăng nhập
                                    </label>
                                    <div className="relative group">
                                        <input
                                            id="username"
                                            name="username"
                                            type="text"
                                            required
                                            placeholder="Nhập tên đăng nhập của bạn"
                                            className="w-full h-14 pl-4 pr-12 rounded-2xl border-2 border-gray-200 focus:border-emerald-500 
                                                      focus:ring-4 focus:ring-emerald-500/20 transition-all duration-300 outline-none 
                                                      bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                                            value={formData.username}
                                            onChange={handleChange}
                                        />
                                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 transition-colors">
                                            <User className="h-6 w-6" />
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <div className="flex justify-between items-center">
                                        <label
                                            htmlFor="password"
                                            className="block text-sm font-semibold text-gray-700"
                                        >
                                            Mật khẩu
                                        </label>
                                        <button 
                                            type="button"
                                            className="text-sm text-emerald-600 hover:text-emerald-700 font-medium hover:underline transition-colors"
                                        >
                                            Quên mật khẩu?
                                        </button>
                                    </div>
                                    <div className="relative group">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            required
                                            placeholder="Nhập mật khẩu của bạn"
                                            className="w-full h-14 pl-4 pr-12 rounded-2xl border-2 border-gray-200 focus:border-emerald-500
                                                      focus:ring-4 focus:ring-emerald-500/20 transition-all duration-300 outline-none 
                                                      bg-gray-50 focus:bg-white text-gray-800 placeholder-gray-400"
                                            value={formData.password}
                                            onChange={handleChange}
                                        />
                                        <button
                                            type="button"
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-emerald-600 
                                                      hover:text-emerald-700 transition-colors"
                                            onClick={() => setShowPassword(!showPassword)}
                                        >
                                            {showPassword ? (
                                                <EyeOff className="h-6 w-6" />
                                            ) : (
                                                <Eye className="h-6 w-6" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        id="rememberMe"
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={e => setRememberMe(e.target.checked)}
                                        className="h-5 w-5 text-emerald-600 border-2 border-gray-300 rounded-lg focus:ring-emerald-500 focus:ring-2"
                                    />
                                    <label htmlFor="rememberMe" className="ml-3 text-sm font-medium text-gray-700">
                                        Ghi nhớ đăng nhập
                                    </label>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full h-14 bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-700 hover:to-teal-600
                                              text-white font-bold text-lg rounded-2xl shadow-xl hover:shadow-2xl
                                              transform hover:-translate-y-1 transition-all duration-300
                                              disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none
                                              flex items-center justify-center space-x-2"
                                >
                                    {loading ? (
                                        <div className="flex items-center">
                                            <svg className="animate-spin -ml-1 mr-3 h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                            </svg>
                                            <span>Đang xử lý...</span>
                                        </div>
                                    ) : (
                                        <>
                                            <Package className="w-6 h-6" />
                                            <span>ĐĂNG NHẬP HỆ THỐNG</span>
                                        </>
                                    )}
                                </button>
                            </form>

                            <div className="mt-8 text-center">
                                <p className="text-sm text-gray-600">
                                    Cần hỗ trợ?
                                    <button className="text-emerald-600 font-semibold ml-2 hover:text-emerald-700 hover:underline transition-colors">
                                        Liên hệ quản trị viên
                                    </button>
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    <div className="text-center mt-8 space-y-2">
                        <p className="text-sm text-gray-500">
                            © 2025 Warehouse Management System
                        </p>
                        <p className="text-xs text-gray-400">
                            Phiên bản 1.0.0 - Được phát triển với ❤️
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;