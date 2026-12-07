import anniversaryData from './anniversary.js'

const milestones = new Set(['dec-2025', 'feb-2026', 'jul-2026'])

export default anniversaryData.projects.timeline
    .filter((entry) => entry.src)
    .map((entry) =>
    {
        const parts = entry.month.split(' ')
        const allImages = (entry.photos || []).map((p) => p.src).filter(Boolean)
        const images = allImages.length ? allImages : [entry.src]
        return {
            title: entry.month,
            titleSmall: [parts[0] || entry.month, parts[1] || ''],
            url: `${entry.date} • ${images.length} photos`,
            attributes: {
                role: ['Jeremiah F.', 'Escubido'],
                with: ['Nicole', 'Vadlez']
            },
            distinctions: milestones.has(entry.id) ? ['fwa'] : [],
            images
        }
    })
