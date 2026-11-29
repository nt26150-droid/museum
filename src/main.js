import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';

// ========================================================
// 1. DỮ LIỆU BẢO TÀNG PHÁP: 17 BẢNG TRIỂN LÃM CHO 6 PHÒNG ĐỘC LẬP
// ========================================================
const DEFAULT_DATA = {
  rooms: {
    lobby: {
      id: 'lobby',
      name: 'Grand Salon d’Honneur (Sảnh Danh Dự)',
      desc: 'Đại sảnh trung tâm phong cách bảo tàng Pháp với các cửa vòm lớn dẫn trực tiếp tới 5 gian phòng triển lãm chuyên đề.',
      pos: [0, 1.7, 4]
    },
    '1': {
      id: '1',
      name: 'Salle 1: Trí Tuệ Nhân Tạo & Siêu Máy Tính',
      desc: 'Căn phòng chuyên đề rộng lớn về mạng nơ-ron sâu, siêu máy tính và trí tuệ nhân tạo tương lai.',
      pos: [0, 1.7, -25]
    },
    '2': {
      id: '2',
      name: 'Salle 2: Vũ Trụ & Thiên Văn Học',
      desc: 'Căn phòng chuyên đề độc lập về kính viễn vọng James Webb, hố đen và thám hiểm Sao Hỏa.',
      pos: [28, 1.7, -12]
    },
    '3': {
      id: '3',
      name: 'Salle 3: Robot Học & Tự Động Hóa',
      desc: 'Căn phòng chuyên đề độc lập về robot hình người sinh học và nhà máy thông minh 4.0.',
      pos: [28, 1.7, 12]
    },
    '4': {
      id: '4',
      name: 'Salle 4: Công Nghệ Sinh Học & Y Tế',
      desc: 'Căn phòng chuyên đề độc lập về chỉnh sửa gen CRISPR, in sinh học 3D và bản đồ bộ gen người.',
      pos: [-28, 1.7, 12]
    },
    '5': {
      id: '5',
      name: 'Salle 5: Năng Lượng Xanh & Lượng Tử',
      desc: 'Căn phòng chuyên đề độc lập về phản ứng nhiệt hạch nhân tạo và máy tính lượng tử siêu dẫn.',
      pos: [-28, 1.7, -12]
    }
  },
  boards: [
    // --- SẢNH CHÍNH (Grand Salon: Tường Nam tại z = 12) ---
    {
      id: 'b-lobby-1',
      roomId: 'lobby',
      title: 'Tương Lai Khoa Học & Nghệ Thuật Toàn Cầu',
      desc: 'Chào mừng quý khách đến với Bảo Tàng Khoa Học & Công Nghệ. Không gian được thiết kế theo chuẩn bảo tàng nghệ thuật Pháp với các gian phòng rộng lớn độc lập, kết nối trực tiếp qua các cổng vòm trang nghiêm.',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=85',
      pos: [-6.0, 2.3, 11.72],
      rotY: Math.PI
    },
    {
      id: 'b-lobby-2',
      roomId: 'lobby',
      title: 'Sơ Đồ 5 Gian Triển Lãm Độc Lập',
      desc: '• Cửa Bắc: Salle 1 (Trí Tuệ Nhân Tạo & Siêu Máy Tính)\n• Cửa Đông-Bắc: Salle 2 (Vũ Trụ & Thiên Văn Học)\n• Cửa Đông-Nam: Salle 3 (Robot Học & Cybernetics)\n• Cửa Tây-Nam: Salle 4 (Công Nghệ Sinh Học & Y Tế)\n• Cửa Tây-Bắc: Salle 5 (Năng Lượng Xanh & Lượng Tử)',
      img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=85',
      pos: [6.0, 2.3, 11.72],
      rotY: Math.PI
    },

    // --- SALLE 1: TRÍ TUỆ NHÂN TẠO & SIÊU MÁY TÍNH (3 BẢNG) ---
    {
      id: 'b-1-1',
      roomId: '1',
      title: 'Mạng Nơ-ron Sâu & Trí Tuệ Nhân Tạo Sinh Sinh',
      desc: 'Kiến trúc Transformer mô phỏng các liên kết synap thần kinh não bộ, mang lại cho máy tính khả năng tư duy logic, sáng tạo nghệ thuật và lập trình đa phương thức.',
      img: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=85',
      pos: [-7.0, 2.3, -37.72],
      rotY: 0
    },
    {
      id: 'b-1-2',
      roomId: '1',
      title: 'Siêu Máy Tính & Khai Phá Dữ Liệu Lớn',
      desc: 'Hàng triệu lõi GPU kết nối quang học phân tích hàng tỷ điểm dữ liệu mỗi giây, thúc đẩy các đột phá vật liệu siêu dẫn mới và dự báo khí hậu chính xác.',
      img: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=1200&auto=format&fit=crop&q=85',
      pos: [7.0, 2.3, -37.72],
      rotY: 0
    },
    {
      id: 'b-1-3',
      roomId: '1',
      title: 'Thị Giác Máy Tính & Nhận Diện Không Gian',
      desc: 'Hệ thống cảm biến quang học và thuật toán tái tạo 3D tức thời cho phép các cỗ máy thấu hiểu thế giới vật lý và tương tác an toàn với con người.',
      img: 'https://images.unsplash.com/photo-1507146426996-ef05306b995a?w=1200&auto=format&fit=crop&q=85',
      pos: [-13.72, 2.3, -25.0],
      rotY: Math.PI / 2
    },

    // --- SALLE 2: VŨ TRỤ & THIÊN VĂN HỌC (3 BẢNG) ---
    {
      id: 'b-2-1',
      roomId: '2',
      title: 'Kính Thiên Văn Không Gian James Webb',
      desc: 'Tấm gương tổ ong phủ vàng 24K hoạt động tại điểm Lagrange L2, thu nhận ánh sáng hồng ngoại cổ xưa từ thuở bình minh vũ trụ hơn 13.5 tỷ năm trước.',
      img: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=1200&auto=format&fit=crop&q=85',
      pos: [41.72, 2.3, -16.0],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-2-2',
      roomId: '2',
      title: 'Hành Trình Khám Phá Hành Tinh Đỏ',
      desc: 'Robot thám hiểm tự hành trang bị máy quang phổ và máy khoan laser tìm kiếm dấu vết sự sống cổ đại và tiền đề cho các căn cứ con người trên Sao Hỏa.',
      img: 'https://images.unsplash.com/photo-1614728894747-a83421e2b9c9?w=1200&auto=format&fit=crop&q=85',
      pos: [41.72, 2.3, -8.0],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-2-3',
      roomId: '2',
      title: 'Lỗ Đen & Thuyết Tương Đối Rộng',
      desc: 'Hình ảnh vô tuyến đầu tiên của vùng chân trời sự kiện tại trung tâm Dải Ngân Hà, kiểm chứng chính xác tiên đoán vĩ đại của Albert Einstein.',
      img: 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=1200&auto=format&fit=crop&q=85',
      pos: [28.0, 2.3, -22.72],
      rotY: 0
    },

    // --- SALLE 3: ROBOT HỌC & ĐIỀU KHIỂN HỌC (3 BẢNG) ---
    {
      id: 'b-3-1',
      roomId: '3',
      title: 'Robot Hình Người & Vận Động Thích Ứng',
      desc: 'Động cơ servo mô-men xoắn cao và cảm biến phản hồi lực giúp robot giữ thăng bằng động trên mọi địa hình hiểm trở và thao tác chuẩn xác như bàn tay người.',
      img: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=1200&auto=format&fit=crop&q=85',
      pos: [41.72, 2.3, 8.0],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-3-2',
      roomId: '3',
      title: 'Nhà Máy Tự Động Hóa Thông Minh 4.0',
      desc: 'Hàng ngàn cánh tay cơ khí phối hợp nhịp nhàng với độ chính xác micromet qua mạng 5G công nghiệp, vận hành liên tục không ngừng nghỉ.',
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=85',
      pos: [41.72, 2.3, 16.0],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-3-3',
      roomId: '3',
      title: 'Giao Diện Não - Máy Tính (BCI)',
      desc: 'Cảm biến cấy ghép giải mã tín hiệu xung điện thần kinh từ vỏ não, cho phép con người điều khiển cánh tay nhân tạo bằng chính ý nghĩ thuần túy.',
      img: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=1200&auto=format&fit=crop&q=85',
      pos: [28.0, 2.3, 22.72],
      rotY: Math.PI
    },

    // --- SALLE 4: CÔNG NGHỆ SINH HỌC & Y TẾ (3 BẢNG) ---
    {
      id: 'b-4-1',
      roomId: '4',
      title: 'Chỉnh Sửa Gen Phân Tử CRISPR-Cas9',
      desc: 'Chiếc kéo sinh học phân tử cho phép can thiệp chuẩn xác từng cặp bazơ trong chuỗi ADN, mở ra kỷ nguyên loại bỏ dứt điểm các bệnh nan y di truyền.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=85',
      pos: [-41.72, 2.3, 16.0],
      rotY: Math.PI / 2
    },
    {
      id: 'b-4-2',
      roomId: '4',
      title: 'Y Học Tái Tạo & In Sinh Học 3D',
      desc: 'Nuôi cấy tế bào gốc trên giá đỡ collagen để in các mô tế bào sống, mạch máu và nội tạng cấy ghép hoàn toàn tương thích sinh học.',
      img: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&auto=format&fit=crop&q=85',
      pos: [-41.72, 2.3, 8.0],
      rotY: Math.PI / 2
    },
    {
      id: 'b-4-3',
      roomId: '4',
      title: 'Giải Mã Bản Đồ Bộ Gen Người',
      desc: 'Đọc tuần tự toàn bộ 3 tỷ cặp base di truyền trong thời gian kỷ lục với chi phí tối thiểu, đưa y học cá nhân hóa vào phác đồ điều trị thực tế.',
      img: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=1200&auto=format&fit=crop&q=85',
      pos: [-28.0, 2.3, 22.72],
      rotY: Math.PI
    },

    // --- SALLE 5: NĂNG LƯỢNG & LƯỢNG TỬ (3 BẢNG) ---
    {
      id: 'b-5-1',
      roomId: '5',
      title: 'Nhiệt Hạch Hạt Nhân & Năng Lượng Mặt Trời',
      desc: 'Từ trường siêu dẫn cực mạnh giam giữ plasma ở nhiệt độ hơn 150 triệu độ C, tái tạo nguồn năng lượng vĩnh cửu của các vì sao.',
      img: 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=85',
      pos: [-41.72, 2.3, -8.0],
      rotY: Math.PI / 2
    },
    {
      id: 'b-5-2',
      roomId: '5',
      title: 'Máy Tính Lượng Tử Siêu Dẫn Qubit',
      desc: 'Xử lý đồng thời hàng triệu khả năng tính toán nhờ nguyên lý chồng chập và vướng víu lượng tử ở nhiệt độ gần độ không tuyệt đối (-273.15°C).',
      img: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?w=1200&auto=format&fit=crop&q=85',
      pos: [-41.72, 2.3, -16.0],
      rotY: Math.PI / 2
    },
    {
      id: 'b-5-3',
      roomId: '5',
      title: 'Vật Liệu Siêu Dẫn Nhiệt Độ Cao',
      desc: 'Truyền tải điện năng với điện trở bằng 0 mà không suy hao nhiệt, mở đường cho đoàn tàu đệm từ trường tốc độ 1000 km/h và lưới điện tương lai.',
      img: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=1200&auto=format&fit=crop&q=85',
      pos: [-28.0, 2.3, -22.72],
      rotY: 0
    }
  ]
};

