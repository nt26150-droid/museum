import * as THREE from 'three';
import { PointerLockControls } from 'three/examples/jsm/controls/PointerLockControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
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
// 1. DỮ LIỆU BẢO TÀNG: CÁC BẢNG TRIỂN LÃM CHO 6 KHÔNG GIAN ĐỘC LẬP
// ========================================================
const DEFAULT_DATA = {
  layoutVersion: 5,
  roomExpansion: { lobby: 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 },
  rooms: {
    lobby: {
      id: 'lobby',
      name: 'Grand Hall (Main Entrance)',
      desc: 'Central innovation hub of the Futuristic Technology exhibition, connecting directly to 5 technology galleries.',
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
      name: 'Room 4: Nanotechnology',
      desc: 'Explore nanoscale engineering, molecular structures, and futuristic nano-applications.',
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
      desc: '• North Portal: Room 1 — Big Data\n• Northeast Portal: Room 2 — 3D Printing Technology\n• Southeast Portal: Room 3 — Gene Technology\n• Southwest Portal: Room 4 — Nanotechnology\n• Northwest Portal: Room 5 — Internet of Things (IoT)',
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

    // --- ROOM 4: NANOTECHNOLOGY (7 BOARDS) ---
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
  if (data.rooms?.['4']?.name === 'Room 4: Neurotechnology') {
    data.rooms['4'].name = 'Room 4: Nanotechnology';
    data.rooms['4'].desc = DEFAULT_DATA.rooms['4'].desc;
  }
  const lobbyDir = data.boards.find(b => b.id === 'b-lobby-2');
  if (lobbyDir && typeof lobbyDir.desc === 'string' && lobbyDir.desc.includes('Room 4 — Neurotechnology')) {
    lobbyDir.desc = lobbyDir.desc.replace('Room 4 — Neurotechnology', 'Room 4 — Nanotechnology');
  }
  if (!data.roomExpansion) {
    data.roomExpansion = { lobby: 0, '1': 0, '2': 0, '3': 0, '4': 0, '5': 0 };
  }
  return data;
}

function getRoomExp(roomId) {
  return Number(museumData.roomExpansion?.[roomId] || 0);
}

// Dùng bản sao của DEFAULT_DATA để thêm/sửa bảng không làm hỏng dữ liệu gốc (Restore Defaults)
let museumData = sanitizeMuseumData(JSON.parse(localStorage.getItem(STORAGE_KEY)) || JSON.parse(JSON.stringify(DEFAULT_DATA)));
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
// 2. SCENE & ÁNH SÁNG — FUTURISTIC TECHNOLOGY (navy + neon cyan)
// ========================================================

// Bảng màu chủ đạo: 70% navy/graphite • 20% silver • 10% neon
const PALETTE = {
  midnight: 0x071426,
  deepNavy: 0x0b1f36,
  graphite: 0x14283d,
  silver: 0xa9bbcb,
  cyan: 0x35ddf2,
  blue: 0x397bff,
  violet: 0x9a7bff,
  ice: 0xeaf6ff,
  muted: 0x91a8bc
};

// Bản sắc từng phòng (màu nhấn + motif trung tâm) — chỉnh tại đây
const ROOM_THEME = {
  lobby: { code: 'HUB', accent: PALETTE.cyan, accent2: PALETTE.blue, motif: 'hub' },
  '1': { code: 'G-01', accent: PALETTE.cyan, accent2: PALETTE.blue, motif: 'data' },
  '2': { code: 'G-02', accent: PALETTE.blue, accent2: PALETTE.cyan, motif: 'print' },
  '3': { code: 'G-03', accent: 0x46d3f0, accent2: PALETTE.violet, motif: 'dna' },
  '4': { code: 'G-04', accent: 0x5b7bff, accent2: PALETTE.violet, motif: 'neural' },
  '5': { code: 'G-05', accent: PALETTE.cyan, accent2: 0x2fb7ff, motif: 'iot' }
};

// Cường độ ánh sáng — chỉnh tại đây
const LIGHT_CONFIG = {
  exposure: 1.1,
  ambient: 0.55,
  hemi: 0.7,
  envIntensity: 0.4,
  roomLight: 38,
  roomLightDistance: 24,
  fogDensity: 0.01
};

function getTheme(roomId) {
  return ROOM_THEME[roomId] || ROOM_THEME.lobby;
}
function hexCss(hex) {
  return '#' + hex.toString(16).padStart(6, '0');
}
function rgbaCss(hex, a) {
  return `rgba(${(hex >> 16) & 255}, ${(hex >> 8) & 255}, ${hex & 255}, ${a})`;
}

const SANS_FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
const MONO_FONT = '"SF Mono", ui-monospace, Menlo, Consolas, "Roboto Mono", monospace';

const scene = new THREE.Scene();
scene.background = new THREE.Color(PALETTE.midnight);
scene.fog = new THREE.FogExp2(PALETTE.midnight, LIGHT_CONFIG.fogDensity);

const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.05, 150);
camera.position.set(0, 1.7, 4); // Xuất phát ở Sảnh Chính

const renderer = new THREE.WebGLRenderer({
  antialias: true,
  powerPreference: 'high-performance'
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2.0));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = LIGHT_CONFIG.exposure;
renderer.shadowMap.enabled = false; // Không dùng đèn đổ bóng → nhẹ hơn
document.body.appendChild(renderer.domElement);

// Environment map nhẹ để kim loại có phản xạ (RoomEnvironment có sẵn trong Three.js)
const pmremGenerator = new THREE.PMREMGenerator(renderer);
scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = LIGHT_CONFIG.envIntensity;
pmremGenerator.dispose();

const ambientLight = new THREE.AmbientLight(0x7d9cc4, LIGHT_CONFIG.ambient);
scene.add(ambientLight);

const hemiLight = new THREE.HemisphereLight(0xa8d4ff, PALETTE.deepNavy, LIGHT_CONFIG.hemi);
scene.add(hemiLight);

// ========================================================
// 3. VẬT LIỆU & TEXTURE DÙNG CHUNG
// ========================================================
function createMetalMaterial(color, { roughness = 0.35, metalness = 0.85, ...rest } = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, ...rest });
}

// Vật liệu neon (emissive thuần) — cache theo màu/cường độ để tái sử dụng
const _neonCache = new Map();
function getNeonMaterial(color, strength = 1) {
  const key = `${color}_${strength}`;
  if (!_neonCache.has(key)) {
    _neonCache.set(key, new THREE.MeshBasicMaterial({
      color: new THREE.Color(color).multiplyScalar(strength)
    }));
  }
  return _neonCache.get(key);
}

const _lineCache = new Map();
function getLineMaterial(color, opacity = 0.6) {
  const key = `${color}_${opacity}`;
  if (!_lineCache.has(key)) {
    _lineCache.set(key, new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
  }
  return _lineCache.get(key);
}

const silverMat = createMetalMaterial(PALETTE.silver, { roughness: 0.28, metalness: 0.92 });
const graphiteMat = createMetalMaterial(0x1a2e45, { roughness: 0.42, metalness: 0.75 });
const panelMat = createMetalMaterial(PALETTE.graphite, { roughness: 0.5, metalness: 0.6 });
const darkMetalMat = createMetalMaterial(0x0c1b2e, { roughness: 0.55, metalness: 0.6 });
const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x0a1829, roughness: 0.85, metalness: 0.25 });
const hubWireMat = new THREE.MeshBasicMaterial({ color: PALETTE.cyan, wireframe: true });

// Đánh dấu geometry dùng chung để không bị dispose khi rebuild
function markShared(obj) {
  Object.values(obj).forEach(g => { g.userData.shared = true; });
  return obj;
}
function disposeGroupGeometries(group) {
  group.traverse(o => {
    if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
  });
}

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return [canvas, canvas.getContext('2d')];
}

function canvasToTexture(canvas, { mipmaps = false } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  if (mipmaps) {
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.generateMipmaps = true;
  } else {
    tex.minFilter = THREE.LinearFilter;
    tex.generateMipmaps = false;
  }
  tex.magFilter = THREE.LinearFilter;
  return tex;
}

