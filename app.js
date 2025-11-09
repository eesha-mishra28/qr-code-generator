// QR Code generation functionality
let currentQRData = '';

// Get DOM elements
const generateBtn = document.getElementById('generatebtn');
const qrInput = document.getElementById('qrinput');
const qrPop = document.getElementById('qrPop');
const closeBtn = document.getElementById('closebtn');

// QR Code style configurations
const qrStyles = [
    {
        // Classic Black
        color: '000000',
        bgcolor: 'ffffff',
        format: 'png'
    },
    {
        // Blue Style
        color: '0066cc',
        bgcolor: 'e6f3ff',
        format: 'png'
    },
    {
        // Green Style
        color: '009933',
        bgcolor: 'e6ffe6',
        format: 'png'
    }
];

// Generate QR Code function
function generateQR() {
    const inputText = qrInput.value.trim();
    
    if (inputText === '') {
        alert('Please enter text or URL to generate QR code');
        return;
    }
    
    currentQRData = inputText;
    
    // Generate multiple QR codes with different styles
    const qrOptions = document.querySelectorAll('.qr-option');
    
    qrOptions.forEach((option, index) => {
        const style = qrStyles[index];
        const qrCodeURL = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(inputText)}&color=${style.color}&bgcolor=${style.bgcolor}&format=${style.format}`;
        
        const img = option.querySelector('.qr-preview');
        img.src = qrCodeURL;
        img.setAttribute('data-download-url', qrCodeURL);
    });
    
    // Show the popup
    qrPop.classList.add('show');
}

// Download QR Code function with enhanced cross-browser support
async function downloadQR(qrCodeURL, styleIndex) {
    if (!qrCodeURL) {
        alert('QR code not generated yet!');
        return;
    }

    try {
        // Generate high-resolution version for download
        const highResURL = qrCodeURL.replace('120x120', '500x500');
        
        // Create a more descriptive filename with timestamp
        const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
        const filename = `QRCode_Style${styleIndex + 1}_${timestamp}.png`;
        
        // Fetch the image data
        const response = await fetch(highResURL);
        if (!response.ok) {
            throw new Error('Failed to fetch QR code image');
        }
        
        const blob = await response.blob();
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.style.display = 'none';
        
        // Add to document, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Clean up the object URL
        window.URL.revokeObjectURL(url);
        
        // Show success message
        showMessage(`QR Code downloaded successfully as ${filename}`, 'success');
        
    } catch (error) {
        console.error('Download failed:', error);
        
        // Fallback method - direct link approach
        try {
            const highResURL = qrCodeURL.replace('120x120', '500x500');
            const link = document.createElement('a');
            link.href = highResURL;
            link.download = `QRCode_Style${styleIndex + 1}.png`;
            link.target = '_blank';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showMessage('QR Code download initiated!', 'info');
        } catch (fallbackError) {
            console.error('Fallback download failed:', fallbackError);
            showMessage('Download failed. Please right-click the QR code and "Save image as..."', 'error');
        }
    }
}

// Show message function for user feedback
function showMessage(message, type = 'info') {
    // Remove existing message if any
    const existingMessage = document.querySelector('.download-message');
    if (existingMessage) {
        existingMessage.remove();
    }
    
    // Create message element
    const messageDiv = document.createElement('div');
    messageDiv.className = `download-message ${type}`;
    messageDiv.textContent = message;
    messageDiv.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 12px 20px;
        border-radius: 5px;
        color: white;
        font-family: var(--font);
        font-size: 14px;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
        ${type === 'success' ? 'background-color: #28a745;' : ''}
        ${type === 'error' ? 'background-color: #dc3545;' : ''}
        ${type === 'info' ? 'background-color: #007bff;' : ''}
    `;
    
    document.body.appendChild(messageDiv);
    
    // Fade in
    setTimeout(() => {
        messageDiv.style.opacity = '1';
    }, 10);
    
    // Remove after 3 seconds
    setTimeout(() => {
        messageDiv.style.opacity = '0';
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.parentNode.removeChild(messageDiv);
            }
        }, 300);
    }, 3000);
}

// Close popup function
function closePop() {
    qrPop.classList.remove('show');
    qrInput.value = '';
    
    // Clear all QR images
    const qrPreviews = document.querySelectorAll('.qr-preview');
    qrPreviews.forEach(img => {
        img.src = '';
        img.removeAttribute('data-download-url');
    });
}

// Event listeners
generateBtn.addEventListener('click', generateQR);
closeBtn.addEventListener('click', closePop);

// Add event listeners for download buttons
document.addEventListener('DOMContentLoaded', function() {
    const downloadButtons = document.querySelectorAll('.download-option');
    downloadButtons.forEach((btn, index) => {
        btn.addEventListener('click', function() {
            // Add loading state to button
            const originalText = this.textContent;
            this.textContent = 'Downloading...';
            this.disabled = true;
            
            const qrOption = this.closest('.qr-option');
            const img = qrOption.querySelector('.qr-preview');
            const downloadURL = img.getAttribute('data-download-url');
            
            if (downloadURL) {
                downloadQR(downloadURL, index).finally(() => {
                    // Reset button state
                    this.textContent = originalText;
                    this.disabled = false;
                });
            } else {
                showMessage('Please generate QR codes first!', 'error');
                this.textContent = originalText;
                this.disabled = false;
            }
        });
    });
    
    // Add "Download All" functionality
    addDownloadAllButton();
});

// Add Download All button functionality
function addDownloadAllButton() {
    const qrPop = document.getElementById('qrPop');
    const closeBtn = document.getElementById('closebtn');
    
    // Create Download All button
    const downloadAllBtn = document.createElement('button');
    downloadAllBtn.id = 'downloadAllBtn';
    downloadAllBtn.textContent = 'Download All Styles';
    downloadAllBtn.style.cssText = `
        margin: 10px 0 5px 0;
        padding: 10px;
        width: 200px;
        border: none;
        border-radius: 5px;
        font-family: var(--font);
        cursor: pointer;
        font-size: 14px;
        background-color: #28a745;
        color: white;
    `;
    
    downloadAllBtn.addEventListener('mouseenter', function() {
        this.style.backgroundColor = '#218838';
    });
    
    downloadAllBtn.addEventListener('mouseleave', function() {
        this.style.backgroundColor = '#28a745';
    });
    
    downloadAllBtn.addEventListener('click', async function() {
        const originalText = this.textContent;
        this.textContent = 'Downloading All...';
        this.disabled = true;
        
        const qrOptions = document.querySelectorAll('.qr-option');
        let downloadCount = 0;
        
        for (let i = 0; i < qrOptions.length; i++) {
            const img = qrOptions[i].querySelector('.qr-preview');
            const downloadURL = img.getAttribute('data-download-url');
            
            if (downloadURL) {
                try {
                    await downloadQR(downloadURL, i);
                    downloadCount++;
                    // Small delay between downloads
                    await new Promise(resolve => setTimeout(resolve, 500));
                } catch (error) {
                    console.error(`Failed to download style ${i + 1}:`, error);
                }
            }
        }
        
        if (downloadCount > 0) {
            showMessage(`Successfully downloaded ${downloadCount} QR code styles!`, 'success');
        } else {
            showMessage('No QR codes to download!', 'error');
        }
        
        this.textContent = originalText;
        this.disabled = false;
    });
    
    // Insert before close button
    qrPop.insertBefore(downloadAllBtn, closeBtn);
}

// Allow Enter key to generate QR code
qrInput.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        generateQR();
    }
});