// Dùng khóa lưu trữ v3 để cập nhật ngay lập tức mặt bằng kiến trúc mới
const STORAGE_KEY = 'museum_french_grand_galleries_v3';
let museumData = JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_DATA;
function saveMuseumData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(museumData));
}

// ========================================================
// 2. KHỞI TẠO SCENE & ÁNH SÁNG ẤM ÁP CHUẨN BẢO TÀNG PHÁP
// ========================================================
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf6f3ec);
scene.fog = new THREE.FogExp2(0xf6f3ec, 0.0055);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 150);
camera.position.set(0, 1.7, 4); // Xuất phát ở Sảnh Danh Dự

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.25;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

// Ánh sáng Ambient vàng trắng ấm tự nhiên
const ambientLight = new THREE.AmbientLight(0xfff6e8, 1.45);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8e0d0, 0.65);
scene.add(hemiLight);

// ========================================================
// 3. VẬT LIỆU CAO CẤP: GỖ SỒI VERSAILLES, NAVY HOÀNG GIA & KEM PHÁP
// ========================================================

// Sàn gỗ sồi Versailles cao cấp
function createVersaillesParquetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d9c5a7';
  ctx.fillRect(0, 0, 1024, 1024);

  // Vân gỗ sồi tự nhiên
  ctx.strokeStyle = 'rgba(160, 132, 98, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 1024; i += 8) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.bezierCurveTo(320, i + Math.sin(i) * 14, 720, i - Math.cos(i) * 14, 1024, i);
    ctx.stroke();
  }

  // Khung họa tiết hình học Versailles
  ctx.strokeStyle = 'rgba(80, 58, 38, 0.65)';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 1024, 1024);
  ctx.strokeRect(128, 128, 768, 768);

  ctx.beginPath();
  ctx.moveTo(128, 128); ctx.lineTo(896, 896);
  ctx.moveTo(896, 128); ctx.lineTo(128, 896);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(96, 72, 48, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(256, 256, 512, 512);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

const parquetTexture = createVersaillesParquetTexture();
parquetTexture.repeat.set(28, 28);

const floorMat = new THREE.MeshStandardMaterial({
  map: parquetTexture,
  roughness: 0.35,
  metalness: 0.08
});

// ========================================================
// HOA VĂN TƯỜNG & KHUNG TRANH CHUẨN KIẾN TRÚC BẢO TÀNG PHÁP
// (BOISERIE, PHÀO CHỈ HOÀNG GIA & KHUNG MẠ VÀNG LÁ LOUVRE)
// ========================================================

// 1. Tạo texture diện tường Boiserie cổ điển Pháp (Louvre / Orsay)
function createFrenchWallTexture(theme = 'navy') {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const isNavy = theme === 'navy';
  const baseColor = isNavy ? '#142338' : '#eee7dc';
  const panelBg = isNavy ? '#0f1c2e' : '#e4dcce';
  const goldPrimary = '#d4af37';
  const goldLight = '#f8e6a0';
  const goldDark = '#8c6d1f';
  const shadowColor = isNavy ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.15)';

  // Màu nền tường chính
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, 1024, 1024);

  // Vân chất liệu lụa/vôi nhám mịn bảo tàng
  ctx.fillStyle = isNavy ? 'rgba(255, 255, 255, 0.015)' : 'rgba(0, 0, 0, 0.018)';
  for (let i = 0; i < 1024; i += 4) {
    ctx.fillRect(0, i, 1024, 1.5);
  }

  // --- A. CORNICHE (Đỉnh trần: y = 0 đến 50) ---
  ctx.fillStyle = goldDark;
  ctx.fillRect(0, 0, 1024, 45);
  ctx.fillStyle = goldLight;
  ctx.fillRect(0, 42, 1024, 4);

  // Răng cưa phào cổ điển (Dentils)
  ctx.fillStyle = goldPrimary;
  for (let x = 10; x < 1024; x += 32) {
    ctx.fillRect(x, 12, 18, 24);
    ctx.fillStyle = shadowColor;
    ctx.fillRect(x + 18, 12, 4, 24);
    ctx.fillStyle = goldPrimary;
  }

  // --- B. CIMAISE (Gờ nẹp chỉ phân tầng boiserie: y = 700 đến 725) ---
  ctx.fillStyle = shadowColor;
  ctx.fillRect(0, 725, 1024, 8); // Bóng đổ gờ
  ctx.fillStyle = goldDark;
  ctx.fillRect(0, 702, 1024, 23);
  ctx.fillStyle = goldLight;
  ctx.fillRect(0, 702, 1024, 3);
  ctx.fillStyle = goldPrimary;
  ctx.fillRect(0, 709, 1024, 8);

  // Chuỗi hạt cúc ngọc trang trí trên cimaise
  for (let x = 16; x < 1024; x += 32) {
    ctx.beginPath();
    ctx.arc(x, 713, 3, 0, Math.PI * 2);
    ctx.fillStyle = goldLight;
    ctx.fill();
  }

  // --- C. KHUNG TRANG TRÍ MẢNG TƯỜNG TRÊN (Grand Cadre Supérieur: y = 80 đến 670) ---
  const padX = 48;
  const topY = 80;
  const botY = 670;
  const panelW = 1024 - padX * 2;
  const panelH = botY - topY;

  ctx.fillStyle = panelBg;
  ctx.fillRect(padX, topY, panelW, panelH);

  // Viền ngoài mạ vàng đổ bóng
  ctx.strokeStyle = goldDark;
  ctx.lineWidth = 10;
  ctx.strokeRect(padX, topY, panelW, panelH);

  ctx.strokeStyle = goldPrimary;
  ctx.lineWidth = 4;
  ctx.strokeRect(padX + 8, topY + 8, panelW - 16, panelH - 16);

  // Khung chỉ mảnh lùi 26px
  ctx.strokeStyle = isNavy ? 'rgba(212, 175, 55, 0.45)' : 'rgba(165, 130, 40, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(padX + 26, topY + 26, panelW - 52, panelH - 52);

  // Hoa văn góc nhã nhặn (Rocaille corner rosettes)
  function drawCornerRosette(cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = goldPrimary;
    ctx.beginPath();
    ctx.arc(0, 0, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = goldLight;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  drawCornerRosette(padX + 26, topY + 26);
  drawCornerRosette(padX + panelW - 26, topY + 26);
  drawCornerRosette(padX + 26, topY + panelH - 26);
  drawCornerRosette(padX + panelW - 26, topY + panelH - 26);

  // --- D. CÁC Ô TƯỜNG DƯỚI (Lambris d'Appui: y = 750 đến 980) ---
  const lowerTop = 750;
  const lowerH = 225;
  const wSub = (panelW - 30) / 2;

  [padX, padX + wSub + 30].forEach((bx) => {
    ctx.fillStyle = panelBg;
    ctx.fillRect(bx, lowerTop, wSub, lowerH);

    ctx.strokeStyle = goldDark;
    ctx.lineWidth = 6;
    ctx.strokeRect(bx, lowerTop, wSub, lowerH);

    ctx.strokeStyle = goldPrimary;
    ctx.lineWidth = 3;
    ctx.strokeRect(bx + 6, lowerTop + 6, wSub - 12, lowerH - 12);

    ctx.strokeStyle = isNavy ? 'rgba(212, 175, 55, 0.35)' : 'rgba(165, 130, 40, 0.45)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx + 18, lowerTop + 18, wSub - 36, lowerH - 36);
  });

  // --- E. CHÂN TƯỜNG GỖ MUN (Plinthe inférieure: y = 990 đến 1024) ---
  ctx.fillStyle = isNavy ? '#0a101a' : '#281c12';
  ctx.fillRect(0, 990, 1024, 34);
  ctx.fillStyle = goldPrimary;
  ctx.fillRect(0, 988, 1024, 3);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return texture;
}

const frenchWallNavyBaseTex = createFrenchWallTexture('navy');
const frenchWallCreamBaseTex = createFrenchWallTexture('cream');

// 2. Tạo texture khung tranh mạ vàng lá cổ điển kiểu Pháp (Cadre Doré à la Feuille d'Or)
function createFrenchFrameTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  // Nền vàng lá hoàng gia với hiệu ứng vân đổ bóng đa tầng
  const grad = ctx.createLinearGradient(0, 0, 1024, 1024);
  grad.addColorStop(0, '#faebaa');
  grad.addColorStop(0.25, '#d4af37');
  grad.addColorStop(0.5, '#b08722');
  grad.addColorStop(0.75, '#e6c65b');
  grad.addColorStop(1, '#8f6713');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Khung ngoài chạm khắc nổi (Outer decorative border)
  ctx.strokeStyle = '#6e4f0c';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 1006, 1006);

  ctx.strokeStyle = '#fff0ba';
  ctx.lineWidth = 8;
  ctx.strokeRect(22, 22, 980, 980);

  // Rãnh hõm mạ vàng (Fluted cove / Gorge)
  ctx.strokeStyle = 'rgba(75, 50, 10, 0.65)';
  ctx.lineWidth = 24;
  ctx.strokeRect(48, 48, 928, 928);

  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 10;
  ctx.strokeRect(70, 70, 884, 884);

  // Dải hạt ngọc hoàng gia (Rang de perles)
  ctx.fillStyle = '#fff4c2';
  for (let i = 95; i <= 929; i += 22) {
    ctx.beginPath(); ctx.arc(i, 95, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(i, 929, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(95, i, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(929, i, 4.5, 0, Math.PI * 2); ctx.fill();
  }

  // Hoa văn góc lá acanthus kiểu Pháp (Acanthus leaf corner flourishes)
  function drawAcanthusCorner(x, y, flipX, flipY) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1);

    ctx.fillStyle = '#fae48c';
    ctx.strokeStyle = '#78530d';
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(10, 10);
    ctx.bezierCurveTo(45, 15, 80, 45, 90, 90);
    ctx.bezierCurveTo(70, 75, 45, 65, 30, 85);
    ctx.bezierCurveTo(35, 55, 25, 35, 10, 10);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(38, 38, 12, 0, Math.PI * 2);
    ctx.fillStyle = '#fff2b2';
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  }

  drawAcanthusCorner(20, 20, false, false);
  drawAcanthusCorner(1004, 20, true, false);
  drawAcanthusCorner(20, 1004, false, true);
  drawAcanthusCorner(1004, 1004, true, true);

  // Viền mép trong lòng tranh (Inner gold slip)
  ctx.strokeStyle = '#5a3d06';
  ctx.lineWidth = 14;
  ctx.strokeRect(120, 120, 784, 784);

  ctx.strokeStyle = '#ffeaa7';
  ctx.lineWidth = 6;
  ctx.strokeRect(128, 128, 768, 768);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

const frenchFrameTex = createFrenchFrameTexture();

// Đồng thau mạ vàng lá cổ điển Pháp
const frenchGoldMat = new THREE.MeshStandardMaterial({
  color: 0xd4af37,
  roughness: 0.32,
  metalness: 0.85
});

// Vật liệu sơn trơn dùng cho lintel cửa
const wallFrenchNavyBaseMat = new THREE.MeshStandardMaterial({
  color: 0x142338,
  roughness: 0.75,
  metalness: 0.1
});

const wallFrenchCreamBaseMat = new THREE.MeshStandardMaterial({
  color: 0xede6d8,
  roughness: 0.82,
  metalness: 0.04
});

// Gỗ mun sẫm màu
const darkWoodMat = new THREE.MeshStandardMaterial({
  color: 0x18120c,
  roughness: 0.5,
  metalness: 0.12
});

const ceilingMat = new THREE.MeshStandardMaterial({
  color: 0xfbf9f5,
  roughness: 0.95
});

const buildingGroup = new THREE.Group();
scene.add(buildingGroup);

const H = 6.0; // Chiều cao trần 6.0m (rộng rãi, hoành tráng)
const T = 0.45; // Bề dày tường tiêu chuẩn

// SÀN VÀ TRẦN KHÉP KÍN TOÀN BỘ KHU BẢO TÀNG (96m x 80m)
const fullFloor = new THREE.Mesh(new THREE.PlaneGeometry(96, 80), floorMat);
fullFloor.rotation.x = -Math.PI / 2;
fullFloor.position.set(0, 0, -8);
buildingGroup.add(fullFloor);

const fullCeiling = new THREE.Mesh(new THREE.PlaneGeometry(96, 80), ceilingMat);
fullCeiling.rotation.x = Math.PI / 2;
fullCeiling.position.set(0, H, -8);
buildingGroup.add(fullCeiling);

// HÀM XÂY TƯỜNG HỘP 3D VỚI PHÀO CHỈ BOISERIE BẢO TÀNG PHÁP
function addSolidWall(x, y, z, w, h, d, theme = 'cream') {
  let mat;
  if (h < H * 0.7) {
    // Đoạn tường nhỏ phía trên cửa: dùng vật liệu trơn đồng màu
    mat = theme === 'navy' ? wallFrenchNavyBaseMat : wallFrenchCreamBaseMat;
  } else {
    // Tường chính: phủ chất liệu Boiserie Pháp với nhịp ô chuẩn
    const isAlongX = w > d;
    const wallLen = isAlongX ? w : d;
    const bayCount = Math.max(1, Math.round(wallLen / 4.0));

    const baseTex = theme === 'navy' ? frenchWallNavyBaseTex : frenchWallCreamBaseTex;
    const wallTex = baseTex.clone();
    wallTex.repeat.set(bayCount, 1);
    wallTex.wrapS = THREE.RepeatWrapping;
    wallTex.wrapT = THREE.RepeatWrapping;
    wallTex.needsUpdate = true;

    mat = new THREE.MeshStandardMaterial({
      map: wallTex,
      roughness: 0.72,
      metalness: 0.12
    });
  }

  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  buildingGroup.add(mesh);
  return mesh;
}

// HÀM TẠO CỬA VÒM VÀNG ĐỒNG KHÔNG GLITCH (VỪA KHÍT LÒNG CỬA)
function addPortalTrim(x, z, rotY = 0, width = 4.0, height = 4.2) {
  const trimGroup = new THREE.Group();
  trimGroup.position.set(x, 0, z);
  trimGroup.rotation.y = rotY;

  // Khung nẹp âm trong lòng cửa, lùi nhẹ 0.01m so với mặt tường để không bao giờ bị Z-fighting
  const jambDepth = T - 0.02;
  const jambThickness = 0.14;

  const left = new THREE.Mesh(new THREE.BoxGeometry(jambThickness, height, jambDepth), frenchGoldMat);
  left.position.set(-width / 2 + jambThickness / 2, height / 2, 0);
  trimGroup.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(jambThickness, height, jambDepth), frenchGoldMat);
  right.position.set(width / 2 - jambThickness / 2, height / 2, 0);
  trimGroup.add(right);

  const top = new THREE.Mesh(new THREE.BoxGeometry(width - jambThickness * 2, jambThickness, jambDepth), frenchGoldMat);
  top.position.set(0, height - jambThickness / 2, 0);
  trimGroup.add(top);

  buildingGroup.add(trimGroup);
}

