/**
 * vCard Generator - Main JavaScript
 * This file contains all the functionality for the vCard QR Code Generator
 */

// Wait for the DOM to be fully loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize dark mode
    initDarkMode();
    
    // Initialize mobile menu
    initMobileMenu();
    
    // Initialize QR Tools dropdown
    initQRToolsDropdown();
    
    // Initialize vCard form
    initVCardForm();
    
    // Initialize contact form if it exists
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        initContactForm();
    }
});

/**
 * Dark Mode Toggle Functionality
 */
function initDarkMode() {
    const darkModeToggle = document.getElementById('darkModeToggle');
    const darkModeToggleMobile = document.getElementById('darkModeToggleMobile');
    const htmlEl = document.documentElement;
    
    // Function to set dark mode
    function setDarkMode(enabled) {
        if (enabled) {
            htmlEl.classList.add('dark');
            localStorage.setItem('darkMode', 'true');
            // Update icons
            document.querySelectorAll('#darkModeToggle i, #darkModeToggleMobile i').forEach(icon => {
                icon.classList.remove('fa-moon');
                icon.classList.add('fa-sun');
            });
        } else {
            htmlEl.classList.remove('dark');
            localStorage.setItem('darkMode', 'false');
            // Update icons
            document.querySelectorAll('#darkModeToggle i, #darkModeToggleMobile i').forEach(icon => {
                icon.classList.remove('fa-sun');
                icon.classList.add('fa-moon');
            });
        }
    }
    
    // Function to toggle dark mode
    function toggleDarkMode() {
        setDarkMode(!htmlEl.classList.contains('dark'));
    }
    
    // Add event listeners
    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', toggleDarkMode);
    }
    
    if (darkModeToggleMobile) {
        darkModeToggleMobile.addEventListener('click', toggleDarkMode);
    }
    
    // Initialize dark mode based on preference or localStorage
    if (
        localStorage.getItem('darkMode') === 'true' ||
        (!('darkMode' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)
    ) {
        setDarkMode(true);
    } else {
        setDarkMode(false);
    }
}

/**
 * Mobile Menu Functionality
 */
function initMobileMenu() {
    const mobileMenuButton = document.getElementById('mobileMenuButton');
    const mobileMenu = document.getElementById('mobileMenu');
    
    if (!mobileMenuButton || !mobileMenu) return;
    
    mobileMenuButton.addEventListener('click', () => {
        const expanded = mobileMenuButton.getAttribute('aria-expanded') === 'true';
        mobileMenuButton.setAttribute('aria-expanded', String(!expanded));
        
        if (!expanded) {
            mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
            mobileMenu.style.overflow = 'visible';
        } else {
            mobileMenu.style.maxHeight = '0';
            mobileMenu.style.overflow = 'hidden';
        }
    });
    
    // Mobile submenu toggle for QR Tools
    const mobileMenuQRToolsBtn = mobileMenu.querySelector('li > button[aria-haspopup="true"]');
    const mobileMenuQRToolsList = mobileMenuQRToolsBtn?.nextElementSibling;
    
    if (mobileMenuQRToolsBtn && mobileMenuQRToolsList) {
        mobileMenuQRToolsBtn.addEventListener('click', () => {
            const isHidden = mobileMenuQRToolsList.classList.contains('hidden');
            
            if (isHidden) {
                mobileMenuQRToolsList.classList.remove('hidden');
                mobileMenuQRToolsBtn.setAttribute('aria-expanded', 'true');
                // Update mobile menu height
                mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
            } else {
                mobileMenuQRToolsList.classList.add('hidden');
                mobileMenuQRToolsBtn.setAttribute('aria-expanded', 'false');
                // Update mobile menu height
                mobileMenu.style.maxHeight = mobileMenu.scrollHeight + 'px';
            }
        });
    }
}

/**
 * QR Tools Dropdown Functionality
 */
