document.addEventListener('DOMContentLoaded', () => {
    const checkboxes = document.querySelectorAll('input[type="checkbox"]');
    const progressBar = document.getElementById('progressBar');
    const progressText = document.getElementById('progressText');
    const currentDateElement = document.getElementById('currentDate');
    const historyBtn = document.getElementById('historyBtn');
    const exportBtn = document.getElementById('exportBtn');
    const historyModal = document.getElementById('historyModal');
    const closeModal = document.querySelector('.close-modal');
    const historyList = document.getElementById('historyList');

    // Set current date
    const today = new Date();
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateElement.textContent = today.toLocaleDateString('en-US', options);

    const dateKey = today.toISOString().split('T')[0]; // YYYY-MM-DD

    // Load saved data
    loadData();

    // Event Listeners
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            updateProgress();
            saveData();
        });
    });

    historyBtn.addEventListener('click', showHistory);
    closeModal.addEventListener('click', () => historyModal.style.display = 'none');
    window.addEventListener('click', (e) => {
        if (e.target === historyModal) {
            historyModal.style.display = 'none';
        }
    });

    exportBtn.addEventListener('click', exportToExcel);

    function updateProgress() {
        const total = checkboxes.length;
        const checked = document.querySelectorAll('input[type="checkbox"]:checked').length;
        const percentage = Math.round((checked / total) * 100);

        progressBar.style.width = `${percentage}%`;
        progressText.textContent = `${percentage}% Completed`;
    }

    function saveData() {
        const data = {};
        checkboxes.forEach(checkbox => {
            data[checkbox.id] = checkbox.checked;
        });

        const history = JSON.parse(localStorage.getItem('alishaTodoHistory') || '{}');
        history[dateKey] = data;
        localStorage.setItem('alishaTodoHistory', JSON.stringify(history));
    }

    function loadData() {
        const history = JSON.parse(localStorage.getItem('alishaTodoHistory') || '{}');
        const todayData = history[dateKey];

        if (todayData) {
            checkboxes.forEach(checkbox => {
                if (todayData[checkbox.id]) {
                    checkbox.checked = true;
                }
            });
        }
        updateProgress();
    }

    function showHistory() {
        const history = JSON.parse(localStorage.getItem('alishaTodoHistory') || '{}');
        historyList.innerHTML = '';

        const sortedDates = Object.keys(history).sort().reverse();

        if (sortedDates.length === 0) {
            historyList.innerHTML = '<p style="text-align:center; color:#888;">No history yet.</p>';
        } else {
            sortedDates.forEach(date => {
                const dayData = history[date];
                const total = Object.keys(dayData).length; // Assuming structure doesn't change
                // Count true values
                const completed = Object.values(dayData).filter(v => v === true).length;
                const percentage = Math.round((completed / checkboxes.length) * 100); // Approximate if total changed

                const item = document.createElement('div');
                item.className = 'history-item';
                item.innerHTML = `
                    <span class="history-date">${date}</span>
                    <span class="history-score">${percentage}% Done</span>
                `;
                historyList.appendChild(item);
            });
        }

        historyModal.style.display = 'block';
    }

    function exportToExcel() {
        const history = JSON.parse(localStorage.getItem('alishaTodoHistory') || '{}');
        const data = [];

        // Header row
        const headers = ['Date', ...Array.from(checkboxes).map(cb => cb.nextElementSibling.textContent)];
        data.push(headers);

        Object.keys(history).sort().forEach(date => {
            const dayData = history[date];
            const row = [date];
            checkboxes.forEach(cb => {
                row.push(dayData[cb.id] ? 'Done' : 'Pending');
            });
            data.push(row);
        });

        const ws = XLSX.utils.aoa_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "Alisha History");
        XLSX.writeFile(wb, "Alisha_Todo_History.xlsx");
    }
});
