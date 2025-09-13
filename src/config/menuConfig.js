import {
    Home,
    Users,
    FileText,
    Award,
    Clipboard,
    Calendar,
    GraduationCap,
    DollarSign,
    BarChart2,
    Clock,
    ClipboardCheck,
    Settings,
    User as UserIcon,
    Briefcase,
    FileCheck,
    Book,
    CheckSquare,
    Star,
    Handshake,
    Building,
    FileSearch,
    List,
    Link,
    Calculator,
    BarChart
} from 'lucide-react';

// Các menu item cho taskbar
export const taskbarMenuItems = [
    {
        text: 'Trang chủ',
        icon: Home,
        path: '/dashboard',
        description: 'Tổng quan hệ thống',
        permissions: { all: true }
    },
    {
        text: 'Hồ sơ nhân viên',
        icon: Users,
        path: '/nhanvien',
        description: 'Quản lý hồ sơ nhân viên',
        permissions: { all: true }
    },
];

// Cấu trúc menu cho dashboard
export const dashboardMenuItems = [
    
    {
        groupId: 3,
        groupName: "Cấu hình",
        icon: Handshake,
        permissions: {
            PhanQuyen: ["Admin"],
            Phong: ["HCNS", "Giám đốc"],
        },
        items: [
             {
                text: 'Khách hàng - Nhà cung cấp',
                icon: List,
                path: '/khachhang_nhacungcap',
                permissions: {
                    PhanQuyen: ["Admin"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
             {
                text: 'Danh mục hàng hóa',
                icon: List,
                path: '/danhmuchanghoa',
                permissions: {
                    PhanQuyen: ["Admin"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Phân loại hàng hóa',
                icon: List,
                path: '/phanloaihanghoa',
                permissions: {
                    PhanQuyen: ["Admin"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Phân nhóm hàng hóa',
                icon: Award,
                path: '/phannhomhanghoa',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Đơn vị tính',
                icon: DollarSign,
                path: '/donvitinh',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Nghiệp vụ kho',
                icon: Handshake,
                path: '/nghiepvukho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Khai báo công trình-Đơn hàng',
                icon: Handshake,
                path: '/khaibaocongtrinh_donhang',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Giá nhập',
                icon: Handshake,
                path: '/gianhap',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            }
        ]
    },
    // {
    //     groupId: 4,
    //     groupName: "Nhân viên",
    //     icon: UserIcon,
    //     permissions: {
    //         PhanQuyen: ["Admin"],
    //         Phong: ["HCNS", "Giám đốc"],
    //     },
    //     items: [
    //         {
    //             text: 'Danh sách nhân viên',
    //             icon: List,
    //             path: '/users',
    //             description: 'Danh sách nhân viên',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         },
    //         {
    //             text: 'Hồ sơ nhân viên',
    //             icon: UserIcon,
    //             path: '/nhanvien',
    //             description: 'Quản lý hồ sơ nhân viên',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         },
    //         {
    //             text: 'Mô tả công việc',
    //             icon: FileSearch,
    //             path: '/motacongviec',
    //             description: 'Mô tả công việc',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         },
    //         {
    //             text: 'Đánh giá thử việc',
    //             icon: Star,
    //             path: '/danhgianhanvien',
    //             description: 'Đánh giá nhân viên thử việc',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         },
    //         {
    //             text: 'Theo dõi thu nhập thỏa thuận',
    //             icon: DollarSign,
    //             path: '/theodoithunhap',
    //             description: 'Theo dõi thu nhập thỏa thuận',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc", "Kế toán"],
    //             }
    //         },
    //         {
    //             text: 'Phòng ban, Chức vụ',
    //             icon: Settings,
    //             path: '/caidatphongbanchucvu',
    //             description: 'Cài đặt Phòng ban, Chức vụ',
    //             permissions: {
    //                 PhanQuyen: ["Admin"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         },
    //         {
    //             text: 'Quản lý tài liệu',
    //             icon: FileText,
    //             path: '/quanlytailieu',
    //             description: 'Theo dõi hồ sơ nhân viên',
    //             permissions: {
    //                 PhanQuyen: ["Admin", "All"],
    //                 Phong: ["HCNS", "Giám đốc"],
    //             }
    //         }
    //     ]
    // },
    {
        groupId: 5,
        groupName: "Kho",
        icon: Calendar,
        permissions: {
            PhanQuyen: ["Admin", "All"],
            Phong: ["HCNS", "Giám đốc"],
        },
        items: [

            {
                text: 'Quản lý tồn kho',
                icon: CheckSquare,
                path: '/quanlytonkho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Nhập xuất kho',
                icon: CheckSquare,
                path: '/nhapxuatkho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Nhập kho',
                icon: CheckSquare,
                path: '/nhapkho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Xuất kho',
                icon: CheckSquare,
                path: '/xuatkho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Chuyển kho',
                icon: CheckSquare,
                path: '/chuyenkho',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Nhập tạm',
                icon: CheckSquare,
                path: '/nhaptam',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Xuất tạm',
                icon: CheckSquare,
                path: '/xuattam',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
        ]
    },
    {
        groupId: 6,
        groupName: "Số dư ban đầu",
        icon: Calendar,
        permissions: {
            PhanQuyen: ["Admin", "All"],
            Phong: ["HCNS", "Giám đốc"],
        },
        items: [
            {
                text: 'Công nợ NCC',
                icon: CheckSquare,
                path: '/congnoNCC',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Tồn kho hàng hóa, vật tư',
                icon: Calendar,
                path: '/tonkhohanghoavattu',
                permissions: {
                    PhanQuyen: ["Admin"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'CCDC',
                icon: Calendar,
                path: '/ccdc',
                permissions: {
                    PhanQuyen: ["Admin"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            }
        ]
    },
    {
        groupId: 9,
        groupName: "Thống kê",
        icon: BarChart2,
        permissions: {
            PhanQuyen: ["Admin"],
            Phong: ["HCNS", "Giám đốc"],
        },
        items: [
            {
                text: 'Kiểm kê',
                icon: CheckSquare,
                path: '/kiemke',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            },
            {
                text: 'Báo cáo',
                icon: BarChart,
                path: '/baocaonhansu',
                permissions: {
                    PhanQuyen: ["Admin", "All"],
                    Phong: ["HCNS", "Giám đốc"],
                }
            }
        ]
    }
];

// Hàm helper để lấy title của page dựa trên path
export const getPageTitleByPath = (path) => {
    // Kiểm tra các path cố định
    if (path === '/profile') return 'Thông tin cá nhân';
    if (path === '/notifications') return 'Thông báo';
    if (path === '/support') return 'Hỗ trợ';
    if (path === '/settings') return 'Cài đặt';
    if (path.includes('/nhanvien/chitiet')) return 'Chi tiết nhân viên'; // Thêm dòng này

    // Tìm trong taskbar menu
    const taskbarItem = taskbarMenuItems.find(item => item.path === path);
    if (taskbarItem) return taskbarItem.text;

    // Tìm trong dashboard menu
    for (const group of dashboardMenuItems) {
        const item = group.items.find(item => item.path === path);
        if (item) return item.text;
    }

    return 'Trang khác';
};

// Hàm kiểm tra quyền truy cập cho menu dashboard
export const checkDashboardPermission = (item, user) => {
    // If permissions are not specified, deny access
    if (!item.permissions) return false;

    // If "All" is included in PhanQuyen, allow access to everyone
    if (item.permissions.PhanQuyen && item.permissions.PhanQuyen.includes("All")) {
        return true;
    }

    // Check by employee code
    if (item.permissions.employeeCodes && user['Họ và Tên']) {
        if (item.permissions.employeeCodes.includes(user['Họ và Tên'])) {
            return true;
        }
    }

    // Check by role
    if (item.permissions.PhanQuyen && user['Phân quyền']) {
        if (item.permissions.PhanQuyen.includes(user['Phân quyền'])) {
            return true;
        }
    }

    // Check by department
    if (item.permissions.Phong && user['Phòng']) {
        if (item.permissions.Phong.includes(user['Phòng'])) {
            return true;
        }
    }

    // Check by position
    if (item.permissions.ChucVu && user['Chức vụ']) {
        if (item.permissions.ChucVu.includes(user['Chức vụ'])) {
            return true;
        }
    }

    // If none of the conditions match, deny access
    return false;
};