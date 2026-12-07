import anniversaryData from './anniversary.js'

const featuredFavorites = [
    {
        title: 'Favorite Food',
        url: 'Home-cooked sinigang & warm meals',
        image: 'assets/lab/favorite-food.jpg',
        imageMini: 'assets/lab/favorite-food.jpg'
    },
    {
        title: 'Flower Crown',
        url: 'Nicole • Just the Way You Are',
        image: 'assets/lab/flower-crown.jpg',
        imageMini: 'assets/lab/flower-crown.jpg'
    },
    {
        title: 'Proud Moments',
        url: 'Leadership & Service Awards',
        image: 'assets/lab/awards-moment.jpg',
        imageMini: 'assets/lab/awards-moment.jpg'
    },
    {
        title: 'Nov 11 Walk',
        url: 'Matching steps • Blue Hair',
        image: 'assets/lab/nov-11-shoes.jpg',
        imageMini: 'assets/lab/nov-11-shoes.jpg'
    },
    {
        title: 'Aug 11 Birthday',
        url: 'Happy Birthday Doy! • @val_nicolie',
        image: 'assets/lab/aug-11-birthday.jpg',
        imageMini: 'assets/lab/aug-11-birthday.jpg'
    },
    {
        title: 'Mabanog Falls',
        url: 'Darapuay • Waterfall adventure',
        image: 'assets/lab/mabanog-falls.jpg',
        imageMini: 'assets/lab/mabanog-falls.jpg'
    },
    {
        title: "Lang's Birthday",
        url: 'Happy Birthday Lang!! • From DoyDoy',
        image: 'assets/lab/nicole-birthday.jpg',
        imageMini: 'assets/lab/nicole-birthday.jpg'
    },
    {
        title: 'Mabanog Falls',
        url: 'Darapuay • Waterfall adventure',
        image: 'assets/lab/mabanog-falls.jpg',
        imageMini: 'assets/lab/mabanog-falls.jpg'
    },
    {
        title: "Lang's Birthday",
        url: 'Happy Birthday Lang!! • From DoyDoy',
        image: 'assets/lab/nicole-birthday.jpg',
        imageMini: 'assets/lab/nicole-birthday.jpg'
    }
]

const filled = anniversaryData.projects.timeline.filter((e) => e.src)
const monthlyFavorites = filled.map((entry, idx) =>
{
    const photo = entry.photos?.[Math.min(1, (entry.photos?.length || 1) - 1)]?.src || entry.src
    const labItem = anniversaryData.lab.items[idx % anniversaryData.lab.items.length]
    return {
        title: entry.month,
        url: `${labItem.heading} • ${entry.date}`,
        image: photo,
        imageMini: entry.src
    }
})

export default [...featuredFavorites, ...monthlyFavorites]
