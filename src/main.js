import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import {
  isSupabaseEnabled,
  loadMuseumStateFromDB,
  saveMuseumStateToDB,
  uploadMuseumImage,
  loginUserInDB
} from './supabase.js';

// ========================================================
// 0. CẤU HÌNH KÍCH THƯỚC CÁC PHÒNG (TỰ CHỈNH TẠI ĐÂY)
// ========================================================
const ROOM_CONFIG = {
  hallWidth: 22,       // Chiều rộng Sảnh Chính & Phòng 1 (m) — cũ: 28
  hallLength: 20,      // Chiều dài Sảnh Chính (m) — cũ: 24
  room1Length: 18,     // Chiều dài Phòng 1 (m) — cũ: 26
  sideRoomDepth: 18,   // Chiều sâu Phòng 2, 3, 4, 5 tính từ cửa vào (m) — cũ: 28
  sideRoomWidth: 18,   // Chiều rộng Phòng 2, 3, 4, 5 (m) — cũ: 22
  wallHeight: 6.0,     // Chiều cao trần (m)
  wallThickness: 0.42, // Độ dày tường (m)
  portalWidth: 4.0,    // Chiều rộng cửa thông phòng (m)
  sideGap: 2.0,        // Khoảng hở tường giữa Phòng 2 & 3, Phòng 4 & 5 (m)
};

// Tọa độ dẫn xuất tự động từ ROOM_CONFIG (không cần sửa phần dưới)
const HW = ROOM_CONFIG.hallWidth / 2;
const HL = ROOM_CONFIG.hallLength / 2;
const R1_L = ROOM_CONFIG.room1Length;
const SD = ROOM_CONFIG.sideRoomDepth;
const SW = ROOM_CONFIG.sideRoomWidth;
const SG = ROOM_CONFIG.sideGap / 2;
const Z_PORTAL = SG + Math.min(4.5, SW * 0.25);
const WALL_INSET = 0.28;

