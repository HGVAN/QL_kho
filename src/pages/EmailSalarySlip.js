import React, { useState, useMemo } from 'react';
import { X, Mail, Send, Filter } from 'lucide-react';
import { toast } from 'react-toastify';
import authUtils from '../utils/authUtils';

const EmailSalarySlip = ({ isOpen, onClose, salaryData }) => {
    const [selectedItems, setSelectedItems] = useState([]);
    const [selectAll, setSelectAll] = useState(false);
    const [selectedPeriod, setSelectedPeriod] = useState('TẤT CẢ');
    const [emailSubject, setEmailSubject] = useState('');
    const [emailContent, setEmailContent] = useState('');
    const [sending, setSending] = useState(false);

    // Get unique periods for filter
    const periods = useMemo(() => {
        const uniquePeriods = ['TẤT CẢ', ...new Set(salaryData.map(item => item['KỲ']).filter(Boolean))];
        return uniquePeriods.sort((a, b) => {
            if (a === 'TẤT CẢ') return -1;
            if (b === 'TẤT CẢ') return 1;
            const parseDate = (period) => {
                if (period.includes('/')) {
                    const parts = period.split('/');
                    if (parts.length === 3) {
                        const [month, day, year] = parts;
                        return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
                    }
                }
                return new Date(period);
            };
            return parseDate(b) - parseDate(a);
        });
    }, [salaryData]);

    // Filter salary data by selected period
    const filteredSalaryData = useMemo(() => {
        if (selectedPeriod === 'TẤT CẢ') {
            return salaryData;
        }
        return salaryData.filter(item => item['KỲ'] === selectedPeriod);
    }, [salaryData, selectedPeriod]);

    // Reset selection when period changes
    React.useEffect(() => {
        setSelectedItems([]);
        setSelectAll(false);
    }, [selectedPeriod]);

    // Auto-generate email content when period changes
    React.useEffect(() => {
        if (selectedPeriod !== 'TẤT CẢ') {
            const formattedPeriod = formatPeriod(selectedPeriod);
            const currentDate = new Date();
            const deadlineDate = new Date(currentDate.getTime() + 7 * 24 * 60 * 60 * 1000); // 7 ngày sau
            const formattedDeadline = `${deadlineDate.getDate().toString().padStart(2, '0')}/${(deadlineDate.getMonth() + 1).toString().padStart(2, '0')}`;

            setEmailSubject(`[Thông báo] Phiếu lương ${formatPeriodForFilter(selectedPeriod)} – WOWS GROUP`);
            setEmailContent(`Phòng Nhân sự xin gửi đến Anh/Chị **${formattedPeriod}** kèm theo email này.

🔹 **Mọi thông tin trong phiếu lương** đã được kiểm tra và cập nhật đầy đủ theo dữ liệu công – lương thực tế trong kỳ.

🔹 Nếu có bất kỳ thắc mắc hoặc cần điều chỉnh, vui lòng phản hồi lại trước ngày ${formattedDeadline} để được hỗ trợ kịp thời.

Việc minh bạch, chính xác và đúng hạn trong chi trả thu nhập là cam kết của chúng tôi trong việc ghi nhận và trân trọng sự đóng góp của mỗi thành viên.

Chân thành cảm ơn Anh/Chị đã đồng hành và nỗ lực trong suốt thời gian qua.

Trân trọng,

**Phòng Nhân sự – WOWS GROUP**
hr@wowsgroup.com
(0274) 99.99.899`);
        }
    }, [selectedPeriod]);

    // Format functions
    const formatPeriod = (period) => {
        if (!period) return '—';
        if (period.includes('/')) {
            const parts = period.split('/');
            if (parts.length === 3) {
                const [month, day, year] = parts;
                const monthNames = [
                    'Tháng 01', 'Tháng 02', 'Tháng 03', 'Tháng 04', 'Tháng 05', 'Tháng 06',
                    'Tháng 07', 'Tháng 08', 'Tháng 09', 'Tháng 10', 'Tháng 11', 'Tháng 12'
                ];
                const monthIndex = parseInt(month) - 1;
                if (monthIndex >= 0 && monthIndex < 12) {
                    return `Bảng lương ${monthNames[monthIndex]} năm ${year}`;
                }
            }
        }
        return period;
    };

    const formatPeriodForFilter = (period) => {
        if (!period || period === 'TẤT CẢ') return period;
        if (period.includes('/')) {
            const parts = period.split('/');
            if (parts.length === 3) {
                const [month, day, year] = parts;
                return `${month}/${year}`;
            }
        }
        return period;
    };

    // Format number with thousand separators
    const formatNumber = (num) => {
        if (!num || num === '0' || num === '' || num === 0) return '0';
        return parseInt(num).toLocaleString('vi-VN');
    };

    // Validate email function
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    };

    // Generate PDF content
    const generateSalarySlipHTML = (item) => {
        // Calculate values
        const luongCoban = parseFloat(item['MỨC LƯƠNG CƠ BẢN']) || 0;
        const luongGioDay = parseFloat(item['SỐ TIỀN DẠY']) || 0;
        const luongBHXH = parseFloat(item['LƯƠNG BHXH']) || 0;
        const luongThoaThuan = luongCoban + luongGioDay + luongBHXH;

        const pcCom = parseFloat(item['PC CƠM TRƯA']) || 0;
        const pcNhaO = parseFloat(item['PC NHÀ Ở']) || 0;
        const pcDiLai = parseFloat(item['PC ĐI LẠI']) || 0;
        const pcDienThoai = parseFloat(item['PC ĐIỆN THOẠI']) || 0;
        const pcKhac = parseFloat(item['PHỤ CẤP KHÁC']) || 0;
        const tongPhucap = pcCom + pcNhaO + pcDiLai + pcDienThoai + pcKhac;

        const chuyenCan = parseFloat(item['THƯỞNG CHUYÊN CẦN']) || 0;
        const kpi = parseFloat(item['THƯỞNG NĂNG SUẤT']) || 0;
        const thuong = chuyenCan + kpi;

        const thuNhapThoaThuan = luongThoaThuan + tongPhucap + thuong;

        // Thu nhập thực tế
        const luongThang = parseFloat(item['LƯƠNG THÁNG']) || 0;
        const tienPhepNam = parseFloat(item['TIỀN PHÉP NĂM']) || 0;
        const tienTangCa = parseFloat(item['TIỀN TĂNG CA']) || 0;
        const luongTT = luongThang + tienPhepNam + tienTangCa + luongGioDay;

        const tongPcComTT = parseFloat(item['TỔNG PC CƠM TRƯA']) || 0;
        const tongPcNhaOTT = parseFloat(item['TỔNG PC NHÀ Ở']) || 0;
        const tongPcDiLaiTT = parseFloat(item['TỔNG PC ĐI LẠI']) || 0;
        const tongPcDienThoaiTT = parseFloat(item['TỔNG PC ĐIỆN THOẠI']) || 0;
        const phucapTT = tongPcComTT + tongPcNhaOTT + tongPcDiLaiTT + tongPcDienThoaiTT + pcKhac;   

        const thuongKhac = parseFloat(item['THƯỞNG KHÁC']) || 0;
        const thuongTT = chuyenCan + kpi + thuongKhac;

        const tongThuNhap = parseFloat(item['TỔNG THU NHẬP']) || 0;

        // Các khoản giảm trừ
        const bhyt = parseFloat(item['BHYT(1.5%)']) || 0;
        const bhxh = parseFloat(item['BHXH(8%)']) || 0;
        const bhtn = parseFloat(item['BHTN(1%)']) || 0;
        const baohiem = bhyt + bhxh + bhtn;

        const thueTNCN = parseFloat(item['THUẾ TNCN']) || 0;
        const tamUng = parseFloat(item['TẠM ỨNG']) || 0;
        const khoantruKhac = parseFloat(item['KHOẢN GIẢM TRỪ KHÁC']) || 0;

        const tongGiamTru = baohiem + thueTNCN + tamUng + khoantruKhac;
        const thucNhan = parseFloat(item['THỰC LÃNH']) || 0;

        return `
            <div class="salary-slip-page">
                <div class="container">
                    <!-- Header -->
                    <div class="header">
                        <div class="logo">
                            <img src="https://rndwows.github.io/hcnswows/WOWS-GROUP-logo.png" alt="WOWS GROUP Logo"
                                style="width:40px;height:40px;">
                        </div>
                        <div class="company-name">
                            <div>Cụm công nghiệp Genimex, Khu phố 7, P. Uyên Hưng, Tp. Tân Uyên, T. Bình Dương</div>
                            <div>Điện thoại: ĐT: (0274)99.99.899</div>
                        </div>
                    </div>

                    <!-- Title -->
                    <div class="title">PHIẾU LƯƠNG</div>
                    <div class="subtitle">${formatPeriod(item['KỲ'])}</div>

                    <!-- Employee Info -->
                    <div class="employee-section">
                        <div class="employee-left">
                            <div class="info-line"><strong>Mã nhân viên:</strong> ${item['MÃ NV'] || '-'}</div>
                            <div class="info-line"><strong>Họ và tên:</strong> ${item['HỌ VÀ TÊN'] || '-'}</div>
                            <div class="info-line"><strong>Chức vụ:</strong> ${item['VỊ TRÍ'] || '-'}</div>
                        </div>
                        <div class="employee-right">
                            <div class="info-line"><strong>Ngày công Chuẩn:</strong> ${formatNumber(item['NGÀY CÔNG KẾ HOẠCH'])}</div>
                            <div class="info-line"><strong>Ngày công Thực tế:</strong> ${formatNumber(item['NGÀY CÔNG THỰC TẾ'])}</div>
                            <div class="info-line"><strong>Ngày nghỉ hưởng lương/ phép năm:</strong> ${formatNumber(item['SỐ NGÀY PHÉP NĂM'])}</div>
                            <div class="info-line"><strong>Số giờ dạy:</strong> ${formatNumber(item['SỐ GIỜ DẠY'])}</div>
                            <div class="info-line"><strong>Số người phụ thuộc:</strong> ${formatNumber(item['NGƯỜI PHỤ THUỘC'])}</div>
                        </div>
                    </div>

                    <!-- Main Content -->
                    <div class="main-content">
                        <!-- Thu nhập thỏa thuận -->
                        <div class="income-agreed">
                            <div class="section-header">
                                <span class="item-name">I. Thu nhập thỏa thuận</span>
                                <span class="item-amount">${formatNumber(thuNhapThoaThuan)} đ</span>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">1. Lương:</span>
                                        <span class="item-amount">${formatNumber(luongThoaThuan)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.1 Lương Cơ bản:</span>
                                    <span class="item-amount">${formatNumber(luongCoban)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.2 Lương giờ dạy:</span>
                                    <span class="item-amount">${formatNumber(luongGioDay)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.3 Lương BHXH:</span>
                                    <span class="item-amount">${formatNumber(luongBHXH)} đ</span>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">2. Phụ Cấp:</span>
                                        <span class="item-amount">${formatNumber(tongPhucap)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.1 Cơm trưa:</span>
                                    <span class="item-amount">${formatNumber(pcCom)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.2 Nhà ở:</span>
                                    <span class="item-amount">${formatNumber(pcNhaO)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.3 Đi lại:</span>
                                    <span class="item-amount">${formatNumber(pcDiLai)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.4 Điện thoại:</span>
                                    <span class="item-amount">${formatNumber(pcDienThoai)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.5 Khác:</span>
                                    <span class="item-amount">${formatNumber(pcKhac)} đ</span>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">3. Thưởng</span>
                                        <span class="item-amount">${formatNumber(thuong)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">3.1 Chuyên cần:</span>
                                    <span class="item-amount">${formatNumber(chuyenCan)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">3.2 KPI:</span>
                                    <span class="item-amount">${formatNumber(kpi)} đ</span>
                                </div>
                            </div>
                        </div>

                        <!-- Thu nhập thực tế -->
                        <div class="income-actual">
                            <div class="section-header">
                                <span class="item-name">II. Thu nhập thực tế </span>
                                <span class="item-amount">${formatNumber(tongThuNhap)} đ</span>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">1. Lương:</span>
                                        <span class="item-amount">${formatNumber(luongTT)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.1 Lương Cơ bản:</span>
                                    <span class="item-amount">${formatNumber(luongThang)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.2 Lương ngày nghỉ/ phép năm</span>
                                    <span class="item-amount">${formatNumber(tienPhepNam)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.3 Lương ngoài giờ</span>
                                    <span class="item-amount">${formatNumber(tienTangCa)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.4 Lương giờ dạy</span>
                                    <span class="item-amount">${formatNumber(luongGioDay)} đ</span>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">2. Phụ Cấp:</span>
                                        <span class="item-amount">${formatNumber(phucapTT)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.2 Cơm trưa:</span>
                                    <span class="item-amount">${formatNumber(tongPcComTT)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.3 Nhà ở:</span>
                                    <span class="item-amount">${formatNumber(tongPcNhaOTT)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.4 Đi lại:</span>
                                    <span class="item-amount">${formatNumber(tongPcDiLaiTT)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.5 Điện thoại:</span>
                                    <span class="item-amount">${formatNumber(tongPcDienThoaiTT)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">2.6 Khác:</span>
                                    <span class="item-amount">${formatNumber(pcKhac)} đ</span>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">3. Thưởng</span>
                                        <span class="item-amount">${formatNumber(thuongTT)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">3.1 Chuyên cần:</span>
                                    <span class="item-amount">${formatNumber(chuyenCan)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">3.2 KPI:</span>
                                    <span class="item-amount">${formatNumber(kpi)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">3.3 Thưởng khác:</span>
                                    <span class="item-amount">${formatNumber(thuongKhac)} đ</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Deductions -->
                    <div style="display: flex; justify-content: flex-end; padding: 5px;">
                        <div class="deductions">
                            <div class="section-header">
                                <span class="item-name">III. Các khoản giảm trừ</span>
                                <span class="item-amount">${formatNumber(tongGiamTru)} đ</span>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">1. Bảo hiểm bắt buộc</span>
                                        <span class="item-amount">${formatNumber(baohiem)} đ</span>
                                    </div>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.1 BHYT</span>
                                    <span class="item-amount">${formatNumber(bhyt)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.2 BHXH</span>
                                    <span class="item-amount">${formatNumber(bhxh)} đ</span>
                                </div>
                                <div class="item">
                                    <span class="item-name">1.3 BHTN</span>
                                    <span class="item-amount">${formatNumber(bhtn)} đ</span>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">2. Thuế TNCN</span>
                                        <span class="item-amount">${formatNumber(thueTNCN)} đ</span>
                                    </div>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">3. Tạm ứng</span>
                                        <span class="item-amount">${formatNumber(tamUng)} đ</span>
                                    </div>
                                </div>
                            </div>

                            <div class="category">
                                <div class="category-title">
                                    <div class="item">
                                        <span class="item-name">4. Khác</span>
                                        <span class="item-amount">${formatNumber(khoantruKhac)} đ</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Total -->
                    <div class="total-section">
                        <div style="width: 50%; background: #ffe599; padding: 6px;">
                            <span class="item-name">TỔNG LƯƠNG THỰC NHẬN</span>
                        </div>
                        <div style="width: 50%; background: #fff2cc; padding: 6px; color: red;">
                            <span class="item-name">${formatNumber(thucNhan)} đ</span>
                        </div>
                    </div>

                    <!-- Footer -->
                    <div class="footer">
                        <em>Wows chân thành cảm ơn sự cộng tác của anh/chị!</em>
                    </div>
                </div>
            </div>
        `;
    };

    // Handle select all
    const handleSelectAll = () => {
        if (selectAll) {
            setSelectedItems([]);
        } else {
            // Chỉ chọn những item có email hợp lệ
            const validIndices = filteredSalaryData
                .map((item, index) => ({ item, index }))
                .filter(({ item }) => {
                    const email = item['GMAIL'] || item['EMAIL'];
                    return email && validateEmail(email);
                })
                .map(({ index }) => index);

            setSelectedItems(validIndices);
        }
        setSelectAll(!selectAll);
    };

    // Handle individual selection
    const handleItemSelect = (index) => {
        const item = filteredSalaryData[index];
        const email = item['GMAIL'] || item['EMAIL'];

        // Kiểm tra email hợp lệ
        if (!email || !validateEmail(email)) {
            toast.warning('Email không hợp lệ, không thể chọn!');
            return;
        }

        const newSelected = [...selectedItems];
        const currentIndex = newSelected.indexOf(index);

        if (currentIndex === -1) {
            newSelected.push(index);
        } else {
            newSelected.splice(currentIndex, 1);
        }

        setSelectedItems(newSelected);

        // Update selectAll state
        const validEmails = filteredSalaryData.filter(item => {
            const email = item['GMAIL'] || item['EMAIL'];
            return email && validateEmail(email);
        });
        setSelectAll(newSelected.length === validEmails.length);
    };

    // Handle send email - GỬI TẤT CẢ CÙNG LÚC
    const handleSendEmail = async () => {
        if (selectedItems.length === 0) {
            toast.error('Vui lòng chọn ít nhất một phiếu lương để gửi!');
            return;
        }

        if (!emailSubject.trim()) {
            toast.error('Vui lòng nhập tiêu đề email!');
            return;
        }

        if (!emailContent.trim()) {
            toast.error('Vui lòng nhập nội dung email!');
            return;
        }

        setSending(true);

        try {
            const selectedSalaryData = selectedItems.map(index => filteredSalaryData[index]);

            // Kiểm tra email hợp lệ
            const validEmails = selectedSalaryData.filter(item => {
                const email = item['GMAIL'] || item['EMAIL'];
                return email && validateEmail(email);
            });

            if (validEmails.length === 0) {
                toast.error('Không có email hợp lệ nào để gửi!');
                return;
            }

            console.log('Preparing to send all emails at once to:', validEmails.length, 'employees');

            // Tạo tất cả rows cùng lúc
            const allRows = validEmails.map(item => {
                const htmlContent = generateSalarySlipHTML(item);

                const fullHTML = `
                    <!DOCTYPE html>
                    <html lang="vi">
                    <head>
                        <meta charset="UTF-8">
                        <title>Phiếu Lương</title>
                        <style>
                            body {
                                font-family: 'Times New Roman', Times, serif;
                                margin: 0;
                                font-size: 14px;
                            }
                            .container {
                                max-width: 800px;
                                margin: 0 auto;
                                background: white;
                                padding: 15px;
                            }
                            .header {
                                text-align: left;
                                margin-bottom: 15px;
                                padding: 0 10px;
                            }
                            .logo {
                                width: 40px;
                                height: 40px;
                                display: inline-block;
                                vertical-align: middle;
                                margin-right: 10px;
                                overflow: hidden;
                            }
                            .company-name {
                                display: inline-block;
                                vertical-align: middle;
                                font-size: 16px;
                                line-height: 2;
                            }
                            .title {
                                text-align: center;
                                font-size: 22px;
                                font-weight: bold;
                                margin: 15px 0 5px 0;
                            }
                            .subtitle {
                                text-align: center;
                                font-style: italic;
                                margin-bottom: 15px;
                                color: #666;
                            }
                            .employee-section {
                                display: table;
                                width: 100%;
                                margin-bottom: 15px;
                            }
                            .employee-left, .employee-right {
                                display: table-cell;
                                width: 50%;
                                vertical-align: top;
                                padding: 0 10px;
                            }
                            .employee-right {
                                text-align: right;
                            }
                            .info-line {
                                margin-bottom: 5px;
                                font-size: 14px;
                            }
                            .main-content {
                                display: table;
                                width: 100%;
                                border-spacing: 10px 0;
                            }
                            .income-agreed, .income-actual {
                                display: table-cell;
                                width: 50%;
                                vertical-align: top;
                            }
                            .section-header {
                                display: flex;
                                justify-content: space-between;
                                background: #cfe2f3;
                                padding: 6px !important;
                                font-weight: bold;
                                font-size: 14px;
                                margin-bottom: 10px;
                            }
                            .section-header .item-name {
                                color: #0b5394;
                            }
                            .category {
                                margin-bottom: 13px;
                            }
                            .category-title {
                                font-weight: bold;
                                margin-bottom: 5px;
                                font-size: 14px;
                            }
                            .item {
                                display: flex;
                                justify-content: space-between;
                                align-items: center;
                                margin-bottom: 4px;
                                padding: 1px 0;
                                border-bottom: 1px solid #ddd;
                                font-size: 14px;
                            }
                            .item:last-child {
                                border-bottom: none;
                            }
                            .item-name {
                                flex: 1;
                            }
                            .item-amount {
                                font-weight: bold;
                            }
                            .deductions {
                                width: 50%;
                                border-top: 1px solid #ccc;
                            }
                            .total-section {
                                display: flex;
                                text-align: center;
                                font-weight: bold;
                                font-size: 14px;
                                padding-left: 5px;
                                padding-right: 5px;
                            }
                            .footer {
                                text-align: center;
                                margin-top: 5px;
                                font-style: italic;
                                font-size: 14px;
                                font-weight: bold;
                            }
                        </style>
                    </head>
                    <body>${htmlContent}</body>
                    </html>
                `;

                return {
                    "RecipientEmail": item['GMAIL'] || item['EMAIL'],
                    "EmployeeName": item['HỌ VÀ TÊN'],
                    "EmployeeCode": item['MÃ NV'],
                    "SalaryPeriod": formatPeriod(item['KỲ']),
                    "EmailSubject": emailSubject,
                    "EmailContent": emailContent,
                    "HTMLContent": fullHTML,
                    "FileName": `${item['STT']}`,
                    "SendDate": new Date().toISOString(),
                    "Status": "Pending",
                    "CreatedAt": new Date().toISOString(),
                    "ErrorMessage": ""
                };
            });

            // Gửi tất cả email cùng lúc
            const result = await authUtils.apiRequest('EmailSalary', 'Add', {
                Properties: {},
                Rows: allRows
            });

            console.log('All emails sent successfully:', result);

            toast.success(`Đã gửi yêu cầu email thành công cho ${validEmails.length} nhân viên! AppSheet sẽ xử lý và gửi email.`);

            // Đóng modal sau khi gửi thành công
            onClose();

        } catch (error) {
            console.error('Error sending emails:', error);
            toast.error('Có lỗi xảy ra khi gửi email: ' + error.message);
        } finally {
            // Luôn reset trạng thái loading
            setSending(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
                <div className="flex justify-between items-center px-6 py-4 border-b border-gray-200">
                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                        <Mail className="h-6 w-6 mr-2 text-green-600" />
                        Gửi Email Phiếu Lương
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-6">
                    {/* Period Filter */}
                    <div className="mb-6 bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <div className="flex items-center gap-3 mb-3">
                            <Filter className="h-5 w-5 text-gray-600" />
                            <h3 className="text-sm font-medium text-gray-700">Lọc theo kỳ lương:</h3>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {periods.map((period, index) => (
                                <button
                                    key={index}
                                    onClick={() => setSelectedPeriod(period)}
                                    className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${selectedPeriod === period
                                        ? 'bg-green-600 text-white shadow-md'
                                        : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {formatPeriodForFilter(period)}
                                    {period !== 'TẤT CẢ' && (
                                        <span className="ml-2 text-xs opacity-75">
                                            ({salaryData.filter(item => item['KỲ'] === period).length})
                                        </span>
                                    )}
                                    {period === 'TẤT CẢ' && (
                                        <span className="ml-2 text-xs opacity-75">
                                            ({salaryData.length})
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                        {selectedPeriod !== 'TẤT CẢ' && (
                            <div className="mt-3 text-sm text-gray-600">
                                <strong>Kỳ đã chọn:</strong> {formatPeriod(selectedPeriod)}
                                <span className="ml-2">({filteredSalaryData.length} nhân viên)</span>
                            </div>
                        )}
                    </div>

                    {/* Email Content */}
                    <div className="mb-6 grid grid-cols-1 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Tiêu đề email
                            </label>
                            <input
                                type="text"
                                value={emailSubject}
                                onChange={(e) => setEmailSubject(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                placeholder="Nhập tiêu đề email..."
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Nội dung email
                            </label>
                            <textarea
                                value={emailContent}
                                onChange={(e) => setEmailContent(e.target.value)}
                                rows={6}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                                placeholder="Nhập nội dung email..."
                            />
                        </div>
                    </div>

                    {/* Summary Info */}
                    {selectedPeriod !== 'TẤT CẢ' && filteredSalaryData.length > 0 && (
                        <div className="mb-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
                                <h3 className="text-sm text-blue-700 mb-1">Số nhân viên</h3>
                                <p className="text-xl font-bold text-blue-800">{filteredSalaryData.length}</p>
                            </div>
                            <div className="bg-green-50 border border-green-100 rounded-lg p-3">
                                <h3 className="text-sm text-green-700 mb-1">Tổng thực lãnh</h3>
                                <p className="text-lg font-bold text-green-800">
                                    {formatNumber(filteredSalaryData.reduce((sum, item) => sum + (parseFloat(item['THỰC LÃNH']) || 0), 0))} đ
                                </p>
                            </div>
                            <div className="bg-purple-50 border border-purple-100 rounded-lg p-3">
                                <h3 className="text-sm text-purple-700 mb-1">Kỳ lương</h3>
                                <p className="text-sm font-bold text-purple-800">{formatPeriod(selectedPeriod)}</p>
                            </div>
                        </div>
                    )}

                    {/* Selection Controls */}
                    <div className="mb-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <label className="flex items-center">
                                <input
                                    type="checkbox"
                                    checked={selectAll}
                                    onChange={handleSelectAll}
                                    className="mr-2 h-4 w-4 text-green-600 rounded"
                                />
                                <span className="text-sm font-medium text-gray-700">
                                    Chọn tất cả (chỉ email hợp lệ)
                                </span>
                            </label>
                            <span className="text-sm text-gray-500">
                                Đã chọn: {selectedItems.length} phiếu
                            </span>
                        </div>
                        <button
                            onClick={handleSendEmail}
                            disabled={selectedItems.length === 0 || sending}
                            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${selectedItems.length === 0 || sending
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                                }`}
                        >
                            <Send className="w-4 h-4" />
                            {sending ? 'Đang gửi...' : `Gửi Email (${selectedItems.length})`}
                        </button>
                    </div>

                    {/* Salary List */}
                    <div className="overflow-x-auto border border-gray-200 rounded-lg">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                        <input
                                            type="checkbox"
                                            checked={selectAll}
                                            onChange={handleSelectAll}
                                            className="h-4 w-4 text-green-600 rounded"
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">STT</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Kỳ lương</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mã NV</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Họ và tên</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vị trí</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Thực lãnh</th>
                                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trạng thái</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {filteredSalaryData.map((item, index) => {
                                    const email = item['GMAIL'] || item['EMAIL'];
                                    const isValidEmail = email && validateEmail(email);

                                    return (
                                        <tr
                                            key={index}
                                            className={`hover:bg-gray-50 transition-colors ${!isValidEmail ? 'bg-red-50' : ''}`}
                                        >
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedItems.includes(index)}
                                                    onChange={() => handleItemSelect(index)}
                                                    disabled={!isValidEmail}
                                                    className="h-4 w-4 text-green-600 rounded disabled:opacity-50"
                                                />
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500 text-center">
                                                {index + 1}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs">
                                                    {formatPeriodForFilter(item['KỲ'])}
                                                </span>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                {item['MÃ NV'] || '—'}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                                                {item['HỌ VÀ TÊN'] || '—'}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                {item['VỊ TRÍ'] || '—'}
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-700">
                                                <div className="flex items-center">
                                                    {email || '—'}
                                                    {!isValidEmail && email && (
                                                        <span className="ml-2 text-red-500 text-xs">❌ Email không hợp lệ</span>
                                                    )}
                                                    {!email && (
                                                        <span className="ml-2 text-red-500 text-xs">❌ Chưa có email</span>
                                                    )}
                                                    {isValidEmail && (
                                                        <span className="ml-2 text-green-500 text-xs">✅</span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-bold text-right">
                                                {formatNumber(item['THỰC LÃNH'])} đ
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-sm">
                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${item['TRẠNG THÁI'] === 'Đã thanh toán'
                                                    ? 'bg-green-100 text-green-800'
                                                    : item['TRẠNG THÁI'] === 'Chờ thanh toán'
                                                        ? 'bg-yellow-100 text-yellow-800'
                                                        : 'bg-gray-100 text-gray-800'
                                                    }`}>
                                                    {item['TRẠNG THÁI'] || 'Chưa xác định'}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>

                    {filteredSalaryData.length === 0 && (
                        <div className="text-center py-12">
                            <Mail className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                            <p className="text-lg font-medium text-gray-400 mb-1">Không có dữ liệu</p>
                            <p className="text-sm text-gray-400">
                                {selectedPeriod === 'TẤT CẢ'
                                    ? 'Không có phiếu lương nào để gửi email'
                                    : `Không có phiếu lương nào cho kỳ ${formatPeriodForFilter(selectedPeriod)}`
                                }
                            </p>
                        </div>
                    )}
                </div>

                {/* Progress Modal - Đơn giản hóa */}
                {sending && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                        <div className="bg-white p-6 rounded-lg shadow-xl">
                            <div className="text-center">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600 mx-auto mb-4"></div>
                                <p className="text-gray-700 mb-2">Đang gửi tất cả email...</p>
                                <p className="text-sm text-gray-500">
                                    Vui lòng chờ...
                                </p>
                            </div>
                        </div>
                    </div>
                )}

                <div className="border-t border-gray-200 px-6 py-4 flex justify-between items-center">
                    <div className="text-sm text-gray-600">
                        <span className="font-medium">
                            {selectedPeriod === 'TẤT CẢ' ? 'Tất cả kỳ' : formatPeriodForFilter(selectedPeriod)}:
                        </span>
                        <span className="ml-2">{filteredSalaryData.length} phiếu lương</span>
                        {selectedItems.length > 0 && (
                            <span className="ml-3 text-green-600 font-medium">
                                • Đã chọn: {selectedItems.length} phiếu
                            </span>
                        )}
                        <span className="ml-3 text-blue-600 text-xs">
                            (Chỉ email hợp lệ mới có thể chọn)
                        </span>
                    </div>
                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            disabled={sending}
                            className={`px-4 py-2 rounded-lg transition-colors ${sending
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-gray-600 text-white hover:bg-gray-700'
                                }`}
                        >
                            {sending ? 'Đang gửi...' : 'Hủy'}
                        </button>
                        <button
                            onClick={handleSendEmail}
                            disabled={selectedItems.length === 0 || sending}
                            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${selectedItems.length === 0 || sending
                                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                : 'bg-green-600 hover:bg-green-700 text-white'
                                }`}
                        >
                            <Send className="w-4 h-4" />
                            {sending ? 'Đang gửi...' : `Gửi Email (${selectedItems.length})`}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EmailSalarySlip;