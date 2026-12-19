// ==================== IMAGES ====================
    const IMAGES = {
      hero: 'assets/images/hero.jpg',
      elec: 'assets/images/elec.jpg',
      plumb: 'assets/images/plumb.jpg',
      ac: 'assets/images/ac.jpg',
      weld: 'assets/images/weld.jpg',
      mason: 'assets/images/mason.jpg',
      carpenter: 'assets/images/carpenter.jpg',
      roof: 'assets/images/roof.jpg',
      pest: 'assets/images/pest.jpg',
      tree: 'assets/images/tree.jpg',
      paint: 'assets/images/paint.jpg',
      tile: 'assets/images/tile.jpg',
      washer: 'assets/images/washer.jpg',
      tank: 'assets/images/tank.jpg'
    };

    // ==================== STATE MODEL ====================
    const DEFAULT_STATE = {
      mode: 'storefront',
      adminTab: 'dashboard',
      user: null,
      cart: [],
      selectedServiceId: null,
      selectedVariant: null,
      checkoutStep: 1,
      tradeCarouselPage: 0,
      showAllTopTrades: false,
      expandedServiceIds: {},
      selectedVariants: {},
      topTrades: [
        { cat: 'ช่างไฟฟ้า', sub: 'เดินสาย ตู้ไฟ ไฟรั่ว', icon: 'zap', bg: 'bg-amber-100', text: 'text-amber-600' },
        { cat: 'ช่างประปา', sub: 'ท่อรั่ว ปั๊มน้ำ สุขภัณฑ์', icon: 'droplets', bg: 'bg-sky-100', text: 'text-sky-600' },
        { cat: 'ช่างแอร์', sub: 'ล้างแอร์ เติมน้ำยา ติดตั้ง', icon: 'wind', bg: 'bg-indigo-100', text: 'text-indigo-600' },
        { cat: 'ช่างเชื่อม', sub: 'โครงเหล็ก ประตูรั้ว หลังคา', icon: 'flame', bg: 'bg-rose-100', text: 'text-rose-600' },
        { cat: 'ช่างปูน', sub: 'ก่อฉาบ เทพื้น ซ่อมรอยร้าว', icon: 'brick-wall', bg: 'bg-stone-200', text: 'text-stone-700' },
        { cat: 'ช่างไม้', sub: 'ประตูไม้ วงกบ บิ้วท์อิน', icon: 'hammer', bg: 'bg-orange-100', text: 'text-orange-700' },
        { cat: 'ช่างโครงหลังคา', sub: 'เมทัลชีท แก้หลังคารั่ว', icon: 'home', bg: 'bg-slate-200', text: 'text-slate-700' },
        { cat: 'พ่นปลวกกำจัดแมลง', sub: 'อัดน้ำยา วางเหยื่อ ไร้กลิ่น', icon: 'bug', bg: 'bg-lime-100', text: 'text-lime-700' },
        { cat: 'งานตัดต้นไม้', sub: 'ตัดแต่งกิ่ง โค่นต้น ขนทิ้ง', icon: 'trees', bg: 'bg-emerald-100', text: 'text-emerald-700' },
        { cat: 'ช่างทาสี', sub: 'ทาสีภายใน ภายนอก กันชื้น', icon: 'paintbrush', bg: 'bg-purple-100', text: 'text-purple-700' },
        { cat: 'ช่างปูกระเบื้อง', sub: 'ปูพื้น ผนัง แกรนิตโต้ ยาแนว', icon: 'grid-2x2', bg: 'bg-cyan-100', text: 'text-cyan-700' },
        { cat: 'ล้างเครื่องซักผ้า', sub: 'ถอดถังซัก ฆ่าเชื้อ ฝาบน-หน้า', icon: 'sparkles', bg: 'bg-blue-100', text: 'text-blue-700' },
        { cat: 'ล้างถังเก็บน้ำ', sub: 'ดูดตะกอน ล้างแท็งก์น้ำสะอาด', icon: 'waves', bg: 'bg-teal-100', text: 'text-teal-700' }
      ],
      paymentMethod: 'PromptPay QR',
      navItems: [
        { id: 'nav1', label: 'หน้าแรก', target: 'sec-hero' },
        { id: 'nav2', label: 'บริการช่าง', target: 'sec-catalog' },
        { id: 'nav3', label: 'บทความดูแลบ้าน', target: 'sec-blog' },
        { id: 'nav4', label: 'โปรไฟล์สมาชิก', target: 'sec-member' },
        { id: 'nav5', label: 'ติดต่อเรา', target: 'sec-contact' }
      ],
      siteSettings: {
        siteName: 'รวมช่างนครพนม',
        siteSubtitle: 'ครบ 13 สายงานช่างมืออาชีพ',
        logoUrl: '',
        phone: '042-511-889',
        phoneHours: 'ทุกวัน 07:00 - 22:00 น.',
        lineId: '@nkpchang',
        lineNote: 'ตอบไวตลอด 24 ชม.',
        facebookName: 'รวมช่างนครพนม',
        contactEyebrow: 'สอบถามประเมินราคาฟรี',
        contactHeading: 'ติดต่อทีมงานรวมช่างนครพนม',
        contactDesc: 'ต้องการเหมางานระบบไฟฟ้า ประปา ติดตั้งแอร์ หรือสั่งทำโครงสร้างเหล็กเชื่อมในเขต จ.นครพนม ส่งรายละเอียดให้ทีมงานติดต่อกลับภายใน 15 นาที',
        footerText: '© 2026 รวมช่างนครพนม (Nakhon Phanom ChangHub) — ศูนย์รวมช่างมืออาชีพกว่า 13 สายงาน จ.นครพนม'
      },
      hero: {
        enabled: true,
        title: 'รวมช่างนครพนม มืออาชีพกว่า 13 สายงาน (เด่น 4 สายงานหลัก: ไฟฟ้า ประปา แอร์ เชื่อม)',
        subtitle: 'ให้บริการทั่วทุกอำเภอใน จ.นครพนม ครบ 17 บริการมาตรฐาน เรียกไวใน 60 นาที ราคาโปร่งใส จองคิวออนไลน์ได้ทันที',
        ctaText: 'จองช่างด่วนเลย',
        ctaTarget: 'sec-catalog',
        startDate: '2026-12-01',
        endDate: '2026-12-31',
        badgeText: 'รับประกันงานซ่อมทั่วไปสูงสุด 90 วัน และงานติดตั้งบางประเภทตามเงื่อนไข • ช่างผ่านการตรวจสอบประวัติ',
        image: 'assets/images/hero.jpg',
        statusText: 'ช่างสแตนด์บายในนครพนมวันนี้: 18 ทีมทั่วจังหวัด',
        promoText: 'โปรลด 15% ล้างแอร์',
        stat1Value: '120+',
        stat1Label: 'ช่างมืออาชีพใน จ.นครพนม',
        stat2Value: '4.9/5',
        stat2Label: 'คะแนนรีวิวจากลูกค้าจริง',
        stat3Value: '100%',
        stat3Label: 'ออกใบเสร็จ/รับประกันตามเงื่อนไข'
      },
      services: [
        {
          id: 'svc1',
          name: 'ตรวจเช็กและเดินสายไฟ / เปลี่ยนตู้คอนซูมเมอร์',
          category: 'ช่างไฟฟ้า',
          price: 1500,
          promoPrice: 1190,
          stock: 8,
          variants: ['1 เฟส (บ้านพักอาศัย)', '3 เฟส (อาคารพาณิชย์)'],
          image: IMAGES.elec,
          desc: 'ตรวจหาจุดไฟรั่ว เปลี่ยนเบรกเกอร์กันดูด RCBO และจัดระเบียบสายไฟในตู้คอนซูมเมอร์ตามมาตรฐาน วสท.'
        },
        {
          id: 'svc2',
          name: 'ติดตั้งโคมไฟ สวิตช์ และปลั๊กไฟพร้อมสายดิน',
          category: 'ช่างไฟฟ้า',
          price: 850,
          promoPrice: null,
          stock: 12,
          variants: ['1-3 จุด', '4-8 จุด'],
          image: IMAGES.elec,
          desc: 'เดินสายไฟ VAF/THW พร้อมท่อร้อยสายเรียบร้อย ทดสอบกราวด์ทุกจุดก่อนส่งมอบงาน'
        },
        {
          id: 'svc3',
          name: 'ซ่อมท่อประปารั่วซึม & ติดตั้งปั๊มน้ำอัตโนมัติ',
          category: 'ช่างประปา',
          price: 1200,
          promoPrice: 950,
          stock: 6,
          variants: ['ท่อ PVC / PPR', 'ติดตั้งปั๊มน้ำ + ถังสำรอง'],
          image: IMAGES.plumb,
          desc: 'แก้ปัญหาน้ำรั่วซึมใต้พื้น ผนัง หรือติดตั้งปั๊มน้ำแรงดันคงที่พร้อมเดินท่อบายพาส'
        },
        {
          id: 'svc4',
          name: 'ล้างท่อตัน ชักโครกตัน และเปลี่ยนสุขภัณฑ์',
          category: 'ช่างประปา',
          price: 900,
          promoPrice: null,
          stock: 10,
          variants: ['งูเหล็กไฟฟ้า', 'เปลี่ยนชุดสุขภัณฑ์ใหม่'],
          image: IMAGES.plumb,
          desc: 'ทะลวงท่ออุดตันด้วยเครื่องมือเฉพาะทาง ไม่ทำลายโครงสร้างท่อ พร้อมตรวจเช็กการรั่วซึม'
        },
        {
          id: 'svc5',
          name: 'ล้างแอร์ติดผนัง ฆ่าเชื้อ + ตรวจเช็กน้ำยา',
          category: 'ช่างแอร์',
          price: 750,
          promoPrice: 590,
          stock: 15,
          variants: ['9,000 - 12,000 BTU', '18,000 - 24,000 BTU'],
          image: IMAGES.ac,
          desc: 'ล้างคอยล์เย็น คอยล์ร้อน ฉีดน้ำยาฆ่าเชื้อราและแบคทีเรีย พร้อมผ้าใบคลุมกันน้ำเลอะ 100%'
        },
        {
          id: 'svc6',
          name: 'ติดตั้งแอร์ใหม่ / ย้ายจุดติดตั้งแอร์',
          category: 'ช่างแอร์',
          price: 2900,
          promoPrice: 2500,
          stock: 5,
          variants: ['ระบบ Inverter', 'ระบบ Fixed Speed'],
          image: IMAGES.ac,
          desc: 'ติดตั้งพร้อมแวคคั่มระบบสุญญากาศ เดินท่อทองแดงหุ้มฉนวนเรียบร้อย รับประกันงานติดตั้ง 1 ปี'
        },
        {
          id: 'svc7',
          name: 'เชื่อมประตูรั้วเหล็ก / ซ่อมบานพับและล้อประตู',
          category: 'ช่างเชื่อม',
          price: 1800,
          promoPrice: 1490,
          stock: 4,
          variants: ['เชื่อมซ่อมจุดชำรุด', 'ทำบานประตูใหม่ (ต่อ ตร.ม.)'],
          image: IMAGES.weld,
          desc: 'งานเชื่อมเหล็กกล่อง สแตนเลส เก็บเจียรรอยเชื่อมเรียบเนียน พร้อมทาสีกันสนิมทับ 2 ชั้น'
        },
        {
          id: 'svc8',
          name: 'ทำโครงหลังคาโรงจอดรถ / กันสาดเหล็ก',
          category: 'ช่างเชื่อม',
          price: 4500,
          promoPrice: null,
          stock: 3,
          variants: ['เมทัลชีท PU โฟม', 'ไวนิล / โพลีคาร์บอเนต'],
          image: IMAGES.weld,
          desc: 'ออกแบบโครงสร้างแข็งแรง คำนวณระยะคานและเสาตามหลักวิศวกรรม ทนแดดทนฝน'
        },
        {
          id: 'svc9',
          name: 'ก่อ-ฉาบผนังปูน เทพื้นคอนกรีต & ซ่อมรอยแตกร้าว',
          category: 'ช่างปูน',
          price: 2200,
          promoPrice: 1850,
          stock: 6,
          variants: ['ซ่อมฉาบผนัง/แตกร้าว', 'เทพื้นปรับระดับ (ต่อ ตร.ม.)'],
          image: IMAGES.mason,
          desc: 'งานปูนฉาบเรียบ ก่ออิฐมวลเบา เทพื้นคอนกรีตเสริมเหล็ก และเก็บรอยร้าวกันซึมเรียบร้อย'
        },
        {
          id: 'svc10',
          name: 'ติดตั้ง-ซ่อมประตูไม้ วงกบ และงานบิ้วท์อินไม้',
          category: 'ช่างไม้',
          price: 1600,
          promoPrice: 1390,
          stock: 5,
          variants: ['ปรับแต่ง/ติดตั้งบานประตูไม้', 'ซ่อมเฟอร์นิเจอร์/งานบิ้วท์อิน'],
          image: IMAGES.carpenter,
          desc: 'ช่างไม้ฝีมือประณีต ติดตั้งบานประตู วงกบ บานพับ ล็อก และซ่อมแซมงานไม้ภายในบ้าน'
        },
        {
          id: 'svc11',
          name: 'ติดตั้งโครงหลังคาเมทัลชีท & ซ่อมแก้หลังคารั่ว',
          category: 'ช่างโครงหลังคา',
          price: 3800,
          promoPrice: 3290,
          stock: 4,
          variants: ['ซ่อมจุดรั่วซึม/เปลี่ยนแผ่น', 'ทำโครงหลังคาใหม่ทั้งชุด'],
          image: IMAGES.roof,
          desc: 'โครงหลังคาเหล็กกัลวาไนซ์/สำเร็จรูป มุงเมทัลชีท PU โฟมหรือกระเบื้องลอนคู่ พร้อมระบบกันซึม'
        },
        {
          id: 'svc12',
          name: 'บริการพ่นปลวกและกำจัดแมลงภายใน-รอบตัวบ้าน',
          category: 'พ่นปลวกกำจัดแมลง',
          price: 2500,
          promoPrice: 1990,
          stock: 7,
          variants: ['บ้านเดี่ยว/ทาวน์โฮม (1 ครั้ง)', 'แพ็กเกจรายปี 4 ครั้ง + วางเหยื่อ'],
          image: IMAGES.pest,
          desc: 'ใช้น้ำยาสูตรปลอดภัยไร้กลิ่นฉุน อัดน้ำยาลงดินและฉีดพ่นรอบบ้าน กำจัดปลวก มด แมลงสาบ'
        },
        {
          id: 'svc13',
          name: 'บริการตัดแต่งกิ่งไม้ใหญ่ & โค่นต้นไม้พร้อมขนทิ้ง',
          category: 'งานตัดต้นไม้',
          price: 1800,
          promoPrice: 1490,
          stock: 5,
          variants: ['ตัดแต่งกิ่งทรงพุ่ม', 'ตัดโค่นต้นใหญ่ + ขนกิ่งทิ้ง'],
          image: IMAGES.tree,
          desc: 'ทีมรุกขกรพร้อมอุปกรณ์เซฟตี้และรถขนย้าย ตัดแต่งกิ่งใกล้สายไฟหรือหลังคาอย่างปลอดภัย'
        },
        {
          id: 'svc14',
          name: 'บริการทาสีบ้านภายใน-ภายนอก พร้อมสีรองพื้น',
          category: 'ช่างทาสี',
          price: 2400,
          promoPrice: 1990,
          stock: 8,
          variants: ['ทาสีห้อง (1 ห้องนอน)', 'ทาสีภายนอก/ทั้งหลัง (ประเมินพื้นที่)'],
          image: IMAGES.paint,
          desc: 'ขัดผิว โป๊วรอยร้าว ทารองพื้นปูนเก่า-ใหม่ และทาสีจริงเกรดเช็ดล้างได้ 2 เที่ยว'
        },
        {
          id: 'svc15',
          name: 'บริการปูกระเบื้องพื้น-ผนัง แกรนิตโต้ & ยาแนวใหม่',
          category: 'ช่างปูกระเบื้อง',
          price: 2100,
          promoPrice: 1790,
          stock: 6,
          variants: ['ปูพื้น/ผนังห้องน้ำ', 'รื้อถอนและปูแกรนิตโต้ใหม่'],
          image: IMAGES.tile,
          desc: 'ปูกระเบื้องด้วยตัวปรับระดับ ร่องยาแนวสม่ำเสมอ ไม่เกิดโพรงใต้แผ่น พร้อมยาแนวกันเชื้อรา'
        },
        {
          id: 'svc16',
          name: 'บริการถอดล้างเครื่องซักผ้า ฆ่าเชื้อและล้างถังซัก',
          category: 'ล้างเครื่องซักผ้า',
          price: 950,
          promoPrice: 790,
          stock: 11,
          variants: ['เครื่องซักผ้าฝาบน', 'เครื่องซักผ้าฝาหน้า'],
          image: IMAGES.washer,
          desc: 'ถอดถังซักออกมาฉีดล้างคราบผงซักฟอกและเชื้อรา ตรวจเช็กสายน้ำทิ้งและทดสอบปั่นหมาด'
        },
        {
          id: 'svc17',
          name: 'บริการล้างถังเก็บน้ำบนดิน/ใต้ดิน & ฆ่าเชื้อตะกอน',
          category: 'ล้างถังเก็บน้ำ',
          price: 1100,
          promoPrice: 890,
          stock: 9,
          variants: ['ถังขนาดไม่เกิน 2,000 ลิตร', 'ถังขนาด 2,500 - 5,000 ลิตร'],
          image: IMAGES.tank,
          desc: 'ดูดตะกอน ขัดล้างคราบตะไคร่น้ำด้วยเครื่องฉีดน้ำแรงดันสูง ฆ่าเชื้อและตรวจเช็กลูกลอย'
        }
      ],
      articles: [
        {
          id: 'art1',
          title: 'วิธีเช็กเบื้องต้นก่อนเรียกช่างแอร์ เมื่อแอร์ไม่เย็นมีแต่ลม',
          category: 'ช่างแอร์',
          date: '2026-12-10',
          status: 'เผยแพร่แล้ว',
          image: IMAGES.ac,
          content: 'หากแอร์ที่บ้านมีอาการไม่เย็น มีแต่ลมอุ่น ให้ลองตรวจสอบ 3 จุดนี้ก่อน: 1) แผ่นกรองอากาศอุดตันหรือไม่ 2) รีโมตตั้งโหมด Cool หรือ Fan 3) คอมเพรสเซอร์ด้านนอกทำงานปกติหรือไม่ หากพบน้ำแข็งเกาะท่ออาจเกิดจากน้ำยารั่ว ควรเรียกช่างแอร์เข้าตรวจเช็กทันที'
        },
        {
          id: 'art2',
          title: '5 สัญญาณอันตรายของระบบไฟบ้าน ที่ต้องให้ช่างไฟฟ้าตรวจสอบด่วน',
          category: 'ช่างไฟฟ้า',
          date: '2026-12-11',
          status: 'เผยแพร่แล้ว',
          image: IMAGES.elec,
          content: 'กลิ่นไหม้บริเวณปลั๊กไฟ เบรกเกอร์ทริปบ่อย ไฟกระพริบเมื่อเปิดเครื่องใช้ไฟฟ้ากำลังสูง หรือผนังบริเวณสวิตช์มีความร้อน ล้วนเป็นสัญญาณของสายไฟเสื่อมสภาพหรือจุดต่อหลวม ไม่ควรฝืนใช้งานต่อ'
        },
        {
          id: 'art3',
          title: 'เลือกเหล็กและรอยเชื่อมแบบไหนให้ประตูรั้วบ้านทนสนิมนาน 10 ปี',
          category: 'ช่างเชื่อม',
          date: '2026-12-12',
          status: 'เผยแพร่แล้ว',
          image: IMAGES.weld,
          content: 'การเลือกใช้เหล็กกัลวาไนซ์ควบคู่กับการเชื่อมแบบ TIG/MIG และทาด้วยสีรองพื้นกันสนิมอีพ็อกซี่ตามรอยเชื่อมทุกจุด ช่วยยืดอายุการใช้งานของประตูรั้วและโครงหลังคาได้อย่างยาวนาน'
        }
      ],
      orders: [
        {
          id: 'ORD-1001',
          customer: 'คุณสมชาย ใจดี',
          address: '45/8 ถ.นิตโย ต.ในเมือง อ.เมืองนครพนม จ.นครพนม',
          items: 'ล้างแอร์ติดผนัง (9,000-12,000 BTU) x2',
          total: 1180,
          paymentMethod: 'QR PromptPay',
          slipRef: 'SLP-20261213-01',
          status: 'รอตรวจสอบสลิป',
          date: '2026-12-13 14:20'
        }
      ],
      inquiries: [
        {
          id: 'INQ-01',
          name: 'คุณนภาวรรณ สุขใจ',
          phone: '089-456-7890',
          trade: 'ช่างประปา',
          message: 'ต้องการเปลี่ยนปั๊มน้ำและเดินท่อลอยใหม่บ้าน 2 ชั้น แถว ม.นครพนม อ.เมืองนครพนม ขอทราบคิวว่างวันเสาร์ครับ',
          date: '2026-12-13 11:05',
          replied: false
        }
      ],
      members: [
        { id: 'M01', name: 'คุณสมชาย ใจดี', channel: 'Line', segment: 'ลูกค้าประจำ', ordersCount: 4, access: 'ปกติ' },
        { id: 'M02', name: 'คุณนภาวรรณ สุขใจ', channel: 'Google', segment: 'ลูกค้าใหม่', ordersCount: 1, access: 'ปกติ' },
        { id: 'M03', name: 'บจก. นครพนมโมเดิร์นโฮม', channel: 'Facebook', segment: 'VIP', ordersCount: 12, access: 'ปกติ' }
      ],
      seoPages: {
        home: {
          title: 'รวมช่างนครพนม (Nakhon Phanom ChangHub) | ศูนย์รวมช่างไฟฟ้า ช่างประปา ช่างแอร์ ช่างเชื่อม',
          slug: '/home',
          desc: 'เรียกช่างมืออาชีพ 4 สายงาน ไฟฟ้า ประปา แอร์ เชื่อม ราคาชัดเจน รับประกันงาน 90 วัน จองคิวออนไลน์ได้ 24 ชม.',
          kw: 'รวมช่าง, ช่างไฟฟ้า, ช่างประปา, ช่างแอร์, ช่างเชื่อม'
        },
        electric: {
          title: 'บริการช่างไฟฟ้ามืออาชีพ เดินสายไฟ ซ่อมไฟรั่ว ตู้คอนซูมเมอร์ | รวมช่างนครพนม',
          slug: '/services/electrician',
          desc: 'ช่างไฟฟ้ามาตรฐาน วสท. แก้ไขไฟดับ ไฟช็อต เปลี่ยนเบรกเกอร์กันดูด รวดเร็วปลอดภัย',
          kw: 'ช่างไฟฟ้า, เดินสายไฟ, ซ่อมไฟรั่ว, เปลี่ยนตู้ไฟ'
        },
        plumbing: {
          title: 'บริการช่างประปา ซ่อมท่อรั่ว ติดตั้งปั๊มน้ำ ล้างท่อตัน | รวมช่างนครพนม',
          slug: '/services/plumber',
          desc: 'แก้ท่อน้ำรั่ว ปั๊มน้ำไม่ตัด ท่อตัน ชักโครกตัน โดยช่างประปาผู้เชี่ยวชาญ',
          kw: 'ช่างประปา, ซ่อมท่อรั่ว, ติดตั้งปั๊มน้ำ, ท่อตัน'
        },
        ac: {
          title: 'บริการช่างแอร์ ล้างแอร์ เติมน้ำยา ติดตั้งแอร์ทุกยี่ห้อ | รวมช่างนครพนม',
          slug: '/services/air-conditioner',
          desc: 'ล้างแอร์สะอาดหมดจด ฆ่าเชื้อแบคทีเรีย เติมน้ำยา R32/R410a ราคาโปร่งใส',
          kw: 'ช่างแอร์, ล้างแอร์, ติดตั้งแอร์, เติมน้ำยาแอร์'
        },
        welding: {
          title: 'บริการช่างเชื่อม โครงเหล็ก ประตูรั้ว หลังคาโรงจอดรถ | รวมช่างนครพนม',
          slug: '/services/welder',
          desc: 'รับเชื่อมเหล็ก สแตนเลส ซ่อมประตูรั้ว ทำโครงหลังคากันสาด แข็งแรงได้มาตรฐาน',
          kw: 'ช่างเชื่อม, เชื่อมเหล็ก, ทำประตูรั้ว, โครงหลังคา'
        }
      },
      authAccounts: [
        {
          username: 'owner',
          displayName: 'เจ้าของระบบ (Owner)',
          role: 'owner',
          passwordHash: 'nkp_owner_2026_s1:a405efd99385697dc74fdda820b47e37a6e87a5ea7089eff77e5fadadef67a5f',
          updatedAt: '2026-12-19'
        },
        {
          username: 'admin',
          displayName: 'ผู้ดูแลระบบ (Admin)',
          role: 'admin',
          passwordHash: 'nkp_admin_2026_s2:77e110362b2eb9522f823dd7414aa4563cf2328227fe1adf78603784e7a939ab',
          updatedAt: '2026-12-19'
        }
      ],
      backups: [
        { id: 'BKP-01', time: '2026-12-13 03:00 น.', size: '14.2 MB', status: 'สำรองอัตโนมัติสำเร็จ' }
      ],
      activityLogs: [
        { time: '17:00 น.', actor: 'Admin', action: 'เปิดใช้งานระบบ SSL/TLS 1.3 และบีบอัดภาพ WebP อัตโนมัติ' }
      ]
    };

