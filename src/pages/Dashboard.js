import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    ArrowRight,
    ExternalLink,
    Search,
    X,
    Calendar,
    Users,
    DollarSign,
    SlidersHorizontal,
    Star,
    Clock,
    ChevronDown,
    ChevronUp,
    Grid,
    List,
    Zap,
    Heart,
    Eye,
    EyeOff,
    Settings,
    Plus,
    Filter,
    Menu,
    Layers,
    Grid3X3,
    Package
} from 'lucide-react';
import authUtils from '../utils/authUtils';
import { dashboardMenuItems, checkDashboardPermission } from '../config/menuConfig';

const MenuStructurePage = () => {
    const navigate = useNavigate();
    const [userData] = useState(() => authUtils.getUserData());

    // States
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedGroup, setSelectedGroup] = useState('all');
    const [filteredItems, setFilteredItems] = useState([]);

    // Display modes
    const [displayMode, setDisplayMode] = useState(() => localStorage.getItem('menuDisplayMode') || 'grouped');
    const [viewMode, setViewMode] = useState(() => localStorage.getItem('menuViewMode') || 'grid');
    const [isNavigating, setIsNavigating] = useState(false);

    // Collapsed groups state
    const [collapsedGroups, setCollapsedGroups] = useState(() => {
        const saved = localStorage.getItem('collapsedGroups');
        if (saved) {
            return new Set(JSON.parse(saved));
        } else {
            const allGroupIds = (dashboardMenuItems || [])
                .filter(group => checkDashboardPermission(group, userData))
                .map(group => group.groupId);
            return new Set(allGroupIds);
        }
    });

    // Recent items
    const [recentItems, setRecentItems] = useState(() => {
        const saved = localStorage.getItem('recentMenuItems');
        return saved ? JSON.parse(saved) : [];
    });

    const [searchSuggestions, setSearchSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [showFilters, setShowFilters] = useState(false);

    const menuItems = dashboardMenuItems;

    // Safe Icon Component
    const SafeIcon = ({ icon: IconComponent, className, fallback = '?', ...props }) => {
        if (!IconComponent) {
            return (
                <div className={`${className} bg-blue-500 text-white flex items-center justify-center text-xs font-bold rounded`}>
                    {fallback}
                </div>
            );
        }

        try {
            return <IconComponent className={className} {...props} />;
        } catch (error) {
            console.error('Icon render error:', error);
            return (
                <div className={`${className} bg-blue-500 text-white flex items-center justify-center text-xs font-bold rounded`}>
                    {fallback}
                </div>
            );
        }
    };

    // Handle display mode change
    const handleDisplayModeChange = (mode) => {
        setDisplayMode(mode);
        localStorage.setItem('menuDisplayMode', mode);
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.ctrlKey && e.key === 'k') {
                e.preventDefault();
                const searchInput = document.querySelector('input[type="text"]');
                if (searchInput) {
                    searchInput.focus();
                }
            }
            if (e.key === 'Escape') {
                setSearchQuery('');
                setShowSuggestions(false);
                setShowFilters(false);
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, []);

    // Search suggestions
    useEffect(() => {
        if (searchQuery.trim()) {
            const suggestions = [];
            if (menuItems && Array.isArray(menuItems)) {
                menuItems.forEach(group => {
                    if (checkDashboardPermission(group, userData)) {
                        if (group.items && Array.isArray(group.items)) {
                            group.items.forEach(item => {
                                if (checkDashboardPermission(item, userData) &&
                                    (item.text && item.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())))) {
                                    suggestions.push({
                                        ...item,
                                        groupName: group.groupName,
                                        groupIcon: group.icon
                                    });
                                }
                            });
                        }
                    }
                });
            }
            setSearchSuggestions(suggestions.slice(0, 6));
            setShowSuggestions(true);
        } else {
            setSearchSuggestions([]);
            setShowSuggestions(false);
        }
    }, [searchQuery, menuItems, userData]);

    // Filter items
    useEffect(() => {
        if (!menuItems || !Array.isArray(menuItems)) {
            setFilteredItems([]);
            return;
        }

        const filtered = menuItems
            .filter(group => checkDashboardPermission(group, userData))
            .map(group => {
                const accessibleItems = (group.items || []).filter(item =>
                    checkDashboardPermission(item, userData) &&
                    (searchQuery === '' ||
                        (item.text && item.text.toLowerCase().includes(searchQuery.toLowerCase())) ||
                        (item.description && item.description.toLowerCase().includes(searchQuery.toLowerCase())))
                );

                return {
                    ...group,
                    filteredItems: accessibleItems
                };
            })
            .filter(group => selectedGroup === 'all' || group.groupId.toString() === selectedGroup);

        setFilteredItems(filtered);
    }, [searchQuery, selectedGroup, menuItems, userData]);

    // Handle item click
    const handleItemClick = (item) => {
        if (isNavigating || !item) return;

        setIsNavigating(true);

        // Update recent items
        const itemKey = `${item.path}-${item.text}`;
        const updatedRecent = [
            item,
            ...recentItems.filter(r => `${r.path}-${r.text}` !== itemKey)
        ].slice(0, 8);
        setRecentItems(updatedRecent);
        localStorage.setItem('recentMenuItems', JSON.stringify(updatedRecent));

        try {
            if (item.isLogout) {
                localStorage.removeItem('auth_token');
                navigate('/');
            } else if (item.isExternal) {
                window.open(item.path, '_blank');
            } else {
                const targetPath = item.path || '/';
                navigate(targetPath);
            }
        } catch (error) {
            console.error('Navigation error:', error);
        } finally {
            setShowSuggestions(false);
            setIsNavigating(false);
        }
    };

    // Toggle group collapse
    const toggleGroup = (groupId) => {
        const newCollapsed = new Set(collapsedGroups);
        if (newCollapsed.has(groupId)) {
            newCollapsed.delete(groupId);
        } else {
            newCollapsed.add(groupId);
        }
        setCollapsedGroups(newCollapsed);
        localStorage.setItem('collapsedGroups', JSON.stringify([...newCollapsed]));
    };

    // Get all groups for filter
    const allGroups = (menuItems || [])
        .filter(group => checkDashboardPermission(group, userData))
        .map(group => ({
            id: group.groupId,
            name: group.groupName
        }));

    // Clear search
    const clearSearch = () => {
        setSearchQuery('');
        setShowSuggestions(false);
    };

    // Total items count
    const totalItemsShown = filteredItems.reduce((total, group) => total + (group.filteredItems?.length || 0), 0);

    // Color schemes - flat colors thay vì gradient
    const colorSchemes = [
        'bg-blue-500',      // Xanh dương
        'bg-green-500',     // Xanh lá
        'bg-purple-500',    // Tím
        'bg-orange-500',    // Cam
        'bg-red-500',       // Đỏ
        'bg-teal-500',      // Xanh teal
        'bg-indigo-500',    // Xanh indigo
        'bg-pink-500'       // Hồng
    ];

    // Render app card với thiết kế flat
    const renderAppCard = (item, index, groupName = '', colorIndex = 0) => {
        if (!item) return null;

        const colorScheme = colorSchemes[colorIndex % colorSchemes.length];

        return (
            <div
                key={`${item.path}-${item.text}-${index}`}
                className="group select-none"
            >
                <div
                    className="p-1 rounded-2xl bg-white border border-gray-100 hover:border-blue-200 hover:shadow-lg transition-all duration-200 flex flex-col items-center cursor-pointer"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleItemClick(item);
                    }}
                >
                    {/* App Icon Container */}
                    <div className={`w-16 h-16 rounded-xl ${colorScheme} flex items-center justify-center mb-3 transform transition-all duration-200 hover:scale-105 active:scale-95 relative shadow-sm`}>
                        <SafeIcon
                            icon={item.icon}
                            className="h-8 w-8 text-white"
                            fallback={item.text?.charAt(0) || '?'}
                        />

                        {/* Count Badge */}
                        {item.count && item.count > 0 && (
                            <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg">
                                {item.count > 99 ? '99+' : item.count}
                            </div>
                        )}
                    </div>

                    {/* App Name */}
                    <div className="w-full text-center">
                        <p className="text-xs font-semibold text-gray-800 leading-tight line-clamp-2 mb-1">
                            {item.text || 'Không có tên'}
                        </p>
                        {item.description && (
                            <p className="text-xs text-gray-500 line-clamp-1">
                                {item.description}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    // Get all items for "show all" mode
    const getAllItems = () => {
        const allItems = [];
        filteredItems.forEach(group => {
            if (group.filteredItems && group.filteredItems.length > 0) {
                group.filteredItems.forEach(item => {
                    allItems.push({
                        ...item,
                        groupName: group.groupName,
                        groupId: group.groupId
                    });
                });
            }
        });
        return allItems;
    };

    // Loading state
    if (!menuItems || !Array.isArray(menuItems)) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="w-20 h-20 rounded-3xl bg-blue-500 flex items-center justify-center mb-6 animate-pulse shadow-xl">
                        <Package className="h-10 w-10 text-white" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-800 mb-2">Hệ thống quản lý kho</h3>
                    <p className="text-gray-600">Đang tải ứng dụng...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-[calc(100vh-7rem)] bg-gray-50">
            {/* Header with Search */}
            <div className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-10">
                <div className="mx-auto px-6 py-4">
                    <div className="flex items-center space-x-4">
                        {/* Search Bar */}
                        <div className="flex-1 relative">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Tìm kiếm ứng dụng quản lý kho... (Ctrl+K)"
                                    className="w-full pl-12 pr-12 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:bg-white transition-all"
                                    onFocus={() => searchQuery && setShowSuggestions(true)}
                                    onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                                />
                                {searchQuery && (
                                    <button
                                        onClick={clearSearch}
                                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                                        type="button"
                                    >
                                        <X className="h-5 w-5" />
                                    </button>
                                )}
                            </div>

                            {/* Search Suggestions */}
                            {showSuggestions && searchSuggestions.length > 0 && (
                                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-200 z-50 max-h-80 overflow-y-auto">
                                    {searchSuggestions.map((item, index) => {
                                        const colorScheme = colorSchemes[index % colorSchemes.length];
                                        return (
                                            <div
                                                key={`suggestion-${index}`}
                                                className="p-4 hover:bg-gray-50 cursor-pointer flex items-center space-x-4 border-b border-gray-100 last:border-b-0 transition-colors"
                                                onClick={() => handleItemClick(item)}
                                            >
                                                <div className={`w-12 h-12 rounded-xl ${colorScheme} flex items-center justify-center flex-shrink-0`}>
                                                    <SafeIcon icon={item.icon} className="h-6 w-6 text-white" />
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <div className="font-semibold text-gray-800 truncate">{item.text}</div>
                                                    <div className="text-sm text-gray-500 truncate">{item.groupName}</div>
                                                </div>
                                                <ArrowRight className="h-5 w-5 text-blue-500 flex-shrink-0" />
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Display Mode Toggle */}
                        <div className="flex items-center bg-gray-100 rounded-xl p-1 border border-gray-200">
                            <button
                                onClick={() => handleDisplayModeChange('grouped')}
                                className={`p-3 rounded-lg transition-all duration-200 ${displayMode === 'grouped'
                                    ? 'bg-blue-500 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-200'
                                    }`}
                                type="button"
                                title="Theo nhóm"
                            >
                                <Layers className="h-5 w-5" />
                            </button>
                            <button
                                onClick={() => handleDisplayModeChange('all')}
                                className={`p-3 rounded-lg transition-all duration-200 ${displayMode === 'all'
                                    ? 'bg-blue-500 text-white shadow-md'
                                    : 'text-gray-600 hover:bg-gray-200'
                                    }`}
                                type="button"
                                title="Hiển thị tất cả"
                            >
                                <Grid3X3 className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Filter Button */}
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`p-3 rounded-xl transition-colors border ${showFilters
                                ? 'bg-blue-500 text-white border-blue-500 shadow-md'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200 border-gray-200'
                                }`}
                            type="button"
                        >
                            <Filter className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Filters Panel */}
                    {showFilters && (
                        <div className="mt-4 p-4 bg-gray-50 rounded-xl border border-gray-200">
                            <div className="flex items-center space-x-4">
                                <select
                                    value={selectedGroup}
                                    onChange={(e) => setSelectedGroup(e.target.value)}
                                    className="px-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="all">Tất cả nhóm</option>
                                    {allGroups.map(group => (
                                        <option key={group.id} value={group.id.toString()}>
                                            {group.name}
                                        </option>
                                    ))}
                                </select>

                                <div className="flex items-center space-x-2 text-sm text-gray-600">
                                    <span>
                                        Chế độ: <span className="font-semibold text-blue-600">
                                            {displayMode === 'grouped' ? 'Theo nhóm' : 'Hiển thị tất cả'}
                                        </span>
                                    </span>
                                    <span className="text-gray-400">•</span>
                                    <span>
                                        <span className="font-semibold text-green-600">{totalItemsShown}</span> ứng dụng
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Main Content */}
            <div className="mx-auto px-6 py-8">
                {/* Main Apps */}
                {searchQuery ? (
                    // Search Results
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 mb-6">
                            Kết quả tìm kiếm "{searchQuery}"
                        </h2>
                        {totalItemsShown === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-20 h-20 rounded-3xl bg-gray-200 flex items-center justify-center mx-auto mb-6">
                                    <Search className="h-10 w-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Không tìm thấy ứng dụng nào</h3>
                                <p className="text-gray-600">Thử từ khóa khác hoặc kiểm tra chính tả</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-6">
                                {filteredItems.map(group =>
                                    group.filteredItems?.map((item, index) =>
                                        renderAppCard(item, `search-${group.groupId}-${index}`, group.groupName, group.groupId)
                                    )
                                )}
                            </div>
                        )}
                    </div>
                ) : displayMode === 'all' ? (
                    // Show All Mode
                    <div>
                        <div className="flex items-center justify-between mb-8">
                            <h2 className="text-2xl font-bold text-gray-800">
                                Tất cả ứng dụng quản lý kho
                            </h2>
                            <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-full border border-gray-200">
                                <span className="font-semibold text-blue-600">{totalItemsShown}</span> ứng dụng
                            </div>
                        </div>

                        {totalItemsShown === 0 ? (
                            <div className="text-center py-16">
                                <div className="w-20 h-20 rounded-3xl bg-gray-200 flex items-center justify-center mx-auto mb-6">
                                    <Grid3X3 className="h-10 w-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Không có ứng dụng nào</h3>
                                <p className="text-gray-600">Thử thay đổi bộ lọc hoặc liên hệ quản trị viên</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-6">
                                {getAllItems().map((item, index) =>
                                    renderAppCard(item, `all-${index}`, item.groupName, item.groupId)
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    // Grouped Mode
                    <div>
                        {filteredItems.map((group) => {
                            if (!group.filteredItems || group.filteredItems.length === 0) return null;

                            const isCollapsed = collapsedGroups.has(group.groupId);

                            return (
                                <div key={group.groupId} className="mb-10">
                                    {/* Group Header */}
                                    <div
                                        className="flex items-center justify-between mb-6 cursor-pointer group p-4 rounded-xl bg-white hover:bg-gray-50 transition-all duration-200 border border-gray-100 shadow-sm"
                                        onClick={() => toggleGroup(group.groupId)}
                                    >
                                        <div className="flex items-center">
                                            <div className={`w-12 h-12 rounded-xl ${colorSchemes[group.groupId % colorSchemes.length]} flex items-center justify-center mr-4 shadow-sm`}>
                                                <SafeIcon icon={group.icon} className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold text-gray-800">
                                                    {group.groupName}
                                                </h3>
                                                <p className="text-sm text-gray-500 mt-1">{group.filteredItems.length} ứng dụng</p>
                                            </div>
                                            <span className="ml-4 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full font-semibold">
                                                {group.filteredItems.length}
                                            </span>
                                        </div>
                                        <button className="p-2 text-gray-500 hover:text-gray-700 transition-colors" type="button">
                                            {isCollapsed ? <ChevronDown className="h-6 w-6" /> : <ChevronUp className="h-6 w-6" />}
                                        </button>
                                    </div>

                                    {/* Group Items */}
                                    {!isCollapsed && (
                                        <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:grid-cols-10 gap-6 pl-8">
                                            {group.filteredItems.map((item, index) =>
                                                renderAppCard(item, `${group.groupId}-${index}`, group.groupName, group.groupId)
                                            )}
                                        </div>
                                    )}
                                </div>
                            );
                        })}

                        {filteredItems.length === 0 && (
                            <div className="text-center py-16">
                                <div className="w-20 h-20 rounded-3xl bg-gray-200 flex items-center justify-center mx-auto mb-6">
                                    <Layers className="h-10 w-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800 mb-2">Không có nhóm ứng dụng nào</h3>
                                <p className="text-gray-600">Thử thay đổi bộ lọc hoặc liên hệ quản trị viên</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Loading overlay */}
            {isNavigating && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
                    <div className="bg-white rounded-2xl p-6 shadow-2xl border border-gray-200">
                        <div className="flex items-center space-x-4">
                            <div className="w-8 h-8 border-3 border-gray-200 border-t-blue-500 rounded-full animate-spin"></div>
                            <div className="text-center">
                                <div className="text-gray-800 font-semibold">Đang chuyển trang...</div>
                                <div className="text-sm text-gray-600">Vui lòng đợi</div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MenuStructurePage;