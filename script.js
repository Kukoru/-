document.addEventListener('DOMContentLoaded', () => {
    let suppliersData = [
        { id: 1, name: "ООО 'Альфа'", avgPrice: 150.50, avgDelivery: 5, missedDeadlines: 10, rating: 4.2, category: "electronics", branch: "филиал-москва" },
        { id: 2, name: "ИП 'Бета'", avgPrice: 130.20, avgDelivery: 7, missedDeadlines: 5, rating: 4.8, category: "home-appliances", branch: "филиал-питер" },
        { id: 3, name: "ООО 'Гамма'", avgPrice: 170.00, avgDelivery: 3, missedDeadlines: 15, rating: 3.5, category: "electronics", branch: "филиал-москва" },
        { id: 4, name: "ООО 'Дельта'", avgPrice: 140.00, avgDelivery: 6, missedDeadlines: 8, rating: 4.0, category: "stationery", branch: "филиал-новосибирск" },
        { id: 5, name: "ИП 'Эпсилон'", avgPrice: 160.00, avgDelivery: 4, missedDeadlines: 12, rating: 3.8, category: "home-appliances", branch: "филиал-питер" }
    ];
    
    let nextId = 6;
    
    const categoryNames = {
        "electronics": "Электроника",
        "home-appliances": "Бытовая техника",
        "stationery": "Канцтовары"
    };
    
    const branchNames = {
        "филиал-москва": "Филиал Москва",
        "филиал-питер": "Филиал Питер",
        "филиал-новосибирск": "Филиал Новосибирск"
    };
    
    const mockBudget = [
        { branch: "филиал-москва", period: "Январь", planned: 100000, actual: 95000, remaining: 5000, executionPercent: 95 },
        { branch: "филиал-москва", period: "Февраль", planned: 120000, actual: 130000, remaining: -10000, executionPercent: 108.3 },
        { branch: "филиал-москва", period: "Март", planned: 110000, actual: 105000, remaining: 5000, executionPercent: 95.5 },
        { branch: "филиал-питер", period: "Январь", planned: 80000, actual: 78000, remaining: 2000, executionPercent: 97.5 },
        { branch: "филиал-питер", period: "Февраль", planned: 90000, actual: 85000, remaining: 5000, executionPercent: 94.4 },
        { branch: "филиал-питер", period: "Март", planned: 95000, actual: 92000, remaining: 3000, executionPercent: 96.8 },
        { branch: "филиал-новосибирск", period: "Январь", planned: 50000, actual: 48000, remaining: 2000, executionPercent: 96.0 },
        { branch: "филиал-новосибирск", period: "Февраль", planned: 60000, actual: 62000, remaining: -2000, executionPercent: 103.3 },
        { branch: "филиал-новосибирск", period: "Март", planned: 55000, actual: 53000, remaining: 2000, executionPercent: 96.4 }
    ];
    
    const orderProposals = [
        { sku: "ELEC-001", name: "Смартфон XYZ", stock: 10, forecast: 25, inTransit: 5, recommended: 10, basis: "Прогноз+Запас" },
        { sku: "HOME-010", name: "Чайник", stock: 5, forecast: 15, inTransit: 0, recommended: 10, basis: "Прогноз" },
        { sku: "OFFICE-101", name: "Ручка синяя", stock: 100, forecast: 200, inTransit: 50, recommended: 50, basis: "Прогноз+Запас" }
    ];
    
    let priceDeliveryChartInstance = null;
    let budgetExecutionChartInstance = null;
    
    function showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `<i class="fas ${type === 'success' ? 'fa-check-circle' : 'fa-info-circle'}"></i> ${message}`;
        document.body.appendChild(notification);
        setTimeout(() => {
            notification.style.opacity = '0';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }
    
    function updateLastUpdateTime() {
        const timeSpan = document.getElementById('last-update-time');
        if (timeSpan) {
            timeSpan.textContent = new Date().toLocaleTimeString('ru-RU');
        }
    }
    
    function makeTableSortable(tableId) {
        const table = document.querySelector(tableId);
        if (!table) return;
        const headers = table.querySelectorAll('th.sortable-header');
        headers.forEach((header, index) => {
            const newHeader = header.cloneNode(true);
            header.parentNode.replaceChild(newHeader, header);
            newHeader.addEventListener('click', () => {
                const tbody = table.querySelector('tbody');
                const rows = Array.from(tbody.querySelectorAll('tr'));
                const isAsc = newHeader.classList.contains('asc');
                document.querySelectorAll(`${tableId} th.sortable-header`).forEach(h => h.classList.remove('asc', 'desc'));
                if (!isAsc) newHeader.classList.add('asc');
                else newHeader.classList.add('desc');
                rows.sort((a, b) => {
                    let aVal = a.cells[index]?.innerText.trim().replace('%', '') || '';
                    let bVal = b.cells[index]?.innerText.trim().replace('%', '') || '';
                    const aNum = parseFloat(aVal);
                    const bNum = parseFloat(bVal);
                    if (!isNaN(aNum) && !isNaN(bNum)) return isAsc ? aNum - bNum : bNum - aNum;
                    return isAsc ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
                });
                rows.forEach(row => tbody.appendChild(row));
                showNotification('Сортировка применена', 'success');
            });
        });
    }
    
    function renderSupplierTable(data) {
        const tableBody = document.querySelector('#supplier-kpi-table tbody');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        
        data.forEach(supplier => {
            const row = document.createElement('tr');
            row.dataset.id = supplier.id;
            row.innerHTML = `
                <td style="white-space: nowrap;">${supplier.name}</td>
                <td style="white-space: nowrap;">${supplier.avgPrice.toFixed(2)}</td>
                <td style="white-space: nowrap;">${supplier.avgDelivery}</td>
                <td style="white-space: nowrap;">${supplier.missedDeadlines}%</td>
                <td style="white-space: nowrap;">${supplier.rating}</td>
                <td style="white-space: nowrap;">${categoryNames[supplier.category]}</td>
                <td style="white-space: nowrap;">${branchNames[supplier.branch]}</td>
                <td class="supplier-actions" style="white-space: nowrap; text-align: center;">
                    <button class="edit-supplier-btn" data-id="${supplier.id}" title="Редактировать"><i class="fas fa-edit"></i></button>
                    <button class="delete-supplier-btn" data-id="${supplier.id}" title="Удалить"><i class="fas fa-trash"></i></button>
                </td>
            `;
            tableBody.appendChild(row);
        });
        
        document.querySelectorAll('.edit-supplier-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                editSupplier(id);
            });
        });
        
        document.querySelectorAll('.delete-supplier-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = parseInt(btn.dataset.id);
                if (confirm('Удалить поставщика?')) {
                    suppliersData = suppliersData.filter(s => s.id !== id);
                    applyFiltersAndRender();
                    updateCharts();
                    showNotification('Поставщик удален', 'success');
                }
            });
        });
        
        makeTableSortable('#supplier-kpi-table');
        
        setTimeout(() => {
            const container = document.querySelector('.supplier-table-container');
            if (container) container.style.width = '100%';
            const widget = document.querySelector('#supplier-analytics .table-widget');
            if (widget) widget.style.width = '100%';
        }, 10);
    }
    
    function editSupplier(id) {
        const supplier = suppliersData.find(s => s.id === id);
        if (!supplier) return;
        
        const newName = prompt('Название поставщика:', supplier.name);
        if (newName && newName.trim()) supplier.name = newName.trim();
        
        const newPrice = prompt('Средняя цена:', supplier.avgPrice);
        if (newPrice && !isNaN(parseFloat(newPrice))) supplier.avgPrice = parseFloat(newPrice);
        
        const newDelivery = prompt('Срок поставки (дни):', supplier.avgDelivery);
        if (newDelivery && !isNaN(parseInt(newDelivery))) supplier.avgDelivery = parseInt(newDelivery);
        
        const newMissed = prompt('% просроченных:', supplier.missedDeadlines);
        if (newMissed && !isNaN(parseInt(newMissed))) supplier.missedDeadlines = parseInt(newMissed);
        
        const newRating = prompt('Рейтинг (1-5):', supplier.rating);
        if (newRating && !isNaN(parseFloat(newRating))) supplier.rating = parseFloat(newRating);
        
        applyFiltersAndRender();
        updateCharts();
        showNotification('Данные поставщика обновлены', 'success');
    }
    
    function getFilteredSuppliers() {
        const category = document.getElementById('supplier-category')?.value || 'all';
        const branch = document.getElementById('supplier-branch')?.value || 'all';
        
        let filtered = [...suppliersData];
        if (category !== 'all') filtered = filtered.filter(s => s.category === category);
        if (branch !== 'all') filtered = filtered.filter(s => s.branch === branch);
        return filtered;
    }
    
    function applyFiltersAndRender() {
        const filtered = getFilteredSuppliers();
        renderSupplierTable(filtered);
        return filtered;
    }
    
    function renderPriceDeliveryChart(data) {
        const canvas = document.getElementById('price-delivery-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        const scatterData = data.map(s => ({
            x: s.avgPrice, y: s.avgDelivery, r: s.missedDeadlines / 2,
            label: s.name, missed: s.missedDeadlines
        }));
        if (priceDeliveryChartInstance) priceDeliveryChartInstance.destroy();
        priceDeliveryChartInstance = new Chart(ctx, {
            type: 'bubble',
            data: { datasets: [{ label: 'Поставщики', data: scatterData, backgroundColor: 'rgba(54, 162, 235, 0.6)', borderColor: 'rgba(54, 162, 235, 1)', borderWidth: 1 }] },
            options: {
                responsive: true, maintainAspectRatio: false,
                plugins: { tooltip: { callbacks: { label: function(context) { 
                    const point = context.raw;
                    return `${point.label} (Цена: ${point.x.toFixed(2)}, Срок: ${point.y} дн., Просрочено: ${point.missed}%)`;
                } } } },
                scales: { x: { title: { display: true, text: 'Средняя цена' } }, y: { title: { display: true, text: 'Средний срок поставки (дни)' } } }
            }
        });
    }
    
    function renderSupplierKPICards(data) {
        const container = document.querySelector('#supplier-analytics .dashboard-widgets');
        const existingCards = document.querySelector('.kpi-cards');
        if (existingCards) existingCards.remove();
        
        if (data && data.length) {
            const totalSuppliers = data.length;
            const avgRating = (data.reduce((sum, s) => sum + s.rating, 0) / totalSuppliers).toFixed(1);
            const avgDelivery = (data.reduce((sum, s) => sum + s.avgDelivery, 0) / totalSuppliers).toFixed(1);
            const totalMissed = (data.reduce((sum, s) => sum + s.missedDeadlines, 0) / totalSuppliers).toFixed(1);
            
            const kpiHTML = `
                <div class="kpi-cards">
                    <div class="kpi-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);">
                        <i class="fas fa-users"></i><h4>Всего поставщиков</h4>
                        <div class="kpi-value">${totalSuppliers}</div>
                    </div>
                    <div class="kpi-card" style="background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);">
                        <i class="fas fa-star"></i><h4>Средний рейтинг</h4>
                        <div class="kpi-value">${avgRating}</div><div class="kpi-unit">из 5.0</div>
                    </div>
                    <div class="kpi-card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);">
                        <i class="fas fa-clock"></i><h4>Средний срок поставки</h4>
                        <div class="kpi-value">${avgDelivery}</div><div class="kpi-unit">дней</div>
                    </div>
                    <div class="kpi-card" style="background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%);">
                        <i class="fas fa-exclamation-triangle"></i><h4>Просрочки в среднем</h4>
                        <div class="kpi-value">${totalMissed}%</div>
                    </div>
                </div>
            `;
            if (container) container.insertAdjacentHTML('afterbegin', kpiHTML);
        }
    }
    
    function updateCharts() {
        const filtered = getFilteredSuppliers();
        renderPriceDeliveryChart(filtered);
        renderSupplierKPICards(filtered);
    }
    
    function renderBudgetDetailTable(data) {
        const tableBody = document.querySelector('#budget-detail-table tbody');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        data.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${branchNames[item.branch] || item.branch}</td><td>${item.period}</td><td>${item.planned.toLocaleString('ru-RU')}</td><td>${item.actual.toLocaleString('ru-RU')}</td><td>${item.remaining.toLocaleString('ru-RU')}</td><td>${item.executionPercent.toFixed(1)}%</td>`;
            tableBody.appendChild(row);
        });
        makeTableSortable('#budget-detail-table');
    }
    
    function renderBudgetExecutionChart(branch) {
        const canvas = document.getElementById('budget-execution-chart');
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        let filtered = branch === 'all' ? mockBudget : mockBudget.filter(b => b.branch === branch);
        const months = ["Январь", "Февраль", "Март"];
        const planned = [], actual = [], remaining = [];
        months.forEach(month => {
            const monthData = filtered.filter(item => item.period === month);
            if (monthData.length > 0) {
                planned.push(monthData.reduce((sum, item) => sum + item.planned, 0));
                actual.push(monthData.reduce((sum, item) => sum + item.actual, 0));
                remaining.push(monthData.reduce((sum, item) => sum + (item.planned - item.actual), 0));
            } else {
                planned.push(0); actual.push(0); remaining.push(0);
            }
        });
        let branchName = branch === 'all' ? "Все филиалы" : (branchNames[branch] || branch);
        const chartTitle = document.querySelector('#budget-pf .chart-widget h3');
        if (chartTitle) chartTitle.textContent = `Исполнение бюджета по месяцам (${branchName})`;
        if (budgetExecutionChartInstance) budgetExecutionChartInstance.destroy();
        budgetExecutionChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    { label: 'Запланировано', data: planned, backgroundColor: 'rgba(54, 162, 235, 0.7)', borderColor: 'rgba(54, 162, 235, 1)', borderWidth: 1 },
                    { label: 'Фактически потрачено', data: actual, backgroundColor: 'rgba(255, 99, 132, 0.7)', borderColor: 'rgba(255, 99, 132, 1)', borderWidth: 1 },
                    { label: 'Остаток бюджета', data: remaining, type: 'line', borderColor: 'rgba(75, 192, 192, 1)', backgroundColor: 'rgba(75, 192, 192, 0.2)', fill: false, tension: 0.1 }
                ]
            },
            options: { responsive: true, maintainAspectRatio: false, scales: { y: { beginAtZero: true, title: { display: true, text: 'Сумма' } } }, plugins: { tooltip: { callbacks: { label: function(context) { return `${context.dataset.label}: ${context.raw.toLocaleString('ru-RU')}`; } } } } }
        });
    }
    
    function renderOrderProposalTable(data) {
        const tableBody = document.querySelector('#order-proposal-table tbody');
        if (!tableBody) return;
        tableBody.innerHTML = '';
        data.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `<td>${item.name} (${item.sku})</td><td>${item.stock}</td><td>${item.forecast}</td><td>${item.inTransit}</td><td>${item.recommended}</td><td><input type="number" value="${item.recommended}" min="0" style="width:70px;padding:4px;"></td><td>${item.basis}</td>`;
            tableBody.appendChild(row);
        });
        makeTableSortable('#order-proposal-table');
    }
    
    const modal = document.getElementById('supplier-modal');
    document.getElementById('add-supplier-btn')?.addEventListener('click', () => modal.classList.add('active'));
    document.getElementById('close-modal-btn')?.addEventListener('click', () => modal.classList.remove('active'));
    
    document.getElementById('save-supplier-btn')?.addEventListener('click', () => {
        const name = document.getElementById('new-supplier-name').value.trim();
        const price = parseFloat(document.getElementById('new-supplier-price').value);
        const delivery = parseInt(document.getElementById('new-supplier-delivery').value);
        const missed = parseInt(document.getElementById('new-supplier-missed').value);
        const rating = parseFloat(document.getElementById('new-supplier-rating').value);
        const category = document.getElementById('new-supplier-category').value;
        const branch = document.getElementById('new-supplier-branch').value;
        
        if (!name || isNaN(price) || isNaN(delivery) || isNaN(missed) || isNaN(rating)) {
            showNotification('Заполните все поля корректно', 'warning');
            return;
        }
        
        suppliersData.push({ id: nextId++, name, avgPrice: price, avgDelivery: delivery, missedDeadlines: missed, rating, category, branch });
        applyFiltersAndRender();
        updateCharts();
        modal.classList.remove('active');
        document.getElementById('new-supplier-name').value = '';
        document.getElementById('new-supplier-price').value = '';
        document.getElementById('new-supplier-delivery').value = '';
        document.getElementById('new-supplier-missed').value = '';
        document.getElementById('new-supplier-rating').value = '';
        showNotification('Поставщик добавлен', 'success');
    });
    
    document.getElementById('apply-supplier-filters')?.addEventListener('click', () => {
        applyFiltersAndRender();
        updateCharts();
        showNotification('Фильтры применены', 'success');
    });
    
    document.getElementById('apply-budget-filters')?.addEventListener('click', () => {
        const branch = document.getElementById('budget-branch').value;
        renderBudgetDetailTable(branch === 'all' ? mockBudget : mockBudget.filter(b => b.branch === branch));
        renderBudgetExecutionChart(branch);
        showNotification('Фильтры бюджета применены', 'success');
    });
    
    document.getElementById('transfer-to-1c')?.addEventListener('click', () => {
        const proposals = [];
        document.querySelectorAll('#order-proposal-table tbody tr').forEach(row => {
            const input = row.cells[5]?.querySelector('input');
            if (input && parseInt(input.value) > 0) {
                const skuMatch = row.cells[0].innerText.match(/\(([^)]+)\)/);
                proposals.push({ sku: skuMatch ? skuMatch[1] : 'N/A', quantity: parseInt(input.value) });
            }
        });
        if (proposals.length === 0) showNotification('Нет товаров для передачи', 'warning');
        else {
            console.log('Transferring to 1C:', proposals);
            showNotification(`Передано ${proposals.length} позиций в 1С`, 'success');
        }
    });
    
    // ИСПРАВЛЕННЫЙ ЭКСПОРТ - по активной странице
    document.getElementById('global-export-btn')?.addEventListener('click', () => {
        const activePage = document.querySelector('.page.active');
        const pageId = activePage?.id;
        let worksheetData = [];
        let sheetName = '';
        
        if (pageId === 'supplier-analytics') {
            const table = document.querySelector('#supplier-kpi-table');
            if (table) {
                const rows = table.querySelectorAll('tr');
                rows.forEach(row => {
                    const rowData = [];
                    row.querySelectorAll('th, td').forEach(cell => {
                        if (cell.classList?.contains('supplier-actions')) return;
                        let text = cell.innerText.trim();
                        text = text.replace(/[↓↑⇅]/g, '').trim();
                        if (text && !text.includes('Редактировать') && !text.includes('Удалить')) {
                            rowData.push(text);
                        }
                    });
                    if (rowData.length > 0) worksheetData.push(rowData);
                });
                sheetName = 'Аналитика_поставщиков';
            }
        } 
        else if (pageId === 'budget-pf') {
            const table = document.querySelector('#budget-detail-table');
            if (table) {
                const rows = table.querySelectorAll('tr');
                rows.forEach(row => {
                    const rowData = [];
                    row.querySelectorAll('th, td').forEach(cell => {
                        let text = cell.innerText.trim();
                        text = text.replace(/[↓↑⇅]/g, '').trim();
                        if (text) rowData.push(text);
                    });
                    if (rowData.length > 0) worksheetData.push(rowData);
                });
                sheetName = 'План_факт_бюджета';
            }
        } 
        else if (pageId === 'order-recommendations') {
            const table = document.querySelector('#order-proposal-table');
            if (table) {
                const rows = table.querySelectorAll('tr');
                rows.forEach(row => {
                    const rowData = [];
                    row.querySelectorAll('th, td').forEach((cell, index) => {
                        if (index === 5 && cell.querySelector('input')) {
                            rowData.push(cell.querySelector('input').value);
                        } else {
                            let text = cell.innerText.trim();
                            text = text.replace(/[↓↑⇅]/g, '').trim();
                            if (text) rowData.push(text);
                        }
                    });
                    if (rowData.length > 0) worksheetData.push(rowData);
                });
                sheetName = 'Рекомендации_по_закупкам';
            }
        }
        
        if (worksheetData.length === 0) {
            showNotification('Нет данных для экспорта', 'warning');
            return;
        }
        
        const ws = XLSX.utils.aoa_to_sheet(worksheetData);
        ws['!cols'] = worksheetData[0]?.map(() => ({ wch: 20 })) || [];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        XLSX.writeFile(wb, `${sheetName}_${new Date().toISOString().slice(0,19)}.xlsx`);
        showNotification(`✅ Экспорт "${sheetName}" завершен`, 'success');
    });
    
    const catFilter = document.getElementById('supplier-category');
    if (catFilter) {
        catFilter.innerHTML = '<option value="all">Все</option>';
        Object.entries(categoryNames).forEach(([val, name]) => {
            const opt = document.createElement('option');
            opt.value = val;
            opt.textContent = name;
            catFilter.appendChild(opt);
        });
    }
    
    ['supplier-branch', 'budget-branch', 'order-branch'].forEach(id => {
        const filter = document.getElementById(id);
        if (filter) {
            filter.innerHTML = '<option value="all">Все</option>';
            Object.entries(branchNames).forEach(([val, name]) => {
                const opt = document.createElement('option');
                opt.value = val;
                opt.textContent = name;
                filter.appendChild(opt);
            });
        }
    });
    
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    let currentPage = 'supplier-analytics';
    
    function setActivePage(pageId) {
        navItems.forEach(n => n.classList.remove('active'));
        pages.forEach(p => p.classList.remove('active'));
        document.querySelector(`.nav-item[data-page="${pageId}"]`)?.classList.add('active');
        document.getElementById(pageId)?.classList.add('active');
        currentPage = pageId;
    }
    
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const target = item.dataset.page;
            if (target !== currentPage) {
                setActivePage(target);
                if (target === 'supplier-analytics') {
                    applyFiltersAndRender();
                    updateCharts();
                } else if (target === 'budget-pf') {
                    renderBudgetDetailTable(mockBudget);
                    renderBudgetExecutionChart('all');
                } else if (target === 'order-recommendations') {
                    renderOrderProposalTable(orderProposals);
                }
            }
        });
    });
    
    applyFiltersAndRender();
    updateCharts();
    renderBudgetDetailTable(mockBudget);
    renderBudgetExecutionChart('all');
    renderOrderProposalTable(orderProposals);
    updateLastUpdateTime();
});