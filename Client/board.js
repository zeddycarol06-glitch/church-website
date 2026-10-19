// Admin PIN - CHANGE THIS TO YOUR DESIRED PIN
const ADMIN_PIN = "omungi2026";

// Run immediately when script loads
(function() {
    // Check if already logged in
    if (sessionStorage.getItem("boardAdminLoggedIn") === "true") {
        document.getElementById("adminOverlay").style.display = "none";
        return;
    }
    
    // Show login overlay
    document.getElementById("adminOverlay").style.display = "flex";
    document.querySelector(".board-nav").style.display = "none";
    document.querySelector(".board-container").style.display = "none";
    
    // Handle login form submission
    document.getElementById("adminLoginForm").addEventListener("submit", function(e) {
        e.preventDefault();
        const enteredPin = document.getElementById("adminPIN").value;
        const errorEl = document.getElementById("loginError");
        
        if (enteredPin === ADMIN_PIN) {
            sessionStorage.setItem("boardAdminLoggedIn", "true");
            document.getElementById("adminOverlay").style.display = "none";
            document.querySelector(".board-nav").style.display = "block";
            document.querySelector(".board-container").style.display = "block";
            initBoardFunctions();
        } else {
            errorEl.textContent = "Invalid PIN. Please try again.";
            document.getElementById("adminPIN").value = "";
        }
    });
})();

// Logout handler
document.getElementById("boardLogout").addEventListener("click", function(e) {
    e.preventDefault();
    sessionStorage.removeItem("boardAdminLoggedIn");
    window.location.href = "index.html";
});

