// Initialize on page load
document.addEventListener("DOMContentLoaded", function() {
    const menuLinks = document.querySelectorAll(".menu li a");
    
    console.log("Page loaded...");

    // Show all sections by default
    updateSectionsVisibility();
    
    // Initialize all sections
    initVisitorsBook();
    initDeaconry();
    initElders();
    initPastors();
    initSongsSection();
    initPrayerRequests();
    initCalendar();
    initGallery();
    initGroups();
    initDevotionals();
    loadPublicAnnouncements();
    
    // About Section - Show/Hide Content
    function showAboutSection(targetId) {
        const aboutSections = {
            'mission-vision': document.querySelector('#mission-vision'),
            'beliefs': document.querySelector('#beliefs'),
            'church-history': document.querySelector('#church-history'),
            'spiritual-focus': document.querySelector('#spiritual-focus')
        };
        
        // Hide all sections first
        Object.values(aboutSections).forEach(section => {
            if (section) section.style.display = 'none';
        });
        
        // Show target section
        if (aboutSections[targetId]) {
            if (targetId === 'mission-vision') {
                aboutSections[targetId].style.display = 'flex';
            } else {
                aboutSections[targetId].style.display = 'block';
            }
        }
    }
    
    // Handle About navigation buttons
    const aboutNavBtns = document.querySelectorAll('.about-nav-btn');
    aboutNavBtns.forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            
            aboutNavBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            showAboutSection(targetId);
            
            const targetSection = document.querySelector('#' + targetId);
            if (targetSection) {
                setTimeout(() => {
                    targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }, 100);
            }
        });
    });
    
    // Handle About dropdown menu items
    const aboutDropdownLinks = document.querySelectorAll('.dropdown-menu li a[href^="#mission-vision"], .dropdown-menu li a[href^="#beliefs"], .dropdown-menu li a[href^="#church-history"], .dropdown-menu li a[href^="#spiritual-focus"]');
    aboutDropdownLinks.forEach(link => {
        link.addEventListener('click', function() {
            const targetId = this.getAttribute('href').substring(1);
            showAboutSection(targetId);
        });
    });
    
    // Menu toggle (Mobile)
    const menu = document.querySelector(".menu");
    const menuBtn = document.querySelector(".menu-btn");

    if (menuBtn && menu) {
        menuBtn.addEventListener("click", () => {
            menu.classList.toggle("active");
        });
    }

    // Dropdown toggle
    const dropdown = document.querySelector(".dropdown");
    const dropdownMenu = document.querySelector(".dropdown-menu");

    if (dropdown && dropdownMenu) {
        dropdown.addEventListener("click", (e) => {
            e.preventDefault();
            dropdownMenu.classList.toggle("active");
        });
    }

    // Scroll effects
    window.addEventListener("scroll", () => {
        const scrollBtn = document.querySelector(".scroll-up-btn");
        if (scrollBtn) {
            scrollBtn.style.display = window.scrollY > 300 ? "block" : "none";
        }
    });
});

// Remove login-related localStorage
if (typeof localStorage !== 'undefined') {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("memberPhone");
}

// Typing Animation - now initialized in DOMContentLoaded above

// PROGRAMME SAVE/LOAD FUNCTIONALITY

// Load programmes from server
async function loadProgrammes() {
    try {
        const response = await fetch("/api/programmes");
        const programmes = await response.json();
        
        programmes.forEach(prog => {
            const card = document.querySelector(`[data-programme="${prog.programmeId}"]`);
            if (card) {
                const dateInput = card.querySelector(".prog-date");
                const yearInput = card.querySelector(".prog-year");
                const detailsInput = card.querySelector(".prog-details");
                if (dateInput) dateInput.value = prog.date || "";
                if (yearInput) yearInput.value = prog.year || "";
                if (detailsInput) detailsInput.value = prog.details || "";
            }
        });
    } catch (err) {
        console.log("Could not load programmes:", err);
    }
}

// Save programme to server
async function saveProgramme(programmeId, title, date, year, details, btn) {
    try {
        btn.textContent = "Saving...";
        btn.classList.add("saving");
        
        const response = await fetch("/api/programmes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ programmeId, title, date, year, details })
        });
        
        if (response.ok) {
            btn.textContent = "Saved!";
            btn.classList.remove("saving");
            btn.classList.add("saved");
            
            setTimeout(() => {
                btn.textContent = "Save";
                btn.classList.remove("saved");
            }, 2000);
        } else {
            btn.textContent = "Error";
            btn.classList.remove("saving");
        }
    } catch (err) {
        btn.textContent = "Error";
        btn.classList.remove("saving");
        console.log("Error saving programme:", err);
    }
}

// Initialize programme functionality
function initProgrammes() {
    const programmeCards = document.querySelectorAll(".programme-card");
    
    // Add click handlers to save buttons
    programmeCards.forEach(card => {
        const saveBtn = card.querySelector(".save-btn");
        const programmeId = card.dataset.programme;
        const title = card.querySelector(".text").textContent;
        
        if (saveBtn) {
            saveBtn.addEventListener("click", function() {
                const date = card.querySelector(".prog-date").value;
                const year = card.querySelector(".prog-year").value;
                const details = card.querySelector(".prog-details").value;
                
                saveProgramme(programmeId, title, date, year, details, saveBtn);
            });
        }
    });
    
    // Load programmes on page load
    loadProgrammes();
    
    // AUTO PAUSE/RESUME PROGRAMME SCROLL BASED ON VISIBILITY
    const programmesSection = document.querySelector("#programmes");
    const programmesContainer = document.querySelector("#programmes .serv-content");

    if (programmesSection && programmesContainer) {
        function updateProgrammeAnimation() {
            const rect = programmesSection.getBoundingClientRect();
            const isVisible = rect.top < window.innerHeight * 0.7 && rect.bottom > 0;
            
            if (isVisible) {
                programmesContainer.classList.remove("animate");
                programmesContainer.classList.add("paused");
            } else {
                programmesContainer.classList.add("animate");
                programmesContainer.classList.remove("paused");
            }
        }
        
        updateProgrammeAnimation();
        window.addEventListener("scroll", updateProgrammeAnimation);
    }
}

// Initialize programmes when DOM is ready
document.addEventListener("DOMContentLoaded", initProgrammes);

// MOBILE PROGRAMME SLIDER
function mobileProgrammeSlider() {
    const programmeCards = document.querySelectorAll(".programme-card");
    if (window.innerWidth < 768 && programmeCards.length > 0) {
        const container = document.querySelector("#programmes .serv-content");
        if (container) {
            container.style.display = "flex";
            container.style.overflowX = "auto";
            container.style.scrollSnapType = "x mandatory";

            programmeCards.forEach(card => {
                card.style.minWidth = "80%";
                card.style.scrollSnapAlign = "center";
            });
        }
    }
}

// Run on load and resize
window.addEventListener("load", mobileProgrammeSlider);
window.addEventListener("resize", mobileProgrammeSlider);

// SCROLL SPY
const sections = document.querySelectorAll("section");
const menuLinks = document.querySelectorAll(".menu li a");

window.addEventListener("scroll", () => {
    let current = "";

    sections.forEach(section => {
        const sectionTop = section.offsetTop - 60;
        const sectionHeight = section.clientHeight;

        if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
            current = section.getAttribute("id");
        }
    });

    menuLinks.forEach(link => {
        link.classList.remove("active");
        if (link.getAttribute("href") === "#" + current) {
            link.classList.add("active");
        }
    });
});

// CHOIR INFO TOGGLE (click image to reveal/hide text)
const choirImages = document.querySelectorAll(".choir-img");
console.log("Choir images found:", choirImages.length);

if (choirImages.length > 0) {
    choirImages.forEach((img) => {
        img.style.cursor = "pointer";
        
        img.addEventListener("click", function(e) {
            e.preventDefault();
            e.stopPropagation();
            
            const box = this.parentElement;
            const choirInfos = box.querySelectorAll(".choir-info");
            console.log("Choir info found:", choirInfos.length);
            
            choirInfos.forEach(info => {
                if (info.style.display === "none" || info.style.display === "") {
                    info.style.display = "block";
                } else {
                    info.style.display = "none";
                }
            });
        });
    });
}
// Sample admin credentials (for demo purposes)
const adminUser = "admin";
const adminPass = "password123";

const loginBtn = document.getElementById("loginBtn");
const loginMessage = document.getElementById("loginMessage");

if (loginBtn) loginBtn.addEventListener("click", () => {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (username === adminUser && password === adminPass) {
        loginMessage.style.color = "green";
        loginMessage.textContent = "Login successful!";

        // Show admin panel / allow data storage
        showAdminPanel();
    } else {
        loginMessage.style.color = "red";
        loginMessage.textContent = "Invalid username or password";
    }
});

// Function to store church info in localStorage
function showAdminPanel() {
    // Example: store elder info
    const elderName = prompt("Enter Elder on Duty Name:");
    const elderDate = prompt("Enter Date (YYYY-MM-DD):");
    const elderNotes = prompt("Enter Service Notes:");

    // Save to localStorage
    const eldersData = {
        name: elderName,
        date: elderDate,
        notes: elderNotes
    };
    localStorage.setItem("eldersData", JSON.stringify(eldersData));

    alert("Elder data saved successfully!");

    // Example: store development report
    const devDate = prompt("Enter Report Date:");
    const devReport = prompt("Enter Development Report:");

    const devData = {
        date: devDate,
        report: devReport
    };
    localStorage.setItem("developmentData", JSON.stringify(devData));

    alert("Church development report saved successfully!");
}

// ADMIN LOGIN & CHURCH BOARD FUNCTIONALITY
function handleAdminLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById("adminUsername").value;
    const password = document.getElementById("adminPassword").value;
    const adminError = document.getElementById("adminError");
    
    // Accept any mobile number with at least 9 digits
    const mobileRegex = /[\d\+\s]{9,}/;
    
    if (username && mobileRegex.test(password)) {
        localStorage.setItem("isAdminLoggedIn", "true");
        localStorage.setItem("adminPhone", password);
        if (adminError) adminError.textContent = "";
        // Small delay to ensure localStorage is saved before redirect
        setTimeout(function() {
            window.location.href = "church-board.html";
        }, 100);
        return false;
    } else {
        if (adminError) adminError.textContent = "Please enter username and valid mobile number";
    }
    return false;
}

