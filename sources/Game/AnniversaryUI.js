import { Game } from './Game.js'
import anniversaryData from '../data/anniversary.js'

const STORAGE_PHOTO_KEY = 'anniversary_fountain_photo_dataurl'
const STORAGE_TIMELINE_KEY = 'anniversary_timeline_photos_v1'

function escapeHtml(text = '')
{
    return String(text)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
}

export class AnniversaryUI
{
    constructor()
    {
        this.game = Game.getInstance()
        this.modal = this.game.modals.items.get('anniversary')
        this.container = this.modal?.element.querySelector('.js-anniversary-body')
        this.audio = null
        this.isPlaying = false
        this.activeMemoryMonth = 'overview'

        try
        {
            this.savedPhoto = window.localStorage.getItem(STORAGE_PHOTO_KEY) || ''
            this.savedTimelinePhotos = JSON.parse(window.localStorage.getItem(STORAGE_TIMELINE_KEY) || '{}')
        }
        catch
        {
            this.savedPhoto = ''
            this.savedTimelinePhotos = {}
        }

        if(this.game.audio?.events)
        {
            this.game.audio.events.on('muteChange', (active) =>
            {
                if(this.audio)
                    this.audio.muted = !!active
            })
        }
    }

    ensureAudio()
    {
        if(!this.audio)
        {
            const track = anniversaryData.music.tracks[0]
            this.audio = new Audio(track.src)
            this.audio.loop = true
            this.audio.volume = 0.65
            this.audio.muted = !!this.game.audio?.mute?.active
        }
        return this.audio
    }

    toggleMusic(forcePlay = null)
    {
        const audio = this.ensureAudio()
        const shouldPlay = forcePlay !== null ? forcePlay : audio.paused

        if(shouldPlay)
        {
            if(this.game.audio?.mute?.active)
                this.game.audio.mute.deactivate()

            audio.muted = false
            audio.play().catch(() => {})
            this.isPlaying = true
        }
        else
        {
            audio.pause()
            this.isPlaying = false
        }

        const btn = this.container?.querySelector('.js-music-toggle')
        if(btn)
            btn.textContent = this.isPlaying ? 'Pause' : 'Play'
    }

    open(section)
    {
        if(!this.modal || !this.container)
            return

        this.modal.element.classList.toggle('is-video', section === 'heart')
        this.modal.element.classList.toggle('is-wishes', section === 'fountain')
        this.modal.element.classList.toggle('is-book', section === 'letters')

        if(section === 'projects')
            this.renderCards(anniversaryData.projects, true)
        else if(section === 'lab')
            this.renderCards(anniversaryData.lab, false)
        else if(section === 'heart')
            this.renderHeart()
        else if(section === 'fountain')
            this.renderFountain()
        else if(section === 'letters')
            this.renderLetters()
        else if(section === 'cookie')
            this.renderCards(anniversaryData.foods, false)
        else if(section === 'music')
        {
            this.renderMusic()
            this.toggleMusic(true)
        }

        this.game.modals.open('anniversary')
    }

    openLightbox(src, caption, items = null, index = 0)
    {
        const existing = document.querySelector('.js-anniversary-lightbox')
        if(existing)
            existing.remove()

        const list = items && items.length ? items : [{ src, caption }]
        let cur = Math.max(0, Math.min(index, list.length - 1))

        const overlay = document.createElement('div')
        overlay.className = 'anniversary-lightbox js-anniversary-lightbox'

        const render = () =>
        {
            const item = list[cur]
            overlay.innerHTML = `
                <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.caption || '')}">
                <div class="lightbox-caption">${escapeHtml(item.caption || '')} (${cur + 1} / ${list.length})</div>
                <div class="lightbox-nav">
                    ${list.length > 1 ? `<button type="button" class="js-lightbox-prev">← Prev</button>` : ''}
                    <button type="button" class="lightbox-close js-lightbox-close">Close</button>
                    ${list.length > 1 ? `<button type="button" class="js-lightbox-next">Next →</button>` : ''}
                </div>
            `
            overlay.querySelector('.js-lightbox-prev')?.addEventListener('click', (e) =>
            {
                e.stopPropagation()
                cur = (cur - 1 + list.length) % list.length
                render()
            })
            overlay.querySelector('.js-lightbox-next')?.addEventListener('click', (e) =>
            {
                e.stopPropagation()
                cur = (cur + 1) % list.length
                render()
            })
        }

        const onKey = (e) =>
        {
            if(!document.body.contains(overlay))
            {
                window.removeEventListener('keydown', onKey)
                return
            }
            if(e.key === 'ArrowLeft' && list.length > 1)
            {
                cur = (cur - 1 + list.length) % list.length
                render()
            }
            else if(e.key === 'ArrowRight' && list.length > 1)
            {
                cur = (cur + 1) % list.length
                render()
            }
            else if(e.key === 'Escape')
            {
                overlay.remove()
                window.removeEventListener('keydown', onKey)
            }
        }
        window.addEventListener('keydown', onKey)

        overlay.addEventListener('click', (e) =>
        {
            if(e.target === overlay || e.target.closest('.js-lightbox-close'))
            {
                overlay.remove()
                window.removeEventListener('keydown', onKey)
            }
        })

        render()
        document.body.appendChild(overlay)
    }