// ĐÈN CHÙM BẢO TÀNG PHÁP
function addFrenchLighting(cx, cz) {
  const light = new THREE.PointLight(0xfff5e4, 1.4, 28);
  light.position.set(cx, H - 0.6, cz);
  buildingGroup.add(light);

  const chandelier = new THREE.Group();
  chandelier.position.set(cx, H - 0.25, cz);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.07, 16, 32), frenchGoldMat);
  ring.rotation.x = Math.PI / 2;
  chandelier.add(ring);

  const dome = new THREE.Mesh(
    new THREE.CylinderGeometry(1.0, 1.25, 0.22, 32),
    new THREE.MeshBasicMaterial({ color: 0xfffcf0 })
  );
  dome.position.set(0, 0.08, 0);
  chandelier.add(dome);

  buildingGroup.add(chandelier);
}

// Ánh sáng cho Sảnh Chính và 5 phòng riêng lớn
addFrenchLighting(0, 0);       // Sảnh Chính (Grand Salon)
addFrenchLighting(0, -25);     // Phòng 1 (Bắc)
addFrenchLighting(28, -12);    // Phòng 2 (Đông-Bắc)
addFrenchLighting(28, 12);     // Phòng 3 (Đông-Nam)
addFrenchLighting(-28, 12);    // Phòng 4 (Tây-Nam)
addFrenchLighting(-28, -12);   // Phòng 5 (Tây-Bắc)

