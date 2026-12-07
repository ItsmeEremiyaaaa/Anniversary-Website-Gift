import memoriesManifest from './memoriesManifest.json' with { type: 'json' }

export const originalLetters = [
    {
        title: 'The little things',
        subtitle: 'Jeremiah F. Escubido & Nicole Vadlez',
        paragraphs: [
            'Mahal,',
            'Dili nako malimtan kadtong mga gagmay nga butang — mga random nga katawa sa gabii, mga late-night talks bisan kapoy na kaayo ta, ug ang imong pag-atiman bisan sa mga simpleng adlaw.',
            'Salamat kay bisan unsa ka-busy ang kalibutan, naa gihapon ta para sa usa’g usa.'
        ]
    },
    {
        title: 'Finding each other',
        subtitle: 'One Year Together',
        paragraphs: [
            'Bisan daghan tang agianan nga lahi-lahi sauna, nag-abot gihapon atong dalan. Sukad ato, mas gaan na atong matag adlaw.',
            'Thank you for choosing me, choosing us, every single day.'
        ]
    },
    {
        title: 'Your letter',
        subtitle: 'For Nicole Vadlez',
        paragraphs: [
    "I really want to celebrate with you, pero kabalo ko nga dili pa ta okay karon. Daghan lang gyud og nahitabo lately, and I haven’t been feeling well either. Bisag ing-ani ta karon, gusto gihapon ko moingon og thank you for all the effort, support, ug love nga gihatag nimo sa akoa. I don’t think I’ve said it enough, pero dako gyud kaayo na og meaning sa akoa.",
    "Sa atong mga panahong magkauban ta, narealize nako nga daghan pa diay kog makat-unan ug daghan pa diay kog rason nga malipay. I’m thankful for our plans, for the times we showed up for each other, and even for the ordinary days nga magkatawa lang ta sa mga gagmayng butang. Usahay, kana pa gani nga mga moments akong mahinumdoman. Simple ra kaayo, pero malipay gihapon ko basta mahuna-hunaan nako.",
    "Naay mga adlaw nga lisod gani pilion ang atong kaugalingon, pero somehow, we still found our way back to each other. Naay mga adlaw nga happy kaayo ta, ug naa pud toy mga adlaw nga murag mas maayo nga mohunong sa ta para makapahuway atong hunahuna. I treasure the times we chose each other, and I know I had a part in making some days harder than they needed to be.",
    "I’m sorry for hurting you and for the times nga nakulangan ko sa effort ug sa pagpakita sa akong love through my actions. I wish I had listened better and taken more time to understand how you felt. I’m still learning how to show up better, especially when things get hard. Gusto nako nga makita nimo sa akong mga buhat ang mga butang nga gisulti nako nimo.",
    "Nakahinumdom ko sa imong giingon about loving yourself so you can love someone else better. Mao gyud na ang usa sa pinakaimportanteng butang nga nakat-unan nako gikan nimo. I’m still figuring out what that means for me, pero gusto nako makat-on nga atimanon akong kaugalingon and take responsibility for how I treat the people I love.",
    "Naghimo pud ko og website para sa atoa. Inspired siya sa usa ka website nga akong nakita, ug naa pa gyud siya sa development. Dili pa siya perfect karon, pero gusto nako nga matag higayon nga magkauban ta ug makabuhat ta og bag-ong memories, padayon pud nako siyang i-develop ug pun-an hangtod maanindot siya. Hinay-hinay, gusto nako nga mahimo siyang usa ka lugar nga atong balikan para mahinumdoman ang mga higayon nga atong na-share.",
    "I hope nga someday, mapasaylo ko nimo sa akong mga sayop ug kakulangan. I know you might need time, and I’ll respect that. Gusto lang gyud nako nga mahibaw-an nimo nga grateful kaayo ko sa imong love, sa imong effort, ug sa tanang kalipay nga atong na-share. Salamat kaayo sa tanan. Love tika."
]
    }
]