function initQRToolsDropdown() {
    const qrToolsButton = document.querySelector('button[aria-haspopup="true"]');
    const qrToolsDropdown = document.querySelector('.qr-tools-dropdown');
    
    if (!qrToolsButton || !qrToolsDropdown) return;
    
    // Toggle dropdown when button is clicked
    qrToolsButton.addEventListener('click', (e) => {
        e.stopPropagation();
        const isExpanded = qrToolsButton.getAttribute('aria-expanded') === 'true';
        
        // Close all other dropdowns
        document.querySelectorAll('.qr-tools-dropdown').forEach(dropdown => {
            if (dropdown !== qrToolsDropdown) {
                dropdown.classList.remove('show');
            }
        });
        
        // Toggle current dropdown
        qrToolsButton.setAttribute('aria-expanded', !isExpanded);
        qrToolsDropdown.classList.toggle('show');
    });
    
    // Close dropdown when clicking outside
    document.addEventListener('click', (e) => {
        if (!qrToolsButton.contains(e.target) && !qrToolsDropdown.contains(e.target)) {
            qrToolsButton.setAttribute('aria-expanded', 'false');
            qrToolsDropdown.classList.remove('show');
        }
    });
    
    // Close dropdown when an item is clicked
    qrToolsDropdown.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            qrToolsButton.setAttribute('aria-expanded', 'false');
            qrToolsDropdown.classList.remove('show');
        });
    });
}

/**
 * vCard Form Functionality
 */