// BĂNG GHẾ NỆM DA BẢO TÀNG PHÁP TẠI TRUNG TÂM CÁC PHÒNG
function addFrenchBench(x, z, rotY = 0) {
  const benchGroup = new THREE.Group();
  benchGroup.position.set(x, 0, z);
  benchGroup.rotation.y = rotY;

  const cushion = new THREE.Mesh(
    new THREE.BoxGeometry(3.0, 0.3, 1.1),
    new THREE.MeshStandardMaterial({ color: 0x142033, roughness: 0.6 })
  );
  cushion.position.set(0, 0.48, 0);
  benchGroup.add(cushion);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.07, 1.2), darkWoodMat);
  frame.position.set(0, 0.33, 0);
  benchGroup.add(frame);

  const legGeo = new THREE.CylinderGeometry(0.045, 0.03, 0.33, 16);
  [[-1.4, -0.48], [1.4, -0.48], [-1.4, 0.48], [1.4, 0.48]].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, frenchGoldMat);
    leg.position.set(lx, 0.165, lz);
    benchGroup.add(leg);
  });

  buildingGroup.add(benchGroup);
}

addFrenchBench(0, 0, 0);               // Ghế Sảnh Chính
addFrenchBench(0, -25, 0);             // Ghế Phòng 1
addFrenchBench(28, -12, Math.PI / 2);  // Ghế Phòng 2
addFrenchBench(28, 12, Math.PI / 2);   // Ghế Phòng 3
addFrenchBench(-28, 12, Math.PI / 2);  // Ghế Phòng 4
addFrenchBench(-28, -12, Math.PI / 2); // Ghế Phòng 5

// ========================================================
// 4. KIẾN TRÚC: SẢNH CHÍNH & 5 GIAN PHÒNG RIÊNG LỚN (ĐI VÀO QUA CỬA)
// ========================================================

// --- A. SẢNH CHÍNH (GRAND SALON D'HONNEUR: X [-14, 14], Z [-12, 12]) ---
// 1. Tường Nam Sảnh (Z = 12, kín 28m, Boiserie Navy Hoàng gia, treo 2 bảng)
addSolidWall(0, H / 2, 12, 28, H, T, 'navy');

// 2. Tường Bắc Sảnh (Z = -12): CỬA VÀO PHÒNG 1 tại X [-2, 2]
addSolidWall(-8, H / 2, -12, 12, H, T, 'cream'); // Mảng trái X [-14, -2]
addSolidWall(0, 5.1, -12, 4.0, 1.8, T, 'cream');  // Tường trên cửa
addSolidWall(8, H / 2, -12, 12, H, T, 'cream');  // Mảng phải X [2, 14]
addPortalTrim(0, -12, 0, 4.0, 4.2);

// 3. Tường Đông Sảnh (X = 14):
// - CỬA VÀO PHÒNG 2 tại Z [-8.5, -4.5] (rộng 4.0m)
// - CỬA VÀO PHÒNG 3 tại Z [4.5, 8.5] (rộng 4.0m)
addSolidWall(14, H / 2, -10.25, T, H, 3.5, 'cream'); // Mảng Bắc Z [-12, -8.5]
addSolidWall(14, 5.1, -6.5, T, 1.8, 4.0, 'cream');   // Trên Cửa 2
addSolidWall(14, H / 2, 0, T, H, 9.0, 'cream');       // Mảng giữa Z [-4.5, 4.5]
addSolidWall(14, 5.1, 6.5, T, 1.8, 4.0, 'cream');    // Trên Cửa 3
addSolidWall(14, H / 2, 10.25, T, H, 3.5, 'cream');  // Mảng Nam Z [8.5, 12]
addPortalTrim(14, -6.5, Math.PI / 2, 4.0, 4.2);
addPortalTrim(14, 6.5, Math.PI / 2, 4.0, 4.2);