// LOAD PUBLIC ANNOUNCEMENTS
function loadPublicAnnouncements() {
    const announcementsSection = document.getElementById("churchAnnouncements");
    const announcementsContainer = document.getElementById("publicAnnouncements");
    if (!announcementsContainer) return;
    
    // Show announcements to ALL users (not just logged in)
    if (announcementsSection) {
        announcementsSection.style.display = "block";
    }
    
    const announcements = JSON.parse(localStorage.getItem("churchAnnouncements") || "[]");
    
    if (announcements.length === 0) {
        announcementsContainer.innerHTML = '<p class="no-announcements">No announcements at this time.</p>';
        return;
    }
    
    announcementsContainer.innerHTML = announcements.map(a => `
        <div class="public-announcement">
            <h3>${escapeHtml(a.title)}</h3>
            <p>${escapeHtml(a.text)}</p>
            <span class="announcement-date">Posted: ${a.date}</span>
        </div>
    `).join("");
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Toggle choir info when name is clicked
function toggleChoirInfo(element) {
    const box = element.parentElement;
    const choirInfos = box.querySelectorAll(".choir-info");
    const icon = element.querySelector(".choir-toggle-icon");
    
    choirInfos.forEach(info => {
        if (info.style.display === "none" || info.style.display === "") {
            info.style.display = "block";
            if (icon) icon.style.transform = "rotate(180deg)";
        } else {
            info.style.display = "none";
            if (icon) icon.style.transform = "rotate(0deg)";
        }
    });
}

// Load announcements on page load
document.addEventListener("DOMContentLoaded", loadPublicAnnouncements);

// Also load announcements when returning to the page
window.addEventListener("focus", loadPublicAnnouncements);

// Show/hide sections - always show all sections now (no login required)
function updateSectionsVisibility() {
    // All sections are now visible by default - no login required
    const announcementsSection = document.getElementById("churchAnnouncements");
    const visitorsSection = document.getElementById("visitorsBook");
    const deaconrySection = document.getElementById("deaconry");
    const songsSection = document.getElementById("churchSongs");
    const treasurySection = document.getElementById("treasury");
    
    // Show all sections
    if (announcementsSection) announcementsSection.classList.add("show");
    if (visitorsSection) visitorsSection.classList.add("show");
    if (deaconrySection) deaconrySection.classList.add("show");
    if (songsSection) songsSection.classList.add("show");
    if (treasurySection) treasurySection.classList.add("show");
    
    console.log("All sections now visible");
}

// VISITORS BOOK FUNCTIONALITY
function initVisitorsBook() {
    const visitorForm = document.getElementById("visitorSignInForm");
    if (!visitorForm) return;
    
    visitorForm.addEventListener("submit", function(e) {
        e.preventDefault();
        
        const name = document.getElementById("visitorName").value;
        const church = document.getElementById("visitorChurch").value;
        const phone = document.getElementById("visitorPhone").value;
        
        const visitor = {
            id: Date.now(),
            name: name,
            church: church,
            phone: phone,
            date: new Date().toLocaleDateString(),
            time: new Date().toLocaleTimeString()
        };
        
        // Save visitor
        const visitors = JSON.parse(localStorage.getItem("churchVisitors") || "[]");
        visitors.unshift(visitor);
        localStorage.setItem("churchVisitors", JSON.stringify(visitors));
        
        // Clear form
        visitorForm.reset();
        alert("Welcome! Thank you for signing in!");
        
        // Reload visitors lists
        loadVisitors();
    });
    
    loadVisitors();
}

function loadVisitors() {
    const todayVisitorsContainer = document.getElementById("todayVisitors");
    const weekVisitorsContainer = document.getElementById("weekVisitors");
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    if (!todayVisitorsContainer || !weekVisitorsContainer) return;
    
    const visitors = JSON.parse(localStorage.getItem("churchVisitors") || "[]");
    const today = new Date().toLocaleDateString();
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    // Today's visitors
    const todayVisitors = visitors.filter(v => v.date === today);
    if (todayVisitors.length === 0) {
        todayVisitorsContainer.innerHTML = '<p class="no-visitors">No visitors today.</p>';
    } else {
        todayVisitorsContainer.innerHTML = todayVisitors.map(v => `
            <div class="visitor-item">
                <div class="visitor-info">
                    <strong>${escapeHtml(v.name)}</strong>
                    <span>${v.church ? 'From: ' + escapeHtml(v.church) : ''}</span>
                </div>
                <span class="visitor-time">${v.time}</span>
                ${isAdmin ? `<button class="delete-visitor" onclick="deleteVisitor(${v.id})"><i class="fas fa-trash"></i></button>` : ''}
            </div>
        `).join("");
    }
    
    // This week's visitors
    const weekVisitors = visitors.filter(v => {
        const visitDate = new Date(v.date);
        return visitDate >= weekAgo;
    });
    if (weekVisitors.length === 0) {
        weekVisitorsContainer.innerHTML = '<p class="no-visitors">No visitors this week.</p>';
    } else {
        weekVisitorsContainer.innerHTML = weekVisitors.map(v => `
            <div class="visitor-item">
                <div class="visitor-info">
                    <strong>${escapeHtml(v.name)}</strong>
                    <span>${v.church ? 'From: ' + escapeHtml(v.church) : ''}</span>
                </div>
                <span class="visitor-time">${v.date} ${v.time}</span>
                ${isAdmin ? `<button class="delete-visitor" onclick="deleteVisitor(${v.id})"><i class="fas fa-trash"></i></button>` : ''}
            </div>
        `).join("");
    }
}

function deleteVisitor(id) {
    if (confirm("Delete this visitor?")) {
        let visitors = JSON.parse(localStorage.getItem("churchVisitors") || "[]");
        visitors = visitors.filter(v => v.id !== id);
        localStorage.setItem("churchVisitors", JSON.stringify(visitors));
        loadVisitors();
    }
}

// DEACONRY FUNCTIONALITY
function initDeaconry() {
    const addDeaconForm = document.getElementById("addDeaconForm");
    const deaconDutyForm = document.getElementById("deaconDutyForm");
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    // Hide admin-only sections from public
    const deaconFormCard = document.querySelector(".deacon-form-card");
    const deaconListCard = document.querySelector(".deacon-list-card");
    
    if (deaconFormCard) deaconFormCard.style.display = isAdmin ? "block" : "none";
    if (deaconListCard) deaconListCard.style.display = isAdmin ? "block" : "none";
    
    // Keep Deacon on Duty visible to public
    
    if (addDeaconForm) {
        addDeaconForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const name = document.getElementById("deaconName").value;
            const role = document.getElementById("deaconRole").value;
            const phone = document.getElementById("deaconPhone").value;
            
            const deacon = {
                id: Date.now(),
                name: name,
                role: role,
                phone: phone
            };
            
            const deacons = JSON.parse(localStorage.getItem("churchDeacons") || "[]");
            deacons.push(deacon);
            localStorage.setItem("churchDeacons", JSON.stringify(deacons));
            
            addDeaconForm.reset();
            alert("Deacon added successfully!");
            loadDeacons();
            updateDeaconSelect();
        });
    }
    
    if (deaconDutyForm) {
        deaconDutyForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const deaconId = document.getElementById("selectDeacon").value;
            const date = document.getElementById("dutyDate").value;
            
            if (!deaconId || !date) {
                alert("Please select a deacon and date");
                return;
            }
            
            const deacons = JSON.parse(localStorage.getItem("churchDeacons") || "[]");
            const deacon = deacons.find(d => d.id == deaconId);
            
            if (deacon) {
                const duty = {
                    deaconId: deaconId,
                    deaconName: deacon.name,
                    date: date
                };
                localStorage.setItem("deaconOnDuty", JSON.stringify(duty));
                alert("Deacon on duty assigned!");
                loadDeaconDuty();
            }
        });
    }
    
    loadDeacons();
    loadDeaconDuty();
    updateDeaconSelect();
}

function loadDeacons() {
    const deaconList = document.getElementById("deaconList");
    if (!deaconList) return;
    
    const deacons = JSON.parse(localStorage.getItem("churchDeacons") || "[]");
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    if (deacons.length === 0) {
        deaconList.innerHTML = '<p class="no-deacons">No deacons added yet.</p>';
    } else {
        deaconList.innerHTML = deacons.map(d => `
            <div class="deacon-item">
                <div class="deacon-icon"><i class="fas fa-user"></i></div>
                <div class="deacon-info">
                    <strong>${escapeHtml(d.name)}</strong>
                    <span>${escapeHtml(d.role)}${d.phone ? ' - ' + escapeHtml(d.phone) : ''}</span>
                </div>
                ${isAdmin ? `<button class="delete-deacon" onclick="deleteDeacon(${d.id})"><i class="fas fa-trash"></i></button>` : ''}
            </div>
        `).join("");
    }
}

function deleteDeacon(id) {
    if (confirm("Remove this deacon?")) {
        let deacons = JSON.parse(localStorage.getItem("churchDeacons") || "[]");
        deacons = deacons.filter(d => d.id !== id);
        localStorage.setItem("churchDeacons", JSON.stringify(deacons));
        loadDeacons();
        updateDeaconSelect();
    }
}

function loadDeaconDuty() {
    const currentDuty = document.getElementById("currentDuty");
    if (!currentDuty) return;
    
    const duty = JSON.parse(localStorage.getItem("deaconOnDuty"));
    
    if (duty) {
        currentDuty.innerHTML = `<p><strong>${duty.deaconName}</strong> is on duty for <strong>${duty.date}</strong></p>`;
    } else {
        currentDuty.innerHTML = '<p>No deacon assigned for duty.</p>';
    }
}

function updateDeaconSelect() {
    const select = document.getElementById("selectDeacon");
    if (!select) return;
    
    const deacons = JSON.parse(localStorage.getItem("churchDeacons") || "[]");
    
    // Keep the first option
    select.innerHTML = '<option value="">Select Deacon</option>';
    
    deacons.forEach(d => {
        select.innerHTML += `<option value="${d.id}">${d.name} - ${d.role}</option>`;
    });
}

// ELDERS FUNCTIONALITY
function initElders() {
    const addElderForm = document.getElementById("elderAddForm");
    const elderDutyForm = document.getElementById("elderDutyForm");
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    // Hide admin-only sections from public
    const servingEldersCard = document.querySelector(".serving-elders-card");
    const eldersAnnouncementsCard = document.querySelector(".elders-announcements-card");
    
    if (servingEldersCard) servingEldersCard.style.display = isAdmin ? "block" : "none";
    if (eldersAnnouncementsCard) eldersAnnouncementsCard.style.display = isAdmin ? "block" : "none";
    
    // Show toggle buttons only when logged in as admin
    const toggleBtn = document.getElementById("toggleElderFormBtn");
    if (toggleBtn) toggleBtn.style.display = isAdmin ? "inline-block" : "none";
    
    const dutyToggleBtn = document.getElementById("toggleElderDutyBtn");
    if (dutyToggleBtn) dutyToggleBtn.style.display = isAdmin ? "inline-block" : "none";
    
    const announcementToggleBtn = document.getElementById("toggleAnnouncementBtn");
    if (announcementToggleBtn) announcementToggleBtn.style.display = isAdmin ? "inline-block" : "none";
    
    // Show admin controls if logged in as admin
    if (isAdmin) {
        const addForm = document.getElementById("addElderForm");
        const assignDuty = document.getElementById("assignElderDuty");
        const addAnnouncementForm = document.getElementById("addAnnouncementForm");
        if (addForm) addForm.style.display = "block";
        if (assignDuty) assignDuty.style.display = "block";
        if (addAnnouncementForm) addAnnouncementForm.style.display = "block";
    }
    
    if (addElderForm) {
        addElderForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const name = document.getElementById("elderName").value;
            const phone = document.getElementById("elderPhone").value;
            
            const elder = {
                id: Date.now(),
                name: name,
                phone: phone
            };
            
            const elders = JSON.parse(localStorage.getItem("churchElders") || "[]");
            elders.push(elder);
            localStorage.setItem("churchElders", JSON.stringify(elders));
            
            addElderForm.reset();
            alert("Elder added successfully!");
            loadElders();
            updateElderSelect();
        });
    }
    
    if (elderDutyForm) {
        elderDutyForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const elderId = document.getElementById("selectElder").value;
            const date = document.getElementById("elderDutyDate").value;
            
            if (!elderId || !date) {
                alert("Please select an elder and date");
                return;
            }
            
            const elders = JSON.parse(localStorage.getItem("churchElders") || "[]");
            const elder = elders.find(e => e.id == elderId);
            
            if (elder) {
                const duty = {
                    elderId: elderId,
                    elderName: elder.name,
                    elderPhone: elder.phone,
                    date: date
                };
                localStorage.setItem("elderOnDuty", JSON.stringify(duty));
                alert("Elder on duty assigned!");
                loadElderDuty();
            }
        });
    }
    
    loadElders();
    loadElderDuty();
    updateElderSelect();
}