function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function setLetterSpacing(ctx, px) {
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`;
}

// Tự thu nhỏ cỡ chữ để vừa chiều rộng
function fitFont(ctx, text, maxWidth, startPx, prefix = 'bold', family = SANS_FONT, minPx = 18) {
  let px = startPx;
  ctx.font = `${prefix} ${px}px ${family}`;
  while (px > minPx && ctx.measureText(text).width > maxWidth) {
    px -= 2;
    ctx.font = `${prefix} ${px}px ${family}`;
  }
  return px;
}

function drawCornerBrackets(ctx, w, h, color, len, lw, inset) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lw;
  ctx.lineCap = 'square';
  const corners = [
    [inset, inset, 1, 1],
    [w - inset, inset, -1, 1],
    [inset, h - inset, 1, -1],
    [w - inset, h - inset, -1, -1]
  ];
  corners.forEach(([x, y, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + sy * len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * len, y);
    ctx.stroke();
  });
  ctx.restore();
}

// Nền màn hình holographic: gradient navy + lưới kỹ thuật mờ + viền cyan + góc HUD
function drawHoloBackground(ctx, w, h, accent, gridStep = 64) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, '#0f2742');
  g.addColorStop(1, '#081a2e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = rgbaCss(accent, 0.045);
  ctx.lineWidth = 1;
  for (let x = gridStep; x < w; x += gridStep) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
  }
  for (let y = gridStep; y < h; y += gridStep) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
  }

  ctx.strokeStyle = rgbaCss(accent, 0.4);
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  const s = Math.min(w, h);
  drawCornerBrackets(ctx, w, h, hexCss(accent), Math.round(s * 0.06), Math.max(4, Math.round(s * 0.006)), 14);
}

// --- Sàn graphite bóng, chia slab 2m, lưới kỹ thuật rất mờ ---
function createGraphiteFloorTexture() {
  const S = 1024; // 1 tile = 4m x 4m
  const [canvas, ctx] = makeCanvas(S, S);

  const g = ctx.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, '#0e1d30');
  g.addColorStop(1, '#0a1727');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 6000; i++) {
    ctx.fillStyle = `rgba(169, 187, 203, ${Math.random() * 0.03})`;
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }

  ctx.strokeStyle = 'rgba(53, 221, 242, 0.03)';
  ctx.lineWidth = 1;
  for (let k = 1; k < 8; k++) {
    const p = (k * S) / 8;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, S); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(S, p); ctx.stroke();
  }

  [0, S / 2].forEach(p => {
    ctx.fillStyle = 'rgba(3, 9, 18, 0.95)';
    ctx.fillRect(p, 0, 4, S);
    ctx.fillRect(0, p, S, 4);
    ctx.fillStyle = 'rgba(120, 160, 200, 0.12)';
    ctx.fillRect(p + 4, 0, 2, S);
    ctx.fillRect(0, p + 4, S, 2);
  });

  const tex = canvasToTexture(canvas, { mipmaps: true });
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// ========================================================
// HỆ THỐNG TƯỜNG MODULE KIM LOẠI + LED (canvas trên mặt BoxGeometry)
// map = tấm kim loại / kính tối • emissiveMap = dải LED chân tường, mép trần
// Không dùng plane chồng lên tường → không z-fighting
// ========================================================
const H = ROOM_CONFIG.wallHeight;
const T = ROOM_CONFIG.wallThickness;
const WALL_PX_PER_M = 128;

function createTechWallTextures(wallLen, wallH) {
  const cW = Math.min(4096, Math.max(64, Math.round(wallLen * WALL_PX_PER_M)));
  const cH = Math.min(2048, Math.max(64, Math.round(wallH * WALL_PX_PER_M)));
  const ppmX = cW / wallLen;
  const ppmY = cH / wallH;
  const yPx = (m) => Math.round(cH - m * ppmY); // mét tính từ sàn → toạ độ canvas

  const [base, ctx] = makeCanvas(cW, cH);
  const [glow, gtx] = makeCanvas(cW, cH);

  const plinthTop = 0.3;
  const wainscot = 1.0;
  const upperBand = Math.min(wallH - 1.2, 4.75);
  const cove = wallH - 0.4;

  const g = ctx.createLinearGradient(0, 0, 0, cH);
  g.addColorStop(0, '#0a192b');
  g.addColorStop(0.5, '#10243a');
  g.addColorStop(1, '#0c1d31');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, cW, cH);
  gtx.fillStyle = '#000';
  gtx.fillRect(0, 0, cW, cH);

  // Chân tường, dải trên, hốc đèn trần
  ctx.fillStyle = '#081423';
  ctx.fillRect(0, yPx(plinthTop), cW, cH - yPx(plinthTop));
  ctx.fillStyle = '#0a1a2c';
  ctx.fillRect(0, yPx(cove), cW, yPx(upperBand) - yPx(cove));
  ctx.fillStyle = '#071426';
  ctx.fillRect(0, 0, cW, yPx(cove));

  const gap = Math.max(2, Math.round(0.035 * ppmX));

  function drawModule(x, y, w, h, kind) {
    if (w < 6 || h < 6) return;
    const mg = ctx.createLinearGradient(x, y, x, y + h);
    if (kind === 'glass') {
      mg.addColorStop(0, '#0b1d31');
      mg.addColorStop(1, '#0f2b47');
    } else if (kind === 'lower') {
      mg.addColorStop(0, '#0f2135');
      mg.addColorStop(1, '#0c1c2f');
    } else {
      mg.addColorStop(0, '#15293f');
      mg.addColorStop(1, '#112339');
    }
    ctx.fillStyle = mg;
    ctx.fillRect(x, y, w, h);

    // Vát cạnh kim loại
    ctx.fillStyle = 'rgba(169, 187, 203, 0.12)';
    ctx.fillRect(x, y, w, 2);
    ctx.fillRect(x, y, 2, h);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.fillRect(x, y + h - 2, w, 2);
    ctx.fillRect(x + w - 2, y, 2, h);

    if (kind === 'glass') {
      // Kính tối phát sáng nhẹ + đường kỹ thuật mảnh
      gtx.fillStyle = '#04121d';
      gtx.fillRect(x, y, w, h);
      const ly = Math.round(y + h * 0.18);
      const lw = Math.round(w * 0.32);
      ctx.fillStyle = rgbaCss(PALETTE.cyan, 0.35);
      ctx.fillRect(x + Math.round(w * 0.08), ly, lw, 2);
      gtx.fillStyle = '#1a6c7c';
      gtx.fillRect(x + Math.round(w * 0.08), ly, lw, 2);
      gtx.fillRect(x + Math.round(w * 0.08), ly + 8, Math.round(lw * 0.4), 2);
    }
  }

  const count = Math.max(1, Math.round(wallLen / 2.4));
  const mw = cW / count;
  for (let i = 0; i < count; i++) {
    const x0 = Math.round(i * mw);
    const w = Math.round(mw) - gap * 2;
    drawModule(x0 + gap, yPx(upperBand) + gap, w, yPx(wainscot) - yPx(upperBand) - gap * 2, i % 3 === 1 ? 'glass' : 'metal');
    drawModule(x0 + gap, yPx(wainscot) + gap, w, yPx(plinthTop) - yPx(wainscot) - gap * 2, 'lower');
    // Vạch chia trên dải trên
    ctx.fillStyle = 'rgba(3, 9, 18, 0.9)';
    ctx.fillRect(x0, yPx(cove), 3, yPx(upperBand) - yPx(cove));
  }

  // LED chân tường (cyan) & LED hắt trần (electric blue)
  const ledH = Math.max(2, Math.round(0.028 * ppmY));
  ctx.fillStyle = hexCss(PALETTE.cyan);
  ctx.fillRect(0, yPx(plinthTop) - ledH, cW, ledH);
  gtx.fillStyle = hexCss(PALETTE.cyan);
  gtx.fillRect(0, yPx(plinthTop) - ledH, cW, ledH);

  ctx.fillStyle = '#2a63d6';
  ctx.fillRect(0, yPx(cove), cW, ledH);
  gtx.fillStyle = '#2a63d6';
  gtx.fillRect(0, yPx(cove), cW, ledH);

  // Thanh ray mảnh ngang tầm hông
  gtx.fillStyle = '#0d3542';
  gtx.fillRect(0, yPx(wainscot) - 1, cW, 2);

  return {
    map: canvasToTexture(base, { mipmaps: true }),
    emissiveMap: canvasToTexture(glow, { mipmaps: true })
  };
}

const _wallMatCache = {};
function getTechWallMat(wallLen, wallH) {
  const key = `${Math.round(wallLen * 10)}_${Math.round(wallH * 10)}`;
  if (!_wallMatCache[key]) {
    const { map, emissiveMap } = createTechWallTextures(wallLen, wallH);
    _wallMatCache[key] = new THREE.MeshStandardMaterial({
      map,
      emissiveMap,
      emissive: 0xffffff,
      emissiveIntensity: 1.0,
      roughness: 0.42,
      metalness: 0.5
    });
  }
  return _wallMatCache[key];
}

const buildingGroup = new THREE.Group();
scene.add(buildingGroup);

// Các hàm cập nhật hiệu ứng nhẹ (vòng holographic, motif) — reset mỗi lần rebuild
const fxUpdaters = [];

// Sàn & Trần rộng 260x260 đặt trực tiếp trong scene để hỗ trợ nới rộng phòng không giới hạn
const floorTex = createGraphiteFloorTexture();
floorTex.repeat.set(65, 65);
const floorMat = new THREE.MeshStandardMaterial({
  map: floorTex, roughness: 0.3, metalness: 0.55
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
// HÀM TƯỜNG CHÍNH — module kim loại + LED trên cả 4 mặt đứng
// BoxGeometry face order: [+x=0, -x=1, +y=2, -y=3, +z=4, -z=5]
// ================================================================
function addSolidWall(x, y, z, w, h, d) {
  if (h < H * 0.75) {
    // Lintel trên cửa
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), darkMetalMat);
    wall.position.set(x, y, z);
    buildingGroup.add(wall);
    return wall;
  }

  const matX = getTechWallMat(d, h);
  const matZ = getTechWallMat(w, h);
  const mats = [matX, matX, graphiteMat, graphiteMat, matZ, matZ];

  const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats);
  wall.position.set(x, y, z);
  buildingGroup.add(wall);
  return wall;
}

// CỬA GALLERY: khung kim loại bạc + viền LED nhận diện theo màu phòng
function addPortalTrim(x, z, rotY = 0, width = 4.0, height = 4.2, accent = PALETTE.cyan) {
  const trimGroup = new THREE.Group();
  trimGroup.position.set(x, 0, z);
  trimGroup.rotation.y = rotY;

  const depth = T + 0.08;
  const jt = 0.14;
  const neon = getNeonMaterial(accent, 1.5);

  const left = new THREE.Mesh(new THREE.BoxGeometry(jt, height, depth), silverMat);
  left.position.set(-width / 2 + jt / 2, height / 2, 0);
  trimGroup.add(left);

  const right = left.clone();
  right.position.x = width / 2 - jt / 2;
  trimGroup.add(right);

  const topBar = new THREE.Mesh(new THREE.BoxGeometry(width, jt, depth), silverMat);
  topBar.position.set(0, height - jt / 2, 0);
  trimGroup.add(topBar);

  // Viền LED mặt trong khung cửa
  const ledT = 0.025;
  const ledL = new THREE.Mesh(new THREE.BoxGeometry(ledT, height - jt, depth - 0.04), neon);
  ledL.position.set(-width / 2 + jt + ledT / 2, (height - jt) / 2, 0);
  trimGroup.add(ledL);

  const ledR = ledL.clone();
  ledR.position.x = width / 2 - jt - ledT / 2;
  trimGroup.add(ledR);

  const ledTop = new THREE.Mesh(new THREE.BoxGeometry(width - jt * 2, ledT, depth - 0.04), neon);
  ledTop.position.set(0, height - jt - ledT / 2, 0);
  trimGroup.add(ledTop);

  // Ngưỡng cửa phát sáng
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width - jt * 2, 0.012, 0.06), neon);
  sill.position.set(0, 0.008, 0);
  trimGroup.add(sill);

  buildingGroup.add(trimGroup);
}

// THANH ĐÈN LED ÂM TRẦN
function addCeilingBar(x, z, length, angle, color, strength = 1.2) {
  const bar = new THREE.Group();
  bar.position.set(x, H, z);
  bar.rotation.y = angle;

  const housing = new THREE.Mesh(new THREE.BoxGeometry(length, 0.06, 0.24), darkMetalMat);
  housing.position.y = -0.03;
  bar.add(housing);

  const led = new THREE.Mesh(new THREE.BoxGeometry(length - 0.1, 0.02, 0.08), getNeonMaterial(color, strength));
  led.position.y = -0.07;
  bar.add(led);

  buildingGroup.add(bar);
}

// ĐƯỜNG LED DẪN HƯỚNG TRÊN SÀN (lõi sáng + quầng mờ)
function addGuideLine(x1, z1, x2, z2, color, { width = 0.045, halo = 0.22 } = {}) {
  const dx = x2 - x1;
  const dz = z2 - z1;
  const len = Math.hypot(dx, dz);
  if (len < 0.1) return;
  const angle = Math.atan2(dx, dz);

  [[halo, 0.2, 0.004], [width, 1.3, 0.007]].forEach(([w, strength, y]) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, len), getNeonMaterial(color, strength));
    m.rotation.order = 'YXZ';
    m.rotation.y = angle;
    m.rotation.x = -Math.PI / 2;
    m.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
    buildingGroup.add(m);
  });
}

function addFloorRing(cx, cz, radius, color, width = 0.05, strength = 1.2) {
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(radius - width / 2, radius + width / 2, 96),
    getNeonMaterial(color, strength)
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.set(cx, 0.008, cz);
  buildingGroup.add(ring);
}

// ĐÈN PHÒNG: 1 PointLight pha màu nhấn (không đổ bóng)
function createGalleryLighting(cx, cz, theme) {
  const c = new THREE.Color(theme.accent).lerp(new THREE.Color(0xffffff), 0.55);
  const light = new THREE.PointLight(c, LIGHT_CONFIG.roomLight, LIGHT_CONFIG.roomLightDistance, 1.6);
  light.position.set(cx, H - 0.8, cz);
  buildingGroup.add(light);
}

// ========================================================
// 3B. MOTIF HOLOGRAPHIC TRUNG TÂM MỖI PHÒNG
// ========================================================
const MOTIF_GEO = markShared({
  dataBar: new THREE.BoxGeometry(0.2, 1, 0.2),
  dataCap: new THREE.BoxGeometry(0.2, 0.02, 0.2),
  sphere: new THREE.SphereGeometry(0.075, 14, 10),
  rung: new THREE.CylinderGeometry(0.016, 0.016, 1, 6),
  node: new THREE.IcosahedronGeometry(0.05, 0),
  packet: new THREE.SphereGeometry(0.04, 10, 8)
});

const dataBarMat = new THREE.MeshStandardMaterial({
  color: 0x0e2238, emissive: PALETTE.cyan, emissiveIntensity: 0.1, metalness: 0.6, roughness: 0.35
});
const printLayerMat = createMetalMaterial(0x1e3a5c, { roughness: 0.4, metalness: 0.6 });
const neuralLineMat = new THREE.LineBasicMaterial({
  color: 0x6f8cff, transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending
});
const particleMat = new THREE.PointsMaterial({
  color: PALETTE.cyan, size: 0.045, transparent: true, opacity: 0.7,
  depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true
});

// Dải chữ holographic quanh vòng trung tâm sảnh (tạo 1 lần)
const hubBandMat = (() => {
  const [canvas, ctx] = makeCanvas(4096, 128);
  ctx.clearRect(0, 0, 4096, 128);
  ctx.fillStyle = rgbaCss(PALETTE.cyan, 0.9);
  ctx.fillRect(0, 6, 4096, 3);
  ctx.fillRect(0, 119, 4096, 3);
  for (let x = 0; x < 4096; x += 32) {
    ctx.fillRect(x, 12, 2, x % 128 === 0 ? 16 : 8);
    ctx.fillRect(x, 116 - (x % 128 === 0 ? 16 : 8), 2, x % 128 === 0 ? 16 : 8);
  }
  ctx.font = `bold 48px ${MONO_FONT}`;
  setLetterSpacing(ctx, 10);
  ctx.textBaseline = 'middle';
  ctx.fillStyle = hexCss(PALETTE.cyan);
  const phrase = 'FUTURISTIC TECHNOLOGY  ◆  BEYOND THE NEXT FRONTIER  ◆  ';
  const pw = ctx.measureText(phrase).width;
  for (let x = 40; x < 4096; x += pw) ctx.fillText(phrase, x, 66);
  const tex = canvasToTexture(canvas, { mipmaps: true });
  return new THREE.MeshBasicMaterial({
    map: tex, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.FrontSide, toneMapped: false
  });
})();

function createPlinth(radius, color) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.04, 0.32, 48), graphiteMat);
  base.position.y = 0.16;
  g.add(base);

  const top = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.94, radius * 0.94, 0.02, 48), darkMetalMat);
  top.position.y = 0.33;
  g.add(top);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.97, 0.014, 8, 96), getNeonMaterial(color, 1.5));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.325;
  g.add(ring);

  const inner = new THREE.Mesh(new THREE.RingGeometry(radius * 0.3, radius * 0.32, 48), getNeonMaterial(color, 0.8));
  inner.rotation.x = -Math.PI / 2;
  inner.position.y = 0.342;
  g.add(inner);
  return g;
}

// Lobby: vòng holographic nhiều lớp quay chậm + lõi wireframe
function createHubMotif() {
  const g = new THREE.Group();
  g.add(createPlinth(1.6, PALETTE.cyan));

  const coreY = 2.45;
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, coreY - 0.34, 8), getNeonMaterial(PALETTE.cyan, 1.1));
  beam.position.y = 0.34 + (coreY - 0.34) / 2;
  g.add(beam);

  const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 1), hubWireMat);
  core.position.y = coreY;
  g.add(core);

  const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 0), getNeonMaterial(PALETTE.blue, 1.4));
  innerCore.position.y = coreY;
  g.add(innerCore);

  const r1 = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.026, 12, 128), getNeonMaterial(PALETTE.cyan, 1.6));
  const r2 = new THREE.Mesh(new THREE.TorusGeometry(1.32, 0.016, 8, 128), getNeonMaterial(PALETTE.blue, 1.4));
  const r3 = new THREE.Mesh(new THREE.TorusGeometry(1.55, 0.01, 8, 128), getNeonMaterial(PALETTE.violet, 0.75));
  [r1, r2, r3].forEach(r => { r.position.y = coreY; g.add(r); });

  const band = new THREE.Mesh(new THREE.CylinderGeometry(1.85, 1.85, 0.3, 96, 1, true), hubBandMat);
  band.position.y = coreY;
  g.add(band);

  fxUpdaters.push((t) => {
    r1.rotation.x = t * 0.35;
    r1.rotation.y = t * 0.2;
    r2.rotation.y = -t * 0.25;
    r2.rotation.z = Math.PI / 3 + Math.sin(t * 0.4) * 0.2;
    r3.rotation.x = Math.PI / 2 + Math.sin(t * 0.3) * 0.25;
    r3.rotation.z = t * 0.12;
    core.rotation.y = t * 0.4;
    core.rotation.x = t * 0.2;
    band.rotation.y = -t * 0.15;
    innerCore.scale.setScalar(1 + Math.sin(t * 2) * 0.06);
  });
  return g;
}

// Hạt sáng rất ít trôi chậm trong sảnh
function createLobbyParticles(depthExtra) {
  const count = 160;
  const pos = new Float32Array(count * 3);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * (ROOM_CONFIG.hallWidth - 3);
    pos[i * 3 + 1] = 0.6 + rand() * (H - 1.2);
    pos[i * 3 + 2] = -HL + 1.5 + rand() * (ROOM_CONFIG.hallLength + depthExtra - 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pts = new THREE.Points(geo, particleMat);
  fxUpdaters.push((t) => {
    pts.position.y = Math.sin(t * 0.25) * 0.15;
    pts.rotation.y = Math.sin(t * 0.05) * 0.04;
  });
  return pts;
}

// R1 Big Data: "data skyline" — lưới cột dữ liệu dao động + khối lưới wireframe
function createDataMotif(theme) {
  const g = new THREE.Group();
  g.add(createPlinth(1.25, theme.accent));

  const N = 6;
  const sp = 0.3;
  const bars = new THREE.InstancedMesh(MOTIF_GEO.dataBar, dataBarMat, N * N);
  const caps = new THREE.InstancedMesh(MOTIF_GEO.dataCap, getNeonMaterial(theme.accent, 1.5), N * N);
  g.add(bars, caps);

  const cube = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.1, 2.6, 2.1)),
    getLineMaterial(theme.accent, 0.45)
  );
  cube.position.y = 0.34 + 1.3;
  g.add(cube);

  const dummy = new THREE.Object3D();
  fxUpdaters.push((t) => {
    let k = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < N; j++) {
        const x = (i - (N - 1) / 2) * sp;
        const z = (j - (N - 1) / 2) * sp;
        const h = 0.25 + 1.6 * (0.5 + 0.5 * Math.sin(t * 0.7 + i * 0.9 + j * 1.3)) * (0.55 + 0.45 * Math.cos(i * j * 0.7));
        dummy.position.set(x, 0.34 + h / 2, z);
        dummy.scale.set(1, h, 1);
        dummy.updateMatrix();
        bars.setMatrixAt(k, dummy.matrix);
        dummy.position.set(x, 0.34 + h + 0.01, z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        caps.setMatrixAt(k, dummy.matrix);
        k++;
      }
    }
    bars.instanceMatrix.needsUpdate = true;
    caps.instanceMatrix.needsUpdate = true;
    cube.rotation.y = t * 0.1;
  });
  return g;
}

// R2 3D Printing: giàn máy in + vật thể in từng lớp + đầu in di chuyển
function createPrintMotif(theme) {
  const g = new THREE.Group();
  g.add(createPlinth(1.25, theme.accent));

  const bed = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.5), darkMetalMat);
  bed.position.y = 0.37;
  g.add(bed);

  const postGeo = new THREE.CylinderGeometry(0.03, 0.03, 2.6, 8);
  [[-0.78, -0.78], [0.78, -0.78], [-0.78, 0.78], [0.78, 0.78]].forEach(([x, z]) => {
    const post = new THREE.Mesh(postGeo, silverMat);
    post.position.set(x, 0.34 + 1.3, z);
    g.add(post);
  });
  const topY = 2.94;
  [[0, -0.78, 0], [0, 0.78, 0], [-0.78, 0, Math.PI / 2], [0.78, 0, Math.PI / 2]].forEach(([x, z, r]) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.05), silverMat);
    bar.position.set(x, topY, z);
    bar.rotation.y = r;
    g.add(bar);
  });

  const L = 20;
  const layerH = 0.07;
  const baseY = 0.4;
  const layers = [];
  for (let i = 0; i < L; i++) {
    const r = 0.3 + 0.18 * Math.sin((i / L) * Math.PI * 1.1) + 0.03 * Math.sin(i * 1.7);
    const layer = new THREE.Mesh(new THREE.CylinderGeometry(r, r, layerH * 0.86, 6), printLayerMat);
    layer.position.y = baseY + i * layerH + layerH / 2;
    const contour = new THREE.LineSegments(
      new THREE.EdgesGeometry(layer.geometry),
      getLineMaterial(theme.accent, i % 4 === 0 ? 0.7 : 0.25)
    );
    layer.add(contour);
    g.add(layer);
    layers.push({ mesh: layer, r });
  }

  const gantry = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.06, 0.08), silverMat);
  g.add(gantry);
  const head = new THREE.Group();
  const headBody = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.16), graphiteMat);
  const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.08, 8), getNeonMaterial(theme.accent2, 1.8));
  nozzle.rotation.x = Math.PI;
  nozzle.position.y = -0.11;
  head.add(headBody, nozzle);
  g.add(head);

  fxUpdaters.push((t) => {
    const cycle = L + 6;
    const k = Math.floor((t * 1.4) % cycle);
    const visible = Math.min(L, k + 1);
    layers.forEach((l, i) => { l.mesh.visible = i < visible; });
    const top = layers[visible - 1];
    const a = t * 2.2;
    const hx = Math.cos(a) * top.r;
    const hz = Math.sin(a) * top.r;
    const hy = baseY + visible * layerH + 0.16;
    head.position.set(hx, hy, hz);
    gantry.position.set(0, hy + 0.1, hz);
  });
  return g;
}

// R3 Gene Technology: chuỗi xoắn kép DNA (cyan + violet nhẹ)
function createDNAMotif(theme) {
  const g = new THREE.Group();
  g.add(createPlinth(1.1, theme.accent));

  const helix = new THREE.Group();
  g.add(helix);
  const N = 26;
  const radius = 0.5;
  const turns = 2.6;
  const strandA = new THREE.InstancedMesh(MOTIF_GEO.sphere, getNeonMaterial(theme.accent, 1.3), N);
  const strandB = new THREE.InstancedMesh(MOTIF_GEO.sphere, getNeonMaterial(theme.accent2, 1.15), N);
  const rungs = new THREE.InstancedMesh(MOTIF_GEO.rung, silverMat, N);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * turns * Math.PI * 2;
    const y = 0.6 + (i / (N - 1)) * 3.0;
    const c = Math.cos(a) * radius;
    const s = Math.sin(a) * radius;
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(1, 1, 1);
    dummy.position.set(c, y, s);
    dummy.updateMatrix();
    strandA.setMatrixAt(i, dummy.matrix);
    dummy.position.set(-c, y, -s);
    dummy.updateMatrix();
    strandB.setMatrixAt(i, dummy.matrix);
    dummy.position.set(0, y, 0);
    dummy.rotation.set(0, -a, Math.PI / 2);
    dummy.scale.set(1, radius * 2, 1);
    dummy.updateMatrix();
    rungs.setMatrixAt(i, dummy.matrix);
  }
  helix.add(strandA, strandB, rungs);

  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.01, 6, 96), getNeonMaterial(theme.accent, 1.2));
  topRing.rotation.x = Math.PI / 2;
  topRing.position.y = 3.85;
  g.add(topRing);

  fxUpdaters.push((t) => {
    helix.rotation.y = t * 0.3;
    topRing.position.y = 3.85 + Math.sin(t * 0.8) * 0.05;
  });
  return g;
}

// R4 Nanotechnology: đám mây cấu trúc nano / mạng liên kết hạt nhịp sáng nhẹ
function createNeuralMotif(theme) {
  const g = new THREE.Group();
  g.add(createPlinth(1.15, theme.accent));

  const cloud = new THREE.Group();
  cloud.position.y = 2.25;
  g.add(cloud);

  let seed = 42;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const pts = [];
  while (pts.length < 42) {
    const x = rand() * 2 - 1, y = rand() * 2 - 1, z = rand() * 2 - 1;
    if (x * x + y * y + z * z > 1) continue;
    pts.push(new THREE.Vector3(x * 1.05, y * 0.72, z * 0.85));
  }

  const nodesA = new THREE.InstancedMesh(MOTIF_GEO.node, getNeonMaterial(theme.accent, 1.7), pts.length);
  const violetIdx = pts.map((_, i) => i).filter(i => i % 6 === 0);
  const nodesB = new THREE.InstancedMesh(MOTIF_GEO.node, getNeonMaterial(theme.accent2, 1.5), violetIdx.length);
  const dummy = new THREE.Object3D();
  let a = 0, b = 0;
  pts.forEach((p, i) => {
    dummy.position.copy(p);
    dummy.scale.setScalar(i % 6 === 0 ? 1.5 : 1);
    dummy.updateMatrix();
    if (i % 6 === 0) nodesB.setMatrixAt(b++, dummy.matrix);
    else nodesA.setMatrixAt(a++, dummy.matrix);
  });
  nodesA.count = a;
  cloud.add(nodesA, nodesB);

  const seg = [];
  pts.forEach((p, i) => {
    let links = 0;
    for (let j = i + 1; j < pts.length && links < 3; j++) {
      if (p.distanceTo(pts[j]) < 0.62) {
        seg.push(p.x, p.y, p.z, pts[j].x, pts[j].y, pts[j].z);
        links++;
      }
    }
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  cloud.add(new THREE.LineSegments(lineGeo, neuralLineMat));

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8), getNeonMaterial(theme.accent, 0.8));
  stem.position.y = 0.34 + 0.6;
  g.add(stem);

  fxUpdaters.push((t) => {
    cloud.rotation.y = t * 0.15;
    neuralLineMat.opacity = 0.32 + 0.18 * Math.sin(t * 1.6);
  });
  return g;
}

// R5 IoT: hub trung tâm + thiết bị quay quanh + gói dữ liệu chạy trên kết nối
function createIoTMotif(theme) {
  const g = new THREE.Group();
  g.add(createPlinth(1.15, theme.accent));

  const hubY = 1.9;
  const hub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.3, 1), hubWireMat);
  hub.position.y = hubY;
  const hubCore = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12), getNeonMaterial(theme.accent2, 1.4));
  hubCore.position.y = hubY;
  g.add(hub, hubCore);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, hubY - 0.34, 8), getNeonMaterial(theme.accent, 0.8));
  stem.position.y = 0.34 + (hubY - 0.34) / 2;
  g.add(stem);

  const orbit = new THREE.Group();
  g.add(orbit);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.008, 6, 128), getNeonMaterial(theme.accent, 0.9));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = hubY;
  orbit.add(ring);

  const devGeo = new THREE.BoxGeometry(0.22, 0.16, 0.22);
  const devEdges = new THREE.EdgesGeometry(devGeo);
  const nodes = [];
  const seg = [];
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const p = new THREE.Vector3(Math.cos(ang) * 1.15, hubY + (i % 2 === 0 ? 0.45 : -0.45), Math.sin(ang) * 1.15);
    const dev = new THREE.Mesh(devGeo, graphiteMat);
    dev.position.copy(p);
    dev.add(new THREE.LineSegments(devEdges, getLineMaterial(theme.accent, 0.9)));
    orbit.add(dev);
    nodes.push(p);
    seg.push(0, hubY, 0, p.x, p.y, p.z);
  }
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
  orbit.add(new THREE.LineSegments(lineGeo, getLineMaterial(theme.accent, 0.4)));

  const hubPos = new THREE.Vector3(0, hubY, 0);
  const packets = nodes.map(() => {
    const p = new THREE.Mesh(MOTIF_GEO.packet, getNeonMaterial(PALETTE.ice, 1.2));
    orbit.add(p);
    return p;
  });

  fxUpdaters.push((t) => {
    orbit.rotation.y = t * 0.2;
    hub.rotation.y = -t * 0.4;
    packets.forEach((p, i) => {
      const k = (t * 0.45 + i / 6) % 1;
      p.position.lerpVectors(hubPos, nodes[i], i % 2 === 0 ? k : 1 - k);
    });
  });
  return g;
}

const MOTIF_BUILDERS = {
  data: createDataMotif,
  print: createPrintMotif,
  dna: createDNAMotif,
  neural: createNeuralMotif,
  iot: createIoTMotif
};

// ========================================================
// 4. KIẾN TRÚC ĐỘNG: TỰ NỚI RỘNG PHÒNG KHI HẾT CHỖ GẮN BẢNG
// ========================================================
function getRoomCenters() {
  const e1 = getRoomExp('1');
  const e2 = getRoomExp('2');
  const e3 = getRoomExp('3');
  const e4 = getRoomExp('4');
  const e5 = getRoomExp('5');
  return {
    lobby: [0, getRoomExp('lobby') / 2],
    '1': [0, -HL - (R1_L + e1) / 2],
    '2': [HW + (SD + e2) / 2, -SG - SW / 2],
    '3': [HW + (SD + e3) / 2, SG + SW / 2],
    '4': [-HW - (SD + e4) / 2, SG + SW / 2],
    '5': [-HW - (SD + e5) / 2, -SG - SW / 2]
  };
}

// Cửa nối từ Sảnh sang từng phòng (dùng cho LED dẫn hướng)
const HUB_POS = [0, -1.5];
// Motif mỗi gallery đặt lệch 4.5m về phía cửa vào so với tâm phòng (điểm dịch chuyển nhanh),
// để camera khi Quick Navigate không nằm bên trong motif
const MOTIF_POS = {
  '1': [0, -HL - R1_L / 2 + 4.5],
  '2': [HW + SD / 2 - 4.5, -SG - SW / 2],
  '3': [HW + SD / 2 - 4.5, SG + SW / 2],
  '4': [-HW - SD / 2 + 4.5, SG + SW / 2],
  '5': [-HW - SD / 2 + 4.5, -SG - SW / 2]
};
const HUB_SCALE = 0.8;

const LOBBY_PORTALS = {
  '1': [0, -HL],
  '2': [HW, -Z_PORTAL],
  '3': [HW, Z_PORTAL],
  '4': [-HW, Z_PORTAL],
  '5': [-HW, -Z_PORTAL]
};

function decorateArchitecture() {
  const eL = getRoomExp('lobby');
  const e1 = getRoomExp('1');
  const centers = getRoomCenters();
  const lobbyTheme = getTheme('lobby');

  // --- Ánh sáng từng khu vực ---
  Object.entries(centers).forEach(([id, [cx, cz]]) => createGalleryLighting(cx, cz, getTheme(id)));

  // --- SẢNH: điểm nhấn trung tâm (lùi nhẹ về phía Bắc để không chắn tầm nhìn lúc xuất phát) ---
  const [hx, hz] = HUB_POS;
  const hubLight = new THREE.PointLight(PALETTE.cyan, 6, 7, 2);
  hubLight.position.set(hx, 2.3, hz);
  buildingGroup.add(hubLight);
  const hub = createHubMotif();
  hub.position.set(hx, 0, hz);
  hub.scale.setScalar(HUB_SCALE);
  buildingGroup.add(hub);
  buildingGroup.add(createLobbyParticles(eL));
  addFloorRing(hx, hz, 2.05 * HUB_SCALE, PALETTE.cyan, 0.05, 1.3);
  addFloorRing(hx, hz, 2.65 * HUB_SCALE, PALETTE.blue, 0.025, 0.8);

  // Trần sảnh: vòng LED hình học + 2 thanh LED dọc
  [[3.0, 0.03, 1.3, PALETTE.cyan], [3.6, 0.018, 0.9, PALETTE.blue]].forEach(([r, tube, s, c]) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 128), getNeonMaterial(c, s));
    ring.rotation.x = Math.PI / 2;
    ring.position.set(hx, H - 0.06, hz);
    buildingGroup.add(ring);
  });
  [-6.2, 6.2].forEach(x => addCeilingBar(x, (eL) / 2, ROOM_CONFIG.hallLength + eL - 2.5, Math.PI / 2, lobbyTheme.accent2, 1.0));

  // LED dẫn đường: lối vào → vòng trung tâm → từng gallery → motif trong phòng
  const hubR = 2.65 * HUB_SCALE;
  addGuideLine(hx, HL + eL - 1.2, hx, hz + hubR, lobbyTheme.accent);
  Object.entries(LOBBY_PORTALS).forEach(([id, [px, pz]]) => {
    const theme = getTheme(id);
    const len = Math.hypot(px - hx, pz - hz);
    addGuideLine(hx + ((px - hx) / len) * hubR, hz + ((pz - hz) / len) * hubR, px, pz, theme.accent);
    const [cx, cz] = MOTIF_POS[id];
    const dx = cx - px, dz = cz - pz;
    const dl = Math.hypot(dx, dz);
    const stop = 1.9;
    addGuideLine(px, pz, cx - (dx / dl) * stop, cz - (dz / dl) * stop, theme.accent);
  });

  // --- 5 GALLERY: motif trung tâm, vòng sàn, đèn trần ---
  ['1', '2', '3', '4', '5'].forEach(id => {
    const theme = getTheme(id);
    const [cx, cz] = centers[id];
    const [mx, mz] = MOTIF_POS[id];
    const motif = MOTIF_BUILDERS[theme.motif](theme);
    motif.position.set(mx, 0, mz);
    buildingGroup.add(motif);
    addFloorRing(mx, mz, 1.75, theme.accent, 0.035, 1.1);

    if (id === '1') {
      const len = R1_L + e1 - 2.5;
      [-HW / 3, HW / 3].forEach(x => addCeilingBar(x, cz, len, Math.PI / 2, theme.accent, 1.1));
    } else {
      const len = SD + getRoomExp(id) - 2.5;
      [cz - SW / 6, cz + SW / 6].forEach(z => addCeilingBar(cx, z, len, 0, theme.accent, 1.1));
    }
  });
}

function rebuildArchitecture() {
  fxUpdaters.length = 0;
  disposeGroupGeometries(buildingGroup);
  buildingGroup.clear();

  const eL = getRoomExp('lobby');
  const e1 = getRoomExp('1');
  const e2 = getRoomExp('2');
  const e3 = getRoomExp('3');
  const e4 = getRoomExp('4');
  const e5 = getRoomExp('5');

  const pw = ROOM_CONFIG.portalWidth;
  const halfPW = pw / 2;

  decorateArchitecture();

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

  addPortalTrim(0, -HL, 0, pw, 4.2, getTheme('1').accent);
  addPortalTrim(HW, -Z_PORTAL, Math.PI / 2, pw, 4.2, getTheme('2').accent);
  addPortalTrim(HW, Z_PORTAL, Math.PI / 2, pw, 4.2, getTheme('3').accent);
  addPortalTrim(-HW, -Z_PORTAL, Math.PI / 2, pw, 4.2, getTheme('5').accent);
  addPortalTrim(-HW, Z_PORTAL, Math.PI / 2, pw, 4.2, getTheme('4').accent);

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
// 5. BIỂN GALLERY HOLOGRAPHIC TRÊN CÁC CỬA & MÀN HÌNH LỚN Ở SẢNH
// ========================================================
// Khung panel: viền neon (chỉ lộ mép) + khung graphite + mặt màn hình canvas
function createHoloFrame(w, h, texture, accent, depth = 0.06) {
  const group = new THREE.Group();

  const edge = new THREE.Mesh(new THREE.BoxGeometry(w + 0.16, h + 0.16, depth * 0.66), getNeonMaterial(accent, 1.2));
  edge.position.z = depth * 0.33;
  group.add(edge);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, h + 0.1, depth), graphiteMat);
  frame.position.z = depth / 2 + 0.002;
  group.add(frame);

  const screenMat = new THREE.MeshBasicMaterial({ map: texture, toneMapped: false });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.z = depth + 0.004;
  group.add(screen);
  return group;
}

function createGallerySign(roomId, title, subtitle, x, y, z, rotY) {
  const theme = getTheme(roomId);
  const W = 1024, Hc = 354;
  const [canvas, ctx] = makeCanvas(W, Hc);
  drawHoloBackground(ctx, W, Hc, theme.accent, 48);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = `bold 32px ${MONO_FONT}`;
  setLetterSpacing(ctx, 8);
  ctx.fillStyle = hexCss(theme.accent);
  ctx.fillText(`${title.toUpperCase()}  //  ${theme.code}`, W / 2, 84);
  setLetterSpacing(ctx, 0);

  fitFont(ctx, subtitle, W - 140, 72);
  ctx.fillStyle = hexCss(PALETTE.ice);
  ctx.fillText(subtitle, W / 2, 178);

  ctx.fillStyle = hexCss(theme.accent);
  ctx.fillRect(W / 2 - 110, 232, 220, 5);

  ctx.font = `600 26px ${MONO_FONT}`;
  setLetterSpacing(ctx, 6);
  ctx.fillStyle = hexCss(PALETTE.muted);
  ctx.fillText('ENTER GALLERY  ›', W / 2, 284);
  setLetterSpacing(ctx, 0);

  const sign = createHoloFrame(4.1, 1.42, canvasToTexture(canvas), theme.accent);
  sign.position.set(x, y, z);
  sign.rotation.y = rotY;
  scene.add(sign);
}