// 4. Tường Tây Sảnh (X = -14):
// - CỬA VÀO PHÒNG 5 tại Z [-8.5, -4.5] (rộng 4.0m)
// - CỬA VÀO PHÒNG 4 tại Z [4.5, 8.5] (rộng 4.0m)
addSolidWall(-14, H / 2, -10.25, T, H, 3.5, 'cream'); // Mảng Bắc Z [-12, -8.5]
addSolidWall(-14, 5.1, -6.5, T, 1.8, 4.0, 'cream');   // Trên Cửa 5
addSolidWall(-14, H / 2, 0, T, H, 9.0, 'cream');       // Mảng giữa Z [-4.5, 4.5]
addSolidWall(-14, 5.1, 6.5, T, 1.8, 4.0, 'cream');    // Trên Cửa 4
addSolidWall(-14, H / 2, 10.25, T, H, 3.5, 'cream');  // Mảng Nam Z [8.5, 12]
addPortalTrim(-14, -6.5, Math.PI / 2, 4.0, 4.2);
addPortalTrim(-14, 6.5, Math.PI / 2, 4.0, 4.2);

// --- B. 5 CĂN PHÒNG RIÊNG BIỆT RỘNG LỚN (LES GRANDES SALLES) ---

// 1. PHÒNG 1: TRÍ TUỆ NHÂN TẠO & SIÊU MÁY TÍNH (X [-14, 14], Z [-38, -12] -> Rộng 28m x Dài 26m)
// Cửa vào tại Z = -12 thông thẳng từ Sảnh Chính
addSolidWall(0, H / 2, -38, 28, H, T, 'navy');  // Tường Bắc (triển lãm chính)
addSolidWall(-14, H / 2, -25, T, H, 26, 'navy');// Tường Tây (triển lãm)
addSolidWall(14, H / 2, -25, T, H, 26, 'cream'); // Tường Đông

// 2. PHÒNG 2: VŨ TRỤ & THIÊN VĂN HỌC (X [14, 42], Z [-23, -1] -> Rộng 28m x Dài 22m)
// Cửa vào tại X = 14, Z [-8.5, -4.5] thông thẳng từ Sảnh Chính
addSolidWall(14, H / 2, -17.5, T, H, 11, 'cream'); // Vách Tây phía Bắc
addSolidWall(14, H / 2, -2.75, T, H, 3.5, 'cream'); // Vách Tây phía Nam
addSolidWall(28, H / 2, -23, 28, H, T, 'cream');   // Tường Bắc
addSolidWall(42, H / 2, -12, T, H, 22, 'navy');    // Tường Đông (triển lãm)
addSolidWall(28, H / 2, -1, 28, H, T, 'cream');    // Tường Nam

// 3. PHÒNG 3: ROBOT HỌC & ĐIỀU KHIỂN HỌC (X [14, 42], Z [1, 23] -> Rộng 28m x Dài 22m)
// Cửa vào tại X = 14, Z [4.5, 8.5] thông thẳng từ Sảnh Chính
addSolidWall(14, H / 2, 2.75, T, H, 3.5, 'cream');  // Vách Tây phía Bắc
addSolidWall(14, H / 2, 15.75, T, H, 14.5, 'cream');// Vách Tây phía Nam
addSolidWall(28, H / 2, 1, 28, H, T, 'cream');     // Tường Bắc
addSolidWall(42, H / 2, 12, T, H, 22, 'navy');     // Tường Đông (triển lãm)
addSolidWall(28, H / 2, 23, 28, H, T, 'cream');    // Tường Nam

// 4. PHÒNG 4: CÔNG NGHỆ SINH HỌC & Y TẾ (X [-42, -14], Z [1, 23] -> Rộng 28m x Dài 22m)
// Cửa vào tại X = -14, Z [4.5, 8.5] thông thẳng từ Sảnh Chính
addSolidWall(-14, H / 2, 2.75, T, H, 3.5, 'cream');  // Vách Đông phía Bắc
addSolidWall(-14, H / 2, 15.75, T, H, 14.5, 'cream');// Vách Đông phía Nam
addSolidWall(-28, H / 2, 1, 28, H, T, 'cream');     // Tường Bắc
addSolidWall(-42, H / 2, 12, T, H, 22, 'navy');     // Tường Tây (triển lãm)
addSolidWall(-28, H / 2, 23, 28, H, T, 'cream');    // Tường Nam

// 5. PHÒNG 5: NĂNG LƯỢNG XANH & LƯỢNG TỬ (X [-42, -14], Z [-23, -1] -> Rộng 28m x Dài 22m)
// Cửa vào tại X = -14, Z [-8.5, -4.5] thông thẳng từ Sảnh Chính
addSolidWall(-14, H / 2, -17.5, T, H, 11, 'cream'); // Vách Đông phía Bắc
addSolidWall(-14, H / 2, -2.75, T, H, 3.5, 'cream'); // Vách Đông phía Nam
addSolidWall(-28, H / 2, -23, 28, H, T, 'cream');   // Tường Bắc
addSolidWall(-42, H / 2, -12, T, H, 22, 'navy');    // Tường Tây (triển lãm)
addSolidWall(-28, H / 2, -1, 28, H, T, 'cream');    // Tường Nam

// ========================================================
// 5. BIỂN HIỆU ĐỒNG THAU CHỈ DẪN TRÊN CÁC CỔNG VÒM TỪ SẢNH
// ========================================================
function createFrenchPlaque(title, subtitle, x, y, z, rotY) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 360;
  const ctx = canvas.getContext('2d');

  // Nền xanh Navy sâu
  ctx.fillStyle = '#0f1b2d';
  ctx.fillRect(0, 0, 1024, 360);

  // Viền vàng kép hoàng gia
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 1004, 340);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 4;
  ctx.strokeRect(26, 26, 972, 308);

  // Tên phòng (Font Didot / Garamond Pháp thanh lịch)
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 56px "Didot", "Cinzel", "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(title.toUpperCase(), 512, 130);

  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(180, 195);
  ctx.lineTo(844, 195);
  ctx.stroke();

  ctx.fillStyle = '#ffd580';
  ctx.font = 'italic 38px "Garamond", "Georgia", serif';
  ctx.fillText(subtitle, 512, 255);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const plaqueMesh = new THREE.Mesh(
    new THREE.BoxGeometry(4.2, 1.45, 0.08),
    [
      frenchGoldMat, frenchGoldMat, frenchGoldMat, frenchGoldMat,
      new THREE.MeshBasicMaterial({ map: tex }),
      frenchGoldMat
    ]
  );
  // Đặt nổi an toàn trên trán cửa vòm, hướng về người xem
  plaqueMesh.position.set(x, y, z);
  plaqueMesh.rotation.y = rotY;
  buildingGroup.add(plaqueMesh);
}

// 5 Biển hiệu trang trọng trên 5 lối vào từ Sảnh Chính:
createFrenchPlaque('SALLE 1', 'Trí Tuệ Nhân Tạo & Siêu Máy Tính', 0, 4.8, -11.72, 0);
createFrenchPlaque('SALLE 2', 'Vũ Trụ & Thiên Văn Học', 13.72, 4.8, -6.5, -Math.PI / 2);
createFrenchPlaque('SALLE 3', 'Robot Học & Tự Động Hóa', 13.72, 4.8, 6.5, -Math.PI / 2);
createFrenchPlaque('SALLE 4', 'Công Nghệ Sinh Học & Y Tế', -13.72, 4.8, 6.5, Math.PI / 2);
createFrenchPlaque('SALLE 5', 'Năng Lượng Xanh & Lượng Tử', -13.72, 4.8, -6.5, Math.PI / 2);