function initVCardForm() {
    const form = document.getElementById('vcardForm');
    const qrCodeImage = document.getElementById('qrCodeImage');
    const encodedInfo = document.getElementById('encodedInfo');
    const createBtn = document.getElementById('createBtn');
    const copyBtn = document.getElementById('copyBtn');
    const downloadPngBtn = document.getElementById('downloadPngBtn');
    const downloadPdfBtn = document.getElementById('downloadPdfBtn');
    const clearBtn = document.getElementById('clearBtn');
    const shareBtn = document.getElementById('shareBtn');
    
    // If form doesn't exist, return
    if (!form) return;
    
    // Store the current vCard data and QR code data URL
    let currentVCardString = "";
    let currentQRCodeDataUrl = "";
    
    // Helper: escape HTML for safe display
    function escapeHtml(text) {
        return text.replace(/[&<>"']/g, function(m) {
            return ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                '"': '&quot;',
                "'": '&#39;'
            })[m];
        });
    }
    
    // Generate simple text representation for QR code (instead of vCard)
    function generateQRText(data) {
        let text = '';
        
        // Name
        const firstName = data.get('firstName').trim();
        const lastName = data.get('lastName').trim();
        if (firstName || lastName) {
            text += `Name: ${firstName} ${lastName}\n`;
        }
        
        // Email
        const email = data.get('email').trim();
        if (email) {
            text += `Email: ${email}\n`;
        }
        
        // Phone
        const phone = data.get('phone').trim();
        if (phone) {
            text += `Phone no: ${phone}\n`;
        }
        
        // Address
        const street = data.get('street').trim();
        const city = data.get('city').trim();
        const state = data.get('state').trim();
        const country = data.get('country').trim();
        const pincode = data.get('pincode').trim();
        if (street || city || state || country || pincode) {
            text += `Address: ${street}, ${city}, ${state} ${pincode}, ${country}\n`;
        }
        
        // Father's Name
        const fatherName = data.get('fatherName').trim();
        if (fatherName) {
            text += `Father Name: ${fatherName}\n`;
        }
        
        // Mother's Name
        const motherName = data.get('motherName').trim();
        if (motherName) {
            text += `Mother Name: ${motherName}\n`;
        }
        
        // Website
        const website = data.get('website').trim();
        if (website) {
            text += `Website: ${website}\n`;
        }
        
        // Company Info
        const companyName = data.get('companyName').trim();
        if (companyName) {
            text += `Company Name: ${companyName}\n`;
        }
        
        const jobTitle = data.get('jobTitle').trim();
        if (jobTitle) {
            text += `Job Title: ${jobTitle}\n`;
        }
        
        const workExperience = data.get('workExperience').trim();
        if (workExperience) {
            text += `Work Experience: ${workExperience}\n`;
        }
        
        const skills = data.get('skills').trim();
        if (skills) {
            text += `Skills: ${skills}\n`;
        }
        
        const otherCompanyInfo = data.get('otherCompanyInfo').trim();
        if (otherCompanyInfo) {
            text += `Other Company Info: ${otherCompanyInfo}\n`;
        }
        
        // Other Info
        const otherInfo = data.get('otherInfo').trim();
        if (otherInfo) {
            text += `Other Info: ${otherInfo}\n`;
        }
        
        return text;
    }
    
    // Generate vCard string from form data (for PDF download)
    function generateVCard(data) {
        // vCard 3.0 format with proper line breaks and spacing
        let vcard = "BEGIN:VCARD\r\nVERSION:3.0\r\n";
        
        // Name
        const firstName = data.get('firstName').trim();
        const lastName = data.get('lastName').trim();
        if (firstName || lastName) {
            vcard += `N:${lastName};${firstName};;;\r\n`;
            vcard += `FN:${firstName} ${lastName}\r\n`;
        }
        
        // Email
        const email = data.get('email').trim();
        if (email) vcard += `EMAIL:${email}\r\n`;
        
        // Phone
        const phone = data.get('phone').trim();
        if (phone) vcard += `TEL:${phone}\r\n`;
        
        // Address
        const street = data.get('street').trim();
        const city = data.get('city').trim();
        const state = data.get('state').trim();
        const country = data.get('country').trim();
        const pincode = data.get('pincode').trim();
        if (street || city || state || country || pincode) {
            vcard += `ADR:;;${street};${city};${state};${pincode};${country}\r\n`;
        }
        
        // Father's and Mother's Name (custom fields)
        const fatherName = data.get('fatherName').trim();
        if (fatherName) vcard += `X-FATHER-NAME:${fatherName}\r\n`;
        const motherName = data.get('motherName').trim();
        if (motherName) vcard += `X-MOTHER-NAME:${motherName}\r\n`;
        
        // Website
        const website = data.get('website').trim();
        if (website) vcard += `URL:${website}\r\n`;
        
        // Company Info
        const companyName = data.get('companyName').trim();
        const jobTitle = data.get('jobTitle').trim();
        const workExperience = data.get('workExperience').trim();
        const skills = data.get('skills').trim();
        const otherCompanyInfo = data.get('otherCompanyInfo').trim();
        
        if (companyName) vcard += `ORG:${companyName}\r\n`;
        if (jobTitle) vcard += `TITLE:${jobTitle}\r\n`;
        if (workExperience) vcard += `X-WORK-EXPERIENCE:${workExperience}\r\n`;
        if (skills) vcard += `X-SKILLS:${skills}\r\n`;
        if (otherCompanyInfo) vcard += `X-OTHER-COMPANY-INFO:${otherCompanyInfo}\r\n`;
        
        // Other Info
        const otherInfo = data.get('otherInfo').trim();
        if (otherInfo) vcard += `NOTE:${otherInfo}\r\n`;
        
        vcard += "END:VCARD";
        return vcard;
    }
    
    // Format vCard data for display
    function formatVCardForDisplay(data) {
        let formattedHtml = '<div class="formatted-vcard">';
        
        // Name
        const firstName = data.get('firstName').trim();
        const lastName = data.get('lastName').trim();
        if (firstName || lastName) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Name:</div>
                <div class="detail-value">${firstName} ${lastName}</div>
            </div>`;
        }
        
        // Email
        const email = data.get('email').trim();
        if (email) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Email:</div>
                <div class="detail-value">${email}</div>
            </div>`;
        }
        
        // Phone
        const phone = data.get('phone').trim();
        if (phone) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Phone no:</div>
                <div class="detail-value">${phone}</div>
            </div>`;
        }
        
        // Address
        const street = data.get('street').trim();
        const city = data.get('city').trim();
        const state = data.get('state').trim();
        const country = data.get('country').trim();
        const pincode = data.get('pincode').trim();
        if (street || city || state || country || pincode) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Address:</div>
                <div class="detail-value">${street}, ${city}, ${state} ${pincode}, ${country}</div>
            </div>`;
        }
        
        // Father's Name
        const fatherName = data.get('fatherName').trim();
        if (fatherName) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Father Name:</div>
                <div class="detail-value">${fatherName}</div>
            </div>`;
        }
        
        // Mother's Name
        const motherName = data.get('motherName').trim();
        if (motherName) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Mother Name:</div>
                <div class="detail-value">${motherName}</div>
            </div>`;
        }
        
        // Website
        const website = data.get('website').trim();
        if (website) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Website:</div>
                <div class="detail-value">${website}</div>
            </div>`;
        }
        
        // Company Info
        const companyName = data.get('companyName').trim();
        if (companyName) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Company Name:</div>
                <div class="detail-value">${companyName}</div>
            </div>`;
        }
        
        const jobTitle = data.get('jobTitle').trim();
        if (jobTitle) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Job Title:</div>
                <div class="detail-value">${jobTitle}</div>
            </div>`;
        }
        
        const workExperience = data.get('workExperience').trim();
        if (workExperience) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Work Experience:</div>
                <div class="detail-value">${workExperience}</div>
            </div>`;
        }
        
        const skills = data.get('skills').trim();
        if (skills) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Skills:</div>
                <div class="detail-value">${skills}</div>
            </div>`;
        }
        
        const otherCompanyInfo = data.get('otherCompanyInfo').trim();
        if (otherCompanyInfo) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Other Company Info:</div>
                <div class="detail-value">${otherCompanyInfo}</div>
            </div>`;
        }
        
        // Other Info
        const otherInfo = data.get('otherInfo').trim();
        if (otherInfo) {
            formattedHtml += `<div class="detail-row">
                <div class="detail-label">Other Info:</div>
                <div class="detail-value">${otherInfo}</div>
            </div>`;
        }
        
        formattedHtml += '</div>';
        return formattedHtml;
    }
    
    // Update QR code and encoded info
    function updateQRCode() {
        const formData = new FormData(form);
        currentVCardString = generateVCard(formData);
        const qrText = generateQRText(formData);
        
        // Generate QR code as Data URL using simple text format
        QRCode.toDataURL(qrText, { width: 1024, margin: 2 }, function (err, url) {
            if (err) {
                console.error(err);
                return;
            }
            qrCodeImage.src = url;
            qrCodeImage.alt = "Generated QR code representing the contact information";
            currentQRCodeDataUrl = url; // Store the data URL for later use
        });
        
        // Show formatted encoded info
        encodedInfo.innerHTML = formatVCardForDisplay(formData);
    }
    
    // Create button event listener
    if (createBtn) {
        createBtn.addEventListener('click', () => {
            // Add loading state
            createBtn.disabled = true;
            createBtn.innerHTML = '<i class="fas fa-spinner spinner mr-2"></i> Creating...';
            
            // Update QR code
            updateQRCode();
            
            // Reset button state after a short delay
            setTimeout(() => {
                createBtn.disabled = false;
                createBtn.innerHTML = '<i class="fas fa-qrcode mr-2"></i> Create QR Code';
            }, 500);
        });
    }
    
    // Copy button event listener
    if (copyBtn) {
        copyBtn.addEventListener('click', () => {
            const formData = new FormData(form);
            let textToCopy = '';
            
            // Format the text for copying
            const firstName = formData.get('firstName').trim();
            const lastName = formData.get('lastName').trim();
            if (firstName || lastName) textToCopy += `Name: ${firstName} ${lastName}\n`;
            
            const email = formData.get('email').trim();
            if (email) textToCopy += `Email: ${email}\n`;
            
            const phone = formData.get('phone').trim();
            if (phone) textToCopy += `Phone no: ${phone}\n`;
            
            const street = formData.get('street').trim();
            const city = formData.get('city').trim();
            const state = formData.get('state').trim();
            const country = formData.get('country').trim();
            const pincode = formData.get('pincode').trim();
            if (street || city || state || country || pincode) {
                textToCopy += `Address: ${street}, ${city}, ${state} ${pincode}, ${country}\n`;
            }
            
            const fatherName = formData.get('fatherName').trim();
            if (fatherName) textToCopy += `Father Name: ${fatherName}\n`;
            
            const motherName = formData.get('motherName').trim();
            if (motherName) textToCopy += `Mother Name: ${motherName}\n`;
            
            const website = formData.get('website').trim();
            if (website) textToCopy += `Website: ${website}\n`;
            
            const companyName = formData.get('companyName').trim();
            if (companyName) textToCopy += `Company Name: ${companyName}\n`;
            
            const jobTitle = formData.get('jobTitle').trim();
            if (jobTitle) textToCopy += `Job Title: ${jobTitle}\n`;
            
            const workExperience = formData.get('workExperience').trim();
            if (workExperience) textToCopy += `Work Experience: ${workExperience}\n`;
            
            const skills = formData.get('skills').trim();
            if (skills) textToCopy += `Skills: ${skills}\n`;
            
            const otherCompanyInfo = formData.get('otherCompanyInfo').trim();
            if (otherCompanyInfo) textToCopy += `Other Company Info: ${otherCompanyInfo}\n`;
            
            const otherInfo = formData.get('otherInfo').trim();
            if (otherInfo) textToCopy += `Other Info: ${otherInfo}\n`;
            
            if (!textToCopy) {
                showNotification('No details to copy.', 'error');
                return;
            }
            
            navigator.clipboard.writeText(textToCopy).then(() => {
                showNotification('All details copied to clipboard!', 'success');
            }).catch(() => {
                showNotification('Failed to copy details.', 'error');
            });
        });
    }
    
    // Download PNG button event listener
    if (downloadPngBtn) {
        downloadPngBtn.addEventListener('click', () => {
            if (!qrCodeImage.src || qrCodeImage.src.includes('placehold.co')) {
                showNotification('Please create a QR code first.', 'error');
                return;
            }
            
            const link = document.createElement('a');
            link.href = qrCodeImage.src;
            link.download = 'vcard-qr-code.png';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            
            showNotification('QR Code downloaded as PNG!', 'success');
        });
    }
    
    // Download PDF button event listener
    if (downloadPdfBtn) {
        downloadPdfBtn.addEventListener('click', () => {
            const formData = new FormData(form);
            const vcardString = generateVCard(formData);
            
            if (!vcardString || vcardString === "BEGIN:VCARD\r\nVERSION:3.0\r\nEND:VCARD") {
                showNotification('Please fill in details and create QR code first.', 'error');
                return;
            }
            
            // Dynamically load jsPDF
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
            script.onload = function() {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF();
                
                // Add title
                doc.setFontSize(20);
                doc.text("vCard Information", 105, 20, { align: 'center' });
                
                // Add a line separator
                doc.setLineWidth(0.5);
                doc.line(20, 30, 190, 30);
                
                // Add formatted vCard data
                doc.setFontSize(12);
                let yPosition = 45;
                
                // Name
                const firstName = formData.get('firstName').trim();
                const lastName = formData.get('lastName').trim();
                if (firstName || lastName) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Name:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(`${firstName} ${lastName}`, 65, yPosition);
                    yPosition += 12;
                }
                
                // Email
                const email = formData.get('email').trim();
                if (email) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Email:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(email, 65, yPosition);
                    yPosition += 12;
                }
                
                // Phone
                const phone = formData.get('phone').trim();
                if (phone) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Phone no:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(phone, 65, yPosition);
                    yPosition += 12;
                }
                
                // Address
                const street = formData.get('street').trim();
                const city = formData.get('city').trim();
                const state = formData.get('state').trim();
                const country = formData.get('country').trim();
                const pincode = formData.get('pincode').trim();
                if (street || city || state || country || pincode) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Address:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    const address = `${street}, ${city}, ${state} ${pincode}, ${country}`;
                    const splitAddress = doc.splitTextToSize(address, 130);
                    doc.text(splitAddress, 65, yPosition);
                    yPosition += splitAddress.length * 6 + 6;
                }
                
                // Father's Name
                const fatherName = formData.get('fatherName').trim();
                if (fatherName) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Father Name:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(fatherName, 65, yPosition);
                    yPosition += 12;
                }
                
                // Mother's Name
                const motherName = formData.get('motherName').trim();
                if (motherName) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Mother Name:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(motherName, 65, yPosition);
                    yPosition += 12;
                }
                
                // Website
                const website = formData.get('website').trim();
                if (website) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Website:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(website, 65, yPosition);
                    yPosition += 12;
                }
                
                // Company Info
                const companyName = formData.get('companyName').trim();
                if (companyName) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Company Name:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(companyName, 65, yPosition);
                    yPosition += 12;
                }
                
                const jobTitle = formData.get('jobTitle').trim();
                if (jobTitle) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Job Title:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    doc.text(jobTitle, 65, yPosition);
                    yPosition += 12;
                }
                
                const workExperience = formData.get('workExperience').trim();
                if (workExperience) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Work Experience:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    const splitExp = doc.splitTextToSize(workExperience, 130);
                    doc.text(splitExp, 65, yPosition);
                    yPosition += splitExp.length * 6 + 6;
                }
                
                const skills = formData.get('skills').trim();
                if (skills) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Skills:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    const splitSkills = doc.splitTextToSize(skills, 130);
                    doc.text(splitSkills, 65, yPosition);
                    yPosition += splitSkills.length * 6 + 6;
                }
                
                const otherCompanyInfo = formData.get('otherCompanyInfo').trim();
                if (otherCompanyInfo) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Other Company Info:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    const splitInfo = doc.splitTextToSize(otherCompanyInfo, 130);
                    doc.text(splitInfo, 65, yPosition);
                    yPosition += splitInfo.length * 6 + 6;
                }
                
                // Other Info
                const otherInfo = formData.get('otherInfo').trim();
                if (otherInfo) {
                    doc.setFont('helvetica', 'bold');
                    doc.text('Other Info:', 20, yPosition);
                    doc.setFont('helvetica', 'normal');
                    const splitOther = doc.splitTextToSize(otherInfo, 130);
                    doc.text(splitOther, 65, yPosition);
                    yPosition += splitOther.length * 6 + 6;
                }
                
                // Add a new page for QR code if we have enough content
                if (yPosition > 200) {
                    doc.addPage();
                    yPosition = 20;
                }
                
                // Add QR code section title
                doc.setFontSize(16);
                doc.text("QR Code", 105, yPosition, { align: 'center' });
                yPosition += 15;
                
                // Add QR code image
                if (currentQRCodeDataUrl) {
                    const img = new Image();
                    img.onload = () => {
                        doc.addImage(img, 'PNG', 65, yPosition, 80, 80);
                        doc.save('vcard-info.pdf');
                        showNotification('vCard information downloaded as PDF!', 'success');
                    };
                    img.onerror = () => {
                        // If image fails to load, still save the PDF
                        doc.save('vcard-info.pdf');
                        showNotification('vCard information downloaded as PDF!', 'success');
                    };
                    img.src = currentQRCodeDataUrl;
                } else {
                    // If no QR code data URL, generate it
                    const qrText = generateQRText(formData);
                    QRCode.toDataURL(qrText, { width: 200, margin: 1 }, function (err, url) {
                        if (err) {
                            console.error(err);
                            doc.save('vcard-info.pdf');
                            showNotification('vCard information downloaded as PDF!', 'success');
                            return;
                        }
                        
                        const img = new Image();
                        img.onload = () => {
                            doc.addImage(img, 'PNG', 65, yPosition, 80, 80);
                            doc.save('vcard-info.pdf');
                            showNotification('vCard information downloaded as PDF!', 'success');
                        };
                        img.onerror = () => {
                            doc.save('vcard-info.pdf');
                            showNotification('vCard information downloaded as PDF!', 'success');
                        };
                        img.src = url;
                    });
                }
            };
            document.head.appendChild(script);
        });
    }
    
    // Clear button event listener
    if (clearBtn) {
        clearBtn.addEventListener('click', () => {
            if (confirm('Are you sure you want to clear all information?')) {
                form.reset();
                qrCodeImage.src = "https://storage.googleapis.com/a1aa/image/f0626d71-126c-4952-5e52-9531e2a52609.jpg";
                qrCodeImage.alt = "Placeholder QR code preview image, 256 by 256 pixels, white background with black QR code pattern";
                encodedInfo.innerHTML = '';
                currentVCardString = "";
                currentQRCodeDataUrl = "";
                showNotification('All information cleared!', 'info');
            }
        });
    }
    
    // Share button event listener
    if (shareBtn) {
        shareBtn.addEventListener('click', async () => {
            if (!qrCodeImage.src || qrCodeImage.src.includes('placehold.co')) {
                showNotification('Please create a QR code first.', 'error');
                return;
            }
            
            if (navigator.share && navigator.canShare({ files: [] })) {
                try {
                    const response = await fetch(qrCodeImage.src);
                    const blob = await response.blob();
                    const file = new File([blob], 'vcard-qr-code.png', { type: blob.type });
                    
                    await navigator.share({
                        title: 'vCard QR Code',
                        text: 'Here is my vCard QR Code.',
                        files: [file],
                    });
                    
                    showNotification('QR Code shared successfully!', 'success');
                } catch (err) {
                    console.error('Error sharing:', err);
                    showNotification('Sharing failed or was cancelled.', 'error');
                }
            } else {
                showNotification('Sharing is not supported on this browser.', 'error');
            }
        });
    }
    
    // Live update QR code preview on input change (debounced)
    let debounceTimeout;
    form.addEventListener('input', () => {
        clearTimeout(debounceTimeout);
        debounceTimeout = setTimeout(() => {
            updateQRCode();
        }, 700);
    });
    
    // Initialize with empty QR code
    updateQRCode();
}