// ========================================================
// 1. DỮ LIỆU BẢO TÀNG PHÁP: 17 BẢNG TRIỂN LÃM CHO 6 PHÒNG ĐỘC LẬP
// ========================================================
const DEFAULT_DATA = {
  layoutVersion: 5,
  roomExpansion: { lobby: 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
  rooms: {
    lobby: {
      id: 'lobby',
      name: 'Grand Hall (Main Entrance)',
      desc: 'Central exhibition hall designed in classic French museum architecture, connecting directly to 5 technology galleries.',
      pos: [0, 1.7, 4]
    },
    '1': {
      id: '1',
      name: 'Room 1: Big Data',
      desc: 'Explore the origins, evolution, and real-world applications of Big Data in Industry 4.0.',
      pos: [0, 1.7, -HL - R1_L / 2]
    },
    '2': {
      id: '2',
      name: 'Room 2: 3D Printing Technology',
      desc: 'Discover how Chuck Hull’s additive manufacturing transformed prototyping, medicine, and construction.',
      pos: [HW + SD / 2, 1.7, -SG - SW / 2]
    },
    '3': {
      id: '3',
      name: 'Room 3: Gene Technology',
      desc: 'Learn about genetic engineering breakthroughs from 1972–1973 to modern CRISPR gene editing.',
      pos: [HW + SD / 2, 1.7, SG + SW / 2]
    },
    '4': {
      id: '4',
      name: 'Room 4: Neurotechnology',
      desc: 'Explore brain-computer interfaces, neuroimaging, and nanoscale innovations.',
      pos: [-HW - SD / 2, 1.7, SG + SW / 2]
    },
    '5': {
      id: '5',
      name: 'Room 5: Internet of Things (IoT)',
      desc: 'Trace the journey from the 1982 connected vending machine to today’s smart cities and Industry 4.0.',
      pos: [-HW - SD / 2, 1.7, -SG - SW / 2]
    }
  },
  boards: [
    // --- MAIN HALL (Grand Hall: South wall z = 11.72) ---
    {
      id: 'b-lobby-1',
      roomId: 'lobby',
      title: 'Welcome to the Science & Technology Museum',
      desc: 'Welcome to our interactive 3D exhibition. Walk through five independent galleries showcasing transformative technologies of the Fourth Industrial Revolution.',
      img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=85',
      pos: [-HW * 0.45, 2.3, HL - WALL_INSET],
      rotY: Math.PI
    },
    {
      id: 'b-lobby-2',
      roomId: 'lobby',
      title: 'Exhibition Directory: 5 Galleries',
      desc: '• North Portal: Room 1 — Big Data\n• Northeast Portal: Room 2 — 3D Printing Technology\n• Southeast Portal: Room 3 — Gene Technology\n• Southwest Portal: Room 4 — Neurotechnology\n• Northwest Portal: Room 5 — Internet of Things (IoT)',
      img: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=1200&auto=format&fit=crop&q=85',
      pos: [HW * 0.45, 2.3, HL - WALL_INSET],
      rotY: Math.PI
    },

    // --- ROOM 1: BIG DATA (7 BOARDS) ---
    {
      id: 'b-1-1',
      roomId: '1',
      title: 'Who invented it?',
      desc: 'It was not invented by a specific person.',
      img: 'https://intech-group.vn/uploads/noidung/images/big-data-du-lieu-lon-la-gi.jpg',
      pos: [-HW * 0.56, 2.3, -HL - R1_L + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-1-2',
      roomId: '1',
      title: 'When?',
      desc: 'The concept began developing in the late 20th century and became increasingly important in the 2000s and 2010s.',
      img: 'https://cdn.bap-software.net/2023/02/risk-of-big-data.jpg',
      pos: [0, 2.3, -HL - R1_L + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-1-3',
      roomId: '1',
      title: 'Where?',
      desc: 'The research was carried out at Stanford University in California and the University of California, San Francisco, USA.',
      img: 'https://d24rsy7fvs79n4.cloudfront.net/atd.ueh.edu.vn/20250623230846_5988_1750694926.3868.webp',
      pos: [HW * 0.56, 2.3, -HL - R1_L + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-1-4',
      roomId: '1',
      title: 'What problem did it solve?',
      desc: 'It helped people and organizations collect, store, process, and analyze extremely large amounts of data that traditional computer systems could not handle efficiently.',
      img: 'https://datacenters.vn/wp-content/uploads/2023/10/cac-ung-dung-cua-big-data.webp',
      pos: [-HW + WALL_INSET, 2.3, -HL - R1_L * 0.70],
      rotY: Math.PI / 2
    },
    {
      id: 'b-1-5',
      roomId: '1',
      title: 'How does it fit into the Industrial Revolution?',
      desc: 'Big Data is an important technology of the Fourth Industrial Revolution (Industry 4.0). It supports artificial intelligence, automation, digital communication, and smart technology.',
      img: 'https://d24rsy7fvs79n4.cloudfront.net/atd.ueh.edu.vn/20250208204156_5982_1739022116.4888.webp',
      pos: [-HW + WALL_INSET, 2.3, -HL - R1_L * 0.30],
      rotY: Math.PI / 2
    },
    {
      id: 'b-1-6',
      roomId: '1',
      title: 'How did it change over time?',
      desc: 'Big Data developed from simple data storage and analysis into advanced systems that can process information in real time, predict trends, and support decision-making.',
      img: 'https://gimasys.com/wp-content/uploads/2025/09/big-data-la-gi.jpg',
      pos: [HW - WALL_INSET, 2.3, -HL - R1_L * 0.70],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-1-7',
      roomId: '1',
      title: 'How Big Data is used',
      desc: 'Big Data collects, stores, and analyzes large amounts of data from sources such as social media, online shopping, bank transactions, and sensors. The data can be structured or unstructured, including tables, photos, videos, and messages. Specialized tools help identify patterns that people may not notice manually. Businesses use these insights to understand customers, improve services, and manage supplies, while scientists and healthcare workers support research. Today, Big Data is often combined with AI and machine learning to predict trends and make faster decisions.',
      img: 'https://cdn.tgdd.vn/hoi-dap/1314162/Thumbnail/thum325245.jpg',
      pos: [HW - WALL_INSET, 2.3, -HL - R1_L * 0.30],
      rotY: -Math.PI / 2
    },

    // --- ROOM 2: 3D PRINTING TECHNOLOGY (7 BOARDS) ---
    {
      id: 'b-2-1',
      roomId: '2',
      title: 'Who invented it?',
      desc: 'Chuck Hull',
      img: 'https://bernardmarr.com/img/What%20Can%203D%20Printing%20Be%20Used%20For%20Here%20Are%2010%20Amazing%20Examples.jpg',
      pos: [HW + SD - WALL_INSET, 2.3, -SG - SW * 0.80],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-2-2',
      roomId: '2',
      title: 'When?',
      desc: '1984',
      img: 'https://rs.jlc3dp.com/static/image/blog/3d-printing-technologies/laptop-and-3d-printer-on-desk.webp',
      pos: [HW + SD - WALL_INSET, 2.3, -SG - SW * 0.50],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-2-3',
      roomId: '2',
      title: 'Where?',
      desc: 'Japan and the United States',
      img: 'https://dezpad.com/wp-content/uploads/2026/02/GIF-Whatis3DPrintingTechnologyDefinitionandTypes.gif',
      pos: [HW + SD - WALL_INSET, 2.3, -SG - SW * 0.20],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-2-4',
      roomId: '2',
      title: 'What problem did it solve?',
      desc: '• Rapid Prototyping\n• Waste Reduction\n• Supply Chain Efficiency\n• Customization\n• Complex Geometries',
      img: 'https://media.licdn.com/dms/image/v2/D4D12AQHW4psipEd58g/article-cover_image-shrink_720_1280/article-cover_image-shrink_720_1280/0/1688583801516?e=2147483647&v=beta&t=616y9GSVa_Wr2DN3jU6TLd0KRZsx-8K0J0yYdMEcaKg',
      pos: [HW + SD * 0.30, 2.3, -SG - SW + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-2-5',
      roomId: '2',
      title: 'How does it fit into the Industrial Revolution?',
      desc: 'By turning digital 3D models directly into physical parts layer by layer instead of relying solely on mass-production tooling.',
      img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD * 0.70, 2.3, -SG - SW + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-2-6',
      roomId: '2',
      title: 'How did it change over time?',
      desc: '3D printing evolved from expensive industrial prototyping in the 1980s into accessible desktop machines, direct manufacturing, bioprinting, and specialized applications like space and construction.',
      img: 'https://cdn.prod.website-files.com/620126acdd13716fb8a8b3e3/647491dd7458229b2c7ab799_14742491_1908.i504.018_isometric%203d%20printing%20horizontal%20infographics.jpg',
      pos: [HW + SD * 0.30, 2.3, -SG - WALL_INSET],
      rotY: Math.PI
    },
    {
      id: 'b-2-7',
      roomId: '2',
      title: 'How 3D printing technology is used',
      desc: '3D printing is a modern technology used to create three-dimensional objects from digital designs. It works by adding thin layers of material, such as plastic or metal, until the object is complete. This technology is widely used in medicine to make artificial limbs, dental products, and medical models. In construction, it can be used to build houses and other structures. It is also useful in manufacturing because it saves time and reduces material waste. Overall, 3D printing makes production faster, easier, and more efficient.',
      img: 'https://cdn.prod.website-files.com/620126acdd13716fb8a8b3e3/67e5010192b25496c5faf55a_3DPrinterOS_Jan_Blog3_The-Future-of-Remote-3D-Printing-Innovations-to-Look-Out-For.jpg',
      pos: [HW + SD * 0.70, 2.3, -SG - WALL_INSET],
      rotY: Math.PI
    },

    // --- ROOM 3: GENE TECHNOLOGY (7 BOARDS) ---
    {
      id: 'b-3-1',
      roomId: '3',
      title: 'Who invented it?',
      desc: 'Herbert Boyer and Stanley Cohen developed genetic engineering.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD - WALL_INSET, 2.3, SG + SW * 0.20],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-3-2',
      roomId: '3',
      title: 'When?',
      desc: 'The technology was developed between 1972 and 1973.',
      img: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD - WALL_INSET, 2.3, SG + SW * 0.50],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-3-3',
      roomId: '3',
      title: 'Where?',
      desc: 'The research was carried out at Stanford University in California and the University of California, San Francisco, USA.',
      img: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD - WALL_INSET, 2.3, SG + SW * 0.80],
      rotY: -Math.PI / 2
    },
    {
      id: 'b-3-4',
      roomId: '3',
      title: 'What problem did it solve?',
      desc: 'It allowed scientists to combine DNA from different organisms and study or transfer useful genes. This created new possibilities for medicine, agriculture, and scientific research.',
      img: 'https://www.healio.com/~/media/slack-news/stock-images/pediatrics/d/dna_1.jpg',
      pos: [HW + SD * 0.30, 2.3, SG + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-3-5',
      roomId: '3',
      title: 'How does it fit into the Industrial Revolution?',
      desc: 'It was not invented during the original Industrial Revolution. However, it became an important part of modern biotechnology and the development of science-based industries.',
      img: 'https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD * 0.70, 2.3, SG + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-3-6',
      roomId: '3',
      title: 'How did it change over time?',
      desc: 'It developed from early DNA experiments into technologies used to produce medicines, improve crops, and edit genes. Newer tools, such as CRISPR, made genetic research more advanced.',
      img: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=1200&auto=format&fit=crop&q=85',
      pos: [HW + SD * 0.30, 2.3, SG + SW - WALL_INSET],
      rotY: Math.PI
    },
    {
      id: 'b-3-7',
      roomId: '3',
      title: 'How genetic technology is used',
      desc: 'Genetic technology is used to study and change the DNA of living organisms. Scientists can transfer useful genes from one organism to another to create new characteristics. In medicine, it helps produce important medicines such as human insulin for people with diabetes. In agriculture, it can help create crops that are more resistant to insects and diseases. Scientists also use this technology to understand genetic diseases and develop new treatments. Today, genetic technology is important in medicine, farming, and scientific research.',
      img: 'https://i0.wp.com/citrusindustry.net/wp-content/uploads/2018/05/gene-replacement-web.jpg?fit=1020%2C680&ssl=1',
      pos: [HW + SD * 0.70, 2.3, SG + SW - WALL_INSET],
      rotY: Math.PI
    },

    // --- ROOM 4: NEUROTECHNOLOGY (7 BOARDS) ---
    {
      id: 'b-4-1',
      roomId: '4',
      title: 'Who invented it?',
      desc: '• Richard Feynman: Imagined controlling atoms to store information and create tiny machines, inspiring future nanotechnology.\n• Norio Taniguchi: First used the term "nanotechnology" to describe precise machining and manufacturing at a tiny scale.\n• K. Eric Drexler: Popularized nanotechnology through Engines of Creation, bringing the concept to public attention.',
      img: 'https://www.imec-int.com/_next/image?url=https%3A%2F%2Fdrupal.imec-int.com%2Fsites%2Fdefault%2Ffiles%2F2024-06%2FGettyImages-1495819409.jpg&w=3840&q=75',
      pos: [-HW - SD + WALL_INSET, 2.3, SG + SW * 0.20],
      rotY: Math.PI / 2
    },
    {
      id: 'b-4-2',
      roomId: '4',
      title: 'When?',
      desc: 'Modern nanotechnology grew from Feynman’s 1959 lecture, Taniguchi’s term in 1974, and the 1981 invention of the scanning tunneling microscope.',
      img: 'https://www.captechu.edu/sites/default/files/Ethics%20of%20Neurotechnology.%20Gorodenkoff.%20AdobeStock.jpg',
      pos: [-HW - SD + WALL_INSET, 2.3, SG + SW * 0.50],
      rotY: Math.PI / 2
    },
    {
      id: 'b-4-3',
      roomId: '4',
      title: 'Where?',
      desc: 'Nanotechnology developed through contributions from scientists worldwide, building on nanoscale materials used by ancient civilizations.',
      img: 'https://gppi.net/assets/_1200x630_crop_center-center_82_none/Hensing_2025_neurotechEUandDEU_OJ.jpg?mtime=1743092458',
      pos: [-HW - SD + WALL_INSET, 2.3, SG + SW * 0.80],
      rotY: Math.PI / 2
    },
    {
      id: 'b-4-4',
      roomId: '4',
      title: 'What problem did it solve?',
      desc: '• Electronics: Carbon nanotubes could replace silicon to create faster, more efficient microchips with better storage and battery life.\n• Clean energy: Improves fuel cells, solar cells, and energy efficiency.\n• Biomedicine: Enhances diagnostics, drug delivery, and vaccines.\n• Food: Nanoparticle coatings extend fruit shelf life, reducing food waste and improving food security.',
      img: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=1200&auto=format&fit=crop&q=85',
      pos: [-HW - SD * 0.70, 2.3, SG + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-4-5',
      roomId: '4',
      title: 'How does it fit into the Industrial Revolution?',
      desc: 'The fourth industrial revolution is a digital transformation where a neuroscience approach to practical educational management is needed. This approach helps students’ emotional, social, cognitive, physical, and reflection abilities.',
      img: 'https://www.orfonline.org/public/uploads/posts/image/thumbnail/64f824bbbc037.png',
      pos: [-HW - SD * 0.30, 2.3, SG + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-4-6',
      roomId: '4',
      title: 'How did it change over time?',
      desc: '• In the 1920s, Hans Berger developed EEG to record the brain’s electrical activity.\n• Advanced technologies, such as MEG and fMRI, helped scientists understand the brain better.\n• BCIs and neuroprosthetics help restore and improve brain functions.',
      img: 'https://etimg.etb2bimg.com/photo/112652638.cms?mod=4300',
      pos: [-HW - SD * 0.70, 2.3, SG + SW - WALL_INSET],
      rotY: Math.PI
    },
    {
      id: 'b-4-7',
      roomId: '4',
      title: 'How neurotechnology is used',
      desc: 'Neurotechnology is used to study, monitor, and treat the human brain. For example, EEG helps scientists record brain activity and detect neurological disorders such as epilepsy and sleep disorders. MRI and fMRI allow scientists to observe brain structures and understand their functions better. BCIs help people control computers or devices using brain signals. Overall, it improves medical diagnosis and helps treat disorders.',
      img: 'https://i.guim.co.uk/img/media/b23b6af7acdbb34944ec571e381c47905a493662/1001_0_2497_2000/master/2497.jpg?width=1200&height=900&quality=85&auto=format&fit=crop&s=b73f237fd368b7e34e65f1f0c833c5e1',
      pos: [-HW - SD * 0.30, 2.3, SG + SW - WALL_INSET],
      rotY: Math.PI
    },

    // --- ROOM 5: INTERNET OF THINGS (IoT) (7 BOARDS) ---
    {
      id: 'b-5-1',
      roomId: '5',
      title: 'Who invented it?',
      desc: 'There was no single inventor of the Internet of Things (IoT). In 1982, students at Carnegie Mellon University developed a connected Coca-Cola vending machine that could report its stock and temperature. Later, Kevin Ashton introduced the term "Internet of Things" in 1999.',
      img: 'https://cdn-media.sforum.vn/storage/app/media/wp-content/uploads/2022/11/anh-dai-dien-7.jpg',
      pos: [-HW - SD + WALL_INSET, 2.3, -SG - SW * 0.80],
      rotY: Math.PI / 2
    },
    {
      id: 'b-5-2',
      roomId: '5',
      title: 'When?',
      desc: 'The development of IoT began in the 1980s with early connected devices. In 1999, Kevin Ashton introduced the name "Internet of Things". Since then, IoT has continued to develop with the growth of the Internet, wireless networks, and smart technology.',
      img: 'https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/2021_5_26_637576648097126099_iot.jpg',
      pos: [-HW - SD + WALL_INSET, 2.3, -SG - SW * 0.50],
      rotY: Math.PI / 2
    },
    {
      id: 'b-5-3',
      roomId: '5',
      title: 'Where?',
      desc: 'One of the earliest examples of IoT was created at Carnegie Mellon University. Students connected a Coca-Cola vending machine to the university’s computer network, allowing them to check information about the machine remotely.',
      img: 'https://file.unica.vn/storage/c2a0932a9280d0b05e8265a8573fb3939e4babff/iot-tich-hop-ipv6.jpg',
      pos: [-HW - SD + WALL_INSET, 2.3, -SG - SW * 0.20],
      rotY: Math.PI / 2
    },
    {
      id: 'b-5-4',
      roomId: '5',
      title: 'What problem did it solve?',
      desc: 'Before IoT, people often had to check machines and collect information manually. Connected devices made this process easier by automatically collecting and sharing data. This saved time, reduced unnecessary work, and helped people make better decisions.',
      img: 'https://omdia.tech.informa.com/-/media/tech/omdia/omdia-website-enhancement-oct-2023/iot-coverage-2.jpg?rev=4fa2eb28f841448c9d126f911019398f',
      pos: [-HW - SD * 0.70, 2.3, -SG - SW + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-5-5',
      roomId: '5',
      title: 'How does it fit into the Industrial Revolution?',
      desc: 'IoT is an important part of the Fourth Industrial Revolution, also known as Industry 4.0. It connects machines, computers, and sensors through the Internet. In factories, this technology helps monitor production, detect problems, and improve efficiency.',
      img: 'https://cdn2.fptshop.com.vn/unsafe/1920x0/filters:format(webp):quality(75)/2023_12_13_638381058988649654_anh-dai-dien.jpeg',
      pos: [-HW - SD * 0.30, 2.3, -SG - SW + WALL_INSET],
      rotY: 0
    },
    {
      id: 'b-5-6',
      roomId: '5',
      title: 'How did it change over time?',
      desc: 'IoT started with a few simple connected devices. Over time, it developed into a large network of smart technologies. Today, it is used in smart homes, healthcare, transportation, factories, and smart cities. Devices can now communicate and share information with each other with little human involvement.',
      img: 'https://mic.mediacdn.vn/Upload_Moi/2020_vn/20202808-at-ta4.jpg',
      pos: [-HW - SD * 0.70, 2.3, -SG - WALL_INSET],
      rotY: Math.PI
    },
    {
      id: 'b-5-7',
      roomId: '5',
      title: 'How IoT is used',
      desc: 'IoT makes everyday activities more convenient and efficient. For example, smart home devices allow people to control lights and air conditioners remotely. Smart watches can collect information about daily activities, while smart traffic systems help manage traffic in cities.',
      img: 'https://elcom.com.vn/storage/uploads/images/2j2c2Ho1vsKz1OKpKEa3LGgj01JRLdYxrmRK0Xks.jpg',
      pos: [-HW - SD * 0.30, 2.3, -SG - WALL_INSET],
      rotY: Math.PI
    }
  ]
};

// Dùng khóa lưu trữ v4 tiếng Anh để cache cục bộ & đồng bộ với Supabase khi có kết nối
const STORAGE_KEY = 'museum_science_english_v5';
const BROKEN_IMG_URL = 'https://images.unsplash.com/photo-1509391365360-2e959784a276?w=1200&auto=format&fit=crop&q=85';
const FIXED_IMG_URL = 'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?w=1200&auto=format&fit=crop&q=85';

function sanitizeMuseumData(data) {
  if (!data || !Array.isArray(data.boards)) return data;
  const needsLayoutSync = data.layoutVersion !== 5;
  data.boards.forEach(b => {
    if (b.img && b.img.includes('photo-1509391365360-2e959784a276')) {
      b.img = FIXED_IMG_URL;
    }
    if (needsLayoutSync) {
      const defBoard = DEFAULT_DATA.boards.find(d => d.id === b.id);
      if (defBoard) {
        b.pos = [...defBoard.pos];
        b.rotY = defBoard.rotY;
      }
    }
  });
  if (needsLayoutSync) {
    Object.keys(DEFAULT_DATA.rooms).forEach(k => {
      if (data.rooms?.[k]) data.rooms[k].pos = [...DEFAULT_DATA.rooms[k].pos];
    });
    data.layoutVersion = 5;
  }
  if (!data.roomExpansion) {
    data.roomExpansion = { lobby: 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  }
  return data;
}

function getRoomExp(roomId) {
  return Number(museumData.roomExpansion?.[roomId] || 0);
}

let museumData = sanitizeMuseumData(JSON.parse(localStorage.getItem(STORAGE_KEY)) || DEFAULT_DATA);
async function saveMuseumData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(museumData));
  } catch (err) {
    console.warn('Vượt dung lượng localStorage, bỏ qua cache cục bộ:', err);
  }
  if (isSupabaseEnabled) {
    const res = await saveMuseumStateToDB(museumData);
    if (!res.ok) {
      showToast('Error saving to Supabase DB: ' + res.error);
    }
  }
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

// ========================================================
// HỆ THỐNG TƯỜNG: CANVAS BOISERIE TRỰC TIẾP TRÊN BOXGEOMETRY FACE
// Material array → chỉ mặt lộ ra ngoài mới có texture
// TUYỆT ĐỐI KHÔNG Z-FIGHTING: không plane riêng, không 2 object chồng
// ========================================================

// Palette màu Louvre
const C_NAVY    = 0x1a2e45;
const C_CREAM   = 0xe8dfc8;
const C_GOLD    = 0xc9a84c;
const C_GOLD_D  = 0x7a5c1a;
const C_PLINTH  = 0x0d1a28;

// Materials dùng cho cửa, ghế, đèn
const frenchGoldMat = new THREE.MeshStandardMaterial({
  color: C_GOLD, roughness: 0.28, metalness: 0.90
});
const frenchGoldDarkMat = new THREE.MeshStandardMaterial({
  color: C_GOLD_D, roughness: 0.45, metalness: 0.75
});
const darkWoodMat = new THREE.MeshStandardMaterial({
  color: 0x18120c, roughness: 0.5, metalness: 0.12
});
const ceilingMat = new THREE.MeshStandardMaterial({
  color: 0xfaf7f0, roughness: 0.95
});
const plinthMat = new THREE.MeshStandardMaterial({
  color: C_PLINTH, roughness: 0.50, metalness: 0.15
});

const buildingGroup = new THREE.Group();
scene.add(buildingGroup);

const H      = ROOM_CONFIG.wallHeight;
const T      = ROOM_CONFIG.wallThickness;
const RAIL_H = 1.55;  // Cimaise

// Sàn & Trần rộng 260x260 đặt trực tiếp trong scene để hỗ trợ nới rộng phòng không giới hạn
const parquetTex = createVersaillesParquetTexture();
parquetTex.repeat.set(72, 72);
const floorMat = new THREE.MeshStandardMaterial({
  map: parquetTex, roughness: 0.35, metalness: 0.08
});

const fullFloor = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), floorMat);
fullFloor.rotation.x = -Math.PI / 2;
fullFloor.position.set(0, 0, -6);
scene.add(fullFloor);

const fullCeiling = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), ceilingMat);
fullCeiling.rotation.x = Math.PI / 2;
fullCeiling.position.set(0, H, -6);
scene.add(fullCeiling);

// ================================================================
// HÀM VẼ CANVAS BOISERIE (DUY NHẤT 1 KIỂU: KEM VIỀN VÀNG LOUVRE)
// ================================================================
function createBoiserieTex(wallLen, wallH) {
  const PX_PER_M = 240;
  const cW = Math.min(4096, Math.max(64, Math.round(wallLen * PX_PER_M)));
  const cH = Math.min(2048, Math.max(64, Math.round(wallH   * PX_PER_M)));

  const canvas = document.createElement('canvas');
  canvas.width  = cW;
  canvas.height = cH;
  const ctx = canvas.getContext('2d');

  // Palette đồng nhất kem viền vàng
  const BG     = '#e8dfc8';
  const PANEL  = '#dfd4b8';
  const GOLD   = '#c9a84c';
  const GOLD_D = '#7a5c1a';
  const GOLD_L = '#e8c96a';
  const PLI    = '#1a2e45';  // chân tường navy sẫm

  // Tỷ lệ pixel
  const railY   = Math.round((1 - RAIL_H / wallH) * cH);
  const plinthH = Math.round(0.22  / wallH * cH);
  const cornH   = Math.round(0.20  / wallH * cH);
  const lw      = Math.max(2, Math.round(cW / wallLen * 0.022));

  // ── Nền kem ──
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, cW, cH);

  // ── Corniche vàng (đỉnh) ──
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, 0, cW, cornH);
  ctx.fillStyle = GOLD_L;
  ctx.fillRect(0, cornH, cW, lw);
  ctx.fillStyle = GOLD_D;
  ctx.fillRect(0, cornH + lw, cW, Math.max(1, Math.round(lw * 0.5)));

  // Dentil dưới corniche
  const dStep = Math.max(4, Math.round(cW / wallLen * 0.28));
  const dW    = Math.max(2, Math.round(dStep * 0.5));
  const dH    = Math.round(cornH * 0.4);
  ctx.fillStyle = GOLD_D;
  for (let dx = 0; dx < cW; dx += dStep) {
    ctx.fillRect(dx, cornH - dH, dW, dH);
  }

  // ── Plinthe (chân tường) ──
  ctx.fillStyle = PLI;
  ctx.fillRect(0, cH - plinthH, cW, plinthH);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, cH - plinthH - lw * 2, cW, lw * 2);
  ctx.fillStyle = GOLD_L;
  ctx.fillRect(0, cH - plinthH - lw * 3, cW, lw);

  // ── Cimaise (thanh ngang) ──
  const cimH = Math.round(lw * 3);
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, railY - cimH, cW, cimH);
  ctx.fillStyle = GOLD_L;
  ctx.fillRect(0, railY - cimH - lw, cW, lw);
  ctx.fillStyle = GOLD_D;
  ctx.fillRect(0, railY, cW, lw);

  // ── Cadres (ô trang trí tường) ──
  const bayCount = Math.max(1, Math.round(wallLen / 3.0));
  const bayPx    = cW / bayCount;
  const PAD      = Math.round(bayPx * 0.08);

  function drawFrame(x, y, fw, fh) {
    if (fw < 10 || fh < 10) return;
    ctx.fillStyle = PANEL;
    ctx.fillRect(x + lw * 2, y + lw * 2, fw - lw * 4, fh - lw * 4);
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = lw * 2;
    ctx.strokeRect(x + lw, y + lw, fw - lw * 2, fh - lw * 2);
    ctx.strokeStyle = GOLD_D;
    ctx.lineWidth = lw * 0.8;
    const p = lw * 3;
    ctx.strokeRect(x + p, y + p, fw - p * 2, fh - p * 2);
    ctx.strokeStyle = GOLD_L;
    ctx.lineWidth = lw * 0.4;
    const p2 = lw * 1.5;
    ctx.strokeRect(x + p2, y + p2, fw - p2 * 2, fh - p2 * 2);
  }

  for (let bi = 0; bi < bayCount; bi++) {
    const bx = Math.round(bi * bayPx);

    if (bi > 0) {
      ctx.fillStyle = GOLD;
      ctx.fillRect(bx - lw, cornH + lw * 2, lw * 2, cH - cornH - plinthH - lw * 4);
    }

    // Ô trên (Grand Cadre)
    const uTop = cornH + PAD;
    const uBot = railY - cimH - PAD;
    if (uBot > uTop) drawFrame(bx + PAD, uTop, bayPx - PAD * 2, uBot - uTop);

    // Ô dưới (Lambris)
    const lTop = railY + lw + PAD;
    const lBot = cH - plinthH - lw * 3 - PAD;
    const lh   = lBot - lTop;
    if (lh > 10) {
      if (bayPx > cW / 5 && lh > 20) {
        const half = (bayPx - PAD * 3) / 2;
        drawFrame(bx + PAD,            lTop, half, lh);
        drawFrame(bx + PAD * 2 + half, lTop, half, lh);
      } else {
        drawFrame(bx + PAD, lTop, bayPx - PAD * 2, lh);
      }
    }
  }

  // Viền ngoài cùng trái/phải
  ctx.fillStyle = GOLD;
  ctx.fillRect(0, cornH, lw * 2, cH - cornH - plinthH);
  ctx.fillRect(cW - lw * 2, cornH, lw * 2, cH - cornH - plinthH);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter  = THREE.LinearMipmapLinearFilter;
  tex.magFilter  = THREE.LinearFilter;
  tex.generateMipmaps = true;
  return tex;
}