// ========================================================
// 6. TẤM BẢNG TRIỂN LÃM ĐỘ PHÂN GIẢI CAO 2048X2048 (SIÊU NÉT, KHÔNG GLITCH)
// ========================================================
const textureLoader = new THREE.TextureLoader();
const interactiveBoards = [];
const activeBoardObjects = [];

function drawFrenchArtPlaqueText(title, desc, roomTitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 2048;
  const ctx = canvas.getContext('2d');

  // Nền xanh Navy sâu phong cách Cartel bảo tàng Pháp
  ctx.fillStyle = '#0d1726';
  ctx.fillRect(0, 0, 2048, 2048);

  // Khung viền mạ đồng thau hoàng gia đôi
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 26;
  ctx.strokeRect(18, 18, 2012, 2012);

  ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(52, 52, 1944, 1944);

  // 4 Đinh tán đồng đúc ở 4 góc bảng (Rivets en laiton)
  function drawRivet(rx, ry) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(rx, ry, 18, 0, Math.PI * 2);
    ctx.fillStyle = '#d4af37';
    ctx.fill();
    ctx.strokeStyle = '#73520d';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.strokeStyle = '#3e2a04';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rx - 10, ry);
    ctx.lineTo(rx + 10, ry);
    ctx.stroke();
    ctx.restore();
  }
  drawRivet(52, 52);
  drawRivet(1996, 52);
  drawRivet(52, 1996);
  drawRivet(1996, 1996);

  // Quốc hiệu & Tiêu đề bảo tàng Pháp
  ctx.fillStyle = '#ffd580';
  ctx.font = 'bold 50px "Didot", "Cinzel", "Georgia", serif';
  ctx.fillText('RÉPUBLIQUE FRANÇAISE • MUSÉE NATIONAL DES SCIENCES', 100, 150);

  // Tên gian phòng
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'italic 56px "Garamond", "Georgia", serif';
  ctx.fillText(roomTitle ? roomTitle.toUpperCase() : 'SALLE D’EXPOSITION', 100, 235);

  // Đường gờ chỉ phân cách mạ vàng
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(100, 280);
  ctx.lineTo(1948, 280);
  ctx.stroke();

  // Tiêu đề tác phẩm (Font Didot Pháp đậm chất hàn lâm)
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 88px "Didot", "Cinzel", "Georgia", serif';
  wrapText(ctx, title, 100, 420, 1848, 115);

  // Hoa văn phân cách Fleuron hoàng gia
  ctx.fillStyle = '#ffd580';
  ctx.font = '60px serif';
  ctx.textAlign = 'center';
  ctx.fillText('❖  ❖  ❖', 1024, 630);
  ctx.textAlign = 'left';

  // Nội dung thuyết minh khoa học & nghệ thuật
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '66px -apple-system, BlinkMacSystemFont, "Segoe UI", serif';
  wrapText(ctx, desc, 100, 750, 1848, 105);

  // Hộp chỉ dẫn tương tác ở đáy bảng
  ctx.fillStyle = 'rgba(59, 130, 246, 0.15)';
  ctx.fillRect(100, 1860, 1848, 100);
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.5)';
  ctx.lineWidth = 3;
  ctx.strokeRect(100, 1860, 1848, 100);

  ctx.fillStyle = '#60a5fa';
  ctx.font = 'italic bold 52px sans-serif';
  ctx.fillText('🔍 Nhấp chuột (hoặc bấm phím E) để đọc toàn văn bài viết & phóng to ảnh', 140, 1928);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  for (let n = 0; n < words.length; n++) {
    const testLine = line + words[n] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxWidth && n > 0) {
      ctx.fillText(line, x, y);
      line = words[n] + ' ';
      y += lineHeight;
      if (y > 1800) {
        ctx.fillText('...', x, y);
        break;
      }
    } else {
      line = testLine;
    }
  }
  ctx.fillText(line, x, y);
}

function spawnBoard(boardData) {
  const group = new THREE.Group();
  group.position.set(...boardData.pos);
  group.rotation.y = boardData.rotY;

  // 1. TẤM ỐP BOISERIE SẪM MÀU SAU LƯNG (Panneau Boiserie d'Arrière-Plan)
  const backPanel = new THREE.Mesh(
    new THREE.BoxGeometry(4.0, 2.3, 0.05),
    new THREE.MeshStandardMaterial({
      color: 0x121a28,
      roughness: 0.45,
      metalness: 0.25
    })
  );
  backPanel.position.set(0, 0, 0.025);
  group.add(backPanel);

  // Chỉ viền vàng đồng bo quanh tấm ốp
  const backBorder = new THREE.Mesh(
    new THREE.BoxGeometry(3.92, 2.22, 0.054),
    frenchGoldMat
  );
  backBorder.position.set(0, 0, 0.026);
  group.add(backBorder);

  // 2. KHUNG TRANH PHÁP MẠ VÀNG LÁ CỔ ĐIỂN (Le Grand Cadre Doré à la Feuille)
  // Khung với texture chạm khắc lá acanthus, dải ngọc và đường gờ rãnh
  const frameGeo = new THREE.BoxGeometry(1.72, 1.82, 0.07);
  const frameMat = new THREE.MeshStandardMaterial({
    map: frenchFrameTex,
    roughness: 0.28,
    metalness: 0.86
  });
  const imgFrame = new THREE.Mesh(frameGeo, frameMat);
  imgFrame.position.set(-0.96, 0, 0.065);
  group.add(imgFrame);

  // Nẹp vàng trong lòng khung tranh (Baguette dorée intérieure)
  const innerGoldBevel = new THREE.Mesh(
    new THREE.BoxGeometry(1.56, 1.66, 0.03),
    frenchGoldMat
  );
  innerGoldBevel.position.set(-0.96, 0, 0.095);
  group.add(innerGoldBevel);

  // 3. TÁC PHẨM TRANH NGHỆ THUẬT ĐỘ PHÂN GIẢI CAO
  const imgTex = textureLoader.load(boardData.img);
  imgTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  imgTex.minFilter = THREE.LinearFilter;
  imgTex.magFilter = THREE.LinearFilter;
  imgTex.generateMipmaps = false;

  const imgMat = new THREE.MeshBasicMaterial({ map: imgTex });
  imgMat.polygonOffset = true;
  imgMat.polygonOffsetFactor = -1;
  imgMat.polygonOffsetUnits = -1;

  const imgMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.6), imgMat);
  imgMesh.position.set(-0.96, 0, 0.112);
  imgMesh.userData = { ...boardData };
  group.add(imgMesh);

  // 4. BẢNG THUYẾT MINH BẢO TÀNG KHẮC KIM LOẠI (Cartel de Musée Français)
  const rName = museumData.rooms[boardData.roomId]?.name || `Salle ${boardData.roomId}`;
  const textTex = drawFrenchArtPlaqueText(boardData.title, boardData.desc, rName);

  const textMat = new THREE.MeshBasicMaterial({ map: textTex });
  textMat.polygonOffset = true;
  textMat.polygonOffsetFactor = -1;
  textMat.polygonOffsetUnits = -1;

  const textMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.54, 1.64), textMat);
  textMesh.position.set(0.96, 0, 0.062);
  textMesh.userData = { ...boardData };
  group.add(textMesh);

  // 5. ĐÈN RỌI SPOTLIGHT VÀNG ẤM
  const spotLight = new THREE.SpotLight(0xfffaec, 2.9);
  spotLight.position.set(0, 2.7, 2.6);
  spotLight.target = backPanel;
  spotLight.angle = Math.PI / 4.2;
  spotLight.penumbra = 0.45;
  spotLight.distance = 9.5;
  group.add(spotLight);

  scene.add(group);

  interactiveBoards.push(imgMesh, textMesh);
  activeBoardObjects.push({ group, data: boardData, imgMesh, textMesh });
}