function loadElders() {
    const eldersList = document.getElementById("servingEldersList");
    if (!eldersList) return;
    
    const elders = JSON.parse(localStorage.getItem("churchElders") || "[]");
    
    if (elders.length === 0) {
        eldersList.innerHTML = '<p class="no-elders">No elders added yet.</p>';
    } else {
        eldersList.innerHTML = elders.map(e => `
            <div class="elder-item">
                <span class="elder-name">${escapeHtml(e.name)}</span>
            </div>
        `).join("");
    }
}

function deleteElder(id) {
    if (confirm("Remove this elder?")) {
        let elders = JSON.parse(localStorage.getItem("churchElders") || "[]");
        elders = elders.filter(e => e.id !== id);
        localStorage.setItem("churchElders", JSON.stringify(elders));
        loadElders();
        updateElderSelect();
    }
}

function loadElderDuty() {
    const currentDuty = document.getElementById("currentElderDuty");
    if (!currentDuty) return;
    
    const duty = JSON.parse(localStorage.getItem("elderOnDuty"));
    
    if (duty) {
        currentDuty.innerHTML = `<p><strong>${duty.elderName}</strong> is on duty for <strong>${duty.date}</strong></p>
            <p class="elder-contact"><i class="fas fa-phone"></i> ${duty.elderPhone}</p>`;
    } else {
        currentDuty.innerHTML = '<p>No elder assigned for duty.</p>';
    }
}

function updateElderSelect() {
    const select = document.getElementById("selectElder");
    if (!select) return;
    
    const elders = JSON.parse(localStorage.getItem("churchElders") || "[]");
    
    select.innerHTML = '<option value="">Select Elder</option>';
    
    elders.forEach(e => {
        select.innerHTML += `<option value="${e.id}">${e.name} - ${e.phone}</option>`;
    });
}

// Toggle Elder Form
function toggleElderForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const addElderForm = document.getElementById("addElderForm");
    const toggleBtn = document.getElementById("toggleElderFormBtn");
    
    if (isLoggedIn || isAdmin) {
        if (addElderForm) {
            if (addElderForm.style.display === "none") {
                addElderForm.style.display = "block";
                if (toggleBtn) toggleBtn.style.display = "none";
            } else {
                addElderForm.style.display = "none";
                if (toggleBtn) toggleBtn.style.display = "inline-block";
            }
        }
    } else {
        alert("Please login to add elders");
    }
}

// Toggle Elder Duty Form
function toggleElderDutyForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const assignDuty = document.getElementById("assignElderDuty");
    const toggleBtn = document.getElementById("toggleElderDutyBtn");
    
    if (isLoggedIn || isAdmin) {
        if (assignDuty) {
            if (assignDuty.style.display === "none") {
                assignDuty.style.display = "block";
                if (toggleBtn) toggleBtn.style.display = "none";
            } else {
                assignDuty.style.display = "none";
                if (toggleBtn) toggleBtn.style.display = "inline-block";
            }
        }
    } else {
        alert("Please login to assign elder duty");
    }
}

// PASTOR FUNCTIONALITY
function togglePastorForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const addForm = document.getElementById("addPastorForm");
    const toggleBtn = document.getElementById("togglePastorFormBtn");
    
    if (isLoggedIn || isAdmin) {
        if (addForm) {
            if (addForm.style.display === "none") {
                addForm.style.display = "block";
                if (toggleBtn) toggleBtn.style.display = "none";
            } else {
                addForm.style.display = "none";
                if (toggleBtn) toggleBtn.style.display = "inline-block";
            }
        }
    } else {
        alert("Please login to add pastor info");
    }
}

function initPastors() {
    loadPastors();
}

function loadPastors() {
    const pastorInfo = document.getElementById("pastorInfo");
    if (!pastorInfo) return;
    
    const pastors = JSON.parse(localStorage.getItem("churchPastors") || "[]");
    
    if (pastors.length === 0) {
        pastorInfo.innerHTML = `
            <div class="pastor-item">
                <span class="pastor-name">No pastor added</span>
                <span class="pastor-phone"><i class="fas fa-phone"></i> -</span>
            </div>
        `;
        return;
    }
    
    pastorInfo.innerHTML = pastors.map(p => `
        <div class="pastor-item">
            <span class="pastor-name">${escapeHtml(p.name)}</span>
            <span class="pastor-phone"><i class="fas fa-phone"></i> ${escapeHtml(p.phone)}</span>
        </div>
    `).join("");
}

function deletePastor(id) {
    if (confirm("Remove this pastor?")) {
        let pastors = JSON.parse(localStorage.getItem("churchPastors") || "[]");
        pastors = pastors.filter(p => p.id !== id);
        localStorage.setItem("churchPastors", JSON.stringify(pastors));
        loadPastors();
    }
}



// ELDERS ANNOUNCEMENTS FUNCTIONALITY
function toggleAnnouncementForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const addForm = document.getElementById("addAnnouncementForm");
    const toggleBtn = document.getElementById("toggleAnnouncementBtn");
    
    if (isLoggedIn || isAdmin) {
        if (addForm) {
            if (addForm.style.display === "none") {
                addForm.style.display = "block";
                if (toggleBtn) toggleBtn.style.display = "none";
            } else {
                addForm.style.display = "none";
                if (toggleBtn) toggleBtn.style.display = "inline-block";
            }
        }
    } else {
        alert("Please login to post announcements");
    }
}

function initEldersAnnouncements() {
    const announcementForm = document.getElementById("announcementAddForm");
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    const toggleBtn = document.getElementById("toggleAnnouncementBtn");
    if (toggleBtn) {
        toggleBtn.style.display = isLoggedIn || isAdmin ? "inline-block" : "none";
    }
    
    if (announcementForm) {
        announcementForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const announcement = {
                id: Date.now(),
                title: document.getElementById("announcementTitle").value,
                content: document.getElementById("announcementContent").value,
                date: document.getElementById("announcementDate").value
            };
            
            const announcements = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
            announcements.unshift(announcement);
            localStorage.setItem("eldersAnnouncements", JSON.stringify(announcements));
            
            announcementForm.reset();
            alert("Announcement posted!");
            loadEldersAnnouncements();
            toggleAnnouncementForm();
        });
    }
    
    loadEldersAnnouncements();
}

function loadEldersAnnouncements() {
    const list = document.getElementById("eldersAnnouncementsList");
    if (!list) return;
    
    const announcements = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    if (announcements.length === 0) {
        list.innerHTML = '<p class="no-announcements">No announcements posted.</p>';
    } else {
        list.innerHTML = announcements.map(a => `
            <div class="announcement-item">
                <div class="announcement-header">
                    <strong>${escapeHtml(a.title)}</strong>
                    <span class="announcement-date">${escapeHtml(a.date)}</span>
                </div>
                <p>${escapeHtml(a.content)}</p>
            </div>
        `).join("");
    }
}

function deleteEldersAnnouncement(id) {
    if (confirm("Delete this announcement?")) {
        let announcements = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
        announcements = announcements.filter(a => a.id !== id);
        localStorage.setItem("eldersAnnouncements", JSON.stringify(announcements));
        loadEldersAnnouncements();
    }
}

// SERMONS FUNCTIONALITY
function toggleSermonForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const addForm = document.getElementById("addSermonForm");
    const toggleBtn = document.getElementById("toggleSermonBtn");
    
    if (isLoggedIn || isAdmin) {
        if (addForm) {
            if (addForm.style.display === "none") {
                addForm.style.display = "block";
                if (toggleBtn) toggleBtn.style.display = "none";
            } else {
                addForm.style.display = "none";
                if (toggleBtn) toggleBtn.style.display = "inline-block";
            }
        }
    } else {
        alert("Please login to add sermons");
    }
}

function initSermons() {
    const sermonForm = document.getElementById("sermonAddForm");
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    const toggleBtn = document.getElementById("toggleSermonBtn");
    if (toggleBtn) {
        toggleBtn.style.display = isLoggedIn || isAdmin ? "inline-block" : "none";
    }
    
    if (sermonForm) {
        sermonForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const sermon = {
                id: Date.now(),
                title: document.getElementById("sermonTitle").value,
                preacher: document.getElementById("sermonPreacher").value,
                date: document.getElementById("sermonDate").value,
                series: document.getElementById("sermonSeries").value,
                videoUrl: document.getElementById("sermonVideoUrl").value,
                audioUrl: document.getElementById("sermonAudioUrl").value,
                notes: document.getElementById("sermonNotes").value
            };
            
            const sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
            sermons.unshift(sermon);
            localStorage.setItem("churchSermons", JSON.stringify(sermons));
            
            sermonForm.reset();
            alert("Sermon saved!");
            loadSermons();
            toggleSermonForm();
        });
    }
    
    loadSermons();
}

function loadSermons() {
    const sermonsList = document.getElementById("sermonsList");
    if (!sermonsList) return;
    
    const sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    
    if (sermons.length === 0) {
        sermonsList.innerHTML = '<p class="no-sermons">No sermons added yet.</p>';
    } else {
        sermonsList.innerHTML = sermons.map(s => {
            let mediaContent = '';
            if (s.videoUrl) {
                const videoId = extractYouTubeId(s.videoUrl);
                if (videoId) {
                    mediaContent = `<div class="sermon-video"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`;
                }
            }
            
            return `
                <div class="sermon-card">
                    <div class="sermon-header">
                        <h3>${escapeHtml(s.title)}</h3>
                        ${s.series ? `<span class="sermon-series">${escapeHtml(s.series)}</span>` : ''}
                    </div>
                    <p class="sermon-preacher"><i class="fas fa-user"></i> ${escapeHtml(s.preacher)}</p>
                    <p class="sermon-date"><i class="fas fa-calendar"></i> ${escapeHtml(s.date)}</p>
                    ${mediaContent}
                    ${s.notes ? `<p class="sermon-notes">${escapeHtml(s.notes)}</p>` : ''}
                    ${s.audioUrl ? `<a href="${escapeHtml(s.audioUrl)}" target="_blank" class="sermon-audio-btn"><i class="fas fa-headphones"></i> Listen to Audio</a>` : ''}
                </div>
            `;
        }).join("");
    }
}

function extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
}

function deleteSermon(id) {
    if (confirm("Delete this sermon?")) {
        let sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
        sermons = sermons.filter(s => s.id !== id);
        localStorage.setItem("churchSermons", JSON.stringify(sermons));
        loadSermons();
    }
}

// Initialize everything on page load
document.addEventListener("DOMContentLoaded", function() {
    try {
        updateSectionsVisibility();
        initVisitorsBook();
        initDeaconry();
        initElders();
        initPastors();
        initEldersAnnouncements();
        initSermons();
        loadPublicAnnouncements();
    } catch(e) {
        console.log("DOMContentLoaded error:", e);
    }
});

// Update when window gains focus
window.addEventListener("focus", function() {
    try {
        updateSectionsVisibility();
        loadVisitors();
        loadDeacons();
        loadDeaconDuty();
        loadElders();
        loadElderDuty();
        loadPastors();
        loadEldersAnnouncements();
        loadPublicAnnouncements();
        initSongsSection();
    } catch(e) {
        console.log("Focus event error:", e);
    }
});

// Also run after a short delay with explicit delay for pastors
setTimeout(function() {
    try {
        updateSectionsVisibility();
        initVisitorsBook();
        initDeaconry();
        initElders();
        initSongsSection();
        initPrayerRequests();
        initCalendar();
        initGallery();
        initGroups();
        initDevotionals();
    } catch(e) {
        console.log("Timeout error:", e);
    }
    
    // Additional attempt to load pastors
    try {
        loadPastors();
    } catch(e) {
        console.log("Load pastors error:", e);
    }
}, 500);

// Final check after everything loads
window.onload = function() {
    try {
        updateSectionsVisibility();
        initVisitorsBook();
        initDeaconry();
        loadPublicAnnouncements();
        initSongsSection();
        initPrayerRequests();
        initCalendar();
        initGallery();
        initGroups();
        initDevotionals();
    } catch(e) {
        console.log("Window onload error:", e);
    }
    
    // Final attempt to load pastors after window loads
    setTimeout(function() {
        try {
            loadPastors();
        } catch(e) {
            console.log("Final load pastors error:", e);
        }
    }, 1000);
};

// CHURCH SONGS & VIDEOS
// Global function to show/hide form
function showSongForm() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    const isAdmin = localStorage.getItem("isAdminLoggedIn") === "true";
    const addSongForm = document.getElementById("addSongForm");
    const toggleBtn = document.getElementById("toggleSongFormBtn");
    
    if (isLoggedIn || isAdmin) {
        if (addSongForm) addSongForm.style.display = "block";
        if (toggleBtn) toggleBtn.style.display = "none";
    } else {
        alert("Please login to add songs/videos");
    }
}

function hideSongForm() {
    const addSongForm = document.getElementById("addSongForm");
    const toggleBtn = document.getElementById("toggleSongFormBtn");
    
    if (addSongForm) addSongForm.style.display = "none";
    if (toggleBtn) toggleBtn.style.display = "inline-block";
}

function initSongsSection() {
    const addSongForm = document.getElementById("addSongForm");
    const songUploadForm = document.getElementById("songUploadForm");
    const toggleBtn = document.getElementById("toggleSongFormBtn");
    const closeBtn = document.getElementById("closeSongFormBtn");
    
    // Show toggle button
    if (toggleBtn) {
        toggleBtn.style.display = "inline-block";
    }
    
    if (closeBtn) {
        closeBtn.addEventListener("click", function() {
            hideSongForm();
        });
    }
    
    if (songUploadForm) {
        songUploadForm.addEventListener("submit", function(e) {
            e.preventDefault();
            
            const title = document.getElementById("songTitle").value;
            const choir = document.getElementById("songChoir").value;
            const artist = document.getElementById("songArtist").value;
            const url = document.getElementById("songUrl").value;
            const description = document.getElementById("songDescription").value;
            
            const song = {
                id: Date.now(),
                title: title,
                choir: choir,
                artist: artist,
                url: url,
                description: description,
                date: new Date().toLocaleDateString()
            };
            
            const songs = JSON.parse(localStorage.getItem("churchSongs") || "[]");
            songs.unshift(song);
            localStorage.setItem("churchSongs", JSON.stringify(songs));
            
            songUploadForm.reset();
            alert("Song/Video uploaded successfully!");
            loadSongs();
        });
    }
    
    loadSongs();
}

function loadSongs() {
    const songsList = document.getElementById("songsList");
    if (!songsList) return;
    
    const songs = JSON.parse(localStorage.getItem("churchSongs") || "[]");
    
    if (songs.length === 0) {
        songsList.innerHTML = '<p class="no-songs">No songs/videos uploaded yet.</p>';
        return;
    }
    
    songsList.innerHTML = songs.map(song => {
        let videoContent = '';
        
        if (song.url) {
            // Check if it's a YouTube URL
            let videoId = '';
            const youtubeMatch = song.url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
            if (youtubeMatch) {
                videoId = youtubeMatch[1];
                videoContent = `<iframe src="https://www.youtube.com/embed/${videoId}" allowfullscreen></iframe>`;
            } else {
                videoContent = `<a href="${song.url}" target="_blank" class="play-icon"><i class="fas fa-play-circle"></i> Watch Video</a>`;
            }
        } else {
            videoContent = `<div class="play-icon"><i class="fas fa-music"></i></div>`;
        }
        
        return `
            <div class="song-card">
                <div class="song-video">
                    ${videoContent}
                </div>
                <div class="song-content">
                    <div class="song-title">${escapeHtml(song.title)}</div>
                    ${song.artist ? `<div class="song-artist">${escapeHtml(song.artist)}</div>` : ''}
                    <span class="song-choir">${escapeHtml(song.choir)}</span>
                    ${song.description ? `<div class="song-desc">${escapeHtml(song.description)}</div>` : ''}
                    <div class="song-date">Added: ${song.date}</div>
                </div>
            </div>
        `;
    }).join("");
}

// ===== PRAYER REQUESTS =====
function initPrayerRequests() {
    const prayerForm = document.getElementById('prayerRequestForm');
    if (!prayerForm) return;
    
    const prayers = JSON.parse(localStorage.getItem('prayerRequests')) || [];
    renderPrayers(prayers);
    
    prayerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const prayer = {
            id: Date.now(),
            name: document.getElementById('prayerName').value,
            phone: document.getElementById('prayerPhone').value,
            request: document.getElementById('prayerRequest').value,
            type: document.getElementById('prayerType').value,
            isPublic: document.getElementById('prayerPublic').checked,
            urgent: document.getElementById('prayerType').value === 'healing',
            answered: false,
            date: new Date().toLocaleDateString()
        };
        
        prayers.unshift(prayer);
        localStorage.setItem('prayerRequests', JSON.stringify(prayers));
        renderPrayers(prayers);
        prayerForm.reset();
        alert('Prayer request submitted!');
    });
    
    document.querySelectorAll('.prayer-tab').forEach(tab => {
        tab.addEventListener('click', function() {
            document.querySelectorAll('.prayer-tab').forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            filterPrayers(this.dataset.tab);
        });
    });
}

function renderPrayers(prayers) {
    const container = document.getElementById('urgentPrayers');
    if (!container) return;
    
    if (!prayers) prayers = JSON.parse(localStorage.getItem('prayerRequests')) || [];
    
    if (prayers.length === 0) {
        container.innerHTML = '<p class="no-prayers">No prayer requests at this time.</p>';
        return;
    }
    
    container.innerHTML = prayers.slice(0, 10).map(prayer => `
        <div class="prayer-item ${prayer.urgent ? 'urgent' : ''} ${prayer.answered ? 'answered' : ''}">
            <div class="prayer-item-header">
                <strong>${escapeHtml(prayer.name)}</strong>
                <span class="prayer-item-type">${prayer.type}</span>
                <span class="prayer-item-date">${prayer.date}</span>
            </div>
            <p class="prayer-item-text">${escapeHtml(prayer.request)}</p>
            <div class="prayer-item-actions">
                <button class="prayer-action-btn" onclick="markPrayerAnswered(${prayer.id})">
                    ${prayer.answered ? 'Answered!' : 'Mark Answered'}
                </button>
                ${prayer.isPublic ? '<span style="font-size:11px;color:#999;">Visible to congregation</span>' : '<span style="font-size:11px;color:#999;">Private</span>'}
            </div>
        </div>
    `).join('');
}

function filterPrayers(filter) {
    const prayers = JSON.parse(localStorage.getItem('prayerRequests')) || [];
    let filtered;
    
    if (filter === 'urgent') {
        filtered = prayers.filter(p => p.urgent && !p.answered);
    } else if (filter === 'community') {
        filtered = prayers.filter(p => p.isPublic && !p.answered);
    } else if (filter === 'answered') {
        filtered = prayers.filter(p => p.answered);
    }
    
    renderPrayers(filtered);
}

function markPrayerAnswered(id) {
    const prayers = JSON.parse(localStorage.getItem('prayerRequests')) || [];
    const index = prayers.findIndex(p => p.id === id);
    if (index !== -1) {
        prayers[index].answered = true;
        localStorage.setItem('prayerRequests', JSON.stringify(prayers));
        renderPrayers(prayers);
    }
}

// ===== EVENTS CALENDAR =====
let currentCalendarDate = new Date();

// Special church events that appear automatically
const specialEvents = [
    { title: "World Pathfinder Day", date: "2026-09-12", category: "youth" },
    { title: "Ambassadors Day", date: "2026-09-26", category: "youth" },
    { title: "World Pathfinder Day", date: "2025-09-13", category: "youth" },
    { title: "Ambassadors Day", date: "2025-09-27", category: "youth" },
    { title: "World Pathfinder Day", date: "2027-09-11", category: "youth" },
    { title: "Ambassadors Day", date: "2027-09-25", category: "youth" }
];

function initCalendar() {
    renderCalendar();
    
    document.getElementById('prevMonth')?.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
        renderCalendar();
    });
    
    document.getElementById('nextMonth')?.addEventListener('click', () => {
        currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
        renderCalendar();
    });
    
    // Refresh calendar when page becomes visible (handles cross-tab updates)
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
            renderCalendar();
        }
    });
    
    // Also refresh calendar periodically to catch changes
    setInterval(() => {
        renderCalendar();
    }, 3000);
}

