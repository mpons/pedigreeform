export function useDownloadStringAsFile(
    fileNameToSaveAs: string,
    fileType: string
) {
    return (stringToDownload: string) => {
        const textFileAsBlob = new Blob([stringToDownload], { type: fileType })
        const downloadLink = document.createElement('a')
        downloadLink.download = fileNameToSaveAs
        downloadLink.innerHTML = 'Download File'
        if (window.webkitURL !== null) {
            downloadLink.href = window.webkitURL.createObjectURL(textFileAsBlob)
        } else {
            downloadLink.href = window.URL.createObjectURL(textFileAsBlob)
            downloadLink.style.display = 'none'
            document.body.appendChild(downloadLink)
        }
        downloadLink.click()
    }
}
