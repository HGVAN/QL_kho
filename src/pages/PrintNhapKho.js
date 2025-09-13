import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Printer, ArrowLeft, Download } from 'lucide-react';

const PrintNhapKho = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [printData, setPrintData] = useState(null);

    useEffect(() => {
        if (location.state?.printData) {
            setPrintData(location.state.printData);
        } else {
            const savedData = localStorage.getItem('printNhapKhoData');
            if (savedData) {
                setPrintData(JSON.parse(savedData));
                localStorage.removeItem('printNhapKhoData');
            } else {
                navigate(-1);
            }
        }
    }, [location.state, navigate]);

    const formatDate = (dateString) => {
        if (!dateString) return '';
        return new Date(dateString).toLocaleDateString('vi-VN');
    };

    const handlePrint = () => {
        const printWindow = window.open('', '_blank');
        const printContent = document.querySelector('.print-content-only').innerHTML;

        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <title>Phiếu Nhập Kho</title>
                <style>
                    @page {
                        size: A4 landscape;
                        margin: 15mm;
                    }
                    
                    body {
                        font-family: Arial, sans-serif;
                        font-size: 11px;
                        margin: 0;
                        padding: 0;
                        color: #000;
                    }
                    
                    table {
                        border-collapse: collapse;
                        width: 100%;
                    }
                    
                    .header-table {
                        width: 100%;
                        margin-bottom: 10px;
                    }
                    
                    .header-table td {
                        border: 1px solid #000;
                        padding: 5px;
                        vertical-align: middle;
                    }
                    
                    .logo-cell {
                        width: 120px;
                        text-align: center;
                    }
                    
                    .logo-img {
                        width: 80px;
                        height: auto;
                        max-height: 80px;
                    }
                    
                    .company-info {
                        text-align: center;
                        padding: 10px;
                    }
                    
                    .company-name {
                        font-weight: bold;
                        font-size: 13px;
                        margin-bottom: 15px;
                        line-height: 1.2;
                    }
                    
                    .form-title {
                        font-size: 18px;
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    
                    .form-info-cell {
                        width: 200px;
                        padding: 0;
                    }
                    
                    .form-info-table {
                        border: none;
                        width: 100%;
                        font-size: 9px;
                    }
                    
                    .form-info-table td {
                        border: 1px solid #000;
                        padding: 2px 5px;
                    }
                    
                    .form-info-table .label {
                        background-color: #f0f0f0;
                        font-weight: bold;
                        width: 70px;
                    }
                    
                    .detail-section {
                        margin: 10px 0;
                        padding: 8px;
                    }
                    
                    .detail-row {
                        display: flex;
                        margin-bottom: 6px;
                        align-items: center;
                        border-bottom: 1px solid #ccc;
                        padding-bottom: 3px;
                    }
                    
                    .detail-row:last-child {
                        border-bottom: none;
                        margin-bottom: 0;
                    }
                    
                    .detail-label {
                        font-weight: bold;
                        color: #0066cc;
                        min-width: 150px;
                        flex-shrink: 0;
                    }
                    
                    .detail-value {
                        flex: 1;
                        border-bottom: 1px dotted #000;
                        padding-bottom: 1px;
                        margin-left: 10px;
                        min-height: 12px;
                    }
                    
                    .detail-columns {
                        display: flex;
                        gap: 30px;
                    }
                    
                    .detail-column {
                        flex: 1;
                    }
                    
                    .main-table {
                        margin: 15px 0;
                        font-size: 10px;
                    }
                    
                    .main-table th,
                    .main-table td {
                        border: 1px solid #000;
                        padding: 4px;
                        text-align: center;
                        vertical-align: middle;
                    }
                    
                    .main-table th {
                        background-color: #4A90E2;
                        color: white;
                        font-weight: bold;
                        font-size: 9px;
                    }
                    
                    .main-table td.text-left {
                        text-align: left;
                    }
                    
                    .total-row {
                        background-color: #e3f2fd;
                        font-weight: bold;
                    }
                    
                    .signatures {
                        margin-top: 20px;
                        display: flex;
                        justify-content: space-between;
                        text-align: center;
                        font-size: 10px;
                    }
                    
                    .signature-box {
                        flex: 1;
                        margin: 0 10px;
                    }
                    
                    .signature-title {
                        font-weight: bold;
                        margin-bottom: 35px;
                    }
                    
                    .signature-note {
                        font-size: 8px;
                        font-style: italic;
                    }
                    
                    .date-right {
                        text-align: right;
                        margin-bottom: 15px;
                        font-style: italic;
                        font-size: 10px;
                    }
                    
                    .notes {
                        margin: 8px 0;
                        font-size: 9px;
                    }
                </style>
            </head>
            <body>
                ${printContent}
            </body>
            </html>
        `);

        printWindow.document.close();
        printWindow.focus();

        setTimeout(() => {
            printWindow.print();
            printWindow.close();
        }, 500);
    };

    if (!printData) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Đang tải dữ liệu...</p>
                </div>
            </div>
        );
    }

    const { transaction, details } = printData;

    return (
        <div className="min-h-screen bg-gray-100">
            {/* Header điều khiển */}
            <div className="no-print bg-white shadow-sm border-b">
                <div className="max-w-7xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate(-1)}
                                className="flex items-center px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 mr-2" />
                                Quay lại
                            </button>
                            <h1 className="text-lg font-semibold text-gray-900">
                                In phiếu nhập kho: {transaction['SO_PHIEU_NHAP_XUAT']}
                            </h1>
                        </div>
                        <button
                            onClick={handlePrint}
                            className="flex items-center px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
                        >
                            <Printer className="w-4 h-4 mr-2" />
                            In phiếu
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview landscape với styling giống mẫu */}
            <div className="bg-white mx-auto shadow-lg border"
                style={{
                    width: '297mm',
                    height: '210mm',
                    padding: '15mm',
                    margin: '20px auto',
                    fontFamily: 'Arial, sans-serif'
                }}>

                <div className="print-content-only" style={{ height: '100%' }}>
                    {/* Header với khung - sử dụng CSS inline để hiển thị đúng trên preview */}
                    <table style={{
                        borderCollapse: 'collapse',
                        width: '100%',
                        marginBottom: '10px',
                    }}>
                        <tbody>
                            <tr>
                                <td style={{
                                    width: '120px',
                                    textAlign: 'center',
                                    border: '1px solid #000',
                                    padding: '5px',
                                    verticalAlign: 'middle'
                                }}>
                                    <img
                                        src="/logo1.png"
                                        alt="Logo"
                                        style={{
                                            width: '100px',
                                            height: 'auto',
                                            maxHeight: '100px'
                                        }}
                                        onError={(e) => {
                                            e.target.style.display = 'none';
                                            e.target.nextSibling.style.display = 'block';
                                        }}
                                    />
                                </td>
                                <td style={{
                                    textAlign: 'center',
                                    padding: '10px',
                                    border: '1px solid #000',
                                    verticalAlign: 'middle'
                                }}>
                                    <div style={{
                                        fontWeight: 'bold',
                                        fontSize: '14px',
                                        marginBottom: '15px',
                                        lineHeight: '1.2'
                                    }}>
                                        CÔNG TY CỔ PHẦN THIẾT KẾ KIẾN TRÚC XÂY DỰNG TRƯỜNG GIANG
                                    </div>
                                    <div style={{
                                        fontSize: '18px',
                                        fontWeight: 'bold',
                                        marginBottom: '5px'
                                    }}>PHIẾU NHẬP KHO</div>
                                </td>
                                <td style={{
                                    width: '200px',
                                    padding: '0',
                                    border: '1px solid #000',
                                    verticalAlign: 'middle'
                                }}>
                                    <table style={{
                                        borderCollapse: 'collapse',
                                        width: '100%',
                                        fontSize: '10px'
                                    }}>
                                        <tbody>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold',
                                                    width: '70px'
                                                }}>Mã hiệu:</td>
                                                <td style={{
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px'
                                                }}>XNT-QT03/BM01</td>
                                            </tr>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}>Lần ban hành:</td>
                                                <td style={{
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px'
                                                }}>00</td>
                                            </tr>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}>Hiệu lực từ:</td>
                                                <td style={{
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px'
                                                }}>00</td>
                                            </tr>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}>Ngày ban hành:</td>
                                                <td style={{
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px'
                                                }}>01/01/2023</td>
                                            </tr>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}>Ngày hiệu chính:</td>
                                                <td style={{
                                                    borderBottom: '1px solid #000',
                                                    padding: '3px 6px'
                                                }}>00</td>
                                            </tr>
                                            <tr>
                                                <td style={{
                                                    borderRight: '1px solid #000',
                                                    padding: '3px 6px',
                                                    backgroundColor: '#f0f0f0',
                                                    fontWeight: 'bold'
                                                }}>Số:</td>
                                                <td style={{
                                                    padding: '3px 6px'
                                                }}>NK-250825-005</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    {/* Chi tiết có khung */}
                    <div style={{
                        margin: '10px 0',
                        padding: '5px',
                        fontSize: '11px'
                    }}>
                        <div style={{ display: 'flex', gap: '30px' }}>
                            <div style={{ flex: 1 }}>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Tên Nhà cung cấp: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>VẬT TƯ PHU LAN PHƯƠNG</span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Địa chỉ: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>93/B1/6 Đông Khổi, Kp8, Phường Tân Phong, Biên Hòa, Đồng Nai</span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Người nhận hàng: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>Đường Bá Thắng</span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Chứng từ kèm theo/ Mã công trình: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}></span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Nhập tại kho: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>Kho Trảng Dài</span>
                                </div>
                            </div>

                            <div style={{ flex: 1 }}>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Số điện thoại: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>0706397399</span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Ngày: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}>09/07/2025</span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Đợt đặt hàng: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}></span>
                                </div>
                                <div style={{ marginBottom: '6px', color: '#0066cc', fontWeight: 'bold' }}>
                                    Địa chỉ: <span style={{ color: '#000', fontWeight: 'normal', borderBottom: '1px dotted #000', paddingBottom: '1px', marginLeft: '10px' }}></span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bảng chính */}
                    <table style={{
                        borderCollapse: 'collapse',
                        width: '100%',
                        margin: '15px 0',
                        fontSize: '10px'
                    }}>
                        <thead>
                            <tr>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '30px'
                                }}>STT</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '80px'
                                }}>MÃ HÀNG HÓA</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '200px'
                                }}>TÊN HÀNG HÓA</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '40px'
                                }}>ĐVT</th>
                                <th colSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold'
                                }}>SỐ LƯỢNG</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '70px'
                                }}>ĐƠN GIÁ</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '80px'
                                }}>THÀNH TIỀN</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '70px'
                                }}>MỨC DỊCH SỬ DỤNG</th>
                                <th rowSpan="2" style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    width: '60px'
                                }}>GHI CHÚ</th>
                            </tr>
                            <tr>
                                <th style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    fontSize: '8px',
                                    width: '50px'
                                }}>Theo chứng từ</th>
                                <th style={{
                                    border: '1px solid #000',
                                    padding: '4px',
                                    textAlign: 'center',
                                    backgroundColor: '#4A90E2',
                                    color: '#ffff00',
                                    fontWeight: 'bold',
                                    fontSize: '8px',
                                    width: '50px'
                                }}>Thực nhận</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>1</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>YTP-0068</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'left' }}>Nguồn tổ ong 10A (120W-12V) TG-10A</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>Cái</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>1</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>1</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}></td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}></td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}></td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}></td>
                            </tr>
                            {Array.from({ length: 8 }).map((_, i) => (
                                <tr key={i}>
                                    <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>&nbsp;</td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                    <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                </tr>
                            ))}
                            <tr style={{ backgroundColor: '#e3f2fd', fontWeight: 'bold' }}>
                                <td colSpan="4" style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>TỔNG</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>1</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>1</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>0</td>
                                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}>0</td>
                                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                            </tr>
                        </tbody>
                    </table>

                    {/* Ghi chú */}
                    <div style={{ margin: '8px 0', fontSize: '10px' }}>
                        <div>- Tổng số tiền (viết bằng chữ): Không đồng</div>
                        <div>- Số chứng từ gốc kèm theo:</div>
                    </div>

                    {/* Chữ ký */}
                    <div style={{ textAlign: 'right', marginBottom: '15px', fontStyle: 'italic', fontSize: '10px' }}>
                        Ngày 09 tháng 07 năm 2025
                    </div>
                    <div style={{
                        marginTop: '20px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        textAlign: 'center',
                        fontSize: '10px'
                    }}>
                        <div style={{ flex: 1, margin: '0 10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '35px' }}>NGƯỜI LẬP PHIẾU</div>
                            <div style={{ fontSize: '8px', fontStyle: 'italic' }}>(Ký, họ tên)</div>
                        </div>
                        <div style={{ flex: 1, margin: '0 10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '35px' }}>NGƯỜI NHẬN HÀNG</div>
                            <div style={{ fontSize: '8px', fontStyle: 'italic' }}>(Ký, họ tên)</div>
                        </div>
                        <div style={{ flex: 1, margin: '0 10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '35px' }}>THỦ KHO</div>
                            <div style={{ fontSize: '8px', fontStyle: 'italic' }}>(Ký, họ tên)</div>
                        </div>
                        <div style={{ flex: 1, margin: '0 10px' }}>
                            <div style={{ fontWeight: 'bold', marginBottom: '35px' }}>KẾ TOÁN TRƯỞNG</div>
                            <div style={{ fontSize: '8px', fontStyle: 'italic', marginBottom: '5px' }}>(Hoặc bộ phận có thẩm quyền phê chuẩn)</div>
                            <div style={{ fontSize: '8px', fontStyle: 'italic' }}>(Ký, họ tên)</div>
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS cho print */}
            <style jsx>{`
                @media print {
                    .no-print {
                        display: none !important;
                    }
                    
                    body {
                        margin: 0;
                        background: white;
                    }
                }
            `}</style>
        </div>
    );
};

export default PrintNhapKho;