    renderCards(section, includeLetters)
    {
        let timelineHtml = ''
        let flatPhotos = []

        if(section.timeline)
        {
            const allPhotos = []
            for(const entry of section.timeline)
            {
                if(entry.photos?.length)
                {
                    for(const p of entry.photos)
                        allPhotos.push({ src: p.src, caption: `${entry.month} (${p.date})` })
                }
            }

            const filterButtons = [
                `<button type="button" class="anniversary-pill ${this.activeMemoryMonth === 'overview' ? 'is-active' : ''} js-month-pill" data-month="overview">Overview (13 mos)</button>`,
                `<button type="button" class="anniversary-pill ${this.activeMemoryMonth === 'all' ? 'is-active' : ''} js-month-pill" data-month="all">All (${allPhotos.length})</button>`,
                ...section.timeline
                    .filter((e) => e.photos?.length)
                    .map((e) => `<button type="button" class="anniversary-pill ${this.activeMemoryMonth === e.id ? 'is-active' : ''} js-month-pill" data-month="${escapeHtml(e.id)}">${escapeHtml(e.month.split(' ')[0])} (${e.photos.length})</button>`)
            ].join('')

            if(this.activeMemoryMonth === 'overview')
            {
                flatPhotos = section.timeline
                    .map((e) => ({
                        src: e.src || this.savedTimelinePhotos[e.id] || e.photos?.[0]?.src || '',
                        caption: `${e.month} (${e.date}) — ${e.caption}`
                    }))
                    .filter((x) => x.src)

                timelineHtml = `
                    <div class="anniversary-divider">Visual Timeline (${allPhotos.length} Photos · Dec 2025 – Dec 2026)</div>
                    <div class="anniversary-filter-bar">${filterButtons}</div>
                    <div class="anniversary-timeline-grid">
                        ${section.timeline.map((entry) => {
                            const activeSrc = entry.src || this.savedTimelinePhotos[entry.id] || entry.photos?.[0]?.src || ''
                            const count = entry.photos?.length || 0
                            const fullCaption = `${entry.month} (${entry.date}) — ${entry.caption}`
                            return `
                                <div class="anniversary-memory-card" data-memory-id="${escapeHtml(entry.id)}">
                                    <div class="memory-thumb">
                                        ${activeSrc
                                            ? `<img class="js-memory-img" src="${escapeHtml(activeSrc)}" data-caption="${escapeHtml(fullCaption)}" alt="${escapeHtml(entry.month)}">`
                                            : `<div class="memory-empty">No photo yet for ${escapeHtml(entry.month)}</div>`
                                        }
                                        <div class="memory-badge">${escapeHtml(entry.month)}</div>
                                    </div>
                                    <div class="memory-meta">
                                        <div class="memory-month">${escapeHtml(entry.date)}</div>
                                        <div class="memory-caption">${escapeHtml(entry.caption)}</div>
                                        ${count > 0 ? `<button type="button" class="memory-upload-btn js-open-month" data-month="${escapeHtml(entry.id)}">View all ${count} photos →</button>` : ''}
                                        ${!entry.src ? `
                                            <label class="memory-upload-btn">
                                                ${activeSrc ? 'Change photo' : 'Add photo'}
                                                <input type="file" accept="image/*" class="js-memory-upload" data-memory-id="${escapeHtml(entry.id)}" hidden>
                                            </label>
                                        ` : ''}
                                    </div>
                                </div>
                            `
                        }).join('')}
                    </div>
                `
            }
            else
            {
                if(this.activeMemoryMonth === 'all')
                {
                    flatPhotos = allPhotos
                }
                else
                {
                    const found = section.timeline.find((e) => e.id === this.activeMemoryMonth)
                    if(found?.photos?.length)
                        flatPhotos = found.photos.map((p) => ({ src: p.src, caption: `${found.month} (${p.date})` }))
                }

                timelineHtml = `
                    <div class="anniversary-divider">Photo Gallery (${flatPhotos.length} Photos)</div>
                    <div class="anniversary-filter-bar">${filterButtons}</div>
                    <div class="anniversary-photo-wall">
                        ${flatPhotos.map((p, idx) => `
                            <div class="anniversary-photo-tile js-wall-photo" data-idx="${idx}">
                                <img src="${escapeHtml(p.src)}" alt="${escapeHtml(p.caption)}" ${idx >= 12 ? 'loading="lazy"' : ''}>
                                <div class="tile-date">${escapeHtml(p.caption.replace(/^.*?\(/, '').replace(/\)$/, ''))}</div>
                            </div>
                        `).join('')}
                    </div>
                `
            }
        }

        const cardsHtml = section.items.map((item) => `
            <div class="anniversary-card">
                <h3>${escapeHtml(item.heading)}</h3>
                <p>${escapeHtml(item.body)}</p>
            </div>
        `).join('')

        const lettersHtml = includeLetters ? `
            <div class="anniversary-divider">Our Letters</div>
            <div class="anniversary-cards">
                ${section.letters.map((letter) => `
                    <div class="anniversary-letter">
                        <div class="letter-sub">${escapeHtml(letter.subtitle)}</div>
                        <h3>${escapeHtml(letter.title)}</h3>
                        ${letter.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
                    </div>
                `).join('')}
            </div>
        ` : ''

        this.container.innerHTML = `
            <div class="anniversary-eyebrow">${escapeHtml(section.eyebrow)}</div>
            <div class="anniversary-title">${escapeHtml(section.title)}</div>
            <p class="anniversary-lead">${escapeHtml(section.lead)}</p>
            ${timelineHtml}
            ${section.photos?.length ? `<div class="anniversary-photo-wall">${section.photos.map((photo, index) => `
                <button type="button" class="anniversary-photo-tile js-section-photo" data-index="${index}" aria-label="${escapeHtml(photo.caption)}">
                    <img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.caption)}" loading="lazy" style="object-fit:contain">
                    <div class="tile-date">${escapeHtml(photo.caption)}</div>
                </button>`).join('')}</div>` : ''}
            <div class="anniversary-cards">${cardsHtml}</div>
            ${lettersHtml}
        `

        this.container.querySelectorAll('.js-section-photo').forEach((button) =>
        {
            button.addEventListener('click', () =>
            {
                const index = Number(button.dataset.index)
                const photo = section.photos[index]
                this.openLightbox(photo.src, photo.caption, section.photos, index)
            })
        })

        this.container.querySelectorAll('.js-month-pill, .js-open-month').forEach((btn) =>
        {
            btn.addEventListener('click', () =>
            {
                this.activeMemoryMonth = btn.dataset.month || 'overview'
                this.renderCards(section, includeLetters)
                this.container.closest('.content')?.scrollTo({ top: 0, behavior: 'smooth' })
            })
        })

        this.container.querySelectorAll('.js-memory-img').forEach((img) =>
        {
            img.addEventListener('click', () =>
            {
                const idx = flatPhotos.findIndex((p) => img.src.endsWith(p.src) || p.src === img.getAttribute('src'))
                this.openLightbox(img.src, img.dataset.caption || '', flatPhotos, Math.max(0, idx))
            })
        })

        this.container.querySelectorAll('.js-wall-photo').forEach((tile) =>
        {
            tile.addEventListener('click', () =>
            {
                const idx = parseInt(tile.dataset.idx || '0', 10)
                const item = flatPhotos[idx]
                if(item)
                    this.openLightbox(item.src, item.caption, flatPhotos, idx)
            })
        })

        this.container.querySelectorAll('.js-memory-upload').forEach((input) =>
        {
            input.addEventListener('change', (event) =>
            {
                const file = event.target.files?.[0]
                const id = input.dataset.memoryId
                if(!file || !id) return
                const reader = new FileReader()
                reader.onload = () =>
                {
                    this.savedTimelinePhotos[id] = String(reader.result || '')
                    try { window.localStorage.setItem(STORAGE_TIMELINE_KEY, JSON.stringify(this.savedTimelinePhotos)) } catch {}
                    this.renderCards(section, includeLetters)
                }
                reader.readAsDataURL(file)
            })
        })
    }

    renderLetters()
    {
        let customLetter = ''
        try { customLetter = window.localStorage.getItem('anniversary_custom_letter_v1') || '' } catch {}

        const letters = [...(anniversaryData.projects.letters || [])]
        // Keep the original letter visible even if this browser has a saved draft.
        if(customLetter && customLetter !== letters[2]?.paragraphs.join('\n\n'))
            letters.push({ title: 'My saved letter', subtitle: 'Your saved draft', paragraphs: customLetter.split(/\n+/).filter(Boolean) })

        const lettersHtml = letters.map((l, i) => `
            <article class="book-page">
                <div class="book-page-num">Chapter ${i + 1}</div>
                <h3>${escapeHtml(l.title)}</h3>
                <div class="book-sub">${escapeHtml(l.subtitle)}</div>
                ${l.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
            </article>
        `).join('')

        this.container.innerHTML = `
            <div class="anniversary-eyebrow">Our Storybook</div>
            <div class="anniversary-title">Letters for Nicole</div>
            <div class="anniversary-book-spread">
                ${lettersHtml}
            </div>
            <div class="book-editor-wrap">
                <button type="button" class="anniversary-btn is-secondary js-edit-letter">Write / Edit My Letter</button>
                <div class="book-editor js-letter-editor" hidden>
                    <textarea class="js-letter-textarea" rows="4" placeholder="Write your personal letter here...">${escapeHtml(customLetter || letters[2]?.paragraphs.join('\n\n') || '')}</textarea>
                    <div class="anniversary-actions">
                        <button type="button" class="anniversary-btn js-save-letter">Save Letter</button>
                    </div>
                </div>
            </div>
        `

        const toggleBtn = this.container.querySelector('.js-edit-letter')
        const editor = this.container.querySelector('.js-letter-editor')
        const textarea = this.container.querySelector('.js-letter-textarea')
        const saveBtn = this.container.querySelector('.js-save-letter')
        toggleBtn?.addEventListener('click', () =>
        {
            if(editor) editor.hidden = !editor.hidden
        })
        saveBtn?.addEventListener('click', () =>
        {
            const text = textarea?.value.trim() || ''
            try { window.localStorage.setItem('anniversary_custom_letter_v1', text) } catch {}
            this.renderLetters()
        })
    }

    renderHeart()
    {
        const s = anniversaryData.heart
        this.container.innerHTML = `
            <div class="anniversary-video-frame">
                <video controls playsinline preload="metadata" src="${escapeHtml(s.video || 'assets/heart-video.mp4')}"></video>
            </div>
        `
    }

    renderFountain()
    {
        const s = anniversaryData.fountain
        const itemsHtml = (s.items || []).map((item) => `
            <div class="anniversary-wish-card">
                <div class="wish-icon">${escapeHtml(item.icon || '✨')}</div>
                <div class="wish-body">
                    <h3>${escapeHtml(item.heading)}</h3>
                    <p>${escapeHtml(item.body)}</p>
                </div>
            </div>
        `).join('')

        this.container.innerHTML = `
            <div class="anniversary-eyebrow">${escapeHtml(s.eyebrow)}</div>
            <div class="anniversary-title">${escapeHtml(s.title)}</div>
            <p class="anniversary-lead">${escapeHtml(s.lead)}</p>
            <div class="anniversary-wishes-grid js-wishes-row">
                ${itemsHtml}
            </div>
        `

        const row = this.container.querySelector('.js-wishes-row')
        if(row)
        {
            let isDown = false
            let startX = 0
            let scrollLeft = 0
            row.addEventListener('pointerdown', (e) =>
            {
                isDown = true
                row.classList.add('is-dragging')
                startX = e.clientX
                scrollLeft = row.scrollLeft
                row.setPointerCapture(e.pointerId)
            })
            row.addEventListener('pointermove', (e) =>
            {
                if(!isDown) return
                row.scrollLeft = scrollLeft - (e.clientX - startX)
            })
            const stop = () =>
            {
                isDown = false
                row.classList.remove('is-dragging')
            }
            row.addEventListener('pointerup', stop)
            row.addEventListener('pointercancel', stop)
            row.addEventListener('wheel', (e) =>
            {
                if(Math.abs(e.deltaY) > Math.abs(e.deltaX))
                {
                    e.preventDefault()
                    row.scrollLeft += e.deltaY
                }
            }, { passive: false })
        }
    }

    renderMusic()
    {
        const s = anniversaryData.music
        const track = s.tracks[0]
        const audio = this.ensureAudio()

        this.container.innerHTML = `
            <div class="anniversary-eyebrow">${escapeHtml(s.eyebrow)}</div>
            <div class="anniversary-title">${escapeHtml(s.title)}</div>
            <p class="anniversary-lead">${escapeHtml(s.lead)}</p>
            <div class="anniversary-player">
                <div class="track-title">${escapeHtml(track.title)}</div>
                <div class="track-sub">${escapeHtml(track.subtitle)}</div>
                <div class="player-controls">
                    <button type="button" class="anniversary-btn js-music-toggle">${audio.paused ? 'Play' : 'Pause'}</button>
                    <button type="button" class="anniversary-btn is-secondary js-music-restart">Restart</button>
                    <label class="volume-wrap">
                        Volume
                        <input type="range" min="0" max="1" step="0.05" value="${audio.volume}" class="js-music-volume">
                    </label>
                </div>
            </div>
        `

        this.container.querySelector('.js-music-toggle')?.addEventListener('click', () =>
        {
            this.toggleMusic()
        })

        this.container.querySelector('.js-music-restart')?.addEventListener('click', () =>
        {
            audio.currentTime = 0
            this.toggleMusic(true)
        })

        this.container.querySelector('.js-music-volume')?.addEventListener('input', (e) =>
        {
            audio.volume = parseFloat(e.target.value)
        })
    }
}