function renderCalendar() {
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    const monthDisplay = document.getElementById('currentMonth');
    const daysContainer = document.getElementById('calendarDays');
    
    if (monthDisplay) {
        monthDisplay.textContent = `${monthNames[currentCalendarDate.getMonth()]} ${currentCalendarDate.getFullYear()}`;
    }
    
    // Combine user events with special events
    const userEvents = JSON.parse(localStorage.getItem('churchEventsAdmin')) || [];
    const currentYear = currentCalendarDate.getFullYear();
    const currentMonth = currentCalendarDate.getMonth() + 1;
    
    // Add special events for current year
    const yearSpecialEvents = specialEvents.filter(e => {
        const [year, month] = e.date.split('-').map(Number);
        return year === currentYear;
    });
    
    // Generate month-specific events
    let dynamicEvents = [...yearSpecialEvents];
    
    // Add dynamic special days based on month
    if (currentMonth === 9) { // September - Pathfinder Month
        dynamicEvents.push({ title: "Pathfinder Sabbath", date: `${currentYear}-09-05`, category: "youth" });
    }
    if (currentMonth === 3) { // March - Adventist Health
        dynamicEvents.push({ title: "World Adventist Health Day", date: `${currentYear}-03-10`, category: "service" });
    }
    if (currentMonth === 10) { // October
        dynamicEvents.push({ title: "Adventist Radio Day", date: `${currentYear}-10-15`, category: "fellowship" });
    }
    
    const allEvents = [...userEvents, ...dynamicEvents];
    
    const firstDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1);
    const lastDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth() + 1, 0);
    const startDay = firstDay.getDay();
    const totalDays = lastDay.getDate();
    
    let html = '';
    const today = new Date();
    
    for (let i = 0; i < startDay; i++) {
        const prevMonthDay = new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), startDay - i - 1).getDate();
        html += `<div class="calendar-day other-month"><span class="calendar-day-number">${prevMonthDay}</span></div>`;
    }
    
    for (let day = 1; day <= totalDays; day++) {
        const dateStr = `${currentCalendarDate.getFullYear()}-${String(currentCalendarDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayEvents = allEvents.filter(e => e.date === dateStr);
        const isToday = today.getDate() === day && today.getMonth() === currentCalendarDate.getMonth() && today.getFullYear() === currentCalendarDate.getFullYear();
        
        let eventDots = '';
        if (dayEvents.length > 0) {
            eventDots = dayEvents.map(e => {
                let dotClass = 'calendar-event-dot';
                if (e.title.includes('Pathfinder')) dotClass = 'calendar-event-dot pathfinder';
                if (e.title.includes('Ambassador')) dotClass = 'calendar-event-dot ambassador';
                return `<span class="${dotClass}" title="${e.title}"></span>`;
            }).join('');
        }
        
        html += `<div class="calendar-day ${isToday ? 'today' : ''}" onclick="showDayEvents('${dateStr}')">
            <span class="calendar-day-number">${day}</span>
            <div class="calendar-day-events">
                ${eventDots}
            </div>
        </div>`;
    }
    
    const remainingDays = 42 - (startDay + totalDays);
    for (let i = 1; i <= remainingDays; i++) {
        html += `<div class="calendar-day other-month"><span class="calendar-day-number">${i}</span></div>`;
    }
    
    if (daysContainer) daysContainer.innerHTML = html;
    renderUpcomingEvents();
}

function showDayEvents(dateStr) {
    const allEvents = JSON.parse(localStorage.getItem('churchEventsAdmin')) || [];
    const special = specialEvents.filter(e => e.date === dateStr);
    const combined = [...allEvents, ...special];
    
    if (combined.length > 0) {
        const eventList = combined.map(e => `• ${e.title}${e.time ? ' (' + e.time + ')' : ''}${e.location ? ' - ' + e.location : ''}`).join('\n');
        
        // Create modal for events
        const modal = document.createElement('div');
        modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.5);display:flex;align-items:center;justify-content:center;z-index:9999;';
        modal.innerHTML = `
            <div style="background:white;padding:30px;border-radius:10px;max-width:500px;width:90%;max-height:80vh;overflow-y:auto;">
                <h3 style="color:#1a365d;margin-bottom:15px;">Events on ${dateStr}</h3>
                <div style="text-align:left;">
                    ${combined.map(e => `
                        <div style="background:#f8f9fa;padding:15px;margin-bottom:10px;border-radius:8px;">
                            <strong style="color:#2c5282;">${escapeHtml(e.title)}</strong>
                            <p style="margin:5px 0;font-size:14px;color:#666;">
                                ${e.time ? 'Time: ' + e.time + '<br>' : ''}
                                ${e.location ? 'Location: ' + e.location + '<br>' : ''}
                                ${e.leader ? 'Leader: ' + e.leader + '<br>' : ''}
                                ${e.description ? 'Description: ' + e.description : ''}
                            </p>
                        </div>
                    `).join('')}
                </div>
                <button onclick="this.closest('div').parentElement.remove()" style="margin-top:15px;padding:10px 30px;background:#1a365d;color:white;border:none;border-radius:5px;cursor:pointer;">Close</button>
            </div>
        `;
        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => { if (e.target === modal) modal.remove(); });
    }
}

function renderUpcomingEvents() {
    const container = document.getElementById('calendarEventsList');
    if (!container) return;
    
    const userEvents = JSON.parse(localStorage.getItem('churchEventsAdmin')) || [];
    const today = new Date().toISOString().split('T')[0];
    
    const upcoming = [...userEvents, ...specialEvents]
        .filter(e => e.date >= today)
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 10);
    
    if (upcoming.length === 0) {
        container.innerHTML = '<p class="no-events">No upcoming events.</p>';
    } else {
        container.innerHTML = upcoming.map(e => `
            <div class="calendar-event-item">
                <h4>${escapeHtml(e.title)}</h4>
                <span>${formatDate(e.date)}${e.time ? ' at ' + e.time : ''}${e.location ? ' - ' + escapeHtml(e.location) : ''}</span>
            </div>
        `).join('');
    }
}

function addEvent() {
    const event = {
        id: Date.now(),
        title: document.getElementById('eventTitle').value,
        date: document.getElementById('eventDate').value,
        time: document.getElementById('eventTime').value,
        location: document.getElementById('eventLocation').value,
        category: document.getElementById('eventCategory').value
    };
    
    const events = JSON.parse(localStorage.getItem('churchEvents')) || [];
    events.push(event);
    localStorage.setItem('churchEvents', JSON.stringify(events));
    
    document.getElementById('addEventForm').reset();
    renderCalendar();
    alert('Event added!');
}

// ===== PHOTO GALLERY =====
function initGallery() {
    renderGallery();
    
    document.querySelectorAll('.gallery-filter').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.gallery-filter').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            filterGallery(this.dataset.filter);
        });
    });
    
    document.getElementById('galleryUploadForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        uploadPhotos();
    });
}

function renderGallery(photos = null) {
    const container = document.getElementById('galleryGrid');
    const allPhotos = JSON.parse(localStorage.getItem('churchGallery')) || [];
    const displayPhotos = photos || allPhotos;
    
    if (container) {
        if (displayPhotos.length === 0) {
            container.innerHTML = '<p class="no-gallery">No photos uploaded yet.</p>';
        } else {
            container.innerHTML = displayPhotos.map(photo => `
                <div class="gallery-item" data-category="${photo.category}">
                    <img src="${photo.data}" alt="${escapeHtml(photo.title)}">
                    <div class="gallery-item-overlay">
                        <h4>${escapeHtml(photo.title)}</h4>
                    </div>
                </div>
            `).join('');
        }
    }
}

function filterGallery(category) {
    const allPhotos = JSON.parse(localStorage.getItem('churchGallery')) || [];
    if (category === 'all') {
        renderGallery(allPhotos);
    } else {
        renderGallery(allPhotos.filter(p => p.category === category));
    }
}

function uploadPhotos() {
    const fileInput = document.getElementById('photoFile');
    const title = document.getElementById('photoTitle').value;
    const category = document.getElementById('photoCategory').value;
    
    if (fileInput.files.length === 0) {
        alert('Please select photos');
        return;
    }
    
    const photos = JSON.parse(localStorage.getItem('churchGallery')) || [];
    let uploaded = 0;
    
    Array.from(fileInput.files).forEach(file => {
        const reader = new FileReader();
        reader.onload = function(e) {
            photos.push({
                id: Date.now() + Math.random(),
                title: title || 'Untitled',
                category: category,
                data: e.target.result,
                date: new Date().toLocaleDateString()
            });
            uploaded++;
            if (uploaded === fileInput.files.length) {
                localStorage.setItem('churchGallery', JSON.stringify(photos));
                renderGallery();
                document.getElementById('galleryUploadForm').reset();
                alert('Photos uploaded!');
            }
        };
        reader.readAsDataURL(file);
    });
}

// ===== SMALL GROUPS =====
function initGroups() {
    renderGroups();
    
    document.getElementById('createGroupForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        createGroup();
    });
}

function renderGroups() {
    const container = document.getElementById('groupsGrid');
    const groups = JSON.parse(localStorage.getItem('smallGroups')) || [];
    
    const defaultGroups = [
        { id: 'default1', name: 'Bible Study Groups', type: 'bible-study', description: 'Weekly Bible study sessions for all ages', icon: 'fa-bible' },
        { id: 'default2', name: 'Cell Groups', type: 'cell-group', description: 'Small fellowship groups meeting in homes', icon: 'fa-users' },
        { id: 'default3', name: 'Prayer Groups', type: 'prayer-group', description: 'Prayer groups for specific needs', icon: 'fa-praying-hands' },
        { id: 'default4', name: 'Support Groups', type: 'support-group', description: 'Support for various life situations', icon: 'fa-hands-helping' }
    ];
    
    const displayGroups = [...defaultGroups, ...groups];
    
    if (container) {
        container.innerHTML = displayGroups.map(g => `
            <div class="group-card">
                <div class="group-icon"><i class="fas ${g.icon || 'fa-users'}"></i></div>
                <h4>${escapeHtml(g.name)}</h4>
                <p>${escapeHtml(g.description || 'Join us for fellowship and growth')}</p>
                <button class="join-group-btn" onclick="showGroupDetails('${g.id}')">View Groups</button>
            </div>
        `).join('');
    }
}

function createGroup() {
    const group = {
        id: Date.now(),
        name: document.getElementById('groupName').value,
        type: document.getElementById('groupType').value,
        leader: document.getElementById('groupLeader').value,
        contact: document.getElementById('groupContact').value,
        description: document.getElementById('groupDescription').value,
        schedule: document.getElementById('groupSchedule').value,
        members: 1,
        created: new Date().toLocaleDateString()
    };
    
    const groups = JSON.parse(localStorage.getItem('smallGroups')) || [];
    groups.push(group);
    localStorage.setItem('smallGroups', JSON.stringify(groups));
    
    document.getElementById('createGroupForm').reset();
    renderGroups();
    alert('Group created!');
}

function showGroupDetails(id) {
    alert('Group details coming soon!');
}

// ===== DAILY DEVOTIONALS =====
const defaultDevotionals = [
    { title: "Trust in the Lord", verse: "Proverbs 3:5-6", text: "Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths. Today, as you face challenges and uncertainties, remember that God is in control. He knows the path ahead and will guide you every step of the way. Trust Him completely.", prayer: "Dear Lord, help me to trust You in all circumstances. Guide my steps and fill my heart with peace. Amen." },
    { title: "Love One Another", verse: "John 13:34", text: "A new command I give you: Love one another. As I have loved you, so you must love one another. The love we share as brothers and sisters in Christ is a powerful witness to the world. Let us show unconditional love to everyone we meet today.", prayer: "Lord, help me to love others as You love me. Give me patience and compassion. Amen." },
    { title: "Be Strong and Courageous", verse: "Joshua 1:9", text: "Be strong and courageous. Do not be afraid; do not be discouraged, for the Lord your God will be with you wherever you go. God promises to be with us in every situation. We need not fear because He goes before us and walks beside us.", prayer: "Father, give me strength and courage to face today. Help me to remember You are always with me. Amen." },
    { title: "The Power of Prayer", verse: "Philippians 4:6", text: "Do not be anxious about anything, but in every situation, by prayer and petition, with thanksgiving, present your requests to God. Prayer is our direct line to God. Through prayer, we find peace, guidance, and strength for every challenge.", prayer: "Lord, teach me to pray without ceasing. Help me to bring all my worries to You. Amen." },
    { title: "Walking in Light", verse: "1 John 1:7", text: "But if we walk in the light, as he is in the light, we have fellowship with one another, and the blood of Jesus, his Son, purifies us from all sin. Living in the light means being honest about our faults and allowing God to purify us.", prayer: "Lord, help me to walk in Your light. Cleanse me from all unrighteousness. Amen." },
    { title: "Fruit of the Spirit", verse: "Galatians 5:22-23", text: "But the fruit of the Spirit is love, joy, peace, patience, kindness, goodness, faithfulness, gentleness and self-control. The Holy Spirit produces these qualities in us as we grow in our relationship with Christ.", prayer: "Holy Spirit, produce Your fruit in my life. Help me to become more like Christ each day. Amen." },
    { title: "He is Faithful", verse: "Lamentations 3:23", text: "Great is your faithfulness; my soul says, 'Your compassions never fail. They are new every morning; great is your faithfulness.' God's faithfulness is unwavering. Each day brings new mercies and fresh starts.", prayer: "Thank You, Lord, for Your faithful love. Help me to trust Your promises today. Amen." },
    { title: "God's Promises", verse: "2 Peter 1:4", text: "By which he has granted to us his precious and very great promises, that through these you may become partakers of the divine nature. God's promises are sure and trustworthy. He has promised to never leave us nor forsake us.", prayer: "Thank You, Lord, for Your precious promises. Help me to hold onto them always. Amen." },
    { title: "Our Identity in Christ", verse: "2 Corinthians 5:17", text: "Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come. In Christ, we are made new. Our past is forgiven and our future is secure.", prayer: "Lord, thank You for making me a new creation. Help me to live in this new identity. Amen." },
    { title: "The Great Commission", verse: "Matthew 28:19-20", text: "Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit. We are called to share the good news with the world.", prayer: "Give me courage, Lord, to share Your love with others. Use me to make disciples. Amen." },
    { title: "Do Not Worry", verse: "Matthew 6:33-34", text: "But seek first the kingdom of God and his righteousness, and all these things will be added to you. Therefore do not be anxious about tomorrow, for tomorrow will be anxious for itself. God knows our needs.", prayer: "Lord, help me to seek Your kingdom first and trust You for all my needs. Amen." },
    { title: "The Shepherd's Care", verse: "Psalm 23:1-4", text: "The Lord is my shepherd; I shall not be in want. He makes me lie down in green pastures. He leads me beside still waters. He restores my soul. Even though I walk through the darkest valley, I will fear no evil.", prayer: "Thank You, Lord, for being my Shepherd. Lead me and restore my soul. Amen." },
    { title: "Wisdom from Above", verse: "James 1:5", text: "If any of you lacks wisdom, let him ask of God, who gives generously to all without reproach, and it will be given him. God generously gives wisdom to those who ask.", prayer: "Lord, give me wisdom to make right decisions. Help me to ask You for guidance. Amen." },
    { title: "The Light of the World", verse: "Matthew 5:14-16", text: "You are the light of the world. A city set on a hill cannot be hidden. Let your light shine before others, so that they may see your good works and give glory to your Father who is in heaven.", prayer: "Help me to let my light shine, Lord, so that others may see You in me. Amen." },
    { title: "Victory Through Christ", verse: "1 Corinthians 15:57", text: "But thanks be to God, who gives us the victory through our Lord Jesus Christ. Through Christ, we have victory over sin, death, and the enemy.", prayer: "Thank You, Lord, for the victory I have in Christ. Help me to walk in that victory. Amen." },
    { title: "Pressing On", verse: "Philippians 3:14", text: "I press on toward the goal for the prize of the upward call of God in Christ Jesus. Let us keep pressing on toward the goal of eternal life with Christ.", prayer: "Lord, help me to press on toward the goal. Keep me focused on the prize. Amen." },
    { title: "The Peace of God", verse: "Philippians 4:6-7", text: "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.", prayer: "Lord, guard my heart with Your peace. Help me to bring all my worries to You. Amen." },
    { title: "Called to Serve", verse: "1 Peter 4:10", text: "As each has received a gift, use it to serve one another, as good stewards of God's varied grace. We are all given gifts to serve others. Let's use them for God's glory.", prayer: "Show me how to use my gifts, Lord, to serve others and bring glory to You. Amen." },
    { title: "The Vine and Branches", verse: "John 15:5", text: "I am the vine; you are the branches. Whoever abides in me and I in him, he it is that bears much fruit, for apart from me you can do nothing. We must remain connected to Christ to bear fruit.", prayer: "Lord, help me to remain in You. May I bear much fruit for Your glory. Amen." },
    { title: "Salvation by Grace", verse: "Ephesians 2:8-9", text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God, not a result of works, so that no one may boast. Salvation is a gift from God, not something we earn.", prayer: "Thank You, Lord, for the gift of salvation. Help me to share this gift with others. Amen." },
    { title: "Love is from God", verse: "1 John 4:7-8", text: "Beloved, let us love one another, for love is from God, and whoever loves has been born of God and knows God. Anyone who does not love does not know God, because God is love.", prayer: "Lord, pour Your love into my heart. Help me to love others as You love me. Amen." },
    { title: "The Armor of God", verse: "Ephesians 6:10-11", text: "Finally, be strong in the Lord and in the strength of his might. Put on the full armor of God, so that you may be able to stand against the schemes of the devil. We need God's armor to fight spiritual battles.", prayer: "Lord, put on me Your armor. Strengthen me to stand against the enemy. Amen." },
    { title: "The Promise of the Holy Spirit", verse: "Acts 1:8", text: "But you will receive power when the Holy Spirit has come upon you, and you will be my witnesses in Jerusalem and in all Judea and Samaria, and to the end of the earth. The Holy Spirit gives us power to be witnesses.", prayer: "Holy Spirit, come upon me with power. Use me to be Your witness. Amen." },
    { title: "Renewed Minds", verse: "Romans 12:2", text: "Do not be conformed to this world, but be transformed by the renewal of your mind, that by testing you may discern what is the will of God, what is good and acceptable and perfect.", prayer: "Lord, renew my mind. Help me to discern Your will and walk in it. Amen." },
    { title: "The Word of God", verse: "Psalm 119:105", text: "Your word is a lamp to my feet and a light to my path. The Bible guides us and shows us the way to go.", prayer: "Lord, let Your word be a lamp to my feet. Guide me with Your light. Amen." },
    { title: "Our Helper", verse: "John 14:26", text: "But the Helper, the Holy Spirit, whom the Father will send in my name, he will teach you all things and bring to your remembrance all that I have said to you. The Holy Spirit is our Helper and Teacher.", prayer: "Thank You, Holy Spirit, for being my Helper. Teach me all things. Amen." },
    { title: "The Good Shepherd", verse: "John 10:11", text: "I am the good shepherd. The good shepherd lays down his life for the sheep. Jesus is our Good Shepherd who cares for us and protects us.", prayer: "Thank You, Jesus, for being my Good Shepherd. Lead me and protect me always. Amen." },
    { title: "The Bread of Life", verse: "John 6:35", text: "Jesus said to them, 'I am the bread of life; whoever comes to me shall not hunger, and whoever believes in me shall never thirst.' Jesus satisfies our deepest needs.", prayer: "Lord, satisfy my hunger and thirst with Your presence. You are my everything. Amen." },
    { title: "Living Sacrifices", verse: "Romans 12:1", text: "I appeal to you therefore, brothers, by the mercies of God, to present your bodies as a living sacrifice, holy and acceptable to God, which is your spiritual worship. We are called to live for God.", prayer: "Lord, help me to present my life as a living sacrifice, holy and acceptable to You. Amen." },
    { title: "The God of All Comfort", verse: "2 Corinthians 1:3-4", text: "Blessed be the God and Father of our Lord Jesus Christ, the Father of mercies and the God of all comfort, who comforts us in all our affliction. God comforts us so we can comfort others.", prayer: "Thank You, Lord, for Your comfort. Help me to comfort others as You have comforted me. Amen." },
    { title: "Everlasting Love", verse: "Jeremiah 31:3", text: "I have loved you with an everlasting love; therefore I have continued my faithfulness to you. God's love is everlasting and never changes.", prayer: "Thank You, Lord, for Your everlasting love. Help me to remain faithful to You. Amen." }
];

let currentDevotionalIndex = 0;

function initDevotionals() {
    renderTodaysDevotional();
    renderKeyTexts();
    
    document.getElementById('prevDevotional')?.addEventListener('click', () => {
        currentDevotionalIndex = (currentDevotionalIndex - 1 + defaultDevotionals.length) % defaultDevotionals.length;
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now - start;
        const dayOfYear = Math.ceil(diff / (1000 * 60 * 60 * 24));
        const newIndex = (dayOfYear - 1 + currentDevotionalIndex) % defaultDevotionals.length;
        const devo = defaultDevotionals[newIndex];
        document.getElementById('devotionalTitle').textContent = devo.title;
        document.getElementById('devotionalVerse').textContent = devo.verse;
        document.getElementById('devotionalText').textContent = devo.text;
        document.getElementById('devotionalPrayer').innerHTML = `<strong>Prayer:</strong> ${devo.prayer}`;
    });
    
    document.getElementById('nextDevotional')?.addEventListener('click', () => {
        currentDevotionalIndex = (currentDevotionalIndex + 1) % defaultDevotionals.length;
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now - start;
        const dayOfYear = Math.ceil(diff / (1000 * 60 * 60 * 24));
        const newIndex = (dayOfYear - 1 + currentDevotionalIndex) % defaultDevotionals.length;
        const devo = defaultDevotionals[newIndex];
        document.getElementById('devotionalTitle').textContent = devo.title;
        document.getElementById('devotionalVerse').textContent = devo.verse;
        document.getElementById('devotionalText').textContent = devo.text;
        document.getElementById('devotionalPrayer').innerHTML = `<strong>Prayer:</strong> ${devo.prayer}`;
    });
    
    document.getElementById('markReadingComplete')?.addEventListener('click', markReadingComplete);
    initReadingPlan();
    
    document.getElementById('devotionalUploadForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        addNewDevotional();
    });
    
    document.getElementById('addKeyTextForm')?.addEventListener('submit', function(e) {
        e.preventDefault();
        addKeyText();
    });
}

function renderTodaysDevotional() {
    const titleEl = document.getElementById('devotionalTitle');
    const verseEl = document.getElementById('devotionalVerse');
    const textEl = document.getElementById('devotionalText');
    const prayerEl = document.getElementById('devotionalPrayer');
    
    if (!titleEl || !verseEl || !textEl || !prayerEl) {
        console.log('Devotional elements not found yet');
        return;
    }
    
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const dayOfYear = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    const devoIndex = (dayOfYear - 1) % defaultDevotionals.length;
    const devo = defaultDevotionals[devoIndex];
    
    document.getElementById('devotionalDate').textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    titleEl.textContent = devo.title;
    verseEl.textContent = devo.verse;
    textEl.textContent = devo.text;
    prayerEl.innerHTML = `<strong>Prayer:</strong> ${devo.prayer}`;
    
    renderArchive();
}

function renderArchive() {
    const container = document.getElementById('devotionalArchive');
    if (!container) return;
    
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 0);
    const diff = now - start;
    const dayOfYear = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    const startIndex = (dayOfYear - 1) % defaultDevotionals.length;
    const archiveItems = [];
    
    for (let i = 1; i <= 4; i++) {
        const idx = (startIndex + i) % defaultDevotionals.length;
        archiveItems.push(defaultDevotionals[idx]);
    }
    
    container.innerHTML = archiveItems.map((d, i) => `
        <div class="archive-item" onclick="loadArchiveDevotional(${(startIndex + i + 1) % defaultDevotionals.length})">
            <strong>${d.title}</strong>
            <span>${d.verse}</span>
        </div>
    `).join('');
}

function loadArchiveDevotional(index) {
    currentDevotionalIndex = index;
    renderTodaysDevotional();
}

function initReadingPlan() {
    const year = new Date().getFullYear();
    const plan = JSON.parse(localStorage.getItem(`readingPlan_${year}`)) || { total: 0, completed: [] };
    const today = new Date().toISOString().split('T')[0];
    
    const progress = (plan.completed.length / 365) * 100;
    document.getElementById('readingProgress').style.width = `${Math.min(progress, 100)}%`;
    document.getElementById('readingStatus').textContent = `You have completed ${plan.completed.length} days of reading this year.`;
}

function markReadingComplete() {
    const year = new Date().getFullYear();
    const today = new Date().toISOString().split('T')[0];
    const plan = JSON.parse(localStorage.getItem(`readingPlan_${year}`)) || { total: 0, completed: [] };
    
    if (!plan.completed.includes(today)) {
        plan.completed.push(today);
        localStorage.setItem(`readingPlan_${year}`, JSON.stringify(plan));
        initReadingPlan();
        alert('Great job! Today\'s reading marked complete!');
    } else {
        alert('You already marked today\'s reading complete!');
    }
}

function formatDate(dateStr) {
    return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

// ===== DEVOTIONAL FORM FUNCTIONS =====
function showDevotionalForm() {
    const form = document.getElementById('addDevotionalForm');
    if (form) form.style.display = 'block';
}

function hideDevotionalForm() {
    const form = document.getElementById('addDevotionalForm');
    if (form) form.style.display = 'none';
    document.getElementById('devotionalUploadForm').reset();
}

function addNewDevotional() {
    const title = document.getElementById('devotionalTitleInput').value;
    const verse = document.getElementById('devotionalVerseInput').value;
    const text = document.getElementById('devotionalTextInput').value;
    const prayer = document.getElementById('devotionalPrayerInput').value;
    
    const newDevotional = { title, verse, text, prayer };
    
    const customDevotionals = getCustomDevotionals();
    customDevotionals.unshift(newDevotional);
    localStorage.setItem('customDevotionals', JSON.stringify(customDevotionals));
    
    loadDevotionals();
    currentDevotionalIndex = 0;
    renderTodaysDevotional();
    hideDevotionalForm();
    alert('Devotional added successfully!');
}

// ===== KEY TEXTS FUNCTIONS =====
const allKeyTexts = [
    { verse: "John 3:16", text: "For God so loved the world that he gave his one and only Son, that whoever believes in him shall not perish but have eternal life." },
    { verse: "Psalm 23:1", text: "The Lord is my shepherd; I shall not be in want." },
    { verse: "Romans 8:28", text: "And we know that in all things God works for the good of those who love him, who have been called according to his purpose." },
    { verse: "Isaiah 40:31", text: "But they who wait for the Lord shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint." },
    { verse: "Philippians 4:13", text: "I can do all things through him who strengthens me." },
    { verse: "Proverbs 3:5-6", text: "Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths." },
    { verse: "Jeremiah 29:11", text: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope." },
    { verse: "Matthew 11:28", text: "Come to me, all who labor and are heavy laden, and I will give you rest." },
    { verse: "2 Corinthians 5:17", text: "Therefore, if anyone is in Christ, he is a new creation. The old has passed away; behold, the new has come." },
    { verse: "Psalm 119:105", text: "Your word is a lamp to my feet and a light to my path." },
    { verse: "Acts 1:8", text: "But you will receive power when the Holy Spirit has come upon you, and you will be my witnesses in Jerusalem and in all Judea and Samaria, and to the end of the earth." },
    { verse: "Romans 12:2", text: "Do not be conformed to this world, but be transformed by the renewal of your mind, that by testing you may discern what is the will of God, what is good and acceptable and perfect." },
    { verse: "1 Peter 5:7", text: "Casting all your anxieties on him, because he cares for you." },
    { verse: "John 14:6", text: "Jesus said to him, 'I am the way, and the truth, and the life. No one comes to the Father except through me.'" },
    { verse: "Psalm 46:1", text: "God is our refuge and strength, a very present help in trouble." },
    { verse: "Exodus 14:14", text: "The Lord will fight for you, and you have only to be silent." },
    { verse: "Deuteronomy 31:6", text: "Be strong and courageous. Do not fear or be in dread of them, for it is the Lord your God who goes with you. He will not leave you or forsake you." },
    { verse: "1 John 4:8", text: "Anyone who does not love does not know God, because God is love." },
    { verse: "Psalm 34:18", text: "The Lord is near to the brokenhearted and saves those who are crushed in spirit." },
    { verse: "Ephesians 2:8", text: "For by grace you have been saved through faith. And this is not your own doing; it is the gift of God." },
    { verse: "Galatians 6:9", text: "And let us not grow weary of doing good, for in due season we will reap, if we do not give up." },
    { verse: "Joshua 1:9", text: "Have I not commanded you? Be strong and courageous. Do not be frightened, and do not be dismayed, for the Lord your God is with you wherever you go." },
    { verse: "Matthew 6:33", text: "But seek first the kingdom of God and his righteousness, and all these things will be added to you." },
    { verse: "Romans 10:9", text: "Because, if you confess with your mouth that Jesus is Lord and believe in your heart that God raised him from the dead, you will be saved." },
    { verse: "Psalm 127:1", text: "Unless the Lord builds the house, those who build it labor in vain. Unless the Lord watches over the city, the watchman stays awake in vain." },
    { verse: "Isaiah 41:10", text: "Fear not, for I am with you; be not dismayed, for I am your God; I will strengthen you, I will help you, I will uphold you with my righteous right hand." },
    { verse: "Colossians 3:23", text: "Whatever you do, work heartily, as for the Lord and not for men." },
    { verse: "James 1:5", text: "If any of you lacks wisdom, let him ask of God, who gives generously to all without reproach, and it will be given him." },
    { verse: "Psalm 37:4", text: "Delight yourself in the Lord, and he will give you the desires of your heart." },
    { verse: "Matthew 28:19-20", text: "Go therefore and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit, teaching them to observe all that I have commanded you. And behold, I am with you always, to the end of the age." },
    { verse: "1 Corinthians 16:14", text: "Let all that you do be done in love." }
];

function renderKeyTexts() {
    try {
        const container = document.getElementById('keyTextsGrid');
        if (!container) {
            console.log('Key texts container not found');
            return;
        }
        
        const now = new Date();
        const start = new Date(now.getFullYear(), 0, 0);
        const diff = now - start;
        const dayOfYear = Math.ceil(diff / (1000 * 60 * 60 * 24));
        
        const todayIndex = (dayOfYear - 1) % allKeyTexts.length;
        const todayKeyText = allKeyTexts[todayIndex];
        
        const nextTexts = [];
        for (let i = 1; i <= 3; i++) {
            nextTexts.push(allKeyTexts[(todayIndex + i) % allKeyTexts.length]);
        }
        
        const displayedTexts = [todayKeyText, ...nextTexts];
        
        container.innerHTML = displayedTexts.map(kt => `
            <div class="key-text-card">
                <p class="key-text-verse">${escapeHtml(kt.verse)}</p>
                <p class="key-text-text">${escapeHtml(kt.text)}</p>
            </div>
        `).join('');
    } catch (err) {
        console.error('Error rendering key texts:', err);
    }
}

function addKeyText() {
    const verse = document.getElementById('keyTextVerse').value;
    const text = document.getElementById('keyTextContent').value;
    
    const keyTexts = JSON.parse(localStorage.getItem('keyTexts')) || [];
    keyTexts.push({ verse, text });
    localStorage.setItem('keyTexts', JSON.stringify(keyTexts));
    
    renderKeyTexts();
    document.getElementById('addKeyTextForm').reset();
    alert('Key text added!');
}

function toggleMpesaSteps() {
    // Using inline onclick now - this function kept for compatibility
}

// BLOG / NEWS FUNCTIONALITY
function loadBlogPosts() {
    const blogGrid = document.getElementById("blogGrid");
    if (!blogGrid) return;
    
    const posts = [];
    
    // Get announcements
    const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");
    announcements.forEach(a => {
        posts.push({
            id: a.id,
            type: "announcement",
            title: a.title,
            content: a.content,
            date: a.date,
            created: a.created || a.date
        });
    });
    
    // Get elders announcements
    const eldersAnnouncements = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
    eldersAnnouncements.forEach(a => {
        posts.push({
            id: a.id,
            type: "announcement",
            title: a.title,
            content: a.content,
            date: a.date,
            created: a.date
        });
    });
    
    // Get custom blog posts
    const blogPosts = JSON.parse(localStorage.getItem("churchBlogPosts") || "[]");
    blogPosts.forEach(b => {
        posts.push({
            id: b.id,
            type: b.type || "devotional",
            title: b.title,
            content: b.content,
            date: b.date,
            created: b.created || b.date
        });
    });
    
    // Sort by date (newest first)
    posts.sort((a, b) => new Date(b.created) - new Date(a.created));
    
    if (posts.length === 0) {
        blogGrid.innerHTML = `
            <div class="blog-empty">
                <i class="fas fa-newspaper"></i>
                <h3>No posts yet</h3>
                <p>Check back later for church news and updates.</p>
            </div>
        `;
        return;
    }
    
    blogGrid.innerHTML = posts.slice(0, 6).map(post => `
        <article class="blog-card">
            <div class="blog-card-badge ${post.type}">${post.type}</div>
            <h3 class="blog-card-title">${escapeHtml(post.title)}</h3>
            <p class="blog-card-date">${post.date}</p>
            <p class="blog-card-excerpt">${escapeHtml(post.content.substring(0, 150))}${post.content.length > 150 ? '...' : ''}</p>
            <button class="read-more-btn" onclick="viewBlogPost(${post.id})">Read More</button>
        </article>
    `).join("");
    
    // Show load more if there are more posts
    const loadMoreBtn = document.getElementById("loadMoreBlog");
    if (loadMoreBtn) {
        loadMoreBtn.style.display = posts.length > 6 ? "block" : "none";
    }
}

function viewBlogPost(id) {
    const posts = JSON.parse(localStorage.getItem("announcements") || "[]");
    const elders = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
    const blog = JSON.parse(localStorage.getItem("churchBlogPosts") || "[]");
    
    const allPosts = [...posts, ...elders, ...blog];
    const post = allPosts.find(p => p.id === id);
    
    if (post) {
        alert(`${post.title}\n\n${post.date}\n\n${post.content}`);
    }
}

// Blog tab functionality
document.addEventListener("DOMContentLoaded", function() {
    const blogTabs = document.querySelectorAll(".blog-tab");
    blogTabs.forEach(tab => {
        tab.addEventListener("click", function() {
            // Remove active class from all
            blogTabs.forEach(t => t.classList.remove("active"));
            // Add to clicked
            this.classList.add("active");
            // Filter posts
            filterBlogPosts(this.dataset.tab);
        });
    });
    
    loadBlogPosts();
});

function filterBlogPosts(type) {
    const blogGrid = document.getElementById("blogGrid");
    if (!blogGrid) return;
    
    const posts = [];
    
    if (type === "all" || type === "announcement") {
        const announcements = JSON.parse(localStorage.getItem("announcements") || "[]");
        const eldersAnnouncements = JSON.parse(localStorage.getItem("eldersAnnouncements") || "[]");
        [...announcements, ...eldersAnnouncements].forEach(a => {
            posts.push({
                id: a.id,
                type: "announcement",
                title: a.title,
                content: a.content,
                date: a.date,
                created: a.date
            });
        });
    }
    
    if (type === "all" || type === "devotional") {
        const blogPosts = JSON.parse(localStorage.getItem("churchBlogPosts") || "[]");
        blogPosts.filter(b => b.type === "devotional").forEach(b => {
            posts.push({ ...b, type: "devotional" });
        });
    }
    
    if (type === "all" || type === "activity") {
        const blogPosts = JSON.parse(localStorage.getItem("churchBlogPosts") || "[]");
        blogPosts.filter(b => b.type === "activity").forEach(b => {
            posts.push({ ...b, type: "activity" });
        });
    }
    
    posts.sort((a, b) => new Date(b.created || b.date) - new Date(a.created || a.date));
    
    if (posts.length === 0) {
        blogGrid.innerHTML = `
            <div class="blog-empty">
                <i class="fas fa-newspaper"></i>
                <h3>No posts found</h3>
                <p>No posts in this category yet.</p>
            </div>
        `;
        return;
    }
    
    blogGrid.innerHTML = posts.slice(0, 6).map(post => `
        <article class="blog-card">
            <div class="blog-card-badge ${post.type}">${post.type}</div>
            <h3 class="blog-card-title">${escapeHtml(post.title)}</h3>
            <p class="blog-card-date">${post.date}</p>
            <p class="blog-card-excerpt">${escapeHtml(post.content.substring(0, 150))}${post.content.length > 150 ? '...' : ''}</p>
            <button class="read-more-btn" onclick="viewBlogPost(${post.id})">Read More</button>
        </article>
    `).join("");
}

// MEMBER PORTAL FUNCTIONALITY
function toggleMemberLogin() {
    const message = document.getElementById("memberLoginMessage");
    const form = document.getElementById("memberLoginForm");
    const loginPrompt = document.querySelector(".login-prompt");
    
    if (form.style.display === "none") {
        form.style.display = "block";
        if (loginPrompt) loginPrompt.style.display = "none";
    } else {
        form.style.display = "none";
        if (loginPrompt) loginPrompt.style.display = "block";
    }
}

document.addEventListener("DOMContentLoaded", function() {
    initMemberPortal();
});

function initMemberPortal() {
    const loginForm = document.getElementById("memberLoginForm");
    const dashboard = document.getElementById("memberDashboard");
    const isLoggedIn = localStorage.getItem("memberLoggedIn") === "true";
    
    if (isLoggedIn && dashboard) {
        document.getElementById("memberLoginMessage").style.display = "none";
        dashboard.style.display = "block";
        const name = localStorage.getItem("memberName") || "Member";
        document.getElementById("memberName").textContent = name;
        
        // Scroll to members section
        document.getElementById("members").scrollIntoView({ behavior: "smooth" });
        
        // Auto-show forum if already logged in
        setTimeout(function() {
            document.getElementById("privateContent").style.display = "block";
            showMemberForum();
        }, 200);
    }
}

// Handle member login form submission directly
function handleMemberLogin(e) {
    e.preventDefault();
    
    const username = document.getElementById("memberUsername").value;
    const password = document.getElementById("memberPassword").value;
    
    // Check password - must be "Church"
    if ((password === "Church" || password === "church") && username) {
        localStorage.setItem("memberLoggedIn", "true");
        localStorage.setItem("memberName", username);
        localStorage.setItem("memberUsername", username);
        
        // Add to members list in admin panel
        const members = JSON.parse(localStorage.getItem("churchMembers") || "[]");
        const memberExists = members.some(m => m.name.toLowerCase() === username.toLowerCase());
        if (!memberExists) {
            members.push({
                id: Date.now(),
                name: username,
                phone: "",
                email: "",
                membershipDate: new Date().toLocaleDateString(),
                status: "Active",
                ministry: "Member"
            });
            localStorage.setItem("churchMembers", JSON.stringify(members));
        }
        
        // Show dashboard
        document.getElementById("memberLoginMessage").style.display = "none";
        document.getElementById("memberDashboard").style.display = "block";
        document.getElementById("memberName").textContent = username;
        
        // Show private content area
        document.getElementById("privateContent").style.display = "block";
        
        // Scroll to members section
        document.getElementById("members").scrollIntoView({ behavior: "smooth" });
        
        // Load forum
        showMemberForum();
        
        // Reset form
        document.getElementById("memberLoginForm").reset();
        
        return false;
    } else if (!username) {
        alert("Please enter your name");
        return false;
    } else {
        alert("Incorrect password. Please try again.");
        return false;
    }
}

function memberLogout() {
    if (confirm("Logout?")) {
        localStorage.removeItem("memberLoggedIn");
        localStorage.removeItem("memberName");
        localStorage.removeItem("memberUsername");
        
        document.getElementById("memberLoginMessage").style.display = "block";
        document.getElementById("memberDashboard").style.display = "none";
    }
}

function showEventRegistration() {
    const content = document.getElementById("privateContent");
    const title = document.getElementById("privateContentTitle");
    const body = document.getElementById("privateContentBody");
    
    title.textContent = "Event Registrations";
    body.innerHTML = `
        <p>Available events will appear here.</p>
        <div class="form-card">
            <h4>Register for an Event</h4>
            <select id="eventSelect">
                <option value="">Select Event</option>
                <option value="1">Youth Camp 2026</option>
                <option value="2">Bible Study Series</option>
                <option value="3">Community Service</option>
            </select>
            <button type="button" onclick="registerForEvent()">Register</button>
        </div>
    `;
    content.style.display = "block";
}

function registerForEvent() {
    alert("Registration submitted! You will receive confirmation.");
}

function showPrivateMessages() {
    const content = document.getElementById("privateContent");
    const title = document.getElementById("privateContentTitle");
    const body = document.getElementById("privateContentBody");
    
    const messages = JSON.parse(localStorage.getItem("memberMessages") || "[]");
    
    title.textContent = "Private Messages";
    if (messages.length === 0) {
        body.innerHTML = '<p>No private messages.</p>';
    } else {
        body.innerHTML = messages.map(m => `
            <div class="message-item">
                <strong>${m.from}</strong>
                <span>${m.date}</span>
                <p>${m.content}</p>
            </div>
        `).join("");
    }
    content.style.display = "block";
}

function showResources() {
    const content = document.getElementById("privateContent");
    const title = document.getElementById("privateContentTitle");
    const body = document.getElementById("privateContentBody");
    
    title.textContent = "Download Resources";
    body.innerHTML = `
        <div class="resources-list">
            <div class="resource-item">
                <i class="fas fa-file-pdf"></i>
                <div>
                    <h4>Sabbath School Guide</h4>
                    <p>Weekly study material</p>
                </div>
                <button>Download</button>
            </div>
            <div class="resource-item">
                <i class="fas fa-file-audio"></i>
                <div>
                    <h4>Hymn Booklet</h4>
                    <p>Church hymns collection</p>
                </div>
                <button>Download</button>
            </div>
            <div class="resource-item">
                <i class="fas fa-file-book"></i>
                <div>
                    <h4>Bible Reading Plan</h4>
                    <p>1-Year reading schedule</p>
                </div>
                <button>Download</button>
            </div>
        </div>
    `;
    content.style.display = "block";
}

function showProfile() {
    const content = document.getElementById("privateContent");
    const title = document.getElementById("privateContentTitle");
    const body = document.getElementById("privateContentBody");
    const username = localStorage.getItem("memberUsername") || "";
    
    title.textContent = "My Profile";
    body.innerHTML = `
        <form class="profile-form">
            <label>Name</label>
            <input type="text" value="${username}" disabled>
            <label>Email</label>
            <input type="email" placeholder="Your email">
            <label>Phone</label>
            <input type="tel" placeholder="Phone number">
            <button type="button" onclick="saveProfile()">Save Changes</button>
        </form>
    `;
    content.style.display = "block";
}

function saveProfile() {
    alert("Profile saved!");
}

// MEMBER FORUM FUNCTIONALITY
function showMemberForum() {
    const content = document.getElementById("privateContent");
    const title = document.getElementById("privateContentTitle");
    const body = document.getElementById("privateContentBody");
    
    if (!content || !title || !body) {
        alert("Forum container not found. Please refresh the page.");
        return;
    }
    
    // Make sure content is visible
    content.style.display = "block";
    
    const currentUser = localStorage.getItem("memberName") || "Member";
    const posts = JSON.parse(localStorage.getItem("forumPosts") || "[]");
    
    title.textContent = "Member Forum - Welcome " + currentUser;
    body.innerHTML = `
        <div class="forum-new-post">
            <h4>Create New Post</h4>
            <input type="text" id="forumPostTitle" placeholder="Post Title">
            <select id="forumPostCategory">
                <option value="issue">Issue/Concern</option>
                <option value="suggestion">Suggestion</option>
                <option value="discussion">General Discussion</option>
                <option value="prayer">Prayer Request</option>
            </select>
            <textarea id="forumPostContent" placeholder="Share your thoughts..." rows="3"></textarea>
            <button type="button" onclick="createForumPost()">Post</button>
        </div>
        <div class="forum-posts" id="forumPosts">
            ${posts.length === 0 ? '<p class="no-posts">No posts yet. Be the first to start a discussion!</p>' : 
            posts.map(post => `
                <div class="forum-post">
                    <div class="forum-post-header">
                        <strong>${escapeHtml(post.author)}</strong>
                        <span class="post-category ${post.category}">${post.category}</span>
                        <span class="post-date">${post.date}</span>
                    </div>
                    <h4 class="post-title">${escapeHtml(post.title)}</h4>
                    <p class="post-content">${escapeHtml(post.content)}</p>
                    <div class="forum-post-actions">
                        <button onclick="replyToPost(${post.id})"><i class="fas fa-reply"></i> Reply</button>
                        <button onclick="viewReplies(${post.id})"><i class="fas fa-comments"></i> ${post.replies ? post.replies.length : 0} Replies</button>
                    </div>
                    <div class="post-replies" id="replies-${post.id}" style="display: none;">
                        ${(post.replies || []).map(r => `
                            <div class="reply-item">
                                <strong>${escapeHtml(r.author)}</strong>
                                <span>${r.date}</span>
                                <p>${escapeHtml(r.content)}</p>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
    content.style.display = "block";
}

function createForumPost() {
    const title = document.getElementById("forumPostTitle").value;
    const category = document.getElementById("forumPostCategory").value;
    const content = document.getElementById("forumPostContent").value;
    const author = localStorage.getItem("memberName") || "Member";
    
    if (!title || !content) {
        alert("Please enter a title and content");
        return;
    }
    
    const post = {
        id: Date.now(),
        title,
        category,
        content,
        author,
        date: new Date().toLocaleDateString(),
        replies: []
    };
    
    const posts = JSON.parse(localStorage.getItem("forumPosts") || "[]");
    posts.unshift(post);
    localStorage.setItem("forumPosts", JSON.stringify(posts));
    
    showMemberForum();
}

function replyToPost(postId) {
    const replyContent = prompt("Enter your reply:");
    if (!replyContent) return;
    
    const posts = JSON.parse(localStorage.getItem("forumPosts") || "[]");
    const post = posts.find(p => p.id === postId);
    
    if (post) {
        if (!post.replies) post.replies = [];
        post.replies.push({
            author: localStorage.getItem("memberName") || "Member",
            content: replyContent,
            date: new Date().toLocaleDateString()
        });
        
        localStorage.setItem("forumPosts", JSON.stringify(posts));
        showMemberForum();
    }
}

function viewReplies(postId) {
    const repliesDiv = document.getElementById(`replies-${postId}`);
    if (repliesDiv) {
        repliesDiv.style.display = repliesDiv.style.display === "none" ? "block" : "none";
    }
}

// Add key text