const STORAGE_KEY = 'nkp_chang_state_v1';

function cloneDefaultState() {
  return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return cloneDefaultState();
    const parsed = JSON.parse(raw);
    const base = cloneDefaultState();
    return Object.assign(base, parsed, {
      siteSettings: Object.assign(base.siteSettings, parsed.siteSettings || {}),
      hero: Object.assign(base.hero, parsed.hero || {}),
      seoPages: Object.assign(base.seoPages, parsed.seoPages || {})
    });
  } catch (e) {
    return cloneDefaultState();
  }
}

function saveState(nextState) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      siteSettings: nextState.siteSettings,
      navItems: nextState.navItems,
      hero: nextState.hero,
      services: nextState.services,
      articles: nextState.articles,
      orders: nextState.orders,
      inquiries: nextState.inquiries,
      members: nextState.members,
      seoPages: nextState.seoPages,
      backups: nextState.backups,
      activityLogs: nextState.activityLogs,
      authAccounts: nextState.authAccounts,
      user: nextState.user,
      cart: nextState.cart
    }));
    return { ok: true };
  } catch (e) {
    return { ok: false, error: 'พื้นที่จัดเก็บข้อมูลเต็ม กรุณาลดขนาดรูปภาพหรือใช้ลิงก์รูปภาพแทน' };
  }
}

function escapeHtml(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeImageUrl(url, fallback) {
  const s = String(url || '').trim();
  if (!s) return fallback || '';
  if (/^(https?:\/\/|data:image\/|assets\/)/i.test(s)) return s;
  return fallback || '';
}

let state = loadState();