// Cache theo "wallLen_wallH"
const _boisCache = {};
function getBoiserieMat(wallLen, wallH) {
  const key = `${Math.round(wallLen * 10)}_${Math.round(wallH * 10)}`;
  if (!_boisCache[key]) {
    _boisCache[key] = new THREE.MeshStandardMaterial({
      map: createBoiserieTex(wallLen, wallH),
      roughness: 0.82,
      metalness: 0.0
    });
  }
  return _boisCache[key];
}

const creamBaseMat = new THREE.MeshStandardMaterial({
  color: C_CREAM, roughness: 0.85, metalness: 0.02
});

// ================================================================
// HÀM TƯỜNG CHÍNH — Phủ boiserie kem viền vàng lên cả 4 mặt đứng
// BoxGeometry face order: [+x=0, -x=1, +y=2, -y=3, +z=4, -z=5]
// ================================================================
function addSolidWall(x, y, z, w, h, d) {
  if (h < H * 0.75) {
    // Lintel trên cửa
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), creamBaseMat);
    wall.position.set(x, y, z);
    buildingGroup.add(wall);
    return wall;
  }

  const matX = getBoiserieMat(d, h);
  const matZ = getBoiserieMat(w, h);
  const mats = [matX, matX, creamBaseMat, creamBaseMat, matZ, matZ];

  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  wall.position.set(x, y, z);
  buildingGroup.add(wall);
  return wall;
}

