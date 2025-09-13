DSNV (bảng đã có):

Email 
Phân quyền
username (khóa chính)
password
Image
Họ và Tên
Chức vụ
Phòng


Phòng ban:

MaPhong (khóa chính)
TenPhong
TruongPhong (liên kết với Email trong DSNV)


DuAn:

MaDuAn (khóa chính)
TenDuAn
NgayBatDau
NgayKetThuc
MoTa
TrangThai (đang thực hiện, hoàn thành, tạm dừng...)
QuanLyDuAn (liên kết với username trong DSNV)


CongViec:

MaCongViec (khóa chính)
TenCongViec
MoTa
MaDuAn (liên kết với bảng DuAn)
NgayBatDau
HanChot
TrangThai (chưa bắt đầu, đang thực hiện, đã hoàn thành...)
DoUuTien (cao, trung bình, thấp)


GiaoViec:

MaGiaoViec (khóa chính)
MaCongViec (liên kết với bảng CongViec)
NguoiGiao (liên kết với username trong DSNV)
NguoiNhan (liên kết với username trong DSNV)
NgayGiao
GhiChu
TrangThai (chưa xem, đã xem, đang làm, hoàn thành, trễ hạn...)


BaoCaoCongViec:

MaBaoCao (khóa chính)
MaGiaoViec (liên kết với bảng GiaoViec)
NgayBaoCao
NoiDung
TienDo (%)
FileDinhKem


BinhLuan:

MaBinhLuan (khóa chính)
MaCongViec (liên kết với bảng CongViec)
NguoiBinhLuan (liên kết với username trong DSNV)
NoiDung
ThoiGian


ThongBao:

MaThongBao (khóa chính)
NguoiGui (liên kết với username trong DSNV)
NguoiNhan (liên kết với username trong DSNV)
NoiDung
ThoiGian
DaDoc (true/false)