function reloadAllBoards() {
  activeBoardObjects.forEach(b => scene.remove(b.group));
  activeBoardObjects.length = 0;
  interactiveBoards.length = 0;
  museumData.boards.forEach(b => spawnBoard(b));
}
reloadAllBoards();

// ========================================================
// 7. ĐIỀU KHIỂN & SỰ KIỆN POINTERLOCK
// ========================================================
const controls = new PointerLockControls(camera, document.body);
const startScreen = document.getElementById('start-screen');
const modal = document.getElementById('modal');
const crosshair = document.getElementById('crosshair');

let isModalOpen = false;
let isAdmin = false;

const keys = {};
function resetAllKeys() {
  for (let k in keys) keys[k] = false;
}

window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (e.key) keys[e.key.toLowerCase()] = true;

  if (e.key === 'Escape') {
    if (isModalOpen) {
      closeModal();
      e.preventDefault();
    }
  }
});

window.addEventListener('keyup', (e) => {
  keys[e.code] = false;
  if (e.key) keys[e.key.toLowerCase()] = false;
});

window.addEventListener('blur', resetAllKeys);

controls.addEventListener('lock', () => {
  resetAllKeys();
  startScreen.style.display = 'none';
});

controls.addEventListener('unlock', () => {
  resetAllKeys();
  if (!isModalOpen) {
    startScreen.style.display = 'flex';
  }
});

startScreen.addEventListener('click', (e) => {
  if (e.target.closest('#hud-top-left') || e.target.closest('#hud-top-right')) return;
  try {
    controls.lock();
  } catch (err) {
    console.warn(err);
  }
});

window.addEventListener('click', (e) => {
  if (
    e.target.closest('#modal') ||
    e.target.closest('#hud-top-left') ||
    e.target.closest('#hud-top-right') ||
    e.target.closest('button') ||
    e.target.closest('input') ||
    e.target.closest('textarea') ||
    e.target.closest('select') ||
    e.target.closest('.switch')
  ) {
    return;
  }

  if (!isModalOpen && !controls.isLocked) {
    try {
      controls.lock();
    } catch (err) {
      console.warn(err);
    }
    return;
  }

  if (controls.isLocked) {
    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(interactiveBoards);
    if (hits.length > 0 && hits[0].distance < 8.0) {
      const data = hits[0].object.userData;
      if (data && data.id) {
        openBoardModal(data);
      }
    }
  }
});

// ========================================================
// 8. KIỂM TRA VA CHẠM THỰC TẾ: TỪNG PHÒNG RIÊNG & CỬA THÔNG NỐI
// ========================================================
function isInsideMuseum(x, z) {
  // 1. SẢNH CHÍNH (Grand Salon d'Honneur: X [-13.6, 13.6], Z [-11.6, 11.6])
  if (x >= -13.6 && x <= 13.6 && z >= -11.6 && z <= 11.6) return true;

  // CỬA BẮC THÔNG SANG PHÒNG 1: X [-1.9, 1.9], Z [-12.5, -11.5]
  if (x >= -1.9 && x <= 1.9 && z >= -12.5 && z <= -11.5) return true;

  // 2. PHÒNG 1 (Salle 1: X [-13.6, 13.6], Z [-37.6, -12.4])
  if (x >= -13.6 && x <= 13.6 && z >= -37.6 && z <= -12.4) return true;

  // CỬA ĐÔNG-BẮC THÔNG SANG PHÒNG 2: X [13.5, 14.5], Z [-8.4, -4.6]
  if (x >= 13.5 && x <= 14.5 && z >= -8.4 && z <= -4.6) return true;

  // 3. PHÒNG 2 (Salle 2: X [14.4, 41.6], Z [-22.6, -1.4])
  if (x >= 14.4 && x <= 41.6 && z >= -22.6 && z <= -1.4) return true;

  // CỬA ĐÔNG-NAM THÔNG SANG PHÒNG 3: X [13.5, 14.5], Z [4.6, 8.4]
  if (x >= 13.5 && x <= 14.5 && z >= 4.6 && z <= 8.4) return true;

  // 4. PHÒNG 3 (Salle 3: X [14.4, 41.6], Z [1.4, 22.6])
  if (x >= 14.4 && x <= 41.6 && z >= 1.4 && z <= 22.6) return true;

  // CỬA TÂY-NAM THÔNG SANG PHÒNG 4: X [-14.5, -13.5], Z [4.6, 8.4]
  if (x >= -14.5 && x <= -13.5 && z >= 4.6 && z <= 8.4) return true;

  // 5. PHÒNG 4 (Salle 4: X [-41.6, -14.4], Z [1.4, 22.6])
  if (x >= -41.6 && x <= -14.4 && z >= 1.4 && z <= 22.6) return true;

  // CỬA TÂY-BẮC THÔNG SANG PHÒNG 5: X [-14.5, -13.5], Z [-8.4, -4.6]
  if (x >= -14.5 && x <= -13.5 && z >= -8.4 && z <= -4.6) return true;

  // 6. PHÒNG 5 (Salle 5: X [-41.6, -14.4], Z [-22.6, -1.4])
  if (x >= -41.6 && x <= -14.4 && z >= -22.6 && z <= -1.4) return true;

  return false;
}

// Cập nhật vị trí hiện tại trên HUD
const currentRoomText = document.getElementById('current-room-text');
const tpButtons = document.querySelectorAll('.tp-btn');

function updateRoomHUD() {
  const x = camera.position.x;
  const z = camera.position.z;
  let activeId = 'lobby';

  if (z < -12) {
    activeId = '1'; // Salle 1
  } else if (x > 14) {
    if (z < 0) activeId = '2'; // Salle 2
    else activeId = '3'; // Salle 3
  } else if (x < -14) {
    if (z > 0) activeId = '4'; // Salle 4
    else activeId = '5'; // Salle 5
  } else {
    activeId = 'lobby'; // Grand Salon
  }

  const room = museumData.rooms[activeId];
  if (room && currentRoomText) {
    currentRoomText.innerText = room.name;
  }

  tpButtons.forEach(btn => {
    if (btn.dataset.room === activeId) btn.classList.add('active');
    else btn.classList.remove('active');
  });

  return activeId;
}

// Teleport nhanh đến 6 không gian
tpButtons.forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const rId = btn.dataset.room;
    const room = museumData.rooms[rId];
    if (room) {
      camera.position.set(...room.pos);
      if (rId === '1') camera.rotation.set(0, 0, 0);
      else if (rId === '2') camera.rotation.set(0, -Math.PI / 2, 0);
      else if (rId === '3') camera.rotation.set(0, -Math.PI / 2, 0);
      else if (rId === '4') camera.rotation.set(0, Math.PI / 2, 0);
      else if (rId === '5') camera.rotation.set(0, Math.PI / 2, 0);
      else camera.rotation.set(0, 0, 0);
      showToast(`Đã chuyển đến: ${room.name}`);
    }
  });
});

// ========================================================
// 9. MODAL XEM & CHỈNH SỬA THÔNG TIN ADMIN
// ========================================================
const modalImg = document.getElementById('modal-img');
const modalRoomTag = document.getElementById('modal-room-tag');
const modalTitleView = document.getElementById('modal-title-view');
const modalDescView = document.getElementById('modal-desc-view');

const viewModeContent = document.getElementById('view-mode-content');
const adminEditForm = document.getElementById('admin-edit-form');
const adminImgUploadWrap = document.getElementById('admin-img-upload-wrap');

const editRoomSelect = document.getElementById('edit-room-select');
const editTitleInput = document.getElementById('edit-title-input');
const editImgUrl = document.getElementById('edit-img-url');
const editDescInput = document.getElementById('edit-desc-input');
const editImgFile = document.getElementById('edit-img-file');

const saveBtn = document.getElementById('save-btn');
const deleteBtn = document.getElementById('delete-btn');
const closeBtn = document.getElementById('close-btn');

let activeBoardItem = null;

