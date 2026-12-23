/**
 * VocabMaster Grammar Studio — Structured Bottom-Up Curriculum (27 Lessons, 5 Layers)
 *
 * Pedagogical rule: ZERO FORWARD REFERENCES.
 * Lesson N only uses everyday Vietnamese and grammatical terms introduced in lessons 1 .. N-1.
 * Every lesson includes `forbiddenFutureTerms` checked automatically by test/verify.js.
 */
(function (global) {
  'use strict';

  const LAYER1_FORBIDDEN = [
    'chủ ngữ',
    'tân ngữ',
    'bổ ngữ',
    'vị ngữ',
    'mệnh đề',
    'trợ động từ',
    'động từ khuyết thiếu',
    'câu bị động',
    'bị động',
    'câu điều kiện',
    'mệnh đề quan hệ',
    'câu ghép',
    'câu phức',
    'câu đơn',
  ];

  const LAYER2_FORBIDDEN = [
    'trợ động từ',
    'động từ khuyết thiếu',
    'câu bị động',
    'bị động',
    'câu điều kiện',
    'mệnh đề quan hệ',
    'câu ghép',
    'câu phức',
    'câu đơn',
    'hiện tại hoàn thành',
    'quá khứ tiếp diễn',
  ];

  const LAYER3_FORBIDDEN = [
    'trợ động từ',
    'động từ khuyết thiếu',
    'câu bị động',
    'bị động',
    'câu điều kiện',
    'mệnh đề quan hệ',
  ];

  const LAYER4_FORBIDDEN = ['câu bị động', 'bị động', 'câu điều kiện', 'mệnh đề quan hệ'];

  const layers = [
    {
      id: 'layer-1',
      order: 1,
      title: 'Tầng 1: Các loại từ',
      shortTitle: '1. Loại từ',
      subtitle: 'Những viên gạch đơn lẻ — không cần biết ngữ pháp trước',
      icon: '🧱',
    },
    {
      id: 'layer-2',
      order: 2,
      title: 'Tầng 2: Vai trò trong câu',
      shortTitle: '2. Vai trò',
      subtitle: 'Xếp gạch thành khung — hiểu ai làm gì, cái gì nhận tác động',
      icon: '🧩',
    },
    {
      id: 'layer-3',
      order: 3,
      title: 'Tầng 3: Mẫu câu & Loại câu',
      shortTitle: '3. Loại câu',
      subtitle: 'Ghép thành câu hoàn chỉnh để nói, hỏi, phủ định, nối ý',
      icon: '🏗️',
    },
    {
      id: 'layer-4',
      order: 4,
      title: 'Tầng 4: Trợ động từ & Các thì',
      shortTitle: '4. Các thì',
      subtitle: 'Gắn mốc thời gian quá khứ, hiện tại, tương lai vào câu',
      icon: '⏰',
    },
    {
      id: 'layer-5',
      order: 5,
      title: 'Tầng 5: Mở rộng câu',
      shortTitle: '5. Mở rộng',
      subtitle: 'Số ít/nhiều, so sánh, bị động, điều kiện và cách nối câu mượt mà',
      icon: '✨',
    },
  ];

  const lessons = [
    // =========================================================================
    // TẦNG 1: CÁC LOẠI TỪ (9 BÀI)
    // =========================================================================
    {
      id: 'noun',
      order: 1,
      layerId: 'layer-1',
      title: 'Danh từ',
      englishTerm: 'Noun (n.)',
      badge: 'Khởi đầu',
      prerequisites: [],
      forbiddenFutureTerms: [
        ...LAYER1_FORBIDDEN,
        'đại từ',
        'động từ',
        'tính từ',
        'trạng từ',
        'mạo từ',
        'giới từ',
        'liên từ',
        'thán từ',
      ],
      oneLiner:
        'Danh từ là từ dùng để GỌI TÊN một người, con vật, đồ vật, nơi chốn hoặc một ý tưởng.',
      sections: [
        {
          heading: 'Dễ hiểu hơn: Mọi thứ có tên đều là danh từ',
          body: 'Hãy nhìn quanh bạn: cái gì bạn có thể chỉ tay vào và gọi tên, hoặc nghĩ trong đầu và gọi tên nó được, thì từ đó là danh từ.',
          points: [
            '<strong>Người:</strong> teacher (giáo viên), doctor (bác sĩ), mother (mẹ), Lan',
            '<strong>Con vật:</strong> dog (chó), cat (mèo), bird (chim)',
            '<strong>Đồ vật:</strong> book (sách), phone (điện thoại), table (bàn)',
            '<strong>Nơi chốn:</strong> school (trường học), Hanoi (Hà Nội), park (công viên)',
            '<strong>Ý tưởng / Cảm xúc (không cầm được):</strong> love (tình yêu), time (thời gian), music (âm nhạc)',
          ],
        },
        {
          heading: 'Mẹo nhận biết nhanh',
          points: [
            'Tên riêng (người, thành phố, ngày trong tuần) luôn viết hoa chữ đầu: <code>Vietnam</code>, <code>Monday</code>, <code>Tom</code>.',
            'Nhiều danh từ tiếng Anh hay kết thúc bằng: <code>-tion</code> (information), <code>-ment</code> (payment), <code>-ness</code> (happiness), <code>-er/-or</code> (teacher, actor).',
            'Nếu có thể thêm số đếm (1, 2, 3...) phía trước thì gần như chắc chắn đó là danh từ: <code>two books</code>, <code>three cats</code>.',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'My phone is on the table.', hi: 'phone, table', vi: 'Điện thoại của tôi ở trên bàn.', note: 'phone (đồ vật), table (đồ vật)' },
            { en: 'Lan lives in Hanoi.', hi: 'Lan, Hanoi', vi: 'Lan sống ở Hà Nội.', note: 'Lan (người), Hanoi (nơi chốn)' },
            { en: 'Music brings happiness.', hi: 'Music, happiness', vi: 'Âm nhạc mang lại hạnh phúc.', note: 'Cả hai đều là ý tưởng/cảm xúc không cầm nắm được.' },
          ],
        },
        {
          heading: 'Lỗi hay gặp',
          body: 'Nhiều bạn tưởng danh từ chỉ là thứ nhìn thấy được. Thực ra những thứ trừu tượng như <code>idea</code> (ý tưởng), <code>problem</code> (vấn đề), <code>luck</code> (may mắn) cũng đều là danh từ.',
        },
      ],
      quickCheck: [
        {
          q: 'Từ nào dưới đây là DANH TỪ?',
          options: ['happy (vui vẻ)', 'run (chạy)', 'school (trường học)', 'quickly (nhanh chóng)'],
          answer: 2,
          explain: 'school là tên gọi của một nơi chốn nên là danh từ.',
        },
        {
          q: 'Từ "love" (tình yêu) có phải danh từ không?',
          options: ['Có — vì nó là tên của một cảm xúc/ý tưởng', 'Không — vì không cầm nắm được'],
          answer: 0,
          explain: 'Danh từ bao gồm cả tên gọi của cảm xúc, ý tưởng và khái niệm.',
        },
      ],
    },

    {
      id: 'pronoun',
      order: 2,
      layerId: 'layer-1',
      title: 'Đại từ',
      englishTerm: 'Pronoun (pron.)',
      badge: 'Loại từ',
      prerequisites: ['noun'],
      forbiddenFutureTerms: [
        ...LAYER1_FORBIDDEN,
        'động từ',
        'tính từ',
        'trạng từ',
        'mạo từ',
        'giới từ',
        'liên từ',
        'thán từ',
      ],
      oneLiner:
        'Đại từ là từ ngắn dùng để THAY THẾ cho một danh từ, giúp câu nói đỡ lặp lại tên gọi.',
      sections: [
        {
          heading: 'Vì sao cần đại từ?',
          body: 'Thay vì nói: "Nam mệt. Nam đi ngủ. Nam ngủ sớm." — ta nói: "Nam mệt. <strong>Anh ấy</strong> đi ngủ. <strong>Anh ấy</strong> ngủ sớm." Từ "anh ấy" (<code>he</code>) chính là đại từ.',
        },
        {
          heading: 'Các nhóm đại từ thường gặp nhất',
          points: [
            '<strong>Chỉ người/vật (dạng đứng đầu):</strong> <code>I</code> (tôi), <code>you</code> (bạn/các bạn), <code>he</code> (anh ấy), <code>she</code> (cô ấy), <code>it</code> (nó), <code>we</code> (chúng tôi), <code>they</code> (họ/chúng).',
            '<strong>Chỉ người/vật (dạng đứng sau):</strong> <code>me</code>, <code>you</code>, <code>him</code>, <code>her</code>, <code>it</code>, <code>us</code>, <code>them</code>.',
            '<strong>Chỉ vật ở gần/xa:</strong> <code>this</code> (cái này), <code>that</code> (cái kia), <code>these</code> (những cái này), <code>those</code> (những cái kia).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Anna is kind. She helps me every day.', hi: 'She, me', vi: 'Anna tốt bụng. Cô ấy giúp tôi mỗi ngày.', note: 'She thay cho Anna.' },
            { en: 'I bought a new book. It is very interesting.', hi: 'I, It', vi: 'Tôi mua một quyển sách mới. Nó rất thú vị.', note: 'It thay cho a new book.' },
            { en: 'My friends are here. Call them now.', hi: 'them', vi: 'Bạn của tôi ở đây. Gọi họ ngay đi.', note: 'them thay cho My friends.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Trong câu "Minh likes coffee. He drinks it every morning.", từ "it" thay cho từ nào?',
          options: ['Minh', 'coffee', 'morning', 'likes'],
          answer: 1,
          explain: 'it dùng để thay cho danh từ chỉ vật "coffee" để khỏi lặp lại.',
        },
        {
          q: 'Nên dùng từ nào thay cho "my sister" (chị/em gái tôi) khi đứng đầu câu tiếp theo?',
          options: ['He', 'She', 'It', 'They'],
          answer: 1,
          explain: 'Chị/em gái là 1 người nữ nên dùng "She".',
        },
      ],
    },

    {
      id: 'verb',
      order: 3,
      layerId: 'layer-1',
      title: 'Động từ',
      englishTerm: 'Verb (v.)',
      badge: 'Loại từ',
      prerequisites: ['noun', 'pronoun'],
      forbiddenFutureTerms: [
        ...LAYER1_FORBIDDEN,
        'tính từ',
        'trạng từ',
        'mạo từ',
        'giới từ',
        'liên từ',
        'thán từ',
      ],
      oneLiner:
        'Động từ là từ chỉ HÀNH ĐỘNG (làm gì) hoặc TRẠNG THÁI (là, ở, cảm thấy thế nào).',
      sections: [
        {
          heading: 'Hai nhóm động từ chính cần biết ngay',
          points: [
            '<strong>Động từ hành động:</strong> diễn tả việc bạn làm được — <code>eat</code> (ăn), <code>sleep</code> (ngủ), <code>run</code> (chạy), <code>read</code> (đọc), <code>work</code> (làm việc).',
            '<strong>Động từ "be" (thì / là / ở):</strong> cực kỳ quan trọng trong tiếng Anh — gồm 3 dạng cơ bản <code>am</code> (đi với I), <code>is</code> (đi với he/she/it/1 người vật), <code>are</code> (đi với you/we/they/nhiều người vật).',
            '<strong>Động từ trạng thái khác:</strong> <code>know</code> (biết), <code>like</code> (thích), <code>need</code> (cần), <code>have</code> (có).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Birds fly in the sky.', hi: 'fly', vi: 'Chim bay trên bầu trời.', note: 'fly là hành động.' },
            { en: 'I am a student.', hi: 'am', vi: 'Tôi là học sinh.', note: 'am là động từ be đi với I.' },
            { en: 'She likes green tea.', hi: 'likes', vi: 'Cô ấy thích trà xanh.', note: 'likes là động từ chỉ sở thích/trạng thái.' },
          ],
        },
        {
          heading: 'Lỗi hay gặp',
          body: 'Người Việt hay quên động từ <code>be</code> khi dịch từ tiếng Việt. Trong tiếng Việt nói "Tôi đói", nhưng tiếng Anh bắt buộc phải có động từ: <code>I <strong>am</strong> hungry</code> (không nói "I hungry").',
        },
      ],
      quickCheck: [
        {
          q: 'Câu nào dưới đây dùng đúng động từ "be"?',
          options: ['She are a teacher.', 'I is tired.', 'They are happy.', 'He am at home.'],
          answer: 2,
          explain: 'They đi với "are". Đúng phải là: She is / I am / He is.',
        },
        {
          q: 'Từ nào là ĐỘNG TỪ chỉ hành động?',
          options: ['apple', 'write', 'they', 'water'],
          answer: 1,
          explain: 'write (viết) là hành động nên là động từ.',
        },
      ],
    },

    {
      id: 'adjective',
      order: 4,
      layerId: 'layer-1',
      title: 'Tính từ',
      englishTerm: 'Adjective (adj.)',
      badge: 'Loại từ',
      prerequisites: ['noun', 'verb'],
      forbiddenFutureTerms: [
        ...LAYER1_FORBIDDEN,
        'trạng từ',
        'mạo từ',
        'giới từ',
        'liên từ',
        'thán từ',
      ],
      oneLiner:
        'Tính từ là từ dùng để MÔ TẢ đặc điểm của một danh từ hoặc đại từ (đẹp, to, nóng, vui, mới...).',
      sections: [
        {
          heading: 'Vị trí dễ nhớ nhất của tính từ',
          points: [
            '<strong>Đứng TRƯỚC danh từ:</strong> <code>a <strong>big</strong> house</code> (một ngôi nhà to) — ngược với tiếng Việt "nhà to"!',
            '<strong>Đứng SAU động từ "be" (am/is/are):</strong> <code>The house is <strong>big</strong>.</code> (Ngôi nhà thì to.)',
          ],
        },
        {
          heading: 'Các nhóm tính từ hay dùng',
          points: [
            'Kích thước: <code>big</code> (to), <code>small</code> (nhỏ), <code>tall</code> (cao), <code>short</code> (thấp/ngắn)',
            'Màu sắc: <code>red</code>, <code>blue</code>, <code>black</code>, <code>white</code>',
            'Cảm xúc / Tính cách: <code>happy</code> (vui), <code>tired</code> (mệt), <code>kind</code> (tốt bụng), <code>busy</code> (bận)',
            'Đánh giá: <code>good</code> (tốt), <code>bad</code> (tệ), <code>easy</code> (dễ), <code>expensive</code> (đắt)',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'He drives a fast car.', hi: 'fast', vi: 'Anh ấy lái một chiếc xe nhanh.', note: 'fast đứng trước danh từ car.' },
            { en: 'The coffee is hot.', hi: 'hot', vi: 'Cà phê nóng.', note: 'hot đứng sau is để mô tả coffee.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Cụm từ nào sắp xếp đúng theo tiếng Anh?',
          options: ['a car red', 'a red car', 'car a red', 'red a car'],
          answer: 1,
          explain: 'Trong tiếng Anh, tính từ (red) đứng TRƯỚC danh từ (car).',
        },
      ],
    },

    {
      id: 'adverb',
      order: 5,
      layerId: 'layer-1',
      title: 'Trạng từ',
      englishTerm: 'Adverb (adv.)',
      badge: 'Loại từ',
      prerequisites: ['verb', 'adjective'],
      forbiddenFutureTerms: [
        ...LAYER1_FORBIDDEN,
        'mạo từ',
        'giới từ',
        'liên từ',
        'thán từ',
      ],
      oneLiner:
        'Trạng từ là từ làm rõ thêm cho ĐỘNG TỪ (làm như thế nào, khi nào, ở đâu) hoặc cho TÍNH TỪ (ở mức độ nào).',
      sections: [
        {
          heading: 'Phân biệt cực nhanh: Tính từ vs Trạng từ',
          points: [
            '<strong>Tính từ</strong> mô tả <em>người / vật (danh từ)</em>: <code>a <strong>slow</strong> walker</code> (một người đi bộ chậm).',
            '<strong>Trạng từ</strong> mô tả <em>hành động (động từ)</em>: <code>He walks <strong>slowly</strong>.</code> (Anh ấy đi bộ một cách chậm rãi.)',
          ],
        },
        {
          heading: 'Các loại trạng từ phổ biến',
          points: [
            '<strong>Chỉ cách thức</strong> (nhiều từ thêm <code>-ly</code> từ tính từ): <code>quickly</code> (nhanh), <code>carefully</code> (cẩn thận), <code>well</code> (tốt — ngoại lệ của good!).',
            '<strong>Chỉ mức độ</strong> (đứng trước tính từ hoặc trạng từ khác): <code>very</code> (rất), <code>really</code> (thực sự), <code>too</code> (quá).',
            '<strong>Chỉ tần suất:</strong> <code>always</code> (luôn luôn), <code>usually</code> (thường), <code>sometimes</code> (thỉnh thoảng), <code>never</code> (không bao giờ).',
            '<strong>Chỉ thời gian / nơi chốn:</strong> <code>today</code> (hôm nay), <code>now</code> (bây giờ), <code>here</code> (ở đây), <code>there</code> (ở kia).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'She speaks English clearly.', hi: 'clearly', vi: 'Cô ấy nói tiếng Anh rõ ràng.', note: 'clearly làm rõ cách thực hiện động từ speaks.' },
            { en: 'This movie is very good.', hi: 'very', vi: 'Bộ phim này rất hay.', note: 'very nhấn mạnh mức độ cho tính từ good.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn từ đúng để điền: "He drives very ___."',
          options: ['careful', 'carefully', 'care', 'car'],
          answer: 1,
          explain: 'Từ cần điền làm rõ hành động lái xe (drives) nên dùng trạng từ "carefully".',
        },
      ],
    },

    {
      id: 'determiner',
      order: 6,
      layerId: 'layer-1',
      title: 'Mạo từ & Từ hạn định',
      englishTerm: 'Article & Determiner',
      badge: 'Loại từ',
      prerequisites: ['noun', 'adjective'],
      forbiddenFutureTerms: [...LAYER1_FORBIDDEN, 'giới từ', 'liên từ', 'thán từ'],
      oneLiner:
        'Là những từ ngắn đứng TRƯỚC danh từ để cho biết ta đang nói đến cái nào, mấy cái, hay của ai.',
      sections: [
        {
          heading: '3 mạo từ gặp mỗi ngày: a / an / the',
          points: [
            '<code>a</code> = "một" (nói chung chung, chưa xác định), đứng trước âm phụ âm: <code>a dog</code>, <code>a book</code>.',
            '<code>an</code> = cũng là "một", dùng trước âm nguyên âm (u, e, o, a, i): <code>an apple</code>, <code>an hour</code> (chữ h câm!).',
            '<code>the</code> = "cái/người đó" (cả người nói và người nghe đều biết rõ đang nói cái nào): <code>the sun</code> (mặt trời — chỉ có 1), <code>the book on my desk</code>.',
          ],
        },
        {
          heading: 'Các từ hạn định hay gặp khác',
          points: [
            '<strong>Của ai:</strong> <code>my</code> (của tôi), <code>your</code> (của bạn), <code>his</code>, <code>her</code>, <code>our</code>, <code>their</code>.',
            '<strong>Số lượng:</strong> <code>some</code> (vài/một ít), <code>any</code> (bất kỳ/chút nào), <code>many</code> (nhiều), <code>much</code> (nhiều).',
            '<strong>Cái này/cái kia:</strong> <code>this</code>, <code>that</code>, <code>these</code>, <code>those</code>.',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'I saw a cat. The cat was black.', hi: 'a, The', vi: 'Tôi thấy một con mèo. Con mèo đó màu đen.', note: 'Lần 1 nói chung dùng "a"; lần 2 đã biết con nào dùng "The".' },
            { en: 'She eats an orange every day.', hi: 'an', vi: 'Cô ấy ăn một quả cam mỗi ngày.', note: 'orange bắt đầu bằng âm nguyên âm nên dùng "an".' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn mạo từ đúng: "I need ___ umbrella."',
          options: ['a', 'an', 'the không cần ngữ cảnh'],
          answer: 1,
          explain: 'umbrella bắt đầu bằng âm nguyên âm /ʌ/ nên dùng "an".',
        },
      ],
    },

    {
      id: 'preposition',
      order: 7,
      layerId: 'layer-1',
      title: 'Giới từ',
      englishTerm: 'Preposition (prep.)',
      badge: 'Loại từ',
      prerequisites: ['noun', 'pronoun', 'verb'],
      forbiddenFutureTerms: [...LAYER1_FORBIDDEN, 'liên từ', 'thán từ'],
      oneLiner:
        'Giới từ là từ ngắn đứng trước danh từ hoặc đại từ để chỉ VỊ TRÍ, THỜI GIAN hoặc HƯỚNG ĐI.',
      sections: [
        {
          heading: 'Bộ ba quan trọng nhất: in — on — at',
          points: [
            '<strong>IN</strong> (bên trong / khoảng thời gian lớn): <code>in the box</code>, <code>in Hanoi</code>, <code>in 2026</code>, <code>in the morning</code>.',
            '<strong>ON</strong> (trên bề mặt / ngày cụ thể): <code>on the table</code>, <code>on Monday</code>, <code>on July 5th</code>.',
            '<strong>AT</strong> (tại 1 điểm / giờ chính xác): <code>at the door</code>, <code>at home</code>, <code>at 7:00</code>.',
          ],
        },
        {
          heading: 'Một số giới từ thông dụng khác',
          points: [
            '<code>to</code> (đến), <code>from</code> (từ), <code>with</code> (với), <code>for</code> (cho), <code>about</code> (về), <code>under</code> (ở dưới), <code>between</code> (ở giữa hai thứ).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'The keys are on the desk.', hi: 'on', vi: 'Chìa khóa nằm trên bàn.', note: 'Chỉ vị trí trên bề mặt.' },
            { en: 'We meet at 8 a.m. on Monday.', hi: 'at, on', vi: 'Chúng ta gặp nhau lúc 8 giờ sáng thứ Hai.', note: 'at + giờ, on + thứ/ngày.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn giới từ đúng: "My birthday is ___ May."',
          options: ['at', 'on', 'in', 'to'],
          answer: 2,
          explain: 'Tháng là khoảng thời gian lớn nên dùng "in".',
        },
      ],
    },

    {
      id: 'conjunction',
      order: 8,
      layerId: 'layer-1',
      title: 'Liên từ',
      englishTerm: 'Conjunction (conj.)',
      badge: 'Loại từ',
      prerequisites: ['noun', 'verb', 'adjective'],
      forbiddenFutureTerms: [...LAYER1_FORBIDDEN, 'thán từ'],
      oneLiner:
        'Liên từ là "keo dán" dùng để nối hai từ hoặc hai ý lại với nhau cho tự nhiên.',
      sections: [
        {
          heading: 'Những từ nối bạn sẽ dùng suốt đời',
          points: [
            '<code>and</code> (và) — nối ý tương đồng: <code>tea and coffee</code>.',
            '<code>but</code> (nhưng) — nối ý trái ngược: <code>small but strong</code>.',
            '<code>or</code> (hoặc) — đưa ra lựa chọn: <code>red or blue</code>.',
            '<code>so</code> (nên / vì vậy) — chỉ kết quả: <code>It rained, so I stayed home.</code>',
            '<code>because</code> (bởi vì) — chỉ lý do: <code>I stayed home because it rained.</code>',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'I like apples and bananas.', hi: 'and', vi: 'Tôi thích táo và chuối.', note: 'Nối 2 danh từ.' },
            { en: 'She is tired, but she keeps working.', hi: 'but', vi: 'Cô ấy mệt nhưng vẫn tiếp tục làm việc.', note: 'Nối 2 ý tương phản.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Điền từ nối hợp lý: "I drank water ___ I was thirsty."',
          options: ['but', 'because', 'or', 'and'],
          answer: 1,
          explain: '"bởi vì tôi khát" là lý do nên dùng "because".',
        },
      ],
    },

    {
      id: 'interjection',
      order: 9,
      layerId: 'layer-1',
      title: 'Thán từ',
      englishTerm: 'Interjection',
      badge: 'Hoàn tất Tầng 1',
      prerequisites: [],
      forbiddenFutureTerms: LAYER1_FORBIDDEN,
      oneLiner:
        'Thán từ là tiếng cảm thán ngắn bật ra để thể hiện cảm xúc ngay lập tức (ngạc nhiên, vui, đau, gọi...).',
      sections: [
        {
          heading: 'Các thán từ tự nhiên trong giao tiếp',
          points: [
            '<code>Wow!</code> — Ồ! (ngạc nhiên, ấn tượng)',
            '<code>Oh!</code> — Ồ / À (chợt hiểu ra, bất ngờ)',
            '<code>Ouch!</code> — Ái! (đau)',
            '<code>Hey!</code> — Này! (gọi ai đó)',
            '<code>Oops!</code> — Ôi chết! (lỡ làm sai nhẹ)',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Wow! That view is amazing.', hi: 'Wow!', vi: 'Ồ! Cảnh đó đẹp tuyệt.', note: 'Thường đứng riêng với dấu chấm than.' },
            { en: 'Oops! I dropped my pen.', hi: 'Oops!', vi: 'Ôi! Tôi làm rơi bút rồi.', note: 'Thể hiện sự lỡ tay.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Thán từ nào hợp khi bạn vô tình dẫm phải đồ vật gây đau?',
          options: ['Wow!', 'Ouch!', 'Hey!', 'Great!'],
          answer: 1,
          explain: '"Ouch!" dùng khi bị đau.',
        },
      ],
    },

    // =========================================================================
    // TẦNG 2: VAI TRÒ TRONG CÂU (5 BÀI)
    // =========================================================================
    {
      id: 'subject',
      order: 10,
      layerId: 'layer-2',
      title: 'Chủ ngữ',
      englishTerm: 'Subject (S)',
      badge: 'Tầng 2',
      prerequisites: ['noun', 'pronoun', 'verb'],
      forbiddenFutureTerms: [
        ...LAYER2_FORBIDDEN,
        'tân ngữ',
        'bổ ngữ',
        'vị ngữ',
        'mệnh đề',
      ],
      oneLiner:
        'Chủ ngữ là NGƯỜI hoặc VẬT thực hiện hành động (hoặc là thứ đang được câu nói tới).',
      sections: [
        {
          heading: 'Cách tìm chủ ngữ trong 2 giây',
          body: 'Hãy hỏi: <strong>"Ai?"</strong> hoặc <strong>"Cái gì?"</strong> làm hành động trong câu. Câu trả lời chính là chủ ngữ (ký hiệu <code>S</code>).',
          points: [
            'Chủ ngữ thường là một <strong>danh từ</strong> hoặc <strong>đại từ</strong>.',
            'Trong câu bình thường của tiếng Anh, chủ ngữ hầu như luôn đứng ở đầu câu.',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'The dog runs fast.', hi: 'The dog', vi: 'Con chó chạy nhanh.', note: 'Ai chạy? -> The dog (chủ ngữ).' },
            { en: 'She works at a bank.', hi: 'She', vi: 'Cô ấy làm việc ở ngân hàng.', note: 'Ai làm việc? -> She (chủ ngữ).' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Trong câu "My brother plays football.", từ nào là CHỦ NGỮ?',
          options: ['plays', 'football', 'My brother'],
          answer: 2,
          explain: 'Ai chơi đá bóng? -> My brother là người thực hiện hành động nên là chủ ngữ.',
        },
      ],
    },

    {
      id: 'predicate',
      order: 11,
      layerId: 'layer-2',
      title: 'Vị ngữ & Động từ chính',
      englishTerm: 'Predicate',
      badge: 'Tầng 2',
      prerequisites: ['subject', 'verb'],
      forbiddenFutureTerms: [
        ...LAYER2_FORBIDDEN,
        'tân ngữ',
        'bổ ngữ',
        'mệnh đề',
      ],
      oneLiner:
        'Sau khi bỏ chủ ngữ ra, toàn bộ phần còn lại nói "chủ ngữ làm gì / như thế nào" gọi là vị ngữ.',
      sections: [
        {
          heading: 'Câu đơn giản luôn có 2 nửa',
          body: 'Mỗi câu hoàn chỉnh gồm <strong>Chủ ngữ</strong> (nói về ai/cái gì) + <strong>Vị ngữ</strong> (nói về hành động hoặc trạng thái của họ). Bên trong vị ngữ luôn có ít nhất một <strong>động từ chính</strong>.',
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Lan reads books at night.', hi: 'reads books at night', vi: 'Lan đọc sách vào buổi tối.', note: 'Chủ ngữ: Lan | Vị ngữ: reads books at night (động từ chính: reads).' },
            { en: 'The weather is sunny today.', hi: 'is sunny today', vi: 'Hôm nay trời nắng.', note: 'Chủ ngữ: The weather | Vị ngữ: is sunny today (động từ chính: is).' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Đâu là PHẦN VỊ NGỮ của câu "The children play in the park."?',
          options: ['The children', 'play in the park', 'in the park'],
          answer: 1,
          explain: 'Bỏ chủ ngữ "The children" ra, phần còn lại "play in the park" là vị ngữ.',
        },
      ],
    },

    {
      id: 'object',
      order: 12,
      layerId: 'layer-2',
      title: 'Tân ngữ',
      englishTerm: 'Object (O)',
      badge: 'Tầng 2',
      prerequisites: ['noun', 'pronoun', 'verb', 'subject'],
      forbiddenFutureTerms: [...LAYER2_FORBIDDEN, 'bổ ngữ', 'mệnh đề'],
      oneLiner:
        'Tân ngữ là người hoặc vật NHẬN hành động từ động từ (đứng ngay sau động từ hành động).',
      sections: [
        {
          heading: 'Bây giờ khái niệm "tân ngữ" trở nên cực dễ!',
          body: 'Khi bạn đã biết <strong>chủ ngữ</strong> (người làm) và <strong>động từ</strong> (hành động), hãy hỏi: <strong>"Làm lên AI?"</strong> hoặc <strong>"Làm CÁI GÌ?"</strong>. Câu trả lời là <strong>tân ngữ</strong> (ký hiệu <code>O</code>).',
          points: [
            'Tân ngữ cũng thường là <strong>danh từ</strong> hoặc <strong>đại từ</strong> (<code>me, him, her, us, them</code>).',
            'Không phải động từ nào cũng có tân ngữ. Ví dụ: <code>He sleeps.</code> (Anh ấy ngủ — không tác động lên thứ gì khác nên không có tân ngữ).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Tom kicks the ball.', hi: 'the ball', vi: 'Tom đá quả bóng.', note: 'Tom (S) làm -> kicks (V) -> tác động vào the ball (O).' },
            { en: 'I love her.', hi: 'her', vi: 'Tôi yêu cô ấy.', note: 'I (S) -> love (V) -> her (O). Chú ý dùng "her" chứ không dùng "she".' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Trong câu "She drinks water.", đâu là TÂN NGỮ?',
          options: ['She', 'drinks', 'water'],
          answer: 2,
          explain: 'Cô ấy uống CÁI GÌ? -> water là thứ nhận hành động uống nên là tân ngữ.',
        },
      ],
    },

    {
      id: 'complement',
      order: 13,
      layerId: 'layer-2',
      title: 'Bổ ngữ',
      englishTerm: 'Complement (C)',
      badge: 'Tầng 2',
      prerequisites: ['noun', 'adjective', 'verb', 'subject', 'object'],
      forbiddenFutureTerms: [...LAYER2_FORBIDDEN, 'mệnh đề'],
      oneLiner:
        'Bổ ngữ là phần đứng sau các động từ nối như be / feel / look / seem để MÔ TẢ hoặc GỌI TÊN LẠI chủ ngữ.',
      sections: [
        {
          heading: 'Phân biệt Bổ ngữ vs Tân ngữ trong 3 giây',
          points: [
            '<strong>Tân ngữ (O):</strong> khác với chủ ngữ — <code>Tom kicks the ball</code> (Tom ≠ quả bóng).',
            '<strong>Bổ ngữ (C):</strong> nói về CHÍNH chủ ngữ — <code>Tom is a doctor</code> (Tom = bác sĩ), <code>Tom feels happy</code> (trạng thái của Tom là vui).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'She is tired.', hi: 'tired', vi: 'Cô ấy mệt.', note: 'tired (tính từ) bổ nghĩa cho She -> là bổ ngữ.' },
            { en: 'My father became a manager.', hi: 'a manager', vi: 'Bố tôi trở thành quản lý.', note: 'a manager gọi tên lại chủ ngữ My father -> là bổ ngữ.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Trong câu "The soup smells delicious.", từ "delicious" là gì?',
          options: ['Chủ ngữ', 'Tân ngữ', 'Bổ ngữ'],
          answer: 2,
          explain: 'delicious mô tả chính chủ ngữ "The soup" sau động từ nối "smells" nên là bổ ngữ.',
        },
      ],
    },

    {
      id: 'phrase-vs-clause',
      order: 14,
      layerId: 'layer-2',
      title: 'Cụm từ vs Mệnh đề',
      englishTerm: 'Phrase vs Clause',
      badge: 'Hoàn tất Tầng 2',
      prerequisites: ['subject', 'verb', 'predicate'],
      forbiddenFutureTerms: LAYER2_FORBIDDEN,
      oneLiner:
        'Cụm từ là nhóm từ CHƯA CÓ đủ Chủ ngữ + Động từ; Mệnh đề là nhóm từ CÓ ĐỦ cả Chủ ngữ + Động từ.',
      sections: [
        {
          heading: 'So sánh trực quan',
          points: [
            '<strong>Cụm từ (Phrase):</strong> chỉ là một mảnh ghép — <code>in the morning</code> (vào buổi sáng), <code>a red car</code> (một chiếc xe đỏ), <code>very fast</code> (rất nhanh). Không biết ai làm gì!',
            '<strong>Mệnh đề (Clause):</strong> có đủ cặp <code>Chủ ngữ + Động từ</code> — <code>I wake up</code> (tôi thức dậy), <code>because it rains</code> (vì trời mưa).',
          ],
        },
        {
          heading: 'Tại sao cần biết điều này?',
          body: 'Vì khi bước sang Tầng 3 (Các loại câu), bạn sẽ nối các <strong>mệnh đề</strong> lại để tạo câu dài mà không bị sai cấu trúc!',
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'on the table', hi: 'on the table', vi: 'trên bàn', note: 'Cụm từ: thiếu chủ ngữ và động từ.' },
            { en: 'She smiles.', hi: 'She smiles', vi: 'Cô ấy mỉm cười.', note: 'Mệnh đề: đủ S (She) + V (smiles).' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Nhóm từ nào là MỆNH ĐỀ?',
          options: ['under the tree', 'the big blue house', 'he laughed', 'after lunch'],
          answer: 2,
          explain: '"he laughed" có đủ chủ ngữ (he) và động từ (laughed) nên là mệnh đề.',
        },
      ],
    },

    // =========================================================================
    // TẦNG 3: MẪU CÂU & LOẠI CÂU (3 BÀI)
    // =========================================================================
    {
      id: 'basic-patterns',
      order: 15,
      layerId: 'layer-3',
      title: '5 mẫu câu cơ bản',
      englishTerm: '5 Basic Sentence Patterns',
      badge: 'Tầng 3',
      prerequisites: ['subject', 'verb', 'object', 'complement'],
      forbiddenFutureTerms: LAYER3_FORBIDDEN,
      oneLiner:
        'Gần như mọi câu tiếng Anh bạn từng gặp đều được xếp từ 5 công thức đơn giản này.',
      sections: [
        {
          heading: '5 công thức xương sống (S = Chủ ngữ, V = Động từ, O = Tân ngữ, C = Bổ ngữ)',
          points: [
            '<strong>1. S + V:</strong> <code>Birds fly.</code> (Chim bay.) — chỉ cần người/vật + hành động.',
            '<strong>2. S + V + O:</strong> <code>She eats apples.</code> (Cô ấy ăn táo.) — hành động tác động lên vật.',
            '<strong>3. S + V + C:</strong> <code>He is kind.</code> (Anh ấy tốt bụng.) — mô tả chủ ngữ.',
            '<strong>4. S + V + O (người) + O (vật):</strong> <code>I gave him a book.</code> (Tôi đưa anh ấy một quyển sách.)',
            '<strong>5. S + V + O + C:</strong> <code>The news made me happy.</code> (Tin đó làm tôi vui.)',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'The baby sleeps.', hi: 'sleeps', vi: 'Em bé ngủ.', note: 'Mẫu 1: S + V.' },
            { en: 'We watched a movie.', hi: 'a movie', vi: 'Chúng tôi xem một bộ phim.', note: 'Mẫu 2: S + V + O.' },
            { en: 'Mom bought me a jacket.', hi: 'me a jacket', vi: 'Mẹ mua cho tôi một cái áo khoác.', note: 'Mẫu 4: S + V + O + O.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Câu "The room is clean." thuộc mẫu câu nào?',
          options: ['S + V', 'S + V + O', 'S + V + C', 'S + V + O + O'],
          answer: 2,
          explain: 'clean mô tả chủ ngữ "The room" sau "is" nên là mẫu S + V + C.',
        },
      ],
    },

    {
      id: 'sentence-purposes',
      order: 16,
      layerId: 'layer-3',
      title: '4 loại câu theo mục đích',
      englishTerm: 'Sentence Types by Purpose',
      badge: 'Tầng 3',
      prerequisites: ['basic-patterns', 'subject', 'verb'],
      forbiddenFutureTerms: LAYER3_FORBIDDEN,
      oneLiner:
        'Tùy bạn muốn báo tin, nói không, đặt câu hỏi hay ra lệnh, tiếng Anh chia thành 4 loại câu.',
      sections: [
        {
          heading: '4 mục đích nói chính',
          points: [
            '<strong>1. Câu khẳng định (Declarative):</strong> kể/báo một thông tin — <code>She lives here.</code>',
            '<strong>2. Câu phủ định (Negative):</strong> thêm <code>not</code> để nói "không" — <code>She is not tired.</code> / <code>She does not like tea.</code>',
            '<strong>3. Câu hỏi (Interrogative):</strong><br>• Câu hỏi Có/Không: đưa <code>is/are/do/does</code> lên trước chủ ngữ — <code>Are you ready?</code><br>• Câu hỏi lấy thông tin (Wh-): bắt đầu bằng <code>What, Who, Where, When, Why, How</code> — <code>Where do you live?</code>',
            '<strong>4. Câu mệnh lệnh / Cảm thán:</strong><br>• Mệnh lệnh (không cần nói "you"): <code>Open the door.</code> / <code>Don\'t run!</code><br>• Cảm thán: <code>What a nice day!</code>',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'Please sit down.', hi: 'sit down', vi: 'Vui lòng ngồi xuống.', note: 'Câu mệnh lệnh lịch sự.' },
            { en: 'What time is it?', hi: 'What time', vi: 'Mấy giờ rồi?', note: 'Câu hỏi Wh-.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Câu "Close the window, please." là loại câu gì?',
          options: ['Câu khẳng định', 'Câu hỏi', 'Câu mệnh lệnh', 'Câu cảm thán'],
          answer: 2,
          explain: 'Câu yêu cầu/nhờ ai đó làm gì bắt đầu bằng động từ là câu mệnh lệnh.',
        },
      ],
    },

    {
      id: 'sentence-structures',
      order: 17,
      layerId: 'layer-3',
      title: '3 loại câu theo cấu tạo',
      englishTerm: 'Simple, Compound & Complex',
      badge: 'Hoàn tất Tầng 3',
      prerequisites: ['phrase-vs-clause', 'conjunction'],
      forbiddenFutureTerms: LAYER3_FORBIDDEN,
      oneLiner:
        'Dựa vào số lượng mệnh đề bên trong, câu được chia làm: câu đơn (1), câu ghép (2 ý ngang hàng), câu phức (1 ý chính + 1 ý phụ).',
      sections: [
        {
          heading: 'Nhìn 1 lần là nhớ',
          points: [
            '<strong>Câu đơn (Simple):</strong> chỉ có <strong>1 mệnh đề</strong> đứng một mình — <code>I like coffee.</code>',
            '<strong>Câu ghép (Compound):</strong> 2 mệnh đề ngang hàng nối bằng <code>and, but, or, so</code> — <code>I like coffee, <strong>but</strong> she likes tea.</code>',
            '<strong>Câu phức (Complex):</strong> 1 mệnh đề chính + 1 mệnh đề phụ (mở đầu bằng <code>because, when, if, although...</code>) — <code>I stayed home <strong>because it rained</strong>.</code>',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'It was late, so we went home.', hi: 'so', vi: 'Trời đã muộn nên chúng tôi về nhà.', note: 'Câu ghép: 2 mệnh đề đều tự đứng riêng được.' },
            { en: 'When she arrived, we started eating.', hi: 'When she arrived', vi: 'Khi cô ấy đến, chúng tôi bắt đầu ăn.', note: 'Câu phức: "When she arrived" phải bám vào ý chính.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Câu "I was tired, so I slept early." là loại câu nào?',
          options: ['Câu đơn', 'Câu ghép', 'Câu phức'],
          answer: 1,
          explain: 'Hai mệnh đề độc lập nối với nhau bằng liên từ "so" tạo thành câu ghép.',
        },
      ],
    },

    // =========================================================================
    // TẦNG 4: TRỢ ĐỘNG TỪ & CÁC THÌ (5 BÀI)
    // =========================================================================
    {
      id: 'aux-and-modals',
      order: 18,
      layerId: 'layer-4',
      title: 'Trợ động từ & Động từ khuyết thiếu',
      englishTerm: 'Auxiliary & Modal Verbs',
      badge: 'Tầng 4',
      prerequisites: ['verb', 'sentence-purposes'],
      forbiddenFutureTerms: LAYER4_FORBIDDEN,
      oneLiner:
        'Trợ động từ là "động từ phụ" đứng giúp động từ chính để tạo câu phủ định, câu hỏi và chia mốc thời gian.',
      sections: [
        {
          heading: '3 trợ động từ nền tảng',
          points: [
            '<code>do / does / did</code>: giúp làm câu hỏi và câu phủ định cho động từ thường — <code><strong>Do</strong> you like it?</code> / <code>He <strong>didn\'t</strong> go.</code>',
            '<code>be (am/is/are/was/were)</code>: dùng để nói hành động đang diễn ra — <code>She <strong>is</strong> reading.</code>',
            '<code>have / has / had</code>: dùng cho hành động đã hoàn thành tới một mốc — <code>I <strong>have</strong> finished.</code>',
          ],
        },
        {
          heading: 'Động từ khuyết thiếu (Modal Verbs) — thêm sắc thái ý nghĩa',
          points: [
            'Luôn đi kèm <strong>động từ nguyên mẫu</strong> (không thêm s/ed/to):',
            '<code>can / could</code> (có thể), <code>will</code> (sẽ), <code>should</code> (nên), <code>must</code> (phải), <code>may / might</code> (có lẽ).',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'You should drink more water.', hi: 'should drink', vi: 'Bạn nên uống nhiều nước hơn.', note: 'should đi với động từ nguyên mẫu drink.' },
            { en: 'Does he live in Da Nang?', hi: 'Does', vi: 'Anh ấy có sống ở Đà Nẵng không?', note: 'Does giúp tạo câu hỏi.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Câu nào đúng sau động từ khuyết thiếu "can"?',
          options: ['She can swims.', 'She can to swim.', 'She can swim.'],
          answer: 2,
          explain: 'Sau can/should/must/will luôn dùng động từ nguyên mẫu không "s", không "to".',
        },
      ],
    },

    {
      id: 'present-tenses',
      order: 19,
      layerId: 'layer-4',
      title: 'Nhóm thì Hiện tại',
      englishTerm: 'Present Tenses',
      badge: 'Tầng 4',
      prerequisites: ['aux-and-modals', 'subject', 'verb'],
      forbiddenFutureTerms: LAYER4_FORBIDDEN,
      oneLiner:
        '3 thì hiện tại trả lời 3 câu hỏi khác nhau: Có hay xảy ra không? Đang xảy ra ngay lúc này không? Đã xong/từng trải chưa?',
      sections: [
        {
          heading: '1. Hiện tại đơn (Present Simple) — Thói quen & Sự thật',
          body: 'Công thức: <code>S + V(s/es)</code>. Với <code>he/she/it</code> thêm <code>-s/-es</code> vào động từ.',
          points: ['Dấu hiệu: <code>every day, always, usually, often</code>.', 'Vd: <code>She <strong>works</strong> at a hospital.</code>'],
        },
        {
          heading: '2. Hiện tại tiếp diễn (Present Continuous) — Đang xảy ra NGAY LÚC NÀY',
          body: 'Công thức: <code>S + am/is/are + V-ing</code>.',
          points: ['Dấu hiệu: <code>now, right now, at the moment, Look!</code>', 'Vd: <code>I <strong>am learning</strong> English now.</code>'],
        },
        {
          heading: '3. Hiện tại hoàn thành (Present Perfect) — Trải nghiệm / Liên quan tới hiện tại',
          body: 'Công thức: <code>S + have/has + V3 (phân từ 2)</code>.',
          points: ['Dấu hiệu: <code>ever, never, already, yet, since, for</code>.', 'Vd: <code>I <strong>have lived</strong> here for 3 years.</code> (tới giờ vẫn sống).'],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn câu đúng cho hành động đang xảy ra ngay lúc nói:',
          options: ['She cooks dinner now.', 'She is cooking dinner now.', 'She has cooked dinner now.'],
          answer: 1,
          explain: '"now" báo hiệu hành động đang diễn ra ngay lúc này -> hiện tại tiếp diễn.',
        },
      ],
    },

    {
      id: 'past-tenses',
      order: 20,
      layerId: 'layer-4',
      title: 'Nhóm thì Quá khứ',
      englishTerm: 'Past Tenses',
      badge: 'Tầng 4',
      prerequisites: ['aux-and-modals', 'present-tenses'],
      forbiddenFutureTerms: LAYER4_FORBIDDEN,
      oneLiner:
        'Dùng khi câu chuyện đã khép lại ở quá khứ: Quá khứ đơn kể việc đã xong; Quá khứ tiếp diễn kể việc đang dở tại 1 lúc đó.',
      sections: [
        {
          heading: '1. Quá khứ đơn (Past Simple) — Đã xảy ra & kết thúc rõ thời điểm',
          body: 'Công thức: <code>S + V-ed / V2</code>. Hỏi/phủ định dùng trợ động từ <code>did</code>.',
          points: ['Dấu hiệu: <code>yesterday, last week, 2 days ago, in 2020</code>.', 'Vd: <code>We <strong>visited</strong> Hue last summer.</code>'],
        },
        {
          heading: '2. Quá khứ tiếp diễn (Past Continuous) — Đang diễn ra tại một lúc trong quá khứ',
          body: 'Công thức: <code>S + was/were + V-ing</code>.',
          points: ['Hay đi cùng quá khứ đơn khi có 1 việc đang diễn ra thì việc khác xen vào.', 'Vd: <code>I <strong>was sleeping</strong> when you called.</code>'],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn dạng đúng: "She ___ me yesterday."',
          options: ['calls', 'called', 'is calling'],
          answer: 1,
          explain: '"yesterday" là mốc thời gian quá khứ đã kết thúc -> dùng quá khứ đơn "called".',
        },
      ],
    },

    {
      id: 'future-tenses',
      order: 21,
      layerId: 'layer-4',
      title: 'Nhóm thì Tương lai',
      englishTerm: 'Future Forms (will / be going to)',
      badge: 'Tầng 4',
      prerequisites: ['aux-and-modals', 'present-tenses'],
      forbiddenFutureTerms: LAYER4_FORBIDDEN,
      oneLiner:
        'Nói chuyện sắp tới: dùng "will" khi vừa quyết định/hứa; dùng "be going to" khi đã có kế hoạch từ trước.',
      sections: [
        {
          heading: 'So sánh 2 cách nói phổ biến nhất',
          points: [
            '<strong>will + V nguyên mẫu:</strong> quyết định ngay lúc nói, lời hứa, dự đoán không có bằng chứng rõ — <code>I\'ll help you!</code> (Tôi giúp bạn ngay đây!)',
            '<strong>am/is/are + going to + V nguyên mẫu:</strong> đã lên kế hoạch trước hoặc thấy dấu hiệu rõ ràng — <code>Look at those dark clouds! It <strong>is going to rain</strong>.</code>',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'I will call you tonight.', hi: 'will call', vi: 'Tối nay tôi sẽ gọi cho bạn.', note: 'Lời hứa/quyết định tự nhiên.' },
            { en: 'We are going to travel next month.', hi: 'are going to travel', vi: 'Tháng sau chúng tôi định đi du lịch.', note: 'Đã có kế hoạch từ trước.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Bạn thấy trời đầy mây đen sắp đổ mưa. Câu nào tự nhiên hơn?',
          options: ['It is going to rain.', 'It rained yesterday.', 'It rains every morning.'],
          answer: 0,
          explain: 'Có dấu hiệu nhìn thấy rõ ràng ngay trước mắt -> dùng "be going to".',
        },
      ],
    },

    {
      id: 'tense-comparison',
      order: 22,
      layerId: 'layer-4',
      title: 'So sánh các thì dễ nhầm',
      englishTerm: 'Tense Cheat Sheet',
      badge: 'Hoàn tất Tầng 4',
      prerequisites: ['present-tenses', 'past-tenses', 'future-tenses'],
      forbiddenFutureTerms: LAYER4_FORBIDDEN,
      oneLiner:
        'Chìa khóa chọn đúng thì chỉ nằm ở 2 cặp đối chiếu hay gặp nhất trong bài thi và giao tiếp.',
      sections: [
        {
          heading: 'Cặp 1: Hiện tại đơn vs Hiện tại tiếp diễn',
          points: [
            '<code>I <strong>drink</strong> coffee every morning.</code> — Thói quen lặp lại (Hiện tại đơn).',
            '<code>I <strong>am drinking</strong> coffee right now.</code> — Đang cầm cốc uống ngay lúc này (Hiện tại tiếp diễn).',
          ],
        },
        {
          heading: 'Cặp 2: Quá khứ đơn vs Hiện tại hoàn thành',
          points: [
            '<code>I <strong>lost</strong> my key yesterday.</code> — Nhấn mạnh thời điểm <em>hôm qua</em> đã xong (Quá khứ đơn).',
            '<code>I <strong>have lost</strong> my key.</code> — Không nói lúc nào, chỉ nhấn mạnh <em>bây giờ vẫn đang mất</em> (Hiện tại hoàn thành).',
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Câu nào nhấn mạnh kết quả hiện tại (không nêu rõ thời điểm quá khứ)?',
          options: ['I finished my homework at 9 p.m.', 'I have finished my homework.', 'I finish my homework every day.'],
          answer: 1,
          explain: 'Hiện tại hoàn thành (have finished) nhấn mạnh việc đã xong và kết quả hiện tại.',
        },
      ],
    },

    // =========================================================================
    // TẦNG 5: MỞ RỘNG CÂU (5 BÀI)
    // =========================================================================
    {
      id: 'countable-plural',
      order: 23,
      layerId: 'layer-5',
      title: 'Danh từ đếm được & Số ít/nhiều',
      englishTerm: 'Countable & Uncountable',
      badge: 'Tầng 5',
      prerequisites: ['noun', 'determiner'],
      forbiddenFutureTerms: [],
      oneLiner:
        'Danh từ đếm được có thể thêm số (1, 2, 3) và thêm -s/-es; danh từ không đếm được (chất lỏng, bột, khái niệm) thì KHÔNG.',
      sections: [
        {
          heading: 'Phân loại nhanh',
          points: [
            '<strong>Đếm được:</strong> <code>a book → two books</code>, <code>a box → boxes</code>. Dùng <code>many</code> (nhiều), <code>a few</code> (vài).',
            '<strong>Không đếm được:</strong> <code>water, rice, milk, money, advice, information</code> (không có "waters" hay "an advice"). Dùng <code>much</code> (nhiều), <code>a little</code> (một ít).',
            '<strong>Số nhiều bất quy tắc hay gặp:</strong> <code>man → men</code>, <code>woman → women</code>, <code>child → children</code>, <code>person → people</code>, <code>tooth → teeth</code>.',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'How many apples do you want?', hi: 'many apples', vi: 'Bạn muốn bao nhiêu quả táo?', note: 'apples đếm được -> dùng many.' },
            { en: 'I don\'t have much time.', hi: 'much time', vi: 'Tôi không có nhiều thời gian.', note: 'time không đếm được -> dùng much.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Cụm từ nào đúng ngữ pháp?',
          options: ['many water', 'much books', 'much money', 'an advice'],
          answer: 2,
          explain: 'money là danh từ không đếm được nên đi với "much".',
        },
      ],
    },

    {
      id: 'comparisons',
      order: 24,
      layerId: 'layer-5',
      title: 'So sánh bằng, hơn, nhất',
      englishTerm: 'Comparisons',
      badge: 'Tầng 5',
      prerequisites: ['adjective', 'adverb'],
      forbiddenFutureTerms: [],
      oneLiner:
        'Dùng tính từ hoặc trạng từ để đặt hai thứ cạnh nhau: bằng nhau (as...as), hơn (...er / more...), hoặc nhất (the ...est / the most...).',
      sections: [
        {
          heading: '3 công thức gọn nhẹ',
          points: [
            '<strong>So sánh bằng:</strong> <code>as + tính từ/trạng từ + as</code> — <code>Lan is <strong>as tall as</strong> Mai.</code>',
            '<strong>So sánh hơn:</strong><br>• Từ ngắn (1 âm tiết): thêm <code>-er + than</code> — <code>taller than</code>, <code>faster than</code>.<br>• Từ dài (2+ âm tiết): <code>more + từ + than</code> — <code>more expensive than</code>.',
            '<strong>So sánh nhất:</strong><br>• Từ ngắn: <code>the + từ-est</code> — <code>the tallest</code>.<br>• Từ dài: <code>the most + từ</code> — <code>the most interesting</code>.',
            '<strong>Bất quy tắc cần thuộc:</strong> <code>good → better → the best</code>; <code>bad → worse → the worst</code>.',
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn câu so sánh hơn đúng:',
          options: ['This car is more fast than mine.', 'This car is faster than mine.', 'This car is the fastest than mine.'],
          answer: 1,
          explain: 'fast là tính từ ngắn (1 âm tiết) nên thêm -er: faster than.',
        },
      ],
    },

    {
      id: 'passive-voice',
      order: 25,
      layerId: 'layer-5',
      title: 'Câu bị động',
      englishTerm: 'Passive Voice',
      badge: 'Tầng 5',
      prerequisites: ['subject', 'object', 'aux-and-modals', 'present-tenses', 'past-tenses'],
      forbiddenFutureTerms: [],
      oneLiner:
        'Khi muốn nhấn mạnh thứ BỊ/ĐƯỢC tác động hơn là ai làm, ta đưa tân ngữ lên đầu làm chủ ngữ theo công thức: be + V3.',
      sections: [
        {
          heading: 'Cách đổi từ Chủ động → Bị động',
          points: [
            'Chủ động: <code>Tom</code> (S) <code>broke</code> (V) <code>the window</code> (O). (Tom làm vỡ cửa sổ.)',
            'Bị động: <code>The window</code> <code><strong>was broken</strong></code> (by Tom). (Cửa sổ đã bị vỡ.)',
            'Dùng <code>be</code> chia theo đúng thì của câu gốc + động từ ở dạng <code>V3 (quá khứ phân từ)</code>.',
          ],
        },
        {
          heading: 'Khi nào dùng bị động?',
          body: 'Rất tự nhiên khi không biết ai làm, không quan trọng ai làm, hoặc muốn tập trung vào kết quả: <code>English <strong>is spoken</strong> worldwide.</code> (Tiếng Anh được nói trên toàn thế giới.)',
        },
      ],
      quickCheck: [
        {
          q: 'Chọn câu bị động đúng:',
          options: ['The cake made by Mom.', 'The cake was made by Mom.', 'The cake is make by Mom.'],
          answer: 1,
          explain: 'Câu bị động luôn có dạng "be + V3" -> was made.',
        },
      ],
    },

    {
      id: 'conditionals',
      order: 26,
      layerId: 'layer-5',
      title: 'Câu điều kiện (Loại 0, 1, 2)',
      englishTerm: 'Conditionals (If Clauses)',
      badge: 'Tầng 5',
      prerequisites: ['sentence-structures', 'present-tenses', 'past-tenses', 'future-tenses'],
      forbiddenFutureTerms: [],
      oneLiner:
        'Câu điều kiện là câu phức gồm 2 mệnh đề để nói "Nếu điều A xảy ra thì kết quả B sẽ thế nào".',
      sections: [
        {
          heading: '3 loại dùng nhiều nhất trong đời sống',
          points: [
            '<strong>Loại 0 (Sự thật luôn đúng):</strong> <code>If + hiện tại đơn, hiện tại đơn</code>.<br>Vd: <code>If you heat ice, it <strong>melts</strong>.</code> (Nếu đun đá, nó tan.)',
            '<strong>Loại 1 (Có thể xảy ra ở hiện tại/tương lai):</strong> <code>If + hiện tại đơn, will + V</code>.<br>Vd: <code>If it rains, I <strong>will stay</strong> home.</code>',
            '<strong>Loại 2 (Giả định trái thực tế hiện tại):</strong> <code>If + quá khứ đơn (be dùng were), would + V</code>.<br>Vd: <code>If I had a million dollars, I <strong>would travel</strong> the world.</code>',
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Hoàn thành câu điều kiện loại 1: "If you study hard, you ___ pass."',
          options: ['will', 'would', 'did'],
          answer: 0,
          explain: 'Điều kiện loại 1 dùng "will + động từ nguyên mẫu" ở mệnh đề kết quả.',
        },
      ],
    },

    {
      id: 'relative-clauses',
      order: 27,
      layerId: 'layer-5',
      title: 'Mệnh đề quan hệ cơ bản',
      englishTerm: 'Relative Clauses (who / which / that)',
      badge: 'Hoàn tất lộ trình 🎉',
      prerequisites: ['noun', 'phrase-vs-clause', 'sentence-structures'],
      forbiddenFutureTerms: [],
      oneLiner:
        'Là cách gắn thêm một mệnh đề ngay sau danh từ (bằng who / which / that) để giải thích rõ ta đang nói đến người hay vật nào.',
      sections: [
        {
          heading: '3 từ nối dễ nhớ nhất',
          points: [
            '<code>who</code> — chỉ <strong>người</strong>: <code>The woman <strong>who lives next door</strong> is a doctor.</code>',
            '<code>which</code> — chỉ <strong>vật / con vật</strong>: <code>The book <strong>which I bought</strong> is great.</code>',
            '<code>that</code> — dùng thay cho cả <code>who</code> hoặc <code>which</code> trong câu nói thông thường.',
          ],
        },
        {
          heading: 'Ví dụ minh họa',
          examples: [
            { en: 'I met a friend who works in IT.', hi: 'who works in IT', vi: 'Tôi gặp một người bạn làm trong ngành IT.', note: 'Làm rõ người bạn (a friend) đó là ai.' },
            { en: 'This is the phone that I want.', hi: 'that I want', vi: 'Đây là chiếc điện thoại mà tôi muốn.', note: 'Làm rõ chiếc điện thoại (the phone) đó.' },
          ],
        },
      ],
      quickCheck: [
        {
          q: 'Chọn từ nối đúng: "The boy ___ sits next to me is friendly."',
          options: ['which', 'who', 'where'],
          answer: 1,
          explain: '"The boy" là người nên dùng "who".',
        },
      ],
    },
  ];

  const glossary = [
    { term: 'Danh từ (Noun)', lessonId: 'noun', short: 'Tên gọi người, vật, nơi chốn, ý tưởng.' },
    { term: 'Đại từ (Pronoun)', lessonId: 'pronoun', short: 'Từ thay thế cho danh từ (I, she, it, them...).' },
    { term: 'Động từ (Verb)', lessonId: 'verb', short: 'Chỉ hành động hoặc trạng thái (be, eat, like...).' },
    { term: 'Tính từ (Adjective)', lessonId: 'adjective', short: 'Mô tả đặc điểm của danh từ (big, happy...).' },
    { term: 'Trạng từ (Adverb)', lessonId: 'adverb', short: 'Làm rõ động từ hoặc tính từ (quickly, very...).' },
    { term: 'Mạo từ / Từ hạn định', lessonId: 'determiner', short: 'a, an, the, my, some... đứng trước danh từ.' },
    { term: 'Giới từ (Preposition)', lessonId: 'preposition', short: 'in, on, at, to, with... chỉ vị trí/thời gian.' },
    { term: 'Liên từ (Conjunction)', lessonId: 'conjunction', short: 'and, but, or, so, because... dùng nối ý.' },
    { term: 'Thán từ (Interjection)', lessonId: 'interjection', short: 'Wow!, Oh!, Ouch! thể hiện cảm xúc.' },
    { term: 'Chủ ngữ (Subject - S)', lessonId: 'subject', short: 'Người/vật thực hiện hành động hoặc được nói tới.' },
    { term: 'Vị ngữ (Predicate)', lessonId: 'predicate', short: 'Phần còn lại của câu nói chủ ngữ làm gì/thế nào.' },
    { term: 'Tân ngữ (Object - O)', lessonId: 'object', short: 'Người/vật nhận tác động từ động từ.' },
    { term: 'Bổ ngữ (Complement - C)', lessonId: 'complement', short: 'Mô tả/gọi tên lại chủ ngữ sau be/feel/seem...' },
    { term: 'Cụm từ vs Mệnh đề', lessonId: 'phrase-vs-clause', short: 'Mệnh đề có đủ S + V; cụm từ thì chưa.' },
    { term: 'Câu đơn / ghép / phức', lessonId: 'sentence-structures', short: 'Phân loại câu theo số lượng và cách nối mệnh đề.' },
    { term: 'Trợ động từ', lessonId: 'aux-and-modals', short: 'do/does/did, be, have giúp chia thì, hỏi, phủ định.' },
    { term: 'Động từ khuyết thiếu', lessonId: 'aux-and-modals', short: 'can, could, will, should, must + V nguyên mẫu.' },
    { term: 'Câu bị động (Passive)', lessonId: 'passive-voice', short: 'Đưa thứ nhận hành động lên đầu: be + V3.' },
    { term: 'Câu điều kiện (If)', lessonId: 'conditionals', short: 'Cấu trúc "Nếu... thì..." (loại 0, 1, 2).' },
    { term: 'Mệnh đề quan hệ', lessonId: 'relative-clauses', short: 'Dùng who/which/that để làm rõ danh từ.' },
  ];

  global.GrammarData = { layers, lessons, glossary };
})(typeof window !== 'undefined' ? window : globalThis);