// HÀM TẠO CỬA VÒM VÀNG ĐỒNG (VỪA KHÍT LÒNG CỬA, KHÔNG GLITCH)
function addPortalTrim(x, z, rotY = 0, width = 4.0, height = 4.2) {
  const trimGroup = new THREE.Group();
  trimGroup.position.set(x, 0, z);
  trimGroup.rotation.y = rotY;

  const jambDepth = T - 0.03;
  const jambThickness = 0.16;

  // Trụ cột vàng hai bên
  const left = new THREE.Mesh(new THREE.BoxGeometry(jambThickness, height, jambDepth), frenchGoldMat);
  left.position.set(-width / 2 + jambThickness / 2, height / 2, 0);
  trimGroup.add(left);

  const right = new THREE.Mesh(new THREE.BoxGeometry(jambThickness, height, jambDepth), frenchGoldMat);
  right.position.set(width / 2 - jambThickness / 2, height / 2, 0);
  trimGroup.add(right);

  // Thanh ngang trên cửa
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, jambThickness, jambDepth), frenchGoldMat);
  topBar.position.set(0, height - jambThickness / 2, 0);
  trimGroup.add(topBar);

  // Nẹp sẫm viền bên trong cửa
  const innerThick = 0.05;
  const iLeft = new THREE.Mesh(new THREE.BoxGeometry(innerThick, height - jambThickness, jambDepth * 0.6), frenchGoldDarkMat);
  iLeft.position.set(-width / 2 + jambThickness + innerThick / 2, (height - jambThickness) / 2, 0);
  trimGroup.add(iLeft);

  const iRight = iLeft.clone();
  iRight.position.x = width / 2 - jambThickness - innerThick / 2;
  trimGroup.add(iRight);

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