/**
 * Contact Form Functionality
 */
function initContactForm() {
    const contactForm = document.getElementById('contactForm');
    const formMessage = document.getElementById('formMessage');
    
    if (!contactForm) return;
    
    contactForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Get form data
        const formData = new FormData(contactForm);
        const name = formData.get('name');
        const email = formData.get('email');
        const subject = formData.get('subject');
        const message = formData.get('message');
        
        // Create mailto link
        const mailtoLink = `mailto:support@Freeqrcode.site?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`)}`;
        
        // Open email client
        window.location.href = mailtoLink;
        
        // Show success message
        if (formMessage) {
            formMessage.classList.remove('hidden');
            formMessage.classList.add('bg-green-100', 'dark:bg-green-900', 'text-green-800', 'dark:text-green-200', 'p-4', 'rounded-md');
            formMessage.textContent = 'Opening your email client...';
            
            // Reset form
            contactForm.reset();
            
            // Hide message after 5 seconds
            setTimeout(() => {
                formMessage.classList.add('hidden');
            }, 5000);
        }
    });
}

/**
 * Show notification message
 * @param {string} message - The message to display
 * @param {string} type - The type of notification (success, error, info, warning)
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    
    // Set notification classes based on type
    let bgColor, textColor, icon;
    switch (type) {
        case 'success':
            bgColor = 'bg-green-500';
            textColor = 'text-white';
            icon = 'fa-check-circle';
            break;
        case 'error':
            bgColor = 'bg-red-500';
            textColor = 'text-white';
            icon = 'fa-exclamation-circle';
            break;
        case 'warning':
            bgColor = 'bg-yellow-500';
            textColor = 'text-white';
            icon = 'fa-exclamation-triangle';
            break;
        default: // info
            bgColor = 'bg-blue-500';
            textColor = 'text-white';
            icon = 'fa-info-circle';
    }
    
    notification.className = `fixed bottom-4 right-4 ${bgColor} ${textColor} px-6 py-3 rounded-md shadow-lg flex items-center space-x-2 z-50 fade-in`;
    notification.innerHTML = `
        <i class="fas ${icon}"></i>
        <span>${message}</span>
    `;
    
    // Add to DOM
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.classList.add('opacity-0', 'transition-opacity', 'duration-500');
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}