// Biển trên 5 lối vào từ Sảnh Chính (giữ nguyên vị trí cũ, lùi nhẹ về mặt tường)
createGallerySign('1', 'Room 1', 'Big Data', 0, 4.8, -HL + T / 2, 0);
createGallerySign('2', 'Room 2', '3D Printing Technology', HW - T / 2, 4.8, -Z_PORTAL, -Math.PI / 2);
createGallerySign('3', 'Room 3', 'Gene Technology', HW - T / 2, 4.8, Z_PORTAL, -Math.PI / 2);
createGallerySign('4', 'Room 4', 'Nanotechnology', -HW + T / 2, 4.8, Z_PORTAL, Math.PI / 2);
createGallerySign('5', 'Room 5', 'Internet of Things (IoT)', -HW + T / 2, 4.8, -Z_PORTAL, Math.PI / 2);

// Hai màn hình holographic lớn trên tường Bắc của Sảnh (phía trên vùng gắn bảng)
function createLobbyScreens() {
  const w = 6.8, h = 1.85;
  const W = 2048, Hc = Math.round(2048 * h / w);
  const y = 4.65;
  const z = -HL + T / 2;

  // Màn trái: tên concept
  {
    const [canvas, ctx] = makeCanvas(W, Hc);
    drawHoloBackground(ctx, W, Hc, PALETTE.cyan);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `bold 34px ${MONO_FONT}`;
    setLetterSpacing(ctx, 10);
    ctx.fillStyle = hexCss(PALETTE.cyan);
    ctx.fillText('SCIENCE & TECHNOLOGY MUSEUM  //  INNOVATION HUB', 90, 112);
    setLetterSpacing(ctx, 4);
    fitFont(ctx, 'FUTURISTIC TECHNOLOGY', W - 180, 150, '800');
    ctx.save();
    ctx.shadowColor = rgbaCss(PALETTE.cyan, 0.55);
    ctx.shadowBlur = 28;
    ctx.fillStyle = hexCss(PALETTE.ice);
    ctx.fillText('FUTURISTIC TECHNOLOGY', 90, 300);
    ctx.restore();
    setLetterSpacing(ctx, 2);
    ctx.font = `300 64px ${SANS_FONT}`;
    ctx.fillStyle = '#b6c9da';
    ctx.fillText('Beyond the Next Frontier', 90, 410);
    setLetterSpacing(ctx, 0);
    ctx.fillStyle = hexCss(PALETTE.cyan);
    ctx.fillRect(90, 452, 260, 6);
    ctx.fillStyle = hexCss(PALETTE.blue);
    ctx.fillRect(360, 452, 90, 6);
    ctx.fillStyle = hexCss(PALETTE.violet);
    ctx.fillRect(460, 452, 30, 6);

    const s = createHoloFrame(w, h, canvasToTexture(canvas), PALETTE.cyan);
    s.position.set(-(HW + ROOM_CONFIG.portalWidth / 2) / 2 - 0.2, y, z);
    scene.add(s);
  }

  // Màn phải: lời giới thiệu + START EXPLORING
  {
    const [canvas, ctx] = makeCanvas(W, Hc);
    drawHoloBackground(ctx, W, Hc, PALETTE.blue);
    ctx.textBaseline = 'alphabetic';
    ctx.font = `bold 34px ${MONO_FONT}`;
    setLetterSpacing(ctx, 10);
    ctx.fillStyle = hexCss(PALETTE.cyan);
    ctx.fillText('WELCOME, EXPLORER', 90, 112);
    setLetterSpacing(ctx, 0);
    ctx.font = `bold 92px ${SANS_FONT}`;
    ctx.fillStyle = hexCss(PALETTE.ice);
    ctx.fillText('Five galleries. One future.', 90, 230);
    ctx.font = `400 42px ${SANS_FONT}`;
    ctx.fillStyle = '#b6c9da';
    ctx.fillText('Big Data • 3D Printing • Gene Technology • Nanotechnology • IoT', 90, 312);

    roundRectPath(ctx, 90, 372, 620, 104, 52);
    ctx.fillStyle = rgbaCss(PALETTE.cyan, 0.14);
    ctx.fill();
    ctx.strokeStyle = hexCss(PALETTE.cyan);
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.font = `bold 44px ${MONO_FONT}`;
    setLetterSpacing(ctx, 6);
    ctx.fillStyle = hexCss(PALETTE.cyan);
    ctx.fillText('▶  START EXPLORING', 140, 440);
    setLetterSpacing(ctx, 0);
    ctx.font = `400 34px ${SANS_FONT}`;
    ctx.fillStyle = hexCss(PALETTE.muted);
    ctx.fillText('Follow the light lines on the floor to each gallery', 760, 438);

    const s = createHoloFrame(w, h, canvasToTexture(canvas), PALETTE.blue);
    s.position.set((HW + ROOM_CONFIG.portalWidth / 2) / 2 + 0.2, y, z);
    scene.add(s);
  }
}
createLobbyScreens();

