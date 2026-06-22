import jsPDF from 'jspdf'
import 'svg2pdf.js'

// const ensureViewBox = (svgElement: SVGSVGElement) => {
//     if (!svgElement.hasAttribute('viewBox')) {
//         const width = svgElement.getAttribute('width') || '0'
//         const height = svgElement.getAttribute('height') || '0'
//         svgElement.setAttribute('viewBox', `0 0 ${width} ${height}`)
//     }
// }
//
// const scaleSVG = (svgElement: SVGSVGElement, scale: number) => {
//     const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
//     g.setAttribute('transform', `scale(${scale})`)
//     while (svgElement.firstChild) {
//         g.appendChild(svgElement.firstChild)
//     }
//     svgElement.appendChild(g)
// }
//
// const scaleFontSizes = (svgElement: SVGSVGElement, scale: number) => {
//     const textElements = svgElement.querySelectorAll('text')
//     textElements.forEach((textElement) => {
//         const fontSize = textElement.getAttribute('font-size')
//         if (fontSize) {
//             const newFontSize = 14
//             textElement.setAttribute('font-size', newFontSize.toString())
//         }
//     })
// }
const dataHeader = 'data:image/svg+xml;charset=utf-8'

const loadImage = async (url: string) => {
    const img = document.createElement('img')
    img.src = url
    return new Promise<HTMLImageElement>((resolve, reject) => {
        img.onload = () => resolve(img)
        img.onerror = reject
    })
}

const serializeAsXML = (svg: SVGSVGElement) =>
    new XMLSerializer().serializeToString(svg)

const encodeAsUTF8 = (s: string) => `${dataHeader},${encodeURIComponent(s)}`

const setBoldOnNameTexts = (svg: SVGSVGElement) => {
    // Try to identify name texts by class or other heuristics.
    // If not possible, fallback to bolding all <text> elements with font-weight >= 600 or font-weight: bold.
    const textElements = svg.querySelectorAll('text')
    textElements.forEach((el) => {
        // If the element already has font-weight bold or >= 600, ensure it's set as attribute
        const style = el.getAttribute('style') || ''
        const fontWeightAttr = el.getAttribute('font-weight')
        if (
            (fontWeightAttr &&
                (fontWeightAttr === 'bold' ||
                    parseInt(fontWeightAttr) >= 600)) ||
            /font-weight:\s*(bold|[6-9]00)/.test(style)
        ) {
            el.setAttribute('font-weight', 'bold')
        }
        // Optionally, if you know a className for name texts, you can check for it here
        // if (el.classList.contains('pedigreejs-person-name')) {
        //     el.setAttribute('font-weight', 'bold')
        // }
    })
}

const exportSVGToPDF = async (
    svgElement: SVGSVGElement | null,
    familyId: string = 'family-tree',
    multiPage: boolean
) => {
    if (!svgElement) {
        console.error('SVG element not found')
        return
    }

    // Clone the SVG to avoid modifying the original
    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement

    // --- Ensure bold font-weight for person names ---
    setBoldOnNameTexts(clonedSvg)

    // Get the original dimensions
    const origWidth =
        clonedSvg.viewBox?.baseVal?.width ||
        clonedSvg.width.baseVal?.value ||
        clonedSvg.clientWidth ||
        parseInt(clonedSvg.getAttribute('width') || '0', 10)
    const origHeight =
        clonedSvg.viewBox?.baseVal?.height ||
        clonedSvg.height.baseVal?.value ||
        clonedSvg.clientHeight ||
        parseInt(clonedSvg.getAttribute('height') || '0', 10)

    // Set viewBox if not present
    if (!clonedSvg.hasAttribute('viewBox')) {
        clonedSvg.setAttribute('viewBox', `0 0 ${origWidth} ${origHeight}`)
    }

    const doc = new jsPDF('l', 'pt', 'a4')
    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const marginTop = 32 // Space for the header text

    if (!multiPage) {
        // Calculate scale to fit both width and height (minus header)
        const availableHeight = pageHeight - marginTop
        const scaleX = pageWidth / origWidth
        const scaleY = availableHeight / origHeight
        const scale = Math.min(scaleX, scaleY, 1) // Never scale up

        const renderWidth = origWidth * scale
        const renderHeight = origHeight * scale

        // Center the SVG on the page
        const offsetX = (pageWidth - renderWidth) / 2
        const offsetY = marginTop + (availableHeight - renderHeight) / 2

        clonedSvg.setAttribute('width', `${renderWidth}`)
        clonedSvg.setAttribute('height', `${renderHeight}`)

        // Add header text
        doc.setFontSize(18)
        doc.text(familyId, pageWidth / 2, marginTop / 2, { align: 'center' })
        await doc.svg(clonedSvg, {
            x: offsetX,
            y: offsetY,
            width: renderWidth,
            height: renderHeight,
        })
    } else {
        const scaleFactor = 3
        const scaledWidth = origWidth * scaleFactor
        const scaledHeight = origHeight * scaleFactor

        // Set the scaled width and height
        clonedSvg.setAttribute('width', `${scaledWidth}`)
        clonedSvg.setAttribute('height', `${scaledHeight}`)

        // Calculate how many pages are needed horizontally
        const numPages = Math.ceil(scaledWidth / pageWidth)

        for (let i = 0; i < numPages; i++) {
            if (i > 0) doc.addPage('a4', 'l')
            // Add header text on each page
            doc.setFontSize(18)
            doc.text(familyId, pageWidth / 2, marginTop / 2, {
                align: 'center',
            })
            await doc.svg(clonedSvg, {
                x: -i * pageWidth,
                y: marginTop,
                width: scaledWidth,
                height: scaledHeight,
            })
        }
    }

    doc.save(`${familyId}.pdf`)
}