// ========================================================
// 4. KIẾN TRÚC ĐỘNG: TỰ NỚI RỘNG PHÒNG KHI HẾT CHỖ GẮN BẢNG
// ========================================================
function rebuildArchitecture() {
  buildingGroup.clear();

  const eL = getRoomExp('lobby');
  const e1 = getRoomExp('1');
  const e2 = getRoomExp('2');
  const e3 = getRoomExp('3');
  const e4 = getRoomExp('4');
  const e5 = getRoomExp('5');

  const pw = ROOM_CONFIG.portalWidth;
  const halfPW = pw / 2;

  // Ánh sáng & Ghế cho 6 khu vực
  addFrenchLighting(0, eL / 2);
  addFrenchLighting(0, -HL - R1_L / 2 - e1 / 2);
  addFrenchLighting(HW + SD / 2 + e2 / 2, -SG - SW / 2);
  addFrenchLighting(HW + SD / 2 + e3 / 2, SG + SW / 2);
  addFrenchLighting(-HW - SD / 2 - e4 / 2, SG + SW / 2);
  addFrenchLighting(-HW - SD / 2 - e5 / 2, -SG - SW / 2);

  addFrenchBench(0, 0, 0);
  addFrenchBench(0, -HL - R1_L / 2, 0);
  addFrenchBench(HW + SD / 2, -SG - SW / 2, Math.PI / 2);
  addFrenchBench(HW + SD / 2, SG + SW / 2, Math.PI / 2);
  addFrenchBench(-HW - SD / 2, SG + SW / 2, Math.PI / 2);
  addFrenchBench(-HW - SD / 2, -SG - SW / 2, Math.PI / 2);

  // --- A. SẢNH CHÍNH (X [-HW, HW], Z [-HL, HL + eL]) ---
  addSolidWall(0, H / 2, HL + eL, ROOM_CONFIG.hallWidth, H, T);  // Tường Nam
  const northSideLen = HW - halfPW;
  addSolidWall(-halfPW - northSideLen / 2, H / 2, -HL, northSideLen, H, T); // Tường Bắc-Trái
  addSolidWall(0, 5.1, -HL, pw, 1.8, T);                                     // Lintel cửa 1
  addSolidWall(halfPW + northSideLen / 2, H / 2, -HL, northSideLen, H, T);  // Tường Bắc-Phải

  // Trục tường Đông & Tây (x = ±HW) nối tiếp khít từ -HL - R1_L - e1 đến max(SG + SW, HL + eL)
  const topWallStart = -HL - R1_L - e1;
  const topWallEnd = -Z_PORTAL - halfPW;
  const topWallLen = topWallEnd - topWallStart;
  const topWallCenterZ = (topWallStart + topWallEnd) / 2;

  const midPillarLen = 2 * Z_PORTAL - pw;

  const bottomWallStart = Z_PORTAL + halfPW;
  const bottomWallEnd = Math.max(SG + SW, HL + eL);
  const bottomWallLen = bottomWallEnd - bottomWallStart;
  const bottomWallCenterZ = (bottomWallStart + bottomWallEnd) / 2;

  [-HW, HW].forEach(xAxis => {
    addSolidWall(xAxis, H / 2, topWallCenterZ, T, H, topWallLen);
    addSolidWall(xAxis, 5.1, -Z_PORTAL, T, 1.8, pw);
    addSolidWall(xAxis, H / 2, 0, T, H, midPillarLen);
    addSolidWall(xAxis, 5.1, Z_PORTAL, T, 1.8, pw);
    addSolidWall(xAxis, H / 2, bottomWallCenterZ, T, H, bottomWallLen);
  });

  addPortalTrim(0, -HL, 0, pw, 4.2);
  addPortalTrim(HW, -Z_PORTAL, Math.PI / 2, pw, 4.2);
  addPortalTrim(HW, Z_PORTAL, Math.PI / 2, pw, 4.2);
  addPortalTrim(-HW, -Z_PORTAL, Math.PI / 2, pw, 4.2);
  addPortalTrim(-HW, Z_PORTAL, Math.PI / 2, pw, 4.2);

  // --- B. PHÒNG 1 (X [-HW, HW], Z [-HL - R1_L - e1, -HL]) ---
  addSolidWall(0, H / 2, -HL - R1_L - e1, ROOM_CONFIG.hallWidth, H, T);

  // --- C. PHÒNG 2 (X [HW, HW + SD + e2], Z [-SG - SW, -SG]) ---
  addSolidWall(HW + (SD + e2) / 2, H / 2, -SG - SW, SD + e2, H, T);
  addSolidWall(HW + SD + e2, H / 2, -SG - SW / 2, T, H, SW);
  addSolidWall(HW + (SD + e2) / 2, H / 2, -SG, SD + e2, H, T);

  // --- D. PHÒNG 3 (X [HW, HW + SD + e3], Z [SG, SG + SW]) ---
  addSolidWall(HW + (SD + e3) / 2, H / 2, SG, SD + e3, H, T);
  addSolidWall(HW + SD + e3, H / 2, SG + SW / 2, T, H, SW);
  addSolidWall(HW + (SD + e3) / 2, H / 2, SG + SW, SD + e3, H, T);

  // --- E. PHÒNG 4 (X [-HW - SD - e4, -HW], Z [SG, SG + SW]) ---
  addSolidWall(-HW - (SD + e4) / 2, H / 2, SG, SD + e4, H, T);
  addSolidWall(-HW - SD - e4, H / 2, SG + SW / 2, T, H, SW);
  addSolidWall(-HW - (SD + e4) / 2, H / 2, SG + SW, SD + e4, H, T);

  // --- F. PHÒNG 5 (X [-HW - SD - e5, -HW], Z [-SG - SW, -SG]) ---
  addSolidWall(-HW - (SD + e5) / 2, H / 2, -SG - SW, SD + e5, H, T);
  addSolidWall(-HW - SD - e5, H / 2, -SG - SW / 2, T, H, SW);
  addSolidWall(-HW - (SD + e5) / 2, H / 2, -SG, SD + e5, H, T);
}
rebuildArchitecture();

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
  // Đặt nổi an toàn trên trán cửa vòm, hướng về người xem (gắn vào scene để không bị xóa khi nới phòng)
  plaqueMesh.position.set(x, y, z);
  plaqueMesh.rotation.y = rotY;
  scene.add(plaqueMesh);
}

