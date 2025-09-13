import React from 'react';
import { FileText, ArrowDown, ArrowUp, Package } from 'lucide-react';

const ProductHistoryView = ({ showProductHistory, productHistory, formatDate, formatCurrency }) => {
    if (!showProductHistory || productHistory.length === 0) {
        return null;
    }

    return (
        <div className="mt-4">
            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <h6 className="text-sm font-medium text-blue-800 mb-3 flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    Lịch sử phiếu nhập xuất ({productHistory.length} phiếu)
                </h6>
                <div className="max-h-60 overflow-y-auto">
                    <div className="space-y-2">
                        {productHistory.map((history, index) => {
                            const isImport = history['NGHIEP_VU']?.toLowerCase().includes('nhập');
                            const isExport = history['NGHIEP_VU']?.toLowerCase().includes('xuất');
                            return (
                                <div key={index} className="bg-white rounded-lg p-3 border border-gray-200 text-xs">
                                    <div className="flex items-center justify-between mb-3">
                                        <div className="flex items-center space-x-2">
                                            <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${isImport ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                                                {isImport ? (
                                                    <ArrowDown className="w-3 h-3 mr-1" />
                                                ) : (
                                                    <ArrowUp className="w-3 h-3 mr-1" />
                                                )}
                                                {history['NGHIEP_VU']}
                                            </span>
                                            <span className="text-gray-600 font-medium">
                                                {formatDate(history['NGAY_NHAP_XUAT_KHO'])}
                                            </span>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-blue-600 font-mono text-xs">
                                                {history['SO_PHIEU_NHAP_XUAT']}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-5 gap-3 items-center">
                                        <div className={`text-center px-2 py-2 rounded ${isImport ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                            <div className="font-medium text-xs">
                                                {isImport ? 'Nhập' : 'Xuất'}
                                            </div>
                                            <div className="font-bold">
                                                {history['SL_XUAT_NHAP_THUC_TE']}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-gray-500 text-xs mb-1">Đơn giá</div>
                                            <div className={`font-medium text-xs ${isImport ? 'text-green-600' : 'text-red-600'}`}>
                                                {isImport && history['DON_GIA_NHAP_KHO'] && (
                                                    formatCurrency(history['DON_GIA_NHAP_KHO'])
                                                )}
                                                {isExport && history['DON_GIA_XUAT_KHO'] && (
                                                    formatCurrency(history['DON_GIA_XUAT_KHO'])
                                                )}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-gray-500 text-xs mb-1">Thành tiền</div>
                                            <div className="font-bold text-blue-600 text-xs">
                                                {formatCurrency(history['THANH_TIEN'])}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-gray-500 text-xs mb-1">Tồn</div>
                                            <div className={`px-2 py-1 rounded font-medium text-xs ${parseFloat(history['TON']) === 0
                                                ? 'bg-yellow-100 text-yellow-800'
                                                : 'bg-gray-100 text-gray-800'
                                                }`}>
                                                {history['TON']}
                                            </div>
                                        </div>
                                        <div className="text-center">
                                            <div className="text-gray-500 text-xs mb-1">Giá tồn</div>
                                            <div className="text-orange-600 font-medium text-xs">
                                                {formatCurrency(history['GIA'])}
                                            </div>
                                        </div>
                                    </div>
                                    {history['GHI_CHU'] && (
                                        <div className="mt-2 pt-2 border-t border-gray-100">
                                            <div className="text-xs text-gray-500">
                                                <span className="font-medium">Ghi chú:</span> {history['GHI_CHU']}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductHistoryView;