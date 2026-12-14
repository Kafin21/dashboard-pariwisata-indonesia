Chart.defaults.font.family = "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif";
Chart.defaults.color = '#475569';

let cityChartInstance = null;
let categoryChartInstance = null;
let priceChartInstance = null;

// Baca file tourism_with_id.csv dari folder yang sama
Papa.parse('tourism_with_id.csv', {
    download: true,
    header: true,
    skipEmptyLines: true,
    complete: function (results) {
        const rows = results.data;
        renderDashboard(rows);
    },
    error: function (err) {
        console.error('Gagal membaca CSV:', err);
        alert('File tourism_with_id.csv gagal dibaca. Pastikan nama filenya persis tourism_with_id.csv dan berada di folder yang sama.');
    }
});

function renderDashboard(rows) {
    const cityCounts = {};
    const categoryCounts = {};
    const categoryPriceSum = {};
    const categoryPriceCount = {};
    let totalRating = 0;
    let ratingCount = 0;

    rows.forEach((row) => {
        const city = (row.City || '').trim();
        const category = (row.Category || '').trim();
        const price = parseFloat(row.Price);
        const rating = parseFloat(row.Rating);

        if (city) {
            cityCounts[city] = (cityCounts[city] || 0) + 1;
        }

        if (category) {
            categoryCounts[category] = (categoryCounts[category] || 0) + 1;
            if (!isNaN(price)) {
                categoryPriceSum[category] = (categoryPriceSum[category] || 0) + price;
                categoryPriceCount[category] = (categoryPriceCount[category] || 0) + 1;
            }
        }

        if (!isNaN(rating)) {
            totalRating += rating;
            ratingCount += 1;
        }
    });

    // Update KPI Cards
    document.getElementById('totalDestinations').textContent = `${rows.length} Tempat`;
    document.getElementById('totalCities').textContent = `${Object.keys(cityCounts).length} Kota`;
    document.getElementById('avgRating').textContent = ratingCount > 0
        ? `${(totalRating / ratingCount).toFixed(2)} / 5.0`
        : '-';

    // 1. BAR CHART: Jumlah Destinasi per Kota
    const sortedCities = Object.entries(cityCounts).sort((a, b) => b[1] - a[1]);
    const cityLabels = sortedCities.map((item) => item[0]);
    const cityValues = sortedCities.map((item) => item[1]);

    if (cityChartInstance) cityChartInstance.destroy();
    cityChartInstance = new Chart(document.getElementById('cityBarChart').getContext('2d'), {
        type: 'bar',
        data: {
            labels: cityLabels,
            datasets: [{
                label: 'Jumlah Destinasi',
                data: cityValues,
                backgroundColor: ['#059669', '#10b981', '#0ea5e9', '#f59e0b', '#6366f1'],
                borderRadius: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Jumlah Destinasi Wisata' }
                },
                x: {
                    title: { display: true, text: 'Kota' }
                }
            }
        }
    });

    // 2. PIE CHART: Proporsi Kategori Wisata
    const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);
    const categoryLabels = sortedCategories.map((item) => item[0]);
    const categoryValues = sortedCategories.map((item) => item[1]);

    if (categoryChartInstance) categoryChartInstance.destroy();
    categoryChartInstance = new Chart(document.getElementById('categoryPieChart').getContext('2d'), {
        type: 'pie',
        data: {
            labels: categoryLabels,
            datasets: [{
                data: categoryValues,
                backgroundColor: ['#059669', '#0284c7', '#16a34a', '#06b6d4', '#f59e0b', '#8b5cf6'],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'bottom' },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const total = categoryValues.reduce((a, b) => a + b, 0);
                            const pct = total > 0 ? ((ctx.parsed / total) * 100).toFixed(1) : 0;
                            return ` ${ctx.label}: ${ctx.parsed} (${pct}%)`;
                        }
                    }
                }
            }
        }
    });

    // 3. LINE CHART: Rata-Rata Harga Tiket Masuk per Kategori
    const avgPrices = categoryLabels.map((cat) => {
        const count = categoryPriceCount[cat] || 0;
        return count > 0 ? Math.round((categoryPriceSum[cat] || 0) / count) : 0;
    });

    if (priceChartInstance) priceChartInstance.destroy();
    priceChartInstance = new Chart(document.getElementById('priceLineChart').getContext('2d'), {
        type: 'line',
        data: {
            labels: categoryLabels,
            datasets: [{
                label: 'Rata-Rata Harga Tiket (Rp)',
                data: avgPrices,
                borderColor: '#059669',
                backgroundColor: 'rgba(5, 150, 105, 0.12)',
                borderWidth: 3,
                pointBackgroundColor: '#047857',
                pointRadius: 5,
                fill: true,
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: true, position: 'top' },
                tooltip: {
                    callbacks: {
                        label: (ctx) => ` Rata-rata Tiket: Rp ${ctx.parsed.y.toLocaleString('id-ID')}`
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    title: { display: true, text: 'Rata-Rata Harga Tiket (Rp)' },
                    ticks: {
                        callback: (value) => 'Rp ' + Number(value).toLocaleString('id-ID')
                    }
                },
                x: {
                    title: { display: true, text: 'Kategori Destinasi Wisata' }
                }
            }
        }
    });
}