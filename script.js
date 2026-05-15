document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const pages = document.querySelectorAll('.page');
    // Используем переменную для отслеживания текущей активной страницы
    let currentPageId = 'supplier-analytics';

    // --- Добавляем недостающие переменные для фильтров ---
    let currentSupplierFilters = {
        period: 'month',
        category: 'all',
        branch: 'all'
    };
    
    let currentBudgetFilters = {
        period: 'month',
        branch: 'all'
    };

    // --- Логика навигации ---

    // Функция для установки активного состояния для пунктов меню и секций контента
    function setActivePage(pageId) {
        console.log(`Setting active page: ${pageId}`);

        // Сначала снимаем класс 'active' со всех элементов
        navItems.forEach(ni => ni.classList.remove('active'));
        pages.forEach(page => page.classList.remove('active'));

        // Находим и активируем нужный пункт меню
        const activeNavItem = document.querySelector(`.nav-item[data-page="${pageId}"]`);
        if (activeNavItem) {
            activeNavItem.classList.add('active');
            console.log(`Added 'active' to nav item for: ${pageId}`);
        } else {
            console.error(`Nav item not found for page: ${pageId}`);
        }

        // Находим и показываем нужную секцию контента
        const activePageElement = document.getElementById(pageId);
        if (activePageElement) {
            activePageElement.classList.add('active');
            console.log(`Added 'active' to page element: ${pageId}`);
        } else {
            console.error(`Page element not found for ID: ${pageId}`);
        }
    }

    // Добавляем обработчики событий для пунктов меню
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetPage = item.getAttribute('data-page');
            console.log(`Nav item clicked. Target page: ${targetPage}`);

            // Проверяем, что мы переходим на другую страницу, чтобы избежать лишних действий
            if (targetPage !== currentPageId) {
                currentPageId = targetPage; // Обновляем текущую страницу
                console.log(`Navigating to: ${currentPageId}`);

                setActivePage(currentPageId);      // Обновляем визуальное состояние (классы 'active')
                loadPageContent(currentPageId);   // Загружаем данные и рендерим контент для новой страницы
            } else {
                console.log(`Already on page: ${targetPage}. No navigation needed.`);
            }
        });
    });

    // --- Данные для макета (имитация данных из API/БД) ---
    const mockData = {
        suppliers: [
            { id: 1, name: "ООО 'Альфа'", avgPrice: 150.50, avgDelivery: 5, missedDeadlines: 10, rating: 4.2, category: "electronics", branch: "филиал-москва" },
            { id: 2, name: "ИП 'Бета'", avgPrice: 130.20, avgDelivery: 7, missedDeadlines: 5, rating: 4.8, category: "home-appliances", branch: "филиал-питер" },
            { id: 3, name: "ООО 'Гамма'", avgPrice: 170.00, avgDelivery: 3, missedDeadlines: 15, rating: 3.5, category: "electronics", branch: "филиал-москва" },
            { id: 4, name: "ООО 'Дельта'", avgPrice: 140.00, avgDelivery: 6, missedDeadlines: 8, rating: 4.0, category: "stationery", branch: "филиал-новосибирск" },
            { id: 5, name: "ИП 'Эпсилон'", avgPrice: 160.00, avgDelivery: 4, missedDeadlines: 12, rating: 3.8, category: "home-appliances", branch: "филиал-питер" }
        ],
        categories: ["electronics", "home-appliances", "stationery"],
        categoryNames: {
            "electronics": "Электроника",
            "home-appliances": "Бытовая техника",
            "stationery": "Канцтовары"
        },
        branches: [
            { id: "филиал-москва", name: "Филиал Москва" },
            { id: "филиал-питер", name: "Филиал Питер" },
            { id: "филиал-новосибирск", name: "Филиал Новосибирск" }
        ],
        budgetExecution: [
            { branch: "филиал-москва", period: "Январь", planned: 100000, actual: 95000, remaining: 5000, executionPercent: 95 },
            { branch: "филиал-москва", period: "Февраль", planned: 120000, actual: 130000, remaining: -10000, executionPercent: 108.3 },
            { branch: "филиал-москва", period: "Март", planned: 110000, actual: 105000, remaining: 5000, executionPercent: 95.5 },
            { branch: "филиал-питер", period: "Январь", planned: 80000, actual: 78000, remaining: 2000, executionPercent: 97.5 },
            { branch: "филиал-питер", period: "Февраль", planned: 90000, actual: 85000, remaining: 5000, executionPercent: 94.4 },
            { branch: "филиал-питер", period: "Март", planned: 95000, actual: 92000, remaining: 3000, executionPercent: 96.8 },
            { branch: "филиал-новосибирск", period: "Январь", planned: 50000, actual: 48000, remaining: 2000, executionPercent: 96.0 },
            { branch: "филиал-новосибирск", period: "Февраль", planned: 60000, actual: 62000, remaining: -2000, executionPercent: 103.3 },
            { branch: "филиал-новосибирск", period: "Март", planned: 55000, actual: 53000, remaining: 2000, executionPercent: 96.4 }
        ],
        orderProposals: [
            { sku: "ELEC-001", name: "Смартфон XYZ", stock: 10, forecast: 25, inTransit: 5, recommended: 10, basis: "Прогноз+Запас" },
            { sku: "HOME-010", name: "Чайник", stock: 5, forecast: 15, inTransit: 0, recommended: 10, basis: "Прогноз" },
            { sku: "OFFICE-101", name: "Ручка синяя", stock: 100, forecast: 200, inTransit: 50, recommended: 50, basis: "Прогноз+Запас" }
        ]
    };

    // --- Вспомогательные функции ---
    function sanitizeFilterValue(value) {
        if (value === 'all') return 'all';
        return value;
    }

    // --- Функции отрисовки виджетов ---

    function renderPriceDeliveryChart(data) {
        const canvas = document.getElementById('price-delivery-chart');
        if (!canvas) {
            console.error('Canvas element #price-delivery-chart not found');
            return;
        }
        const ctx = canvas.getContext('2d');
        
        const scatterData = data.map(s => ({
            x: s.avgPrice,
            y: s.avgDelivery,
            r: s.missedDeadlines / 2,
            label: s.name,
            missed: s.missedDeadlines
        }));

        if (window.priceDeliveryChartInstance) {
            window.priceDeliveryChartInstance.destroy();
        }

        window.priceDeliveryChartInstance = new Chart(ctx, {
            type: 'bubble',
            data: {
                datasets: [{
                    label: 'Поставщики',
                    data: scatterData,
                    backgroundColor: 'rgba(54, 162, 235, 0.6)',
                    borderColor: 'rgba(54, 162, 235, 1)',
                    borderWidth: 1,
                    pointRadius: 5
                }]
            },
            options: {
                responsive: true, 
                maintainAspectRatio: false,
                plugins: { 
                    tooltip: { 
                        callbacks: { 
                            label: function(context) { 
                                let label = context.dataset.label || ''; 
                                if (label) { label += ': '; } 
                                const point = context.raw; 
                                label += `${point.label} (Цена: ${point.x.toFixed(2)}, Срок: ${point.y} дн., Просрочено: ${point.missed}%)`; 
                                return label; 
                            } 
                        } 
                    } 
                },
                scales: { 
                    x: { title: { display: true, text: 'Средняя цена' } }, 
                    y: { title: { display: true, text: 'Средний срок поставки (дни)' } } 
                }
            }
        });
    }

    function renderSupplierKPITable(data) {
        const tableBody = document.querySelector('#supplier-kpi-table tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        if (!data || data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        data.forEach(supplier => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${supplier.name}</td>
                <td>${supplier.avgPrice.toFixed(2)}</td>
                <td>${supplier.avgDelivery}</td>
                <td>${supplier.missedDeadlines}%</td>
                <td>${supplier.rating}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // Новая функция для подготовки данных графика по выбранному филиалу
    function getBudgetChartData(branch) {
        let filteredData = mockData.budgetExecution;
        
        // Фильтруем по филиалу, если выбран не "all"
        if (branch !== 'all') {
            filteredData = filteredData.filter(item => item.branch === branch);
        }
        
        // Группируем данные по месяцам
        const months = ["Январь", "Февраль", "Март"];
        const planned = [];
        const actual = [];
        const remaining = [];
        
        months.forEach(month => {
            const monthData = filteredData.filter(item => item.period === month);
            if (monthData.length > 0) {
                // Суммируем данные по всем филиалам для выбранного месяца
                const totalPlanned = monthData.reduce((sum, item) => sum + item.planned, 0);
                const totalActual = monthData.reduce((sum, item) => sum + item.actual, 0);
                planned.push(totalPlanned);
                actual.push(totalActual);
                remaining.push(totalPlanned - totalActual);
            } else {
                planned.push(0);
                actual.push(0);
                remaining.push(0);
            }
        });
        
        return { months, planned, actual, remaining };
    }

    function renderBudgetExecutionChart(branch) {
        const canvas = document.getElementById('budget-execution-chart');
        if (!canvas) {
            console.error('Canvas element #budget-execution-chart not found');
            return;
        }
        const ctx = canvas.getContext('2d');
        
        const { months, planned, actual, remaining } = getBudgetChartData(branch);
        
        // Получаем название филиала для отображения в заголовке
        let branchName = "Все филиалы";
        if (branch !== 'all') {
            const foundBranch = mockData.branches.find(b => b.id === branch);
            if (foundBranch) {
                branchName = foundBranch.name;
            }
        }
        
        // Обновляем заголовок графика
        const chartTitle = document.querySelector('#budget-pf .chart-widget h3');
        if (chartTitle) {
            chartTitle.textContent = `Исполнение бюджета по месяцам (${branchName})`;
        }

        if (window.budgetExecutionChartInstance) {
            window.budgetExecutionChartInstance.destroy();
        }

        window.budgetExecutionChartInstance = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: months,
                datasets: [
                    { 
                        label: 'Запланировано', 
                        data: planned, 
                        backgroundColor: 'rgba(54, 162, 235, 0.7)', 
                        borderColor: 'rgba(54, 162, 235, 1)', 
                        borderWidth: 1 
                    },
                    { 
                        label: 'Фактически потрачено', 
                        data: actual, 
                        backgroundColor: 'rgba(255, 99, 132, 0.7)', 
                        borderColor: 'rgba(255, 99, 132, 1)', 
                        borderWidth: 1 
                    },
                    { 
                        label: 'Остаток бюджета', 
                        data: remaining, 
                        type: 'line', 
                        borderColor: 'rgba(75, 192, 192, 1)', 
                        backgroundColor: 'rgba(75, 192, 192, 0.2)', 
                        fill: false, 
                        tension: 0.1 
                    }
                ]
            },
            options: {
                responsive: true, 
                maintainAspectRatio: false,
                scales: { 
                    y: { 
                        beginAtZero: true, 
                        title: { display: true, text: 'Сумма' } 
                    } 
                },
                plugins: {
                    tooltip: { 
                        callbacks: { 
                            label: function(context) { 
                                let label = context.dataset.label || ''; 
                                if (label) { label += ': '; } 
                                label += context.raw.toLocaleString('ru-RU'); 
                                return label; 
                            } 
                        } 
                    }
                }
            }
        });
    }

    function renderBudgetDetailTable(data) {
        const tableBody = document.querySelector('#budget-detail-table tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        if (!data || data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        
        // Получаем названия филиалов для отображения
        data.forEach(item => {
            const row = document.createElement('tr');
            const branchName = mockData.branches.find(b => b.id === item.branch)?.name || item.branch;
            row.innerHTML = `
                <td>${branchName}</td>
                <td>${item.period}</td>
                <td>${item.planned.toLocaleString('ru-RU')}</td>
                <td>${item.actual.toLocaleString('ru-RU')}</td>
                <td>${item.remaining.toLocaleString('ru-RU')}</td>
                <td>${item.executionPercent.toFixed(1)}%</td>
            `;
            tableBody.appendChild(row);
        });
    }

    function renderOrderProposalTable(data) {
        const tableBody = document.querySelector('#order-proposal-table tbody');
        if (!tableBody) return;
        
        tableBody.innerHTML = '';
        if (!data || data.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="7" style="text-align: center;">Нет данных</td></tr>';
            return;
        }
        data.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${item.name} (${item.sku})</td>
                <td>${item.stock}</td>
                <td>${item.forecast}</td>
                <td>${item.inTransit}</td>
                <td>${item.recommended}</td>
                <td><input type="number" value="${item.recommended}" min="0" style="width: 80px; padding: 5px; border: 1px solid #ccc; border-radius: 4px;"></td>
                <td>${item.basis}</td>
            `;
            tableBody.appendChild(row);
        });
    }

    // --- Функции фильтрации данных ---

    function filterSuppliers(filters) {
        console.log("Filtering suppliers with:", filters);
        return mockData.suppliers.filter(supplier => {
            const matchesBranch = filters.branch === 'all' || supplier.branch === filters.branch;
            const matchesCategory = filters.category === 'all' || supplier.category === filters.category;
            return matchesBranch && matchesCategory;
        });
    }

    function filterBudgetExecution(filters) {
        console.log("Filtering budget execution with:", filters);
        return mockData.budgetExecution.filter(item => {
            const matchesBranch = filters.branch === 'all' || item.branch === filters.branch;
            return matchesBranch;
        });
    }

    // --- Функции загрузки и отрисовки контента страницы ---

    function loadPageContent(pageId) {
        console.log(`Loading content for page: ${pageId}`);

        // Уничтожаем графики, если они существуют
        if (window.priceDeliveryChartInstance) {
            window.priceDeliveryChartInstance.destroy();
            window.priceDeliveryChartInstance = null;
        }
        if (window.budgetExecutionChartInstance) {
            window.budgetExecutionChartInstance.destroy();
            window.budgetExecutionChartInstance = null;
        }

        // Очищаем тела таблиц перед отрисовкой новых данных
        document.querySelectorAll('.widget table tbody').forEach(tbody => tbody.innerHTML = '');

        switch (pageId) {
            case 'supplier-analytics':
                const filteredSuppliers = filterSuppliers(currentSupplierFilters);
                renderSupplierKPITable(filteredSuppliers);
                renderPriceDeliveryChart(filteredSuppliers);
                break;
            case 'budget-pf':
                const filteredBudget = filterBudgetExecution(currentBudgetFilters);
                renderBudgetDetailTable(filteredBudget);
                // Передаем выбранный филиал в график
                renderBudgetExecutionChart(currentBudgetFilters.branch);
                break;
            case 'order-recommendations':
                renderOrderProposalTable(mockData.orderProposals);
                break;
            default:
                break;
        }
    }

    // --- Инициализация приложения ---

    // Заполнение фильтров (селектов)
    const supplierCategoryFilter = document.getElementById('supplier-category');
    if (supplierCategoryFilter) {
        // Используем categoryNames для отображения на русском
        Object.entries(mockData.categoryNames).forEach(([value, name]) => {
            const option = document.createElement('option');
            option.value = value;
            option.textContent = name;
            supplierCategoryFilter.appendChild(option);
        });
    }

    const supplierBranchFilter = document.getElementById('supplier-branch');
    const budgetBranchFilter = document.getElementById('budget-branch');
    const orderBranchFilter = document.getElementById('order-branch');
    
    [supplierBranchFilter, budgetBranchFilter, orderBranchFilter].forEach(filter => {
        if (filter) {
            mockData.branches.forEach(branch => {
                const option = document.createElement('option');
                option.value = branch.id;
                option.textContent = branch.name;
                filter.appendChild(option);
            });
        }
    });

    // --- Обработчики для кнопок "Применить фильтры" ---

    // Фильтры для "Аналитика Поставщиков"
    const applySupplierFiltersBtn = document.getElementById('apply-supplier-filters');
    if (applySupplierFiltersBtn) {
        applySupplierFiltersBtn.addEventListener('click', () => {
            currentSupplierFilters.period = document.getElementById('supplier-period').value;
            currentSupplierFilters.category = document.getElementById('supplier-category').value;
            currentSupplierFilters.branch = document.getElementById('supplier-branch').value;
            console.log("Applying supplier filters:", currentSupplierFilters);

            const filteredSuppliers = filterSuppliers(currentSupplierFilters);
            renderSupplierKPITable(filteredSuppliers);
            renderPriceDeliveryChart(filteredSuppliers);
        });
    }

    // Фильтры для "План-факт Бюджета"
    const applyBudgetFiltersBtn = document.getElementById('apply-budget-filters');
    if (applyBudgetFiltersBtn) {
        applyBudgetFiltersBtn.addEventListener('click', () => {
            currentBudgetFilters.period = document.getElementById('budget-period').value;
            currentBudgetFilters.branch = document.getElementById('budget-branch').value;
            console.log("Applying budget filters:", currentBudgetFilters);

            const filteredBudget = filterBudgetExecution(currentBudgetFilters);
            renderBudgetDetailTable(filteredBudget);
            // Передаем выбранный филиал в график
            renderBudgetExecutionChart(currentBudgetFilters.branch);
        });
    }

    // Обработчик для кнопки "Перенести в 1С"
    const transferBtn = document.getElementById('transfer-to-1c');
    if (transferBtn) {
        transferBtn.addEventListener('click', () => {
            const proposals = [];
            document.querySelectorAll('#order-proposal-table tbody tr').forEach(row => {
                const nameCell = row.cells[0].textContent;
                const skuMatch = nameCell.match(/\(([^)]+)\)/);
                const sku = skuMatch ? skuMatch[1] : 'N/A';

                const inputElement = row.cells[5].querySelector('input[type="number"]');
                const quantity = parseInt(inputElement.value);
                if (quantity > 0) {
                    proposals.push({ sku: sku, quantity: quantity });
                }
            });
            console.log("Transferring to 1C:", proposals);
            alert(`Данные для передачи в 1С:\n${JSON.stringify(proposals, null, 2)}`);
        });
    }

    // --- Первоначальная загрузка ---
    setActivePage(currentPageId);
    loadPageContent(currentPageId);
});