// 5 Biển hiệu trang trọng trên 5 lối vào từ Sảnh Chính:
createFrenchPlaque('ROOM 1', 'Big Data', 0, 4.8, -HL + WALL_INSET, 0);
createFrenchPlaque('ROOM 2', '3D Printing Technology', HW - WALL_INSET, 4.8, -Z_PORTAL, -Math.PI / 2);
createFrenchPlaque('ROOM 3', 'Gene Technology', HW - WALL_INSET, 4.8, Z_PORTAL, -Math.PI / 2);
createFrenchPlaque('ROOM 4', 'Neurotechnology', -HW + WALL_INSET, 4.8, Z_PORTAL, Math.PI / 2);
createFrenchPlaque('ROOM 5', 'Internet of Things (IoT)', -HW + WALL_INSET, 4.8, -Z_PORTAL, Math.PI / 2);

// ========================================================
// 6. TẤM BẢNG TRIỂN LÃM ĐỘ PHÂN GIẢI CAO 2048X2048 (SIÊU NÉT, KHÔNG GLITCH)
// ========================================================
const textureLoader = new THREE.TextureLoader();

function createFallbackArtTexture(label = 'Image Unavailable') {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0d1726';
  ctx.fillRect(0, 0, 512, 512);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 8;
  ctx.strokeRect(20, 20, 472, 472);
  ctx.fillStyle = '#94a3b8';
  ctx.font = 'bold 26px "Georgia", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}

function applyTexSettings(tex) {
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

// Tải ảnh an toàn cho WebGL: tự động qua CORS proxy nếu server gốc chặn Access-Control-Allow-Origin
function loadSafeTexture(url, targetMat) {
  if (!url) {
    targetMat.map = createFallbackArtTexture();
    targetMat.needsUpdate = true;
    return;
  }

  const isLocalOrData = url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('/');
  const onSuccess = (tex) => {
    targetMat.map = applyTexSettings(tex);
    targetMat.needsUpdate = true;
  };

  textureLoader.load(
    url,
    onSuccess,
    undefined,
    () => {
      if (isLocalOrData || url.includes('wsrv.nl')) {
        targetMat.map = createFallbackArtTexture();
        targetMat.needsUpdate = true;
        return;
      }
      const proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=1200&output=jpg`;
      textureLoader.load(
        proxiedUrl,
        onSuccess,
        undefined,
        () => {
          targetMat.map = createFallbackArtTexture();
          targetMat.needsUpdate = true;
        }
      );
    }
  );
}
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

  // Quốc hiệu & Tiêu đề bảo tàng
  ctx.fillStyle = '#ffd580';
  ctx.font = 'bold 50px "Didot", "Cinzel", "Georgia", serif';
  ctx.fillText('SCIENCE & TECHNOLOGY MUSEUM • EXHIBITION', 100, 150);

  // Tên gian phòng
  ctx.fillStyle = '#93c5fd';
  ctx.font = 'italic 56px "Garamond", "Georgia", serif';
  ctx.fillText(roomTitle ? roomTitle.toUpperCase() : 'EXHIBITION HALL', 100, 235);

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
  ctx.fillText('🔍 Click (or press E) to read full article & zoom image', 140, 1928);

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const paragraphs = String(text || '').split('\n');
  for (let p = 0; p < paragraphs.length; p++) {
    const words = paragraphs[p].split(' ');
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
          return;
        }
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, y);
    y += lineHeight;
    if (y > 1800) return;
  }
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
  const frameGeo = new THREE.BoxGeometry(1.72, 1.82, 0.07);
  const imgFrame = new THREE.Mesh(frameGeo, frenchGoldMat);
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
  const imgMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  imgMat.polygonOffset = true;
  imgMat.polygonOffsetFactor = -1;
  imgMat.polygonOffsetUnits = -1;
  loadSafeTexture(boardData.img, imgMat);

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

// Đồng bộ dữ liệu bảo tàng từ Supabase khi khởi động
async function initMuseumFromCloud() {
  if (!isSupabaseEnabled) return;
  const cloudData = await loadMuseumStateFromDB();
  if (cloudData && Array.isArray(cloudData.boards) && cloudData.rooms) {
    museumData = sanitizeMuseumData(cloudData);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(museumData));
    } catch (_) {}
    rebuildArchitecture();
    reloadAllBoards();
  } else {
    // Lần đầu tiên chưa có dữ liệu trên DB -> đẩy dữ liệu mẫu lên
    await saveMuseumStateToDB(museumData);
  }
}
initMuseumFromCloud();

// ========================================================
// 7. ĐIỀU KHIỂN & SỰ KIỆN POINTERLOCK
// ========================================================
const controls = new PointerLockControls(camera, document.body);
const startScreen = document.getElementById('start-screen');
const modal = document.getElementById('modal');
const crosshair = document.getElementById('crosshair');

let isModalOpen = false;
let isAdmin = false;
let isLoggedIn = false;
let silentUnlock = false; // Dùng Alt để thoát con trỏ im lặng (không hiện start screen)

// ========================================================
// 7B. MÀN HÌNH LOGIN (F5 LUÔN YÊU CẦU LOGIN LẠI)
// ========================================================
sessionStorage.removeItem('museum_user_role');
sessionStorage.removeItem('museum_username');

const loginScreen = document.getElementById('login-screen');
const loginForm = document.getElementById('login-form');
const loginUsernameInput = document.getElementById('login-username');
const loginPasswordInput = document.getElementById('login-password');
const loginErrorBox = document.getElementById('login-error');
const loginSubmitBtn = document.getElementById('login-submit-btn');
const guestLoginBtn = document.getElementById('guest-login-btn');
const hudTopRight = document.getElementById('hud-top-right');

function applyUserRole(role, username = 'guest') {
  sessionStorage.setItem('museum_user_role', role);
  sessionStorage.setItem('museum_username', username);

  const toggleEl = document.getElementById('admin-toggle');
  const toolsEl = document.getElementById('admin-tools');

  if (role === 'admin') {
    if (hudTopRight) hudTopRight.style.display = 'flex';
    if (toggleEl) toggleEl.disabled = false;
  } else {
    isAdmin = false;
    if (toggleEl) {
      toggleEl.checked = false;
      toggleEl.disabled = true;
    }
    if (toolsEl) toolsEl.classList.remove('active');
    if (hudTopRight) hudTopRight.style.display = 'none';
  }
}

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  loginErrorBox.style.display = 'none';
  loginSubmitBtn.disabled = true;
  loginSubmitBtn.textContent = 'Checking...';

  const res = await loginUserInDB(loginUsernameInput.value, loginPasswordInput.value);

  loginSubmitBtn.disabled = false;
  loginSubmitBtn.textContent = 'Login';

  if (res.ok) {
    applyUserRole(res.role, res.username);
    isLoggedIn = true;
    loginScreen.style.display = 'none';
    showToast(`Signed in as ${res.username} (${res.role.toUpperCase()})`);
  } else {
    loginErrorBox.textContent = res.error || 'Invalid username or password.';
    loginErrorBox.style.display = 'block';
  }
});

guestLoginBtn.addEventListener('click', () => {
  applyUserRole('guest', 'guest');
  isLoggedIn = true;
  loginScreen.style.display = 'none';
  showToast('Entered as Guest (View Only).');
});

const keys = {};
function resetAllKeys() {
  for (let k in keys) keys[k] = false;
}

window.addEventListener('keydown', (e) => {
  if (!isLoggedIn) return;
  keys[e.code] = true;
  if (e.key) keys[e.key.toLowerCase()] = true;

  if (e.key === 'Escape') {
    if (isModalOpen) {
      closeModal();
      e.preventDefault();
    }
  }

  // Control + Y (Mac): thoát con trỏ im lặng (không hiện start-screen overlay)
  if (e.ctrlKey && e.code === 'KeyY') {
    if (controls.isLocked) {
      silentUnlock = true;
      controls.unlock();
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
  if (silentUnlock) {
    silentUnlock = false; // Chế độ im lặng: KHÔNG hiện start-screen
    return;
  }
  if (!isModalOpen) {
    startScreen.style.display = 'flex';
  }
});

startScreen.addEventListener('click', (e) => {
  if (!isLoggedIn) return;
  if (e.target.closest('#hud-panel') || e.target.closest('#hud-pill-btn') || e.target.closest('#hud-top-right')) return;
  try {
    controls.lock();
  } catch (err) {
    console.warn(err);
  }
});

window.addEventListener('click', (e) => {
  if (!isLoggedIn) return;
  if (
    e.target.closest('#login-screen') ||
    e.target.closest('#modal') ||
    e.target.closest('#hud-panel') ||
    e.target.closest('#hud-pill-btn') ||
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
  const eL = getRoomExp('lobby');
  const e1 = getRoomExp('1');
  const e2 = getRoomExp('2');
  const e3 = getRoomExp('3');
  const e4 = getRoomExp('4');
  const e5 = getRoomExp('5');
  const m = 0.4; // Khoảng đệm tường
  const hp = ROOM_CONFIG.portalWidth / 2 - 0.1;

  // 1. SẢNH CHÍNH
  if (x >= -HW + m && x <= HW - m && z >= -HL + m && z <= HL + eL - m) return true;

  // CỬA BẮC THÔNG SANG PHÒNG 1
  if (x >= -hp && x <= hp && z >= -HL - 0.5 && z <= -HL + 0.5) return true;

  // 2. PHÒNG 1
  if (x >= -HW + m && x <= HW - m && z >= -HL - R1_L - e1 + m && z <= -HL - m) return true;

  // CỬA ĐÔNG-BẮC THÔNG SANG PHÒNG 2
  if (x >= HW - 0.5 && x <= HW + 0.5 && z >= -Z_PORTAL - hp && z <= -Z_PORTAL + hp) return true;

  // 3. PHÒNG 2
  if (x >= HW + m && x <= HW + SD + e2 - m && z >= -SG - SW + m && z <= -SG - m) return true;

  // CỬA ĐÔNG-NAM THÔNG SANG PHÒNG 3
  if (x >= HW - 0.5 && x <= HW + 0.5 && z >= Z_PORTAL - hp && z <= Z_PORTAL + hp) return true;

  // 4. PHÒNG 3
  if (x >= HW + m && x <= HW + SD + e3 - m && z >= SG + m && z <= SG + SW - m) return true;

  // CỬA TÂY-NAM THÔNG SANG PHÒNG 4
  if (x >= -HW - 0.5 && x <= -HW + 0.5 && z >= Z_PORTAL - hp && z <= Z_PORTAL + hp) return true;

  // 5. PHÒNG 4
  if (x >= -HW - SD - e4 + m && x <= -HW - m && z >= SG + m && z <= SG + SW - m) return true;

  // CỬA TÂY-BẮC THÔNG SANG PHÒNG 5
  if (x >= -HW - 0.5 && x <= -HW + 0.5 && z >= -Z_PORTAL - hp && z <= -Z_PORTAL + hp) return true;

  // 6. PHÒNG 5
  if (x >= -HW - SD - e5 + m && x <= -HW - m && z >= -SG - SW + m && z <= -SG - m) return true;

  return false;
}

// Cập nhật vị trí hiện tại trên HUD
const currentRoomText = document.getElementById('current-room-text');
const tpButtons = document.querySelectorAll('.tp-btn');

function updateRoomHUD() {
  const x = camera.position.x;
  const z = camera.position.z;
  let activeId = 'lobby';

  if (z < -HL) {
    activeId = '1'; // Room 1
  } else if (x > HW) {
    if (z < 0) activeId = '2'; // Room 2
    else activeId = '3'; // Room 3
  } else if (x < -HW) {
    if (z > 0) activeId = '4'; // Room 4
    else activeId = '5'; // Room 5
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
      showToast(`Navigated to: ${room.name}`);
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

editImgFile.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  if (isSupabaseEnabled) {
    saveBtn.disabled = true;
    showToast('Uploading image to Supabase Storage...');
    const res = await uploadMuseumImage(file);
    saveBtn.disabled = false;
    if (res.ok && res.url) {
      modalImg.src = res.url;
      editImgUrl.value = res.url;
      showToast('Image uploaded to cloud successfully!');
      return;
    }
    showToast('Upload failed, saving image locally.');
  }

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
    const nextRoomId = editRoomSelect.value;
    if (target.roomId !== nextRoomId) {
      const slot = allocateWallSlotForRoom(nextRoomId);
      target.pos = slot.pos;
      target.rotY = slot.rotY;
    }
    target.roomId = nextRoomId;
    target.title = editTitleInput.value.trim() || 'Untitled';
    target.desc = editDescInput.value.trim() || 'No description provided.';
    target.img = editImgUrl.value.trim() || target.img;

    saveMuseumData();
    reloadAllBoards();
    showToast('Board changes saved successfully!');
  }
  closeModal();
});

deleteBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (!activeBoardItem) return;
  if (confirm(`Are you sure you want to delete the board "${activeBoardItem.title}"?`)) {
    museumData.boards = museumData.boards.filter(b => b.id !== activeBoardItem.id);
    saveMuseumData();
    reloadAllBoards();
    showToast('Board deleted.');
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
  if (sessionStorage.getItem('museum_user_role') !== 'admin') {
    isAdmin = false;
    e.target.checked = false;
    return;
  }
  isAdmin = e.target.checked;
  if (isAdmin) {
    adminTools.classList.add('active');
    showToast('Admin mode ON! Click any board to edit.');
  } else {
    adminTools.classList.remove('active');
    showToast('Admin mode OFF. Viewing as visitor.');
  }
});

// Tìm vị trí trống gắn sát tường cho bảng mới; nếu phòng hết chỗ sẽ tự động nới rộng +8m
function getWallSegmentsForRoom(roomId) {
  const e = getRoomExp(roomId);
  const pw = ROOM_CONFIG.portalWidth;
  const halfPW = pw / 2;
  if (roomId === 'lobby') {
    const segs = [
      { axis: 'x', fixed: HL + e - WALL_INSET, rotY: Math.PI, min: -HW + 2.5, max: HW - 2.5 },
      { axis: 'x', fixed: -HL + WALL_INSET, rotY: 0, min: -HW + 2.5, max: -halfPW - 2.5 },
      { axis: 'x', fixed: -HL + WALL_INSET, rotY: 0, min: halfPW + 2.5, max: HW - 2.5 },
      { axis: 'z', fixed: HW - WALL_INSET, rotY: -Math.PI / 2, min: -Z_PORTAL + halfPW + 1.5, max: Z_PORTAL - halfPW - 1.5 },
      { axis: 'z', fixed: -HW + WALL_INSET, rotY: Math.PI / 2, min: -Z_PORTAL + halfPW + 1.5, max: Z_PORTAL - halfPW - 1.5 }
    ];
    if (e > 0) {
      segs.push(
        { axis: 'z', fixed: HW - WALL_INSET, rotY: -Math.PI / 2, min: Z_PORTAL + halfPW + 1.5, max: HL + e - 2.0 },
        { axis: 'z', fixed: -HW + WALL_INSET, rotY: Math.PI / 2, min: Z_PORTAL + halfPW + 1.5, max: HL + e - 2.0 }
      );
    }
    return segs;
  }
  if (roomId === '1') {
    return [
      { axis: 'x', fixed: -HL - R1_L - e + WALL_INSET, rotY: 0, min: -HW + 2.5, max: HW - 2.5 },
      { axis: 'z', fixed: -HW + WALL_INSET, rotY: Math.PI / 2, min: -HL - R1_L - e + 2.5, max: -HL - 2.5 },
      { axis: 'z', fixed: HW - WALL_INSET, rotY: -Math.PI / 2, min: -HL - R1_L - e + 2.5, max: -HL - 2.5 }
    ];
  }
  if (roomId === '2') {
    return [
      { axis: 'z', fixed: HW + SD + e - WALL_INSET, rotY: -Math.PI / 2, min: -SG - SW + 2.5, max: -SG - 2.5 },
      { axis: 'x', fixed: -SG - SW + WALL_INSET, rotY: 0, min: HW + 2.5, max: HW + SD + e - 2.5 },
      { axis: 'x', fixed: -SG - WALL_INSET, rotY: Math.PI, min: HW + 2.5, max: HW + SD + e - 2.5 }
    ];
  }
  if (roomId === '3') {
    return [
      { axis: 'z', fixed: HW + SD + e - WALL_INSET, rotY: -Math.PI / 2, min: SG + 2.5, max: SG + SW - 2.5 },
      { axis: 'x', fixed: SG + WALL_INSET, rotY: 0, min: HW + 2.5, max: HW + SD + e - 2.5 },
      { axis: 'x', fixed: SG + SW - WALL_INSET, rotY: Math.PI, min: HW + 2.5, max: HW + SD + e - 2.5 }
    ];
  }
  if (roomId === '4') {
    return [
      { axis: 'z', fixed: -HW - SD - e + WALL_INSET, rotY: Math.PI / 2, min: SG + 2.5, max: SG + SW - 2.5 },
      { axis: 'x', fixed: SG + WALL_INSET, rotY: 0, min: -HW - SD - e + 2.5, max: -HW - 2.5 },
      { axis: 'x', fixed: SG + SW - WALL_INSET, rotY: Math.PI, min: -HW - SD - e + 2.5, max: -HW - 2.5 }
    ];
  }
  // Phòng 5
  return [
    { axis: 'z', fixed: -HW - SD - e + WALL_INSET, rotY: Math.PI / 2, min: -SG - SW + 2.5, max: -SG - 2.5 },
    { axis: 'x', fixed: -SG - SW + WALL_INSET, rotY: 0, min: -HW - SD - e + 2.5, max: -HW - 2.5 },
    { axis: 'x', fixed: -SG - WALL_INSET, rotY: Math.PI, min: -HW - SD - e + 2.5, max: -HW - 2.5 }
  ];
}

function findAvailableSlot(roomId) {
  const segs = getWallSegmentsForRoom(roomId);
  const existing = museumData.boards.filter(b => b.roomId === roomId);

  for (const seg of segs) {
    const start = seg.min + 2.0;
    const end = seg.max - 2.0;
    if (start > end) continue;

    for (let t = start; t <= end + 0.01; t += 0.5) {
      const cx = seg.axis === 'x' ? t : seg.fixed;
      const cz = seg.axis === 'z' ? t : seg.fixed;

      const blocked = existing.some(b => {
        const dx = b.pos[0] - cx;
        const dz = b.pos[2] - cz;
        return Math.hypot(dx, dz) < 4.7;
      });
      if (!blocked) {
        return { pos: [Number(cx.toFixed(2)), 2.3, Number(cz.toFixed(2))], rotY: seg.rotY };
      }
    }
  }
  return null;
}

function expandRoomAndShiftEndWallBoards(roomId, step = 8) {
  if (!museumData.roomExpansion) {
    museumData.roomExpansion = { lobby: 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  }
  const oldE = getRoomExp(roomId);
  museumData.roomExpansion[roomId] = oldE + step;

  // Dịch các bảng đang gắn trên bức tường ngoài cùng bị đẩy ra theo bước nới rộng
  museumData.boards.forEach(b => {
    if (b.roomId !== roomId) return;
    if (roomId === 'lobby' && Math.abs(b.pos[2] - (HL + oldE - WALL_INSET)) < 0.6) b.pos[2] += step;
    if (roomId === '1' && Math.abs(b.pos[2] - (-HL - R1_L - oldE + WALL_INSET)) < 0.6) b.pos[2] -= step;
    if ((roomId === '2' || roomId === '3') && Math.abs(b.pos[0] - (HW + SD + oldE - WALL_INSET)) < 0.6) b.pos[0] += step;
    if ((roomId === '4' || roomId === '5') && Math.abs(b.pos[0] - (-HW - SD - oldE + WALL_INSET)) < 0.6) b.pos[0] -= step;
  });

  rebuildArchitecture();
}

function allocateWallSlotForRoom(roomId) {
  let slot = findAvailableSlot(roomId);
  let expanded = false;
  let guard = 0;
  while (!slot && guard < 10) {
    expandRoomAndShiftEndWallBoards(roomId, 8);
    expanded = true;
    slot = findAvailableSlot(roomId);
    guard++;
  }
  if (!slot) {
    // Fallback an toàn (không bao giờ chạm tới)
    return { pos: [0, 2.3, 11.72], rotY: Math.PI, expanded };
  }
  return { ...slot, expanded };
}

addBoardBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  const currentRoomId = updateRoomHUD();
  const room = museumData.rooms[currentRoomId];

  const { pos: newPos, rotY: newRotY, expanded } = allocateWallSlotForRoom(currentRoomId);

  const newBoard = {
    id: 'b-' + Date.now(),
    roomId: currentRoomId,
    title: 'New topic at ' + room.name,
    desc: 'Enter a description of the technology, its principles, real-world applications, or scientific breakthroughs.',
    img: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&auto=format&fit=crop&q=85',
    pos: newPos,
    rotY: newRotY
  };

  museumData.boards.push(newBoard);
  saveMuseumData();
  reloadAllBoards();
  showToast(
    expanded
      ? `Room is full — automatically expanded ${room.name} and mounted board on a new wall!`
      : `New board mounted on wall in ${room.name}`
  );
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
  showToast('JSON data exported successfully!');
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
        museumData = sanitizeMuseumData(parsed);
        saveMuseumData();
        rebuildArchitecture();
        reloadAllBoards();
        showToast('Data imported successfully!');
      } else {
        alert('Invalid JSON file!');
      }
    } catch (err) {
      alert('JSON read error: ' + err.message);
    }
  };
  reader.readAsText(file);
});

resetDefaultBtn.addEventListener('click', (e) => {
  e.stopPropagation();
  if (confirm('Restore all content to the original museum defaults?')) {
    museumData = sanitizeMuseumData(JSON.parse(JSON.stringify(DEFAULT_DATA)));
    saveMuseumData();
    rebuildArchitecture();
    reloadAllBoards();
    showToast('Data restored to defaults!');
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