// Initialize all board functions
function initBoardFunctions() {
    // Tab functionality
    const tabBtns = document.querySelectorAll(".tab-btn");
    const tabContents = document.querySelectorAll(".tab-content");

    tabBtns.forEach(btn => {
        btn.addEventListener("click", function() {
            const tab = this.dataset.tab;
            tabBtns.forEach(b => b.classList.remove("active"));
            tabContents.forEach(c => c.classList.remove("active"));
            this.classList.add("active");
            document.getElementById(tab).classList.add("active");
        });
    });

    function updateFinanceSummary() {
        const totalBalance = (totalContributions + totalDonations) - churchExpenses;
        document.getElementById("totalContributions").textContent = "KSh " + totalContributions.toLocaleString();
        document.getElementById("totalDonations").textContent = "KSh " + totalDonations.toLocaleString();
        document.getElementById("totalExpenses").textContent = "KSh " + churchExpenses.toLocaleString();
        document.getElementById("balance").textContent = "KSh " + totalBalance.toLocaleString();
        document.getElementById("statBalance").textContent = "KSh " + totalBalance.toLocaleString();
    }

    // ========== MEMBER MANAGEMENT ==========
    document.getElementById("addMember").addEventListener("click", function() {
        const name = document.getElementById("memberName").value;
        const gender = document.getElementById("memberGender").value;
        const dob = document.getElementById("memberDOB").value;
        const phone = document.getElementById("memberPhone").value;
        const email = document.getElementById("memberEmail").value;
        const address = document.getElementById("memberAddress").value;
        const status = document.getElementById("memberStatus").value;
        const baptism = document.getElementById("memberBaptism").value;
        const baptismDate = document.getElementById("baptismDate").value;
        const ministry = document.getElementById("memberMinistry").value;
        
        if (!name) {
            alert("Please enter member name");
            return;
        }
        
        const member = {
            id: Date.now(),
            name, gender, dob, phone, email, address, status, baptism, baptismDate, ministry,
            dateAdded: new Date().toLocaleDateString()
        };
        
        const members = JSON.parse(localStorage.getItem("churchMembers") || "[]");
        members.push(member);
        localStorage.setItem("churchMembers", JSON.stringify(members));
        
        // Clear form
        document.getElementById("memberName").value = "";
        document.getElementById("memberGender").value = "";
        document.getElementById("memberDOB").value = "";
        document.getElementById("memberPhone").value = "";
        document.getElementById("memberEmail").value = "";
        document.getElementById("memberAddress").value = "";
        document.getElementById("memberStatus").value = "active";
        document.getElementById("memberBaptism").value = "";
        document.getElementById("baptismDate").value = "";
        document.getElementById("memberMinistry").value = "";
        
        renderMembers();
        alert("Member added successfully!");
    });

    function renderMembers(search = "") {
        const members = JSON.parse(localStorage.getItem("churchMembers") || "[]");
        const list = document.getElementById("membersList");
        
        // Filter by search
        const filtered = search ? members.filter(m => 
            m.name.toLowerCase().includes(search.toLowerCase()) ||
            (m.phone && m.phone.includes(search)) ||
            (m.ministry && m.ministry.toLowerCase().includes(search.toLowerCase()))
        ) : members;
        
        // Update member count
        document.getElementById("memberCount").textContent = members.length;
        
        list.innerHTML = filtered.map(m => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${m.name}</strong>
                    <span>${m.gender || ''} ${m.dob ? '- DOB: ' + m.dob : ''}</span>
                    <span>${m.phone || ''} ${m.email ? '- ' + m.email : ''}</span>
                    <span>${m.address || ''}</span>
                    <span class="record-meta">
                        Status: ${m.status} | ${m.baptism === 'yes' ? 'Baptized' : 'Not Baptized'}
                        ${m.ministry ? ' | Ministry: ' + m.ministry : ''}
                        | Added: ${m.dateAdded}
                    </span>
                </div>
                <button class="delete-btn" onclick="deleteMember(${m.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteMember = function(id) {
        if (confirm("Delete this member?")) {
            let members = JSON.parse(localStorage.getItem("churchMembers") || "[]");
            members = members.filter(m => m.id !== id);
            localStorage.setItem("churchMembers", JSON.stringify(members));
            renderMembers();
        }
    };

    // Search functionality
    document.getElementById("searchMembers").addEventListener("input", function(e) {
        renderMembers(e.target.value);
    });
    
    document.getElementById("searchMembersBtn").addEventListener("click", function() {
        const searchValue = document.getElementById("searchMembers").value;
        renderMembers(searchValue);
    });

    renderMembers();

    // ========== STAFF & LEADERSHIP ==========
    document.getElementById("addStaff").addEventListener("click", function() {
        const name = document.getElementById("staffName").value;
        const role = document.getElementById("staffRole").value;
        const responsibility = document.getElementById("staffResponsibility").value;
        const phone = document.getElementById("staffPhone").value;
        const email = document.getElementById("staffEmail").value;
        const loginRole = document.getElementById("staffLoginRole").value;
        const notes = document.getElementById("staffNotes").value;
        
        if (!name) {
            alert("Please enter name");
            return;
        }
        
        const staff = {
            id: Date.now(),
            name, role, responsibility, phone, email, loginRole, notes,
            addedAt: new Date().toLocaleDateString()
        };
        
        const staffList = JSON.parse(localStorage.getItem("churchStaff") || "[]");
        staffList.push(staff);
        localStorage.setItem("churchStaff", JSON.stringify(staffList));
        
        // Clear form
        document.getElementById("staffName").value = "";
        document.getElementById("staffResponsibility").value = "";
        document.getElementById("staffPhone").value = "";
        document.getElementById("staffEmail").value = "";
        document.getElementById("staffLoginRole").value = "";
        document.getElementById("staffNotes").value = "";
        
        renderStaff();
        alert("Staff/Leader added!");
    });

    function renderStaff(search = "", filter = "all") {
        const staffList = JSON.parse(localStorage.getItem("churchStaff") || "[]");
        const list = document.getElementById("staffList");
        
        let filtered = staffList;
        if (filter !== "all") {
            filtered = staffList.filter(s => s.role === filter);
        }
        
        if (search) {
            filtered = filtered.filter(s => 
                s.name.toLowerCase().includes(search.toLowerCase()) ||
                (s.role && s.role.toLowerCase().includes(search.toLowerCase()))
            );
        }
        
        list.innerHTML = filtered.map(s => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${s.name}</strong>
                    <span>${s.role}${s.responsibility ? ' - ' + s.responsibility : ''}</span>
                    <span class="record-meta">
                        ${s.phone ? 'Phone: ' + s.phone : ''} 
                        ${s.email ? '| Email: ' + s.email : ''}
                        ${s.loginRole ? '| System: ' + s.loginRole : ''}
                        ${s.notes ? '| Notes: ' + s.notes : ''}
                    </span>
                </div>
                <button class="delete-btn" onclick="deleteStaff(${s.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteStaff = function(id) {
        if (confirm("Remove this staff member?")) {
            let staffList = JSON.parse(localStorage.getItem("churchStaff") || "[]");
            staffList = staffList.filter(s => s.id !== id);
            localStorage.setItem("churchStaff", JSON.stringify(staffList));
            renderStaff();
        }
    };

    document.getElementById("searchStaff").addEventListener("input", function(e) {
        const filter = document.getElementById("filterStaffRole").value;
        renderStaff(e.target.value, filter);
    });

    document.getElementById("filterStaffRole").addEventListener("change", function(e) {
        const search = document.getElementById("searchStaff").value;
        renderStaff(search, e.target.value);
    });

    renderStaff();

    // ========== PASTORS MANAGEMENT ==========
    document.getElementById("addPastor").addEventListener("click", function() {
        const name = document.getElementById("pastorName").value;
        const title = document.getElementById("pastorTitle").value;
        const phone = document.getElementById("pastorPhone").value;
        const email = document.getElementById("pastorEmail").value;
        const notes = document.getElementById("pastorNotes").value;
        
        if (!name) {
            alert("Please enter pastor name");
            return;
        }
        
        const pastor = {
            id: Date.now(),
            name, title, phone, email, notes,
            addedAt: new Date().toLocaleDateString()
        };
        
        const pastors = JSON.parse(localStorage.getItem("churchPastors") || "[]");
        pastors.push(pastor);
        localStorage.setItem("churchPastors", JSON.stringify(pastors));
        
        document.getElementById("pastorName").value = "";
        document.getElementById("pastorPhone").value = "";
        document.getElementById("pastorEmail").value = "";
        document.getElementById("pastorNotes").value = "";
        
        renderPastors();
        alert("Pastor added successfully!");
    });

    function renderPastors() {
        const pastors = JSON.parse(localStorage.getItem("churchPastors") || "[]");
        const list = document.getElementById("pastorsList");
        
        if (pastors.length === 0) {
            list.innerHTML = '<p class="no-records">No pastors added yet.</p>';
            return;
        }
        
        list.innerHTML = pastors.map(p => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${p.name}</strong>
                    <span>${p.title}</span>
                    <span class="record-meta">
                        Phone: ${p.phone} ${p.email ? '| Email: ' + p.email : ''}
                        ${p.notes ? '| Notes: ' + p.notes : ''}
                        | Added: ${p.addedAt}
                    </span>
                </div>
                <button class="delete-btn" onclick="deletePastor(${p.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deletePastor = function(id) {
        if (confirm("Remove this pastor?")) {
            let pastors = JSON.parse(localStorage.getItem("churchPastors") || "[]");
            pastors = pastors.filter(p => p.id !== id);
            localStorage.setItem("churchPastors", JSON.stringify(pastors));
            renderPastors();
        }
    };

    renderPastors();

    // ========== BOARD MEMBERS ==========
    document.getElementById("addBoardMember").addEventListener("click", function() {
        const name = document.getElementById("boardName").value;
        const position = document.getElementById("boardPosition").value;
        const phone = document.getElementById("boardPhone").value;
        
        if (name && position) {
            const members = JSON.parse(localStorage.getItem("churchBoardMembers") || "[]");
            members.push({ id: Date.now(), name, position, phone, date: new Date().toLocaleDateString() });
            localStorage.setItem("churchBoardMembers", JSON.stringify(members));
            document.getElementById("boardName").value = "";
            document.getElementById("boardPosition").value = "";
            document.getElementById("boardPhone").value = "";
            renderBoardMembers();
        } else {
            alert("Please enter name and position");
        }
    });

    function renderBoardMembers() {
        const members = JSON.parse(localStorage.getItem("churchBoardMembers") || "[]");
        document.getElementById("boardMembersList").innerHTML = members.map(m => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${m.name}</strong>
                    <span>${m.position}</span>
                    <span class="record-meta">${m.phone} | Added: ${m.date}</span>
                </div>
                <button class="delete-btn" onclick="deleteBoardMember(${m.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteBoardMember = function(id) {
        if (confirm("Remove this board member?")) {
            let members = JSON.parse(localStorage.getItem("churchBoardMembers") || "[]");
            members = members.filter(m => m.id !== id);
            localStorage.setItem("churchBoardMembers", JSON.stringify(members));
            renderBoardMembers();
        }
    };

    renderBoardMembers();

    // ========== EVENTS & PROGRAMS ==========
    document.getElementById("addEvent").addEventListener("click", function() {
        const title = document.getElementById("eventTitle").value;
        const category = document.getElementById("eventCategory").value;
        const date = document.getElementById("eventDate").value;
        const time = document.getElementById("eventTime").value;
        const location = document.getElementById("eventLocation").value;
        const leader = document.getElementById("eventLeader").value;
        const leaderPhone = document.getElementById("leaderPhone").value;
        const description = document.getElementById("eventDescription").value;
        
        if (!title || !date) {
            alert("Please enter event title and date");
            return;
        }
        
        const event = {
            id: Date.now(),
            title, category, date, time, location, leader, leaderPhone, description,
            createdAt: new Date().toLocaleString()
        };
        
        const events = JSON.parse(localStorage.getItem("churchEventsAdmin") || "[]");
        events.push(event);
        localStorage.setItem("churchEventsAdmin", JSON.stringify(events));
        
        // Clear form
        document.getElementById("eventTitle").value = "";
        document.getElementById("eventDate").value = "";
        document.getElementById("eventTime").value = "";
        document.getElementById("eventLocation").value = "";
        document.getElementById("eventLeader").value = "";
        document.getElementById("leaderPhone").value = "";
        document.getElementById("eventDescription").value = "";
        
        renderEvents();
        alert("Event created successfully!");
    });

    function renderEvents(search = "", filter = "all") {
        const events = JSON.parse(localStorage.getItem("churchEventsAdmin") || "[]");
        const list = document.getElementById("eventsList");
        const today = new Date().toISOString().split('T')[0];
        
        // Filter events
        let filtered = events;
        if (filter === "upcoming") {
            filtered = events.filter(e => e.date >= today);
        } else if (filter === "past") {
            filtered = events.filter(e => e.date < today);
        }
        
        // Search filter
        if (search) {
            filtered = filtered.filter(e => 
                e.title.toLowerCase().includes(search.toLowerCase()) ||
                (e.leader && e.leader.toLowerCase().includes(search.toLowerCase()))
            );
        }
        
        // Sort by date (upcoming first)
        filtered.sort((a, b) => a.date.localeCompare(b.date));
        
        list.innerHTML = filtered.map(e => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${e.title}</strong>
                    <span>${e.category} | ${e.date} ${e.time || ''}</span>
                    <span>${e.location || 'Location TBD'}</span>
                    <span class="record-meta">
                        Leader: ${e.leader || 'TBD'} ${e.leaderPhone ? '- ' + e.leaderPhone : ''}
                        ${e.description ? ' | ' + e.description : ''}
                    </span>
                </div>
                <button class="delete-btn" onclick="deleteEvent(${e.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteEvent = function(id) {
        if (confirm("Delete this event?")) {
            let events = JSON.parse(localStorage.getItem("churchEventsAdmin") || "[]");
            events = events.filter(e => e.id !== id);
            localStorage.setItem("churchEventsAdmin", JSON.stringify(events));
            renderEvents();
        }
    };

    document.getElementById("searchEvents").addEventListener("input", function(e) {
        const filter = document.getElementById("filterEvents").value;
        renderEvents(e.target.value, filter);
    });

    document.getElementById("filterEvents").addEventListener("change", function(e) {
        const search = document.getElementById("searchEvents").value;
        renderEvents(search, e.target.value);
    });

    renderEvents();

    // ========== MEETINGS ==========
    document.getElementById("saveMeeting").addEventListener("click", function() {
        const date = document.getElementById("meetingDate").value;
        const agenda = document.getElementById("meetingAgenda").value;
        const notes = document.getElementById("meetingNotes").value;
        
        if (date && agenda) {
            const meetings = JSON.parse(localStorage.getItem("churchMeetings") || "[]");
            meetings.unshift({ id: Date.now(), date, agenda, notes });
            localStorage.setItem("churchMeetings", JSON.stringify(meetings));
            document.getElementById("meetingDate").value = "";
            document.getElementById("meetingAgenda").value = "";
            document.getElementById("meetingNotes").value = "";
            renderMeetings();
        } else {
            alert("Please enter date and agenda");
        }
    });

    function renderMeetings() {
        const meetings = JSON.parse(localStorage.getItem("churchMeetings") || "[]");
        document.getElementById("meetingCount").textContent = meetings.length;
        document.getElementById("meetingsList").innerHTML = meetings.map(m => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${m.date}</strong> - ${m.agenda}
                    <p class="record-notes">${m.notes}</p>
                </div>
                <button class="delete-btn" onclick="deleteMeeting(${m.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteMeeting = function(id) {
        if (confirm("Delete this meeting record?")) {
            let meetings = JSON.parse(localStorage.getItem("churchMeetings") || "[]");
            meetings = meetings.filter(m => m.id !== id);
            localStorage.setItem("churchMeetings", JSON.stringify(meetings));
            renderMeetings();
        }
    };

    renderMeetings();

    // ========== FINANCES - TITHES & OFFERINGS ==========
    let totalContributions = parseFloat(localStorage.getItem("totalContributions") || "0");
    let totalDonations = parseFloat(localStorage.getItem("totalDonations") || "0");
    let churchExpenses = parseFloat(localStorage.getItem("churchExpenses") || "0");

    document.getElementById("addExpense").addEventListener("click", function() {
        const desc = document.getElementById("expenseDesc").value;
        const amount = parseFloat(document.getElementById("expenseAmount").value);
        const category = document.getElementById("expenseCategory").value;
        
        if (!desc || !amount) {
            alert("Please enter description and amount");
            return;
        }
        
        const expense = {
            id: Date.now(),
            desc, amount, category,
            date: new Date().toLocaleDateString()
        };
        
        const expenses = JSON.parse(localStorage.getItem("churchExpensesList") || "[]");
        expenses.push(expense);
        localStorage.setItem("churchExpensesList", JSON.stringify(expenses));
        
        churchExpenses += amount;
        localStorage.setItem("churchExpenses", churchExpenses);
        
        document.getElementById("expenseDesc").value = "";
        document.getElementById("expenseAmount").value = "";
        
        renderExpenses();
        updateFinanceSummary();
        alert("Expense recorded!");
    });

    function renderExpenses() {
        const expenses = JSON.parse(localStorage.getItem("churchExpensesList") || "[]");
        document.getElementById("expensesList").innerHTML = expenses.map(e => `
            <div class="record-item transaction">
                <div class="record-info">
                    <strong>${e.desc}</strong>
                    <span class="expense-text">-KSh ${e.amount.toLocaleString()}</span>
                    <span class="record-meta">${e.category} | ${e.date}</span>
                </div>
                <button class="delete-btn" onclick="deleteExpense(${e.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

window.deleteExpense = function(id) {
        if (confirm("Delete this expense?")) {
            let expenses = JSON.parse(localStorage.getItem("churchExpensesList") || "[]");
            const exp = expenses.find(e => e.id === id);
            if (exp) {
                churchExpenses -= exp.amount;
                localStorage.setItem("churchExpenses", churchExpenses);
            }
            expenses = expenses.filter(e => e.id !== id);
            localStorage.setItem("churchExpensesList", JSON.stringify(expenses));
            renderExpenses();
            updateFinanceSummary();
        }
    };

    renderExpenses();

    document.getElementById("addTithe").addEventListener("click", function() {
        const member = document.getElementById("titheMember").value;
        const type = document.getElementById("titheType").value;
        const amount = parseFloat(document.getElementById("titheAmount").value);
        const method = document.getElementById("titheMethod").value;
        
        if (!member || !amount) {
            alert("Please enter member name and amount");
            return;
        }
        
        const contribution = {
            id: Date.now(),
            member, type, amount, method,
            date: new Date().toLocaleDateString(),
            datetime: new Date().toLocaleString()
        };
        
        const contributions = JSON.parse(localStorage.getItem("churchContributions") || "[]");
        contributions.push(contribution);
        localStorage.setItem("churchContributions", JSON.stringify(contributions));
        
        totalContributions += amount;
        localStorage.setItem("totalContributions", totalContributions);
        
        document.getElementById("titheMember").value = "";
        document.getElementById("titheAmount").value = "";
        
        renderContributions();
        updateFinanceSummary();
        alert("Contribution recorded!");
    });

    function renderContributions() {
        const contributions = JSON.parse(localStorage.getItem("churchContributions") || "[]");
        document.getElementById("contributionsList").innerHTML = contributions.map(c => `
            <div class="record-item transaction">
                <div class="record-info">
                    <strong>${c.member}</strong>
                    <span>${c.type} - KSh ${c.amount.toLocaleString()}</span>
                    <span class="record-meta">${c.method} | ${c.date}</span>
                </div>
                <button class="delete-btn" onclick="deleteContribution(${c.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteContribution = function(id) {
        if (confirm("Delete this contribution?")) {
            let contributions = JSON.parse(localStorage.getItem("churchContributions") || "[]");
            const contrib = contributions.find(c => c.id === id);
            if (contrib) {
                totalContributions -= contrib.amount;
                localStorage.setItem("totalContributions", totalContributions);
            }
            contributions = contributions.filter(c => c.id !== id);
            localStorage.setItem("churchContributions", JSON.stringify(contributions));
            renderContributions();
            updateFinanceSummary();
        }
    };

    renderContributions();

    // ========== DONATIONS ==========
    document.getElementById("addDonation").addEventListener("click", function() {
        const donor = document.getElementById("donorName").value;
        const purpose = document.getElementById("donationPurpose").value;
        const amount = parseFloat(document.getElementById("donationAmount").value);
        const method = document.getElementById("donationMethod").value;
        
        if (!donor || !amount) {
            alert("Please enter donor name and amount");
            return;
        }
        
        const donation = {
            id: Date.now(),
            donor, purpose, amount, method,
            date: new Date().toLocaleDateString()
        };
        
        const donations = JSON.parse(localStorage.getItem("churchDonations") || "[]");
        donations.push(donation);
        localStorage.setItem("churchDonations", JSON.stringify(donations));
        
        totalDonations += amount;
        localStorage.setItem("totalDonations", totalDonations);
        
        document.getElementById("donorName").value = "";
        document.getElementById("donationAmount").value = "";
        
        renderDonations();
        updateFinanceSummary();
        alert("Donation recorded!");
    });

    function renderDonations() {
        const donations = JSON.parse(localStorage.getItem("churchDonations") || "[]");
        document.getElementById("donationsList").innerHTML = donations.map(d => `
            <div class="record-item transaction">
                <div class="record-info">
                    <strong>${d.donor}</strong>
                    <span>${d.purpose} - KSh ${d.amount.toLocaleString()}</span>
                    <span class="record-meta">${d.method} | ${d.date}</span>
                </div>
                <button class="delete-btn" onclick="deleteDonation(${d.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteDonation = function(id) {
        if (confirm("Delete this donation?")) {
            let donations = JSON.parse(localStorage.getItem("churchDonations") || "[]");
            const don = donations.find(d => d.id === id);
            if (don) {
                totalDonations -= don.amount;
                localStorage.setItem("totalDonations", totalDonations);
            }
            donations = donations.filter(d => d.id !== id);
            localStorage.setItem("churchDonations", JSON.stringify(donations));
            renderDonations();
            updateFinanceSummary();
        }
    };

    renderDonations();

    // ========== FINANCIAL REPORT ==========
    document.getElementById("generateReport").addEventListener("click", function() {
        const period = document.getElementById("reportPeriod").value;
        const totalBalance = (totalContributions + totalDonations) - churchExpenses;
        
        let report = `=== ${period.toUpperCase()} FINANCIAL REPORT ===\n\n`;
        report += `Total Contributions: KSh ${totalContributions.toLocaleString()}\n`;
        report += `Total Donations: KSh ${totalDonations.toLocaleString()}\n`;
        report += `Total Expenses: KSh ${churchExpenses.toLocaleString()}\n`;
        report += `\nCURRENT BALANCE: KSh ${totalBalance.toLocaleString()}\n`;
        report += `\nGenerated: ${new Date().toLocaleString()}`;
        
        alert(report);
    });

    // ========== ANNOUNCEMENTS ==========
    document.getElementById("postAnnouncement").addEventListener("click", function() {
        const title = document.getElementById("announcementTitle").value;
        const text = document.getElementById("announcementText").value;
        
        if (title && text) {
            const announcements = JSON.parse(localStorage.getItem("churchAnnouncements") || "[]");
            announcements.unshift({ id: Date.now(), title, text, date: new Date().toLocaleDateString() });
            localStorage.setItem("churchAnnouncements", JSON.stringify(announcements));
            document.getElementById("announcementTitle").value = "";
            document.getElementById("announcementText").value = "";
            renderAnnouncements();
        } else {
            alert("Please enter title and announcement");
        }
    });

    function renderAnnouncements() {
        const announcements = JSON.parse(localStorage.getItem("churchAnnouncements") || "[]");
        document.getElementById("announcementCount").textContent = announcements.length;
        document.getElementById("announcementsList").innerHTML = announcements.map(a => `
            <div class="announcement-card">
                <h4>${a.title}</h4>
                <p>${a.text}</p>
                <span class="record-meta">Posted: ${a.date}</span>
                <button class="delete-btn" onclick="deleteAnnouncement(${a.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteAnnouncement = function(id) {
        if (confirm("Delete this announcement?")) {
            let announcements = JSON.parse(localStorage.getItem("churchAnnouncements") || "[]");
            announcements = announcements.filter(a => a.id !== id);
            localStorage.setItem("churchAnnouncements", JSON.stringify(announcements));
            renderAnnouncements();
        }
    };

    renderAnnouncements();
    updateFinanceSummary();

    // ========== USER ROLES & PERMISSIONS ==========
    document.getElementById("addSystemUser").addEventListener("click", function() {
        const username = document.getElementById("systemUsername").value;
        const role = document.getElementById("systemRole").value;
        const password = document.getElementById("systemPassword").value;
        const phone = document.getElementById("systemPhone").value;
        
        if (!username || !password) {
            alert("Please enter username and password");
            return;
        }
        
        // Hash password simply (in production, use proper hashing)
        const hashedPassword = btoa(password);
        
        const user = {
            id: Date.now(),
            username,
            role,
            phone,
            createdAt: new Date().toLocaleDateString()
        };
        
        const users = JSON.parse(localStorage.getItem("systemUsers") || "[]");
        
        // Check if username exists
        if (users.some(u => u.username === username)) {
            alert("Username already exists");
            return;
        }
        
        users.push(user);
        localStorage.setItem("systemUsers", JSON.stringify(users));
        
        // Store credentials separately (hashed)
        const credentials = JSON.parse(localStorage.getItem("systemCredentials") || "{}");
        credentials[username] = { password: hashedPassword, role };
        localStorage.setItem("systemCredentials", JSON.stringify(credentials));
        
        // Clear form
        document.getElementById("systemUsername").value = "";
        document.getElementById("systemPassword").value = "";
        document.getElementById("systemPhone").value = "";
        
        renderSystemUsers();
        alert("System user created!");
    });

    function renderSystemUsers() {
        const users = JSON.parse(localStorage.getItem("systemUsers") || "[]");
        const list = document.getElementById("systemUsersList");
        
        if (users.length === 0) {
            list.innerHTML = '<p class="no-records">No system users created yet</p>';
            return;
        }
        
        list.innerHTML = users.map(u => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${u.username}</strong>
                    <span>Role: ${u.role}</span>
                    <span class="record-meta">Phone: ${u.phone || 'N/A'} | Created: ${u.createdAt}</span>
                </div>
                <button class="delete-btn" onclick="deleteSystemUser('${u.username}')"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteSystemUser = function(username) {
        if (confirm("Delete user " + username + "?")) {
            let users = JSON.parse(localStorage.getItem("systemUsers") || "[]");
            users = users.filter(u => u.username !== username);
            localStorage.setItem("systemUsers", JSON.stringify(users));
            
            let credentials = JSON.parse(localStorage.getItem("systemCredentials") || "{}");
            delete credentials[username];
            localStorage.setItem("systemCredentials", JSON.stringify(credentials));
            
            renderSystemUsers();
        }
    };

    renderSystemUsers();
    updateFinanceSummary();

    // ========== CONTENT CMS ==========
    // Sermons
    document.getElementById("addSermon").addEventListener("click", function() {
        const title = document.getElementById("sermonTitle").value;
        const date = document.getElementById("sermonDate").value;
        const preacher = document.getElementById("sermonPreacher").value;
        const notes = document.getElementById("sermonNotes").value;
        
        if (!title) {
            alert("Please enter sermon title");
            return;
        }
        
        const sermon = {
            id: Date.now(),
            title, date, preacher, notes,
            createdAt: new Date().toLocaleDateString()
        };
        
        const sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
        sermons.push(sermon);
        localStorage.setItem("churchSermons", JSON.stringify(sermons));
        
        document.getElementById("sermonTitle").value = "";
        document.getElementById("sermonDate").value = "";
        document.getElementById("sermonPreacher").value = "";
        document.getElementById("sermonNotes").value = "";
        
        renderSermons();
        alert("Sermon added!");
    });

    function renderSermons() {
        const sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
        const list = document.getElementById("sermonsList");
        
        list.innerHTML = sermons.map(s => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${s.title}</strong>
                    <span>${s.date || 'Date TBD'} - ${s.preacher || 'Preacher TBD'}</span>
                    <span class="record-meta">${s.notes || 'No notes'}</span>
                </div>
                <button class="delete-btn" onclick="deleteSermon(${s.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteSermon = function(id) {
        if (confirm("Delete this sermon?")) {
            let sermons = JSON.parse(localStorage.getItem("churchSermons") || "[]");
            sermons = sermons.filter(s => s.id !== id);
            localStorage.setItem("churchSermons", JSON.stringify(sermons));
            renderSermons();
        }
    };

    renderSermons();

    // Blog/Devotionals
    document.getElementById("addBlogPost").addEventListener("click", function() {
        const title = document.getElementById("blogTitle").value;
        const category = document.getElementById("blogCategory").value;
        const date = document.getElementById("blogDate").value;
        const visibility = document.getElementById("blogVisibility").value;
        const content = document.getElementById("blogContent").value;
        
        if (!title || !content) {
            alert("Please enter title and content");
            return;
        }
        
        const blog = {
            id: Date.now(),
            title, category, date, visibility, content,
            createdAt: new Date().toLocaleDateString()
        };
        
        const blogs = JSON.parse(localStorage.getItem("churchBlogs") || "[]");
        blogs.push(blog);
        localStorage.setItem("churchBlogs", JSON.stringify(blogs));
        
        document.getElementById("blogTitle").value = "";
        document.getElementById("blogDate").value = "";
        document.getElementById("blogContent").value = "";
        
        renderBlogs();
        alert("Post published!");
    });

    function renderBlogs() {
        const blogs = JSON.parse(localStorage.getItem("churchBlogs") || "[]");
        const list = document.getElementById("blogsList");
        
        list.innerHTML = blogs.map(b => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${b.title}</strong>
                    <span>${b.category} | ${b.visibility} | ${b.date || 'No date'}</span>
                    <span class="record-meta">${b.content.substring(0, 100)}...</span>
                </div>
                <button class="delete-btn" onclick="deleteBlog(${b.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteBlog = function(id) {
        if (confirm("Delete this post?")) {
            let blogs = JSON.parse(localStorage.getItem("churchBlogs") || "[]");
            blogs = blogs.filter(b => b.id !== id);
            localStorage.setItem("churchBlogs", JSON.stringify(blogs));
            renderBlogs();
        }
    };

    renderBlogs();

    // Homepage Sections
    document.getElementById("addHomepageSection").addEventListener("click", function() {
        const title = document.getElementById("homepageSectionTitle").value;
        const position = document.getElementById("homepageSectionPosition").value;
        const content = document.getElementById("homepageSectionContent").value;
        
        if (!title) {
            alert("Please enter section title");
            return;
        }
        
        const sections = JSON.parse(localStorage.getItem("homepageSections") || "[]");
        const existing = sections.findIndex(s => s.position === position);
        
        if (existing >= 0) {
            sections[existing] = { title, position, content };
        } else {
            sections.push({ id: Date.now(), title, position, content });
        }
        
        localStorage.setItem("homepageSections", JSON.stringify(sections));
        
        document.getElementById("homepageSectionTitle").value = "";
        document.getElementById("homepageSectionContent").value = "";
        
        alert("Homepage section updated!");
    });

    // Gallery
    document.getElementById("addGalleryImage").addEventListener("click", function() {
        const title = document.getElementById("galleryTitle").value;
        
        if (!title) {
            alert("Please enter image title");
            return;
        }
        
        const gallery = {
            id: Date.now(),
            title,
            createdAt: new Date().toLocaleDateString()
        };
        
        const images = JSON.parse(localStorage.getItem("churchGallery") || "[]");
        images.push(gallery);
        localStorage.setItem("churchGallery", JSON.stringify(images));
        
        document.getElementById("galleryTitle").value = "";
        
        renderGallery();
        alert("Image added to gallery!");
    });

    function renderGallery() {
        const images = JSON.parse(localStorage.getItem("churchGallery") || "[]");
        const list = document.getElementById("galleryList");
        
        list.innerHTML = images.map(i => `
            <div class="record-item">
                <div class="record-info">
                    <strong>${i.title}</strong>
                    <span class="record-meta">Added: ${i.createdAt}</span>
                </div>
                <button class="delete-btn" onclick="deleteGalleryImage(${i.id})"><i class="fas fa-trash"></i></button>
            </div>
        `).join("");
    }

    window.deleteGalleryImage = function(id) {
        if (confirm("Delete this image?")) {
            let images = JSON.parse(localStorage.getItem("churchGallery") || "[]");
            images = images.filter(i => i.id !== id);
            localStorage.setItem("churchGallery", JSON.stringify(images));
            renderGallery();
        }
    };

    renderGallery();
    updateFinanceSummary();

    // ========== DOCUMENT STORAGE ==========
    document.getElementById("addDocument").addEventListener("click", function() {
        const title = document.getElementById("docTitle").value;
        const type = document.getElementById("docType").value;
        const description = document.getElementById("docDescription").value;
        const date = document.getElementById("docDate").value;
        const content = document.getElementById("docContent").value;
        
        if (!title) {
            alert("Please enter document title");
            return;
        }
        
        const doc = {
            id: Date.now(),
            title, type, description, date, content,
            createdAt: new Date().toLocaleString()
        };
        
        const documents = JSON.parse(localStorage.getItem("churchDocuments") || "[]");
        documents.push(doc);
        localStorage.setItem("churchDocuments", JSON.stringify(documents));
        
        document.getElementById("docTitle").value = "";
        document.getElementById("docDescription").value = "";
        document.getElementById("docDate").value = "";
        document.getElementById("docContent").value = "";
        
        renderDocuments();
        alert("Document saved!");
    });

    function renderDocuments(search = "", filter = "all") {
        const documents = JSON.parse(localStorage.getItem("churchDocuments") || "[]");
        
        let filtered = documents;
        if (filter !== "all") {
            filtered = documents.filter(d => d.type === filter);
        }
        if (search) {
            filtered = filtered.filter(d => d.title.toLowerCase().includes(search.toLowerCase()));
        }
        
        // Render by category
        const minutes = filtered.filter(d => d.type === "minutes");
        const constitution = filtered.filter(d => ["constitution", "policy"].includes(d.type));
        const reports = filtered.filter(d => ["report", "certificate"].includes(d.type));
        
        const minutesList = document.getElementById("minutesList");
        const constitutionList = document.getElementById("constitutionList");
        const reportsDocsList = document.getElementById("reportsDocsList");
        
        minutesList.innerHTML = minutes.length ? minutes.map(d => createDocItem(d)).join("") : '<p class="no-records">No meeting minutes saved</p>';
        constitutionList.innerHTML = constitution.length ? constitution.map(d => createDocItem(d)).join("") : '<p class="no-records">No documents saved</p>';
        reportsDocsList.innerHTML = reports.length ? reports.map(d => createDocItem(d)).join("") : '<p class="no-records">No documents saved</p>';
    }

    function createDocItem(d) {
        return `
            <div class="record-item">
                <div class="record-info">
                    <strong>${d.title}</strong>
                    <span>${d.type} | ${d.date || 'No date'}</span>
                    <span class="record-meta">${d.description || ''} | Added: ${d.createdAt}</span>
                </div>
                <button class="delete-btn" onclick="deleteDocument(${d.id})"><i class="fas fa-trash"></i></button>
            </div>
        `;
    }

    window.deleteDocument = function(id) {
        if (confirm("Delete this document?")) {
            let documents = JSON.parse(localStorage.getItem("churchDocuments") || "[]");
            documents = documents.filter(d => d.id !== id);
            localStorage.setItem("churchDocuments", JSON.stringify(documents));
            renderDocuments();
        }
    };

    document.getElementById("searchDocs").addEventListener("input", function(e) {
        const filter = document.getElementById("filterDocType").value;
        renderDocuments(e.target.value, filter);
    });

    document.getElementById("filterDocType").addEventListener("change", function(e) {
        const search = document.getElementById("searchDocs").value;
        renderDocuments(search, e.target.value);
    });

    renderDocuments();
    updateFinanceSummary();

    // ========== PRAYER & COUNSELING ==========
    let selectedPrayerId = null;

    function renderPrayerRequests(filter = "pending") {
        const requests = JSON.parse(localStorage.getItem("prayerRequests") || "[]");
        const list = document.getElementById("prayerRequestsList");
        
        let filtered = requests;
        if (filter !== "all") {
            filtered = requests.filter(r => r.status === filter);
        }
        
        // Sort by date (newest first)
        filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        
        if (filtered.length === 0) {
            list.innerHTML = '<p class="no-records">No requests found</p>';
            return;
        }
        
        list.innerHTML = filtered.map(r => `
            <div class="record-item ${r.id === selectedPrayerId ? 'selected' : ''}" onclick="selectPrayerRequest(${r.id})">
                <div class="record-info">
                    <strong>${r.name}</strong>
                    <span class="status-badge ${r.status}">${r.status}</span>
                    <span>Type: ${r.type} | ${r.urgency}</span>
                    <span class="record-meta">Submitted: ${r.createdAt}</span>
                </div>
            </div>
        `).join("");
    }

    window.selectPrayerRequest = function(id) {
        selectedPrayerId = id;
        const requests = JSON.parse(localStorage.getItem("prayerRequests") || "[]");
        const request = requests.find(r => r.id === id);
        const details = document.getElementById("prayerRequestDetails");
        
        if (!request) {
            details.innerHTML = '<p class="no-records">Select a request to view details</p>';
            return;
        }
        
        details.innerHTML = `
            <div class="request-detail-card">
                <h4>${request.name}</h4>
                <p><strong>Type:</strong> ${request.type}</p>
                <p><strong>Urgency:</strong> ${request.urgency}</p>
                <p><strong>Phone:</strong> ${request.phone || 'Not provided'}</p>
                <p><strong>Email:</strong> ${request.email || 'Not provided'}</p>
                <p><strong>Request:</strong></p>
                <p class="request-text">${request.request}</p>
                <p><strong>Status:</strong> ${request.status}</p>
                <p><strong>Assigned To:</strong> ${request.assignedTo || 'Unassigned'}</p>
                <p><strong>Notes:</strong> ${request.notes || 'No notes'}</p>
                <p><strong>Submitted:</strong> ${request.createdAt}</p>
            </div>
        `;
        
        document.getElementById("prayerAssignee").value = request.assignedTo || "";
        document.getElementById("prayerStatus").value = request.status;
        document.getElementById("prayerNotes").value = request.notes || "";
        
        renderPrayerRequests(document.getElementById("filterPrayerStatus").value);
    };

    document.getElementById("updatePrayerRequest").addEventListener("click", function() {
        if (!selectedPrayerId) {
            alert("Please select a request first");
            return;
        }
        
        const requests = JSON.parse(localStorage.getItem("prayerRequests") || "[]");
        const index = requests.findIndex(r => r.id === selectedPrayerId);
        
        if (index < 0) {
            alert("Request not found");
            return;
        }
        
        requests[index].status = document.getElementById("prayerStatus").value;
        requests[index].assignedTo = document.getElementById("prayerAssignee").value;
        requests[index].notes = document.getElementById("prayerNotes").value;
        requests[index].updatedAt = new Date().toLocaleString();
        
        localStorage.setItem("prayerRequests", JSON.stringify(requests));
        
        selectPrayerRequest(selectedPrayerId);
        alert("Request updated!");
    });

    document.getElementById("filterPrayerStatus").addEventListener("change", function(e) {
        renderPrayerRequests(e.target.value);
    });

    renderPrayerRequests();
    updateFinanceSummary();

    // ========== SYSTEM SETTINGS ==========
    // Load existing settings
    function loadSettings() {
        const settings = JSON.parse(localStorage.getItem("churchSettings") || "{}");
        
        // Church Details
        document.getElementById("churchName").value = settings.churchName || "";
        document.getElementById("churchPhone").value = settings.churchPhone || "";
        document.getElementById("churchEmail").value = settings.churchEmail || "";
        document.getElementById("churchAddress").value = settings.churchAddress || "";
        document.getElementById("churchLocation").value = settings.churchLocation || "";
        
        // Service Times
        document.getElementById("sabbathSchool").value = settings.sabbathSchool || "";
        document.getElementById("churchService").value = settings.churchService || "";
        document.getElementById("pmService").value = settings.pmService || "";
        document.getElementById("middayPrayer").value = settings.middayPrayer || "";
        
        // Payment Details
        document.getElementById("bankName").value = settings.bankName || "";
        document.getElementById("accountName").value = settings.accountName || "";
        document.getElementById("accountNumber").value = settings.accountNumber || "";
        document.getElementById("mpesaNumber").value = settings.mpesaNumber || "";
        
        // API Keys
        document.getElementById("smsApi").value = settings.smsApi || "";
        document.getElementById("smsSenderId").value = settings.smsSenderId || "";
        document.getElementById("emailApi").value = settings.emailApi || "";
        document.getElementById("emailSender").value = settings.emailSender || "";
        
        renderCurrentSettings();
    }

    function saveSettings() {
        const settings = JSON.parse(localStorage.getItem("churchSettings") || "{}");
        
        // Church Details
        settings.churchName = document.getElementById("churchName").value;
        settings.churchPhone = document.getElementById("churchPhone").value;
        settings.churchEmail = document.getElementById("churchEmail").value;
        settings.churchAddress = document.getElementById("churchAddress").value;
        settings.churchLocation = document.getElementById("churchLocation").value;
        
        // Service Times
        settings.sabbathSchool = document.getElementById("sabbathSchool").value;
        settings.churchService = document.getElementById("churchService").value;
        settings.pmService = document.getElementById("pmService").value;
        settings.middayPrayer = document.getElementById("middayPrayer").value;
        
        // Payment Details
        settings.bankName = document.getElementById("bankName").value;
        settings.accountName = document.getElementById("accountName").value;
        settings.accountNumber = document.getElementById("accountNumber").value;
        settings.mpesaNumber = document.getElementById("mpesaNumber").value;
        
        // API Keys
        settings.smsApi = document.getElementById("smsApi").value;
        settings.smsSenderId = document.getElementById("smsSenderId").value;
        settings.emailApi = document.getElementById("emailApi").value;
        settings.emailSender = document.getElementById("emailSender").value;
        
        localStorage.setItem("churchSettings", JSON.stringify(settings));
        renderCurrentSettings();
    }

    function renderCurrentSettings() {
        const settings = JSON.parse(localStorage.getItem("churchSettings") || "{}");
        const display = document.getElementById("currentSettings");
        
        let html = '<div class="settings-summary">';
        html += '<h4>Church Info</h4>';
        html += '<p><strong>Name:</strong> ' + (settings.churchName || 'Not set') + '</p>';
        html += '<p><strong>Phone:</strong> ' + (settings.churchPhone || 'Not set') + '</p>';
        html += '<p><strong>Email:</strong> ' + (settings.churchEmail || 'Not set') + '</p>';
        html += '<p><strong>Location:</strong> ' + (settings.churchLocation || 'Not set') + '</p>';
        html += '<h4>Service Times</h4>';
        html += '<p><strong>Sabbath School:</strong> ' + (settings.sabbathSchool || 'Not set') + '</p>';
        html += '<p><strong>Divine Service:</strong> ' + (settings.churchService || 'Not set') + '</p>';
        html += '<p><strong>PM Service:</strong> ' + (settings.pmService || 'Not set') + '</p>';
        html += '<h4>Payment Info</h4>';
        html += '<p><strong>Bank:</strong> ' + (settings.bankName || 'Not set') + '</p>';
        html += '<p><strong>Account:</strong> ' + (settings.accountNumber ? '***' + settings.accountNumber.slice(-4) : 'Not set') + '</p>';
        html += '<p><strong>M-Pesa:</strong> ' + (settings.mpesaNumber || 'Not set') + '</p>';
        html += '</div>';
        
        display.innerHTML = html;
    }

    document.getElementById("saveChurchDetails").addEventListener("click", function() {
        saveSettings();
        alert("Church details saved!");
    });

    document.getElementById("saveServiceTimes").addEventListener("click", function() {
        saveSettings();
        alert("Service times saved!");
    });

    document.getElementById("savePaymentDetails").addEventListener("click", function() {
        saveSettings();
        alert("Payment details saved!");
    });

    document.getElementById("saveApiKeys").addEventListener("click", function() {
        saveSettings();
        alert("API settings saved!");
    });

    loadSettings();
    updateFinanceSummary();

    // ========== AUDIT LOGS ==========
    function addAuditLog(action, category, details, user = "Admin") {
        const logs = JSON.parse(localStorage.getItem("auditLogs") || "[]");
        const log = {
            id: Date.now(),
            action,
            category,
            details,
            user,
            timestamp: new Date().toISOString(),
            dateString: new Date().toLocaleString()
        };
        logs.unshift(log);
        
        // Keep only last 1000 logs
        if (logs.length > 1000) {
            logs.pop();
        }
        
        localStorage.setItem("auditLogs", JSON.stringify(logs));
        
        // Check for security alerts
        if (category === "login" && (details.includes("Failed") || details.includes("Invalid"))) {
            addSecurityAlert("Failed login attempt detected", details);
        }
    }

    function addSecurityAlert(type, details) {
        const alerts = JSON.parse(localStorage.getItem("securityAlerts") || "[]");
        alerts.unshift({
            id: Date.now(),
            type,
            details,
            timestamp: new Date().toLocaleString()
        });
        localStorage.setItem("securityAlerts", JSON.stringify(alerts));
    }

    function renderAuditLogs(filter = "all", dateFrom = "", dateTo = "", searchUser = "") {
        const logs = JSON.parse(localStorage.getItem("auditLogs") || "[]");
        const list = document.getElementById("auditLogsList");
        
        let filtered = logs;
        
        // Filter by action type
        if (filter !== "all") {
            if (filter === "login") {
                filtered = filtered.filter(l => l.category === "login");
            } else if (filter === "create") {
                filtered = filtered.filter(l => l.action === "CREATE");
            } else if (filter === "update") {
                filtered = filtered.filter(l => l.action === "UPDATE");
            } else if (filter === "delete") {
                filtered = filtered.filter(l => l.action === "DELETE");
            } else if (filter === "financial") {
                filtered = filtered.filter(l => l.category === "finance");
            } else if (filter === "settings") {
                filtered = filtered.filter(l => l.category === "settings");
            }
        }
        
        // Filter by date
        if (dateFrom) {
            filtered = filtered.filter(l => l.timestamp >= dateFrom);
        }
        if (dateTo) {
            filtered = filtered.filter(l => l.timestamp <= dateTo);
        }
        
        // Filter by user
        if (searchUser) {
            filtered = filtered.filter(l => 
                l.user.toLowerCase().includes(searchUser.toLowerCase()) ||
                l.details.toLowerCase().includes(searchUser.toLowerCase())
            );
        }
        
        // Show newest first, limit to 100
        filtered = filtered.slice(0, 100);
        
        if (filtered.length === 0) {
            list.innerHTML = '<p class="no-records">No audit logs found</p>';
            return;
        }
        
        list.innerHTML = filtered.map(log => `
            <div class="record-item audit-log-item">
                <div class="record-info">
                    <span class="audit-action ${log.action.toLowerCase()}">${log.action}</span>
                    <strong>${log.details}</strong>
                    <span>User: ${log.user} | Category: ${log.category}</span>
                    <span class="record-meta">${log.dateString}</span>
                </div>
            </div>
        `).join("");
    }

    function renderSecurityAlerts() {
        const alerts = JSON.parse(localStorage.getItem("securityAlerts") || "[]");
        const list = document.getElementById("securityAlertsList");
        
        if (alerts.length === 0) {
            list.innerHTML = '<p class="no-records">No security alerts</p>';
            return;
        }
        
        list.innerHTML = alerts.slice(0, 20).map(alert => `
            <div class="record-item security-alert">
                <div class="record-info">
                    <strong class="alert-type">${alert.type}</strong>
                    <span>${alert.details}</span>
                    <span class="record-meta">${alert.timestamp}</span>
                </div>
                <button class="delete-btn" onclick="dismissAlert(${alert.id})"><i class="fas fa-check"></i></button>
            </div>
        `).join("");
    }

    window.dismissAlert = function(id) {
        if (confirm("Dismiss this alert?")) {
            let alerts = JSON.parse(localStorage.getItem("securityAlerts") || "[]");
            alerts = alerts.filter(a => a.id !== id);
            localStorage.setItem("securityAlerts", JSON.stringify(alerts));
            renderSecurityAlerts();
        }
    };

    document.getElementById("filterAuditLogs").addEventListener("click", function() {
        const filter = document.getElementById("auditFilterType").value;
        const dateFrom = document.getElementById("auditDateFrom").value;
        const dateTo = document.getElementById("auditDateTo").value;
        const searchUser = document.getElementById("auditSearchUser").value;
        renderAuditLogs(filter, dateFrom, dateTo, searchUser);
    });

    document.getElementById("exportAuditLogs").addEventListener("click", function() {
        const logs = JSON.parse(localStorage.getItem("auditLogs") || "[]");
        let csv = "Action,Category,Details,User,Timestamp\n";
        logs.forEach(log => {
            csv += `"${log.action}","${log.category}","${log.details}","${log.user}","${log.dateString}"\n`;
        });
        
        const blob = new Blob([csv], { type: "text/csv" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "audit_logs_" + new Date().toISOString().split('T')[0] + ".csv";
        a.click();
    });

    // Log current session
    addAuditLog("LOGIN", "login", "Admin logged into system", "Admin");

    renderAuditLogs();
    renderSecurityAlerts();
    updateFinanceSummary();
}

// If already logged in, initialize functions
if (sessionStorage.getItem("boardAdminLoggedIn") === "true") {
    initBoardFunctions();
}