export const anniversaryData = {
    heroTitle: '1 YEAR',
    pageTitle: '1 Year — For Us',

    projects: {
        eyebrow: 'Anvil Workshop',
        title: 'How We Built Our Relationship for 1 Year',
        lead: 'Every month from December 2025 to December 2026 that built our first year together — click any photo to view it closer, or fill in Aug–Dec.',
        timeline: [
            {
                id: 'dec-2025',
                monthKey: '2025-12',
                month: 'December 2025',
                date: 'Dec 11–29, 2025',
                src: 'assets/memories/dec-2025.jpg',
                photos: memoriesManifest['2025-12'] || [],
                caption: 'Where our December started — Christmas tree nights, holding hands, snacks, and video calls.'
            },
            {
                id: 'jan-2026',
                monthKey: '2026-01',
                month: 'January 2026',
                date: 'Jan 2–31, 2026',
                src: 'assets/memories/jan-2026.jpg',
                photos: memoriesManifest['2026-01'] || [],
                caption: 'Starting the year close — late night calls, sweet kisses, and selfies together.'
            },
            {
                id: 'feb-2026',
                monthKey: '2026-02',
                month: 'February 2026',
                date: 'Feb 1–28, 2026',
                src: 'assets/memories/feb-2026.jpg',
                photos: memoriesManifest['2026-02'] || [],
                caption: 'Valentine crochet flowers, Toblerone, grocery dates, and our favorite B&W Polaroids.'
            },
            {
                id: 'mar-2026',
                monthKey: '2026-03',
                month: 'March 2026',
                date: 'Mar 1–31, 2026',
                src: 'assets/memories/mar-2026.jpg',
                photos: memoriesManifest['2026-03'] || [],
                caption: 'Photobooth grids, ramen & halo-halo dates, BBQ dinners, and goofy collages.'
            },
            {
                id: 'apr-2026',
                monthKey: '2026-04',
                month: 'April 2026',
                date: 'Apr 1–17, 2026',
                src: 'assets/memories/apr-2026.jpg',
                photos: memoriesManifest['2026-04'] || [],
                caption: 'Study nights, peaceful company, chess matches, and music.'
            },
            {
                id: 'may-2026',
                monthKey: '2026-05',
                month: 'May 2026',
                date: 'May 9–28, 2026',
                src: 'assets/memories/may-2026.jpg',
                photos: memoriesManifest['2026-05'] || [],
                caption: 'Sizzling plates, portraits, and still falling for you every single day ♡'
            },
            {
                id: 'jun-2026',
                monthKey: '2026-06',
                month: 'June 2026',
                date: 'Jun 20–30, 2026',
                src: 'assets/memories/jun-2026.jpg',
                photos: memoriesManifest['2026-06'] || [],
                caption: 'Bookstore outings, cafe stops, plushies, and smiling together.'
            },
            {
                id: 'jul-2026',
                monthKey: '2026-07',
                month: 'July 2026',
                date: 'Jul 2–20, 2026',
                src: 'assets/memories/jul-2026.jpg',
                photos: memoriesManifest['2026-07'] || [],
                caption: 'Mall dates, flower crowns, photobooth strips, close-up selfies, and beach walks.'
            },
            {
                id: 'aug-2026',
                month: 'August 2026',
                date: 'Aug 2026',
                src: '',
                photos: [],
                caption: '[Add an August photo to continue the year →]'
            },
            {
                id: 'sep-2026',
                month: 'September 2026',
                date: 'Sep 2026',
                src: '',
                photos: [],
                caption: '[Add a September photo →]'
            },
            {
                id: 'oct-2026',
                month: 'October 2026',
                date: 'Oct 2026',
                src: '',
                photos: [],
                caption: '[Add an October photo →]'
            },
            {
                id: 'nov-2026',
                month: 'November 2026',
                date: 'Nov 2026',
                src: '',
                photos: [],
                caption: '[Add a November photo →]'
            },
            {
                id: 'dec-2026',
                month: 'December 2026',
                date: '1 Year Anniversary',
                src: '',
                photos: [],
                caption: '[Add our December 1st Anniversary photo to complete Dec–Dec!]'
            }
        ],
        items: [
            {
                heading: 'How we began',
                body: '[Add the story of how we met and our very first moments together.]'
            },
            {
                heading: 'What we built',
                body: '[Add the moments, late talks, small kindnesses, and challenges we overcame over these 12 months.]'
            },
            {
                heading: 'One year, together',
                body: '[Add what this first year means to us and everything we are excited for next.]'
            }
        ],
        letters: originalLetters
    },

    lab: {
        eyebrow: 'Cauldron & Favorites',
        photos: [
            { src: 'assets/cauldron/birthday-1.jpg', caption: 'Birthday memories' },
            { src: 'assets/cauldron/birthday-2.jpg', caption: 'Celebrating together' },
            { src: 'assets/cauldron/plush-1.jpg', caption: 'Our plush-toy outing' },
            { src: 'assets/cauldron/plush-2.jpg', caption: 'Little gifts and happy memories' },
            { src: 'assets/cauldron/together.jpg', caption: 'Together' },
            { src: 'assets/cauldron/flower-crowns.jpg', caption: 'Our flower crowns' }
        ],
        title: 'Our Favorite Times, Food & Moments',
        lead: 'Jeremiah & Nicole’s favorite meals, milestones, and everyday magic.',
        items: [
            {
                heading: 'Our favorite food',
                body: 'Hot bowls of sinigang, home-cooked comfort meals, and sharing food together.'
            },
            {
                heading: 'Our favorite times',
                body: 'Nicole in her flower crown, "Just the Way You Are", and every candid smile we keep.'
            },
            {
                heading: 'Our proudest moments',
                body: 'Celebrating our Leadership & Service Awards side by side — always cheering each other on.'
            }
        ]
    },

    heart: {
        eyebrow: 'The Heart Monument',
        title: 'Why I Love You',
        lead: 'A quiet corner built just for the two of us.',
        video: 'assets/heart-video.mp4',
        message: '[Add a heartfelt message here about what makes this first year unforgettable and why you love each other.]'
    },

    fountain: {
        eyebrow: 'Wishing Fountain',
        title: 'Best Wishes',
        lead: 'Everything we pray and wish for us — Jeremiah & Nicole — in year two and beyond.',
        photo: 'assets/memories/jul-2026.jpg',
        photoCaption: 'One of our favorite memories together ♡',
        wishes: 'May every wish here bloom for us — good health, endless love, strength, and shared blessings.',
        items: [
            { icon: '💚', heading: 'Good Health', body: 'Strong bodies, peaceful minds, and energy to enjoy every day together.' },
            { icon: '✨', heading: 'Blessing', body: 'Grace and quiet miracles in every step we take as a couple.' },
            { icon: '💖', heading: 'Love', body: 'A love that keeps growing deeper, gentler, and truer each year.' },
            { icon: '🔥', heading: 'Strength', body: 'Courage to face any challenge side by side without ever letting go.' },
            { icon: '🛡️', heading: 'Protection', body: 'Safety and guidance wherever we go, near or far.' },
            { icon: '🎓', heading: 'Academic Blessing', body: 'Wisdom, focus, and success in our studies and future goals.' },
            { icon: '🏡', heading: 'Family', body: 'Warmth, harmony, and blessings for both of our families.' },
            { icon: '🌟', heading: 'Wealth', body: 'Abundance, stability, and enough to share generously with others.' },
            { icon: '🤝', heading: 'Support', body: 'Always being each other’s safe space, cheerleader, and home.' },
            { icon: '📖', heading: 'Knowledge', body: 'Curiosity and clarity to keep learning and growing together.' },
            { icon: '🍲', heading: 'Food', body: 'Endless warm meals, sinigang nights, and happy cravings shared together.' }
        ]
    },

    foods: {
        eyebrow: 'Warm Bakery',
        title: 'Our Favorite Foods',
        lead: 'Every date has its flavors. Customize your favorite meals, cravings, and dessert memories here.',
        items: [
            {
                heading: 'Our favorite meal',
                body: '[Add our go-to comfort meal or favorite restaurant together.]'
            },
            {
                heading: 'Something sweet',
                body: '[Add our favorite dessert, coffee order, or midnight snack.]'
            },
            {
                heading: 'Our food memory',
                body: '[Add a favorite kitchen moment, picnic, or unforgettable dinner date.]'
            }
        ]
    },

    music: {
        eyebrow: 'Jukebox',
        title: 'Our Playlist',
        lead: 'Playing "seasons" by wave to earth — our anniversary song.',
        tracks: [
            {
                title: 'seasons — wave to earth',
                subtitle: 'Our Anniversary Song',
                src: 'assets/seasons-wave-to-earth.mp3'
            }
        ]
    }
}

export default anniversaryData