function openBoardModal(data) {
  activeBoardItem = data;
  isModalOpen = true;

  controls.unlock();
  resetAllKeys();
  startScreen.style.display = 'none';

  modalImg.src = data.img;
  const rName = museumData.rooms[data.roomId]?.name || `Salle ${data.roomId}`;
  modalRoomTag.innerText = rName.toUpperCase();
  modalTitleView.innerText = data.title;
  modalDescView.innerText = data.desc;

  if (isAdmin) {
    viewModeContent.style.display = 'none';
    adminEditForm.classList.add('active');
    adminImgUploadWrap.style.display = 'block';

    editRoomSelect.value = data.roomId;
    editTitleInput.value = data.title;
    editImgUrl.value = data.img;
    editDescInput.value = data.desc;
    editImgFile.value = '';

    saveBtn.style.display = 'inline-block';
    deleteBtn.style.display = 'inline-block';
  } else {
    viewModeContent.style.display = 'block';
    adminEditForm.classList.remove('active');
    adminImgUploadWrap.style.display = 'none';

    saveBtn.style.display = 'none';
    deleteBtn.style.display = 'none';
  }

  modal.style.display = 'flex';
}

function closeModal() {
  modal.style.display = 'none';
  isModalOpen = false;
  resetAllKeys();
  startScreen.style.display = 'flex';
}

closeBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  closeModal();
});

modal.addEventListener('click', (e) => {
  if (e.target === modal) {
    closeModal();
  }
});

editImgFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    modalImg.src = ev.target.result;
    editImgUrl.value = ev.target.result;
  };
  reader.readAsDataURL(file);
});

editImgUrl.addEventListener('input', () => {
  if (editImgUrl.value.trim()) {
    modalImg.src = editImgUrl.value.trim();
  }
});

saveBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!activeBoardItem) return;

  const target = museumData.boards.find(b => b.id === activeBoardItem.id);
  if (target) {
    target.roomId = editRoomSelect.value;
    target.title = editTitleInput.value.trim() || 'Chưa đặt tiêu đề';
    target.desc = editDescInput.value.trim() || 'Chưa có thông tin mô tả.';
    target.img = editImgUrl.value.trim() || target.img;

    saveMuseumData();
    reloadAllBoards();
    showToast('Đã lưu thay đổi bảng thông tin thành công!');
  }
  closeModal();
});

deleteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!activeBoardItem) return;
  if (confirm(`Bạn có chắc muốn xóa bảng "${activeBoardItem.title}"?`)) {
    museumData.boards = museumData.boards.filter(b => b.id !== activeBoardItem.id);
    saveMuseumData();
    reloadAllBoards();
    showToast('Đã xóa bảng thông tin.');
    closeModal();
  }
});

// ========================================================
// 10. CÔNG CỤ QUẢN TRỊ ADMIN (TOGGLE, THÊM, XUẤT, NHẬP)
// ========================================================
const adminToggle = document.getElementById('admin-toggle');
const adminTools = document.getElementById('admin-tools');
const addBoardBtn = document.getElementById('add-board-btn');
const exportBtn = document.getElementById('export-btn');
const importBtnTrigger = document.getElementById('import-btn-trigger');
const importFile = document.getElementById('import-file');
const resetDefaultBtn = document.getElementById('reset-default-btn');

adminToggle.addEventListener('change', (e) => {
  isAdmin = e.target.checked;
  if (isAdmin) {
    adminTools.classList.add('active');
    showToast('Đã BẬT Admin! Nhấp vào bất kỳ bảng nào để chỉnh sửa.');
  } else {
    adminTools.classList.remove('active');
    showToast('Đã TẮT Admin. Đang ở chế độ Khách tham quan.');
  }
});

addBoardBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const currentRoomId = updateRoomHUD();
  const room = museumData.rooms[currentRoomId];

  let newPos = [room.pos[0], 2.3, room.pos[2] - 6];
  let newRotY = 0;
  if (currentRoomId === '2' || currentRoomId === '3') {
    newPos = [room.pos[0] + 6, 2.3, room.pos[2]];
    newRotY = -Math.PI / 2;
  } else if (currentRoomId === '4' || currentRoomId === '5') {
    newPos = [room.pos[0] - 6, 2.3, room.pos[2]];
    newRotY = Math.PI / 2;
  }

  const newBoard = {
    id: 'b-' + Date.now(),
    roomId: currentRoomId,
    title: 'Đề tài mới tại ' + room.name,
    desc: 'Nhập nội dung mô tả nguyên lý khoa học, ứng dụng thực tiễn hoặc công nghệ tiên tiến.',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=85',
    pos: newPos,
    rotY: newRotY
  };

  museumData.boards.push(newBoard);
  saveMuseumData();
  reloadAllBoards();
  showToast('Đã thêm 1 bảng mới vào ' + room.name);
  openBoardModal(newBoard);
});

exportBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(museumData, null, 2));
  const a = document.createElement('a');
  a.setAttribute('href', dataStr);
  a.setAttribute('download', 'bao_tang_khoa_hoc_phap.json');
  document.body.appendChild(a);
  a.click();
  a.remove();
  showToast('Đã xuất file JSON thành công!');
});

importBtnTrigger.addEventListener('click', (e) => {
  e.stopPropagation();
  importFile.click();
});

importFile.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      if (parsed.boards && parsed.rooms) {
        museumData = parsed;
        saveMuseumData();
        reloadAllBoards();
        showToast('Đã nạp lại dữ liệu thành công!');
      } else {
        alert('File JSON không hợp lệ!');
      }
    } catch (err) {
      alert('Lỗi đọc JSON: ' + err.message);
    }
  };
  reader.readAsText(file);
});

resetDefaultBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (confirm('Khôi phục về nội dung mẫu ban đầu của bảo tàng công nghệ?')) {
    museumData = JSON.parse(JSON.stringify(DEFAULT_DATA));
    saveMuseumData();
    reloadAllBoards();
    showToast('Đã khôi phục dữ liệu gốc!');
  }
});

function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.innerText = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2500);
}

// ========================================================
// 11. VÒNG LẶP RENDER & DI CHUYỂN
// ========================================================
const clock = new THREE.Clock();
const raycaster = new THREE.Raycaster();

function animate() {
  requestAnimationFrame(animate);
  const delta = Math.min(clock.getDelta(), 0.1);
  const moveSpeed = 5.4 * delta;

  if (controls.isLocked && !isModalOpen) {
    const prevPos = camera.position.clone();

    const isW = keys['KeyW'] || keys['w'] || keys['W'] || keys['ArrowUp'];
    const isS = keys['KeyS'] || keys['s'] || keys['S'] || keys['ArrowDown'];
    const isA = keys['KeyA'] || keys['a'] || keys['A'] || keys['ArrowLeft'];
    const isD = keys['KeyD'] || keys['d'] || keys['D'] || keys['ArrowRight'];

    let forward = 0;
    let right = 0;
    if (isW) forward += moveSpeed;
    if (isS) forward -= moveSpeed;
    if (isA) right -= moveSpeed;
    if (isD) right += moveSpeed;

    if (forward !== 0 || right !== 0) {
      controls.moveForward(forward);
      controls.moveRight(right);
      const targetPos = camera.position.clone();

      if (isInsideMuseum(targetPos.x, targetPos.z)) {
        // Đi lại bình thường
      } else if (isInsideMuseum(targetPos.x, prevPos.z)) {
        camera.position.z = prevPos.z;
      } else if (isInsideMuseum(prevPos.x, targetPos.z)) {
        camera.position.x = prevPos.x;
      } else {
        camera.position.copy(prevPos);
      }
    }

    camera.position.y = 1.7; // Chiều cao tầm mắt người

    updateRoomHUD();

    raycaster.setFromCamera(new THREE.Vector2(0, 0), camera);
    const hits = raycaster.intersectObjects(interactiveBoards);
    if (hits.length > 0 && hits[0].distance < 8.0) {
      crosshair.classList.add('hovered');
    } else {
      crosshair.classList.remove('hovered');
    }
  }

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
