import * as THREE from 'three/webgpu'

/**
 * Loads a photo URL into a 16:9 CanvasTexture with flipY=false to match
 * the KTX2 UV orientation of the 3D showcase screens.
 */
export function loadPhotoTexture(src, width = 1024, height = 576, onLoad = null)
{
    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = height
    const ctx = canvas.getContext('2d')
    ctx.fillStyle = '#251c2c'
    ctx.fillRect(0, 0, width, height)

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.flipY = false
    tex.magFilter = THREE.LinearFilter
    tex.minFilter = THREE.LinearFilter
    tex.generateMipmaps = false

    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () =>
    {
        ctx.fillStyle = '#251c2c'
        ctx.fillRect(0, 0, width, height)

        // Draw blurred cover backdrop so portrait photos have warm framing
        const coverScale = Math.max(width / img.width, height / img.height)
        const cw = img.width * coverScale
        const ch = img.height * coverScale
        ctx.save()
        ctx.globalAlpha = 0.28
        ctx.filter = 'blur(18px)'
        ctx.drawImage(img, (width - cw) * 0.5, (height - ch) * 0.5, cw, ch)
        ctx.restore()

        // Draw crisp centered photo (contain fit)
        const containScale = Math.min(width / img.width, height / img.height)
        const dw = img.width * containScale
        const dh = img.height * containScale
        ctx.drawImage(img, (width - dw) * 0.5, (height - dh) * 0.5, dw, dh)

        tex.needsUpdate = true
        if(onLoad) onLoad(tex)
    }
    img.onerror = () =>
    {
        if(onLoad) onLoad(tex)
    }
    img.src = src

    return tex
}