// Function to convert SVG to image, with options for high resolution and rotation
const convertSVGtoImg = async (
    svg: SVGSVGElement,
    format: string = 'png',
    retry = false,
    highResolution = false,
    rotateClockwise = false
) => {
    const svgData = encodeAsUTF8(serializeAsXML(svg))

    const img = await loadImage(svgData)

    // Increase scale factor for better resolution, especially for large trees
    const scaleFactor = highResolution ? 5 : 4

    // Determine dimensions based on rotation
    let canvasWidth, canvasHeight
    if (rotateClockwise) {
        // Swap dimensions for 90-degree rotation
        canvasWidth = svg.clientHeight * scaleFactor
        canvasHeight = svg.clientWidth * scaleFactor
    } else {
        canvasWidth = svg.clientWidth * scaleFactor
        canvasHeight = svg.clientHeight * scaleFactor
    }

    const canvasElement = document.createElement('canvas')
    canvasElement.width = canvasWidth
    canvasElement.height = canvasHeight

    const ctx = canvasElement.getContext('2d')
    if (ctx) {
        if (rotateClockwise) {
            // Apply 90-degree clockwise rotation
            ctx.save()
            ctx.translate(canvasWidth, 0)
            ctx.rotate(Math.PI / 2) // 90 degrees
            ctx.drawImage(
                img,
                0,
                0,
                svg.clientWidth * scaleFactor,
                svg.clientHeight * scaleFactor
            )
            ctx.restore()
        } else {
            // Standard drawing without rotation
            ctx.drawImage(
                img,
                0,
                0,
                svg.clientWidth * scaleFactor,
                svg.clientHeight * scaleFactor
            )
        }
    }

    // Higher quality setting for better resolution
    const quality = highResolution ? 1.0 : 0.8
    const dataURL = await canvasElement.toDataURL(`image/${format}`, quality)
    const finalImage = document.createElement('img')
    finalImage.src = dataURL
    if (finalImage.width <= 0 && !retry) {
        return await convertSVGtoImg(
            svg,
            format,
            true,
            highResolution,
            rotateClockwise
        )
    }

    canvasElement.remove()
    img.remove()

    return finalImage
}

export const downloadAsPDF = (
    element: SVGSVGElement,
    familyId: string,
    multiPage: boolean = false
): void => {
    // Use the exportSVGToPDF method which will split across two pages
    exportSVGToPDF(element, familyId, multiPage)
}

export const downloadAsImage = (
    element: SVGSVGElement,
    familyId: string,
    format: string = 'png'
): void => {
    // Use high resolution and rotate the image 90 degrees clockwise
    convertSVGtoImg(element, format, false, true, true).then((image) => {
        // Create a temporary link element to trigger the download
        const link = document.createElement('a')
        link.download = `${familyId}.${format}`
        link.href = image.src
        link.click()

        // Clean up
        image.remove()
        link.remove()
    })
}

export const downloadAsSVG = (
    element: SVGSVGElement,
    familyId: string
): void => {
    // Clone the SVG to avoid modifying the original
    const clonedSvg = element.cloneNode(true) as SVGSVGElement

    // Get the current dimensions
    const currentWidth =
        clonedSvg.clientWidth ||
        parseInt(clonedSvg.getAttribute('width') || '0', 10)
    const currentHeight =
        clonedSvg.clientHeight ||
        parseInt(clonedSvg.getAttribute('height') || '0', 10)

    // Scale factor for high-quality print (A3 size is approximately 2480×3508 pixels at 300 DPI)
    // Increased scale factor to make it even bigger for printing on 2 pages
    const scaleFactor = 4 // Increased from 3 to 4
    const printWidth = currentWidth * scaleFactor
    const printHeight = currentHeight * scaleFactor

    // Set the viewBox to maintain proportions when scaling
    clonedSvg.setAttribute('viewBox', `0 0 ${currentWidth} ${currentHeight}`)

    // Set the width and height for printing (large size)
    clonedSvg.setAttribute('width', `${printWidth}px`)
    clonedSvg.setAttribute('height', `${printHeight}px`)

    // Get the SVG data
    const svgData = new XMLSerializer().serializeToString(clonedSvg)

    // Create a Blob containing the SVG data
    const blob = new Blob([svgData], { type: 'image/svg+xml' })

    // Create a URL for the Blob
    const url = URL.createObjectURL(blob)

    // Create a link element to trigger the download
    const link = document.createElement('a')
    link.download = `${familyId}.svg`
    link.href = url
    link.click()

    // Clean up
    URL.revokeObjectURL(url)
    link.remove()
}

export const useDownloadTreeViewAsPdf = (): ((
    element?: SVGSVGElement | null,
    familyId?: string,
    multiPage?: boolean
) => void) => {
    return (
        element?: SVGSVGElement | null,
        familyId: string = 'family-id',
        multiPage: boolean = false
    ) => {
        if (element) {
            downloadAsPDF(element, familyId, multiPage)
        }
        return
    }
}

export const useDownloadTreeViewAsImage = (): ((
    element?: SVGSVGElement | null,
    familyId?: string,
    format?: string
) => void) => {
    return (
        element?: SVGSVGElement | null,
        familyId: string = 'family-id',
        format: string = 'png'
    ) => {
        if (element) {
            downloadAsImage(element, familyId, format)
        }
        return
    }
}

export const useDownloadTreeViewAsSVG = (): ((
    element?: SVGSVGElement | null,
    familyId?: string
) => void) => {
    return (element?: SVGSVGElement | null, familyId: string = 'family-id') => {
        if (element) {
            downloadAsSVG(element, familyId)
        }
    }
}