// ========================================================
// 6. HOLOGRAPHIC EXHIBITION PANELS (ảnh + nội dung, viền cyan, hover sáng)
// ========================================================
const textureLoader = new THREE.TextureLoader();

function createFallbackArtTexture(label = 'Image Unavailable') {
  const [canvas, ctx] = makeCanvas(512, 512);
  drawHoloBackground(ctx, 512, 512, PALETTE.cyan, 32);
  ctx.fillStyle = hexCss(PALETTE.muted);
  ctx.font = `bold 28px ${MONO_FONT}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label.toUpperCase(), 256, 256);
  return canvasToTexture(canvas);
}

function applyTexSettings(tex) {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  return tex;
}

// Tải ảnh an toàn cho WebGL: tự động qua CORS proxy nếu server gốc chặn Access-Control-Allow-Origin
function loadSafeTexture(url, targetMat) {
  const assign = (tex) => {
    // Bảng đã bị rebuild trong lúc ảnh đang tải → giải phóng texture
    if (targetMat.userData.disposed) {
      tex.dispose();
      return;
    }
    targetMat.map = tex;
    targetMat.needsUpdate = true;
  };

  if (!url) {
    assign(createFallbackArtTexture());
    return;
  }

  const isLocalOrData = url.startsWith('data:') || url.startsWith('blob:') || url.startsWith('/');
  const onSuccess = (tex) => assign(applyTexSettings(tex));

  textureLoader.load(
    url,
    onSuccess,
    undefined,
    () => {
      if (isLocalOrData || url.includes('wsrv.nl')) {
        assign(createFallbackArtTexture());
        return;
      }
      const proxiedUrl = `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=1200&output=jpg`;
      textureLoader.load(
        proxiedUrl,
        onSuccess,
        undefined,
        () => assign(createFallbackArtTexture())
      );
    }
  );
}
const interactiveBoards = [];
const activeBoardObjects = [];
const boardEntryByMesh = new Map();
let hoveredBoard = null;

// Nhãn nhỏ suy ra từ tiêu đề có sẵn (không đổi dữ liệu)
function getBoardTag(title) {
  const t = String(title || '').toLowerCase();
  if (t.startsWith('who')) return 'PIONEERS';
  if (t.startsWith('when')) return 'TIMELINE';
  if (t.startsWith('where')) return 'ORIGIN';
  if (t.includes('problem')) return 'KEY INNOVATION';
  if (t.includes('industrial')) return 'INDUSTRY 4.0';
  if (t.includes('change')) return 'EVOLUTION';
  if (t.includes('used')) return 'APPLICATION';
  return 'TECHNOLOGY';
}

const BOARD_TEX_W = 1536;
const BOARD_TEX_H = 1652;

function drawHoloPanelText(title, desc, roomId, roomTitle) {
  const theme = getTheme(roomId);
  const W = BOARD_TEX_W, Hc = BOARD_TEX_H;
  const accent = hexCss(theme.accent);
  const [canvas, ctx] = makeCanvas(W, Hc);
  drawHoloBackground(ctx, W, Hc, theme.accent);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  const PAD = 96;

  // Thanh header
  ctx.fillStyle = rgbaCss(theme.accent, 0.07);
  ctx.fillRect(14, 14, W - 28, 150);
  ctx.font = `bold 32px ${MONO_FONT}`;
  setLetterSpacing(ctx, 8);
  ctx.fillStyle = accent;
  ctx.fillText('FUTURISTIC TECHNOLOGY // EXHIBIT', PAD, 106);
  ctx.textAlign = 'right';
  ctx.fillText(theme.code, W - PAD, 106);
  ctx.textAlign = 'left';
  setLetterSpacing(ctx, 0);

  // Tên phòng
  ctx.font = `600 36px ${SANS_FONT}`;
  setLetterSpacing(ctx, 4);
  ctx.fillStyle = hexCss(PALETTE.muted);
  ctx.fillText((roomTitle || 'Exhibition Hall').toUpperCase(), PAD, 236);
  setLetterSpacing(ctx, 0);

  // Chip nhãn
  const tag = getBoardTag(title);
  ctx.font = `bold 28px ${MONO_FONT}`;
  setLetterSpacing(ctx, 6);
  const tagW = ctx.measureText(tag).width + 56;
  roundRectPath(ctx, PAD, 270, tagW, 56, 28);
  ctx.fillStyle = rgbaCss(theme.accent, 0.12);
  ctx.fill();
  ctx.strokeStyle = rgbaCss(theme.accent, 0.8);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.fillText(tag, PAD + 28, 308);
  setLetterSpacing(ctx, 0);

  // Tiêu đề
  ctx.font = `bold 72px ${SANS_FONT}`;
  ctx.fillStyle = hexCss(PALETTE.ice);
  let y = wrapText(ctx, title, PAD, 430, W - PAD * 2, 88, 640);

  // Gạch nhấn cyan dưới tiêu đề
  ctx.fillStyle = accent;
  ctx.fillRect(PAD, y - 40, 150, 7);
  ctx.fillStyle = rgbaCss(theme.accent, 0.35);
  ctx.fillRect(PAD + 160, y - 40, 50, 7);

  // Mô tả
  ctx.font = `400 46px ${SANS_FONT}`;
  ctx.fillStyle = '#c3d4e3';
  wrapText(ctx, desc, PAD, y + 50, W - PAD * 2, 68, 1440);

  // Hộp gợi ý tương tác
  roundRectPath(ctx, PAD, 1500, W - PAD * 2, 92, 14);
  ctx.fillStyle = rgbaCss(theme.accent, 0.08);
  ctx.fill();
  ctx.strokeStyle = rgbaCss(theme.accent, 0.5);
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = `bold 30px ${MONO_FONT}`;
  setLetterSpacing(ctx, 4);
  ctx.fillStyle = accent;
  ctx.fillText('▶  CLICK TO OPEN FULL EXHIBIT & ZOOM IMAGE', PAD + 36, 1557);
  setLetterSpacing(ctx, 0);

  return canvasToTexture(canvas);
}

// Viết chữ xuống dòng; trả về y của dòng kế tiếp, cắt "…" khi vượt maxY
function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxY = Infinity) {
  const paragraphs = String(text || '').split('\n');
  for (let p = 0; p < paragraphs.length; p++) {
    const words = paragraphs[p].split(' ');
    let line = '';
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        if (y + lineHeight > maxY) {
          ctx.fillText(line.trimEnd() + ' …', x, y);
          return y + lineHeight;
        }
        ctx.fillText(line, x, y);
        line = words[n] + ' ';
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (p < paragraphs.length - 1 && y + lineHeight > maxY) {
      ctx.fillText(line.trimEnd() + ' …', x, y);
      return y + lineHeight;
    }
    ctx.fillText(line, x, y);
    y += lineHeight;
  }
  return y;
}

// Geometry dùng chung cho mọi bảng
const BOARD_GEO = markShared({
  back: new THREE.BoxGeometry(4.0, 2.3, 0.05),
  edge: new THREE.BoxGeometry(4.07, 2.37, 0.036),
  imgFrame: new THREE.BoxGeometry(1.6, 1.7, 0.03),
  img: new THREE.PlaneGeometry(1.5, 1.6),
  text: new THREE.PlaneGeometry(1.62, 1.742),
  ledHousing: new THREE.BoxGeometry(3.3, 0.07, 0.14),
  ledStrip: new THREE.BoxGeometry(3.1, 0.012, 0.05),
  arm: new THREE.BoxGeometry(0.04, 0.04, 0.12),
  wash: new THREE.PlaneGeometry(5.4, 3.8)
});

// Quầng sáng mờ trên tường phía sau bảng (giả lập đèn rọi, không tốn PointLight)
const washTexture = (() => {
  const [canvas, ctx] = makeCanvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,0.55)');
  g.addColorStop(0.5, 'rgba(255,255,255,0.18)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return canvasToTexture(canvas, { mipmaps: true });
})();
const _washCache = new Map();
function getWashMaterial(color) {
  if (!_washCache.has(color)) {
    _washCache.set(color, new THREE.MeshBasicMaterial({
      map: washTexture,
      color: new THREE.Color(color).multiplyScalar(0.6),
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }));
  }
  return _washCache.get(color);
}

function createHologramPanel(boardData) {
  const theme = getTheme(boardData.roomId);
  const group = new THREE.Group();
  group.position.set(...boardData.pos);
  group.rotation.y = boardData.rotY;

  // Quầng sáng trên tường
  const wash = new THREE.Mesh(BOARD_GEO.wash, getWashMaterial(theme.accent));
  wash.position.set(0, 0.1, -0.055);
  group.add(wash);

  // Viền cyan phát sáng (chỉ lộ mép quanh tấm nền)
  const baseColor = new THREE.Color(theme.accent).multiplyScalar(0.9);
  const edgeMat = new THREE.MeshBasicMaterial({ color: baseColor.clone() });
  const edge = new THREE.Mesh(BOARD_GEO.edge, edgeMat);
  edge.position.set(0, 0, 0.012);
  group.add(edge);

  // Tấm nền graphite
  const backPanel = new THREE.Mesh(BOARD_GEO.back, panelMat);
  backPanel.position.set(0, 0, 0.025);
  group.add(backPanel);

  // Khung ảnh kim loại bạc
  const imgFrame = new THREE.Mesh(BOARD_GEO.imgFrame, silverMat);
  imgFrame.position.set(-0.96, 0, 0.065);
  group.add(imgFrame);

  // Ảnh minh hoạ (không tone-map để giữ màu & độ rõ)
  const imgMat = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });
  imgMat.polygonOffset = true;
  imgMat.polygonOffsetFactor = -1;
  imgMat.polygonOffsetUnits = -1;
  loadSafeTexture(boardData.img, imgMat);

  const imgMesh = new THREE.Mesh(BOARD_GEO.img, imgMat);
  imgMesh.position.set(-0.96, 0, 0.082);
  imgMesh.userData = { ...boardData };
  group.add(imgMesh);

  // Màn hình nội dung
  const rName = museumData.rooms[boardData.roomId]?.name || `Room ${boardData.roomId}`;
  const textMat = new THREE.MeshBasicMaterial({
    map: drawHoloPanelText(boardData.title, boardData.desc, boardData.roomId, rName),
    toneMapped: false
  });
  textMat.polygonOffset = true;
  textMat.polygonOffsetFactor = -1;
  textMat.polygonOffsetUnits = -1;

  const textMesh = new THREE.Mesh(BOARD_GEO.text, textMat);
  textMesh.position.set(0.96, 0, 0.052);
  textMesh.userData = { ...boardData };
  group.add(textMesh);

  // Thanh LED rọi phía trên bảng
  const housing = new THREE.Mesh(BOARD_GEO.ledHousing, graphiteMat);
  housing.position.set(0, 1.3, 0.1);
  group.add(housing);
  const strip = new THREE.Mesh(BOARD_GEO.ledStrip, getNeonMaterial(theme.accent, 1.6));
  strip.position.set(0, 1.3 - 0.041, 0.12);
  group.add(strip);
  [-1.5, 1.5].forEach(x => {
    const arm = new THREE.Mesh(BOARD_GEO.arm, graphiteMat);
    arm.position.set(x, 1.3, 0.03);
    group.add(arm);
  });

  return { group, imgMesh, textMesh, edgeMat, baseColor };
}

function spawnBoard(boardData) {
  const panel = createHologramPanel(boardData);
  scene.add(panel.group);

  const entry = { ...panel, data: boardData };
  interactiveBoards.push(panel.imgMesh, panel.textMesh);
  activeBoardObjects.push(entry);
  boardEntryByMesh.set(panel.imgMesh, entry);
  boardEntryByMesh.set(panel.textMesh, entry);
}

function disposeBoardObject(entry) {
  [entry.imgMesh.material, entry.textMesh.material, entry.edgeMat].forEach(m => {
    m.userData.disposed = true;
    if (m.map) m.map.dispose();
    m.dispose();
  });
}

// Hover: viền sáng hơn một chút khi tâm ngắm chạm bảng
function setHoveredBoard(entry) {
  if (hoveredBoard === entry) return;
  if (hoveredBoard) hoveredBoard.edgeMat.color.copy(hoveredBoard.baseColor);
  hoveredBoard = entry;
  if (entry) entry.edgeMat.color.copy(entry.baseColor).multiplyScalar(2.4);
}

function reloadAllBoards() {
  setHoveredBoard(null);
  activeBoardObjects.forEach(b => {
    scene.remove(b.group);
    disposeBoardObject(b);
  });
  activeBoardObjects.length = 0;
  interactiveBoards.length = 0;
  boardEntryByMesh.clear();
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
  // Đóng modal → khoá chuột lại ngay để tiếp tục tham quan (không cần bấm Start).
  // Nếu trình duyệt từ chối (vd. đóng bằng phím ESC) → sự kiện pointerlockerror sẽ hiện lại Start screen.
  startScreen.style.display = 'none';
  try {
    controls.lock();
  } catch (err) {
    startScreen.style.display = 'flex';
  }
}

document.addEventListener('pointerlockerror', () => {
  if (isLoggedIn && !isModalOpen && !controls.isLocked) {
    startScreen.style.display = 'flex';
  }
});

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
      setHoveredBoard(boardEntryByMesh.get(hits[0].object) || null);
    } else {
      crosshair.classList.remove('hovered');
      setHoveredBoard(null);
    }
  } else if (hoveredBoard && !isModalOpen) {
    setHoveredBoard(null);
  }

  // Hiệu ứng holographic nhẹ (vòng sảnh, motif các phòng)
  const t = clock.elapsedTime;
  for (let i = 0; i < fxUpdaters.length; i++) fxUpdaters[i](t, delta);

  renderer.render(scene, camera);
}
animate();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

