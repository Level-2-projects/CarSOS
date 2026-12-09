/* CarSOS Frontend - Backend integration */
(() => {
    'use strict';

    const API_BASE = 'http://localhost:8080/api';
    const getToken = () => localStorage.getItem('carsosToken');
    const getRole = () => localStorage.getItem('carsosRole');
    const params = new URLSearchParams(location.search);

    function getRoleFromToken(token) {
        try {
            const part = token.split('.')[1];
            if (!part) return null;

            const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
            const bytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));

            let role = payload.role || payload.userRole || payload.roleName;
            if (!role && Array.isArray(payload.roles)) role = payload.roles[0];
            if (!role && Array.isArray(payload.authorities)) {
                role = payload.authorities[0]?.authority || payload.authorities[0];
            }

            if (typeof role === 'string') {
                role = role.replace(/^ROLE_/, '').toUpperCase();
                return ['CUSTOMER', 'PROVIDER', 'WORKER'].includes(role) ? role : null;
            }
            return null;
        } catch {
            return null;
        }
    }

    function getNameFromToken(token) {
        try {
            const part = token.split('.')[1];
            if (!part) return '';
            const base64 = part.replace(/-/g, '+').replace(/_/g, '/');
            const padded = base64 + '='.repeat((4 - base64.length % 4) % 4);
            const bytes = Uint8Array.from(atob(padded), c => c.charCodeAt(0));
            const payload = JSON.parse(new TextDecoder().decode(bytes));
            return payload.fullName || payload.name || payload.username || payload.userName || '';
        } catch {
            return '';
        }
    }

    function renderCurrentUser() {
        const name = (localStorage.getItem('carsosName') || '').trim();
        if (!name) return;

        document.querySelectorAll('[data-user-name]').forEach(element => {
            element.textContent = name;
        });

        const firstName = name.split(/\\s+/)[0];
        document.querySelectorAll('[data-user-first-name]').forEach(element => {
            element.textContent = firstName;
        });
    }

    renderCurrentUser();

    async function api(path, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        };

        if (getToken()) headers.Authorization = `Bearer ${getToken()}`;

        const response = await fetch(`${API_BASE}${path}`, {
            ...options,
            headers
        });

        const raw = await response.text();
        let data = null;

        try {
            data = raw ? JSON.parse(raw) : null;
        } catch {
            data = raw;
        }

        if (!response.ok) {
            throw new Error(
                data?.message ||
                data?.error ||
                (typeof data === 'string' && data) ||
                `Request failed (${response.status})`
            );
        }

        return data;
    }

    function showMessage(form, message, error = false) {
        if (!form) return;
        let box = form.querySelector('.api-message');

        if (!box) {
            box = document.createElement('p');
            box.className = 'api-message';
            form.appendChild(box);
        }

        box.textContent = message;
        box.style.color = error ? '#b42318' : '#1e3a2f';
        box.style.marginTop = '12px';
    }

    function serviceEnum(value) {
        const normalized = (value || 'GENERAL')
            .toUpperCase()
            .replace(/[^A-Z]/g, '');

        return ({
            BATTERY: 'BATTERY',
            TIRE: 'TIRE',
            FUEL: 'FUEL',
            TOWING: 'TOWING',
            GENERAL: 'GENERAL',
            GENERALASSISTANCE: 'GENERAL'
        })[normalized] || 'GENERAL';
    }

    function serviceLabel(value) {
        return ({
            BATTERY: 'Battery',
            TIRE: 'Tire',
            FUEL: 'Fuel',
            TOWING: 'Towing',
            GENERAL: 'General Assistance'
        })[value] || value || 'General Assistance';
    }

    function dateText(value) {
        if (!value) return '—';
        const date = new Date(value);
        return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
    }

    function statusClass(value) {
        return (value || 'PENDING').toLowerCase();
    }

    function escapeHtml(value) {
        return String(value ?? '').replace(/[&<>"']/g, char => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[char]);
    }

    function logoutLinks() {
        document.querySelectorAll('a.logout-btn').forEach(link => {
            link.addEventListener('click', () => {
                localStorage.removeItem('carsosToken');
                localStorage.removeItem('carsosRole');
                localStorage.removeItem('carsosLastRequest');
                localStorage.removeItem('carsosSelectedRequestId');
            });
        });
    }

    function requireRole(role) {
        if (!getToken() || (role && getRole() !== role)) {
            location.href = role === 'PROVIDER'
                ? 'provider-login.html'
                : role === 'WORKER'
                    ? 'worker-login.html'
                    : 'index.html';
            return false;
        }
        return true;
    }

    function dashboardForRole(role) {
        if (role === 'PROVIDER') return 'provider-dashboard.html';
        if (role === 'WORKER') return 'worker-dashboard.html';
        return 'dashboard.html';
    }

    async function handleLogin(form, emailId, passwordId, expectedRole = null) {
        form.addEventListener('submit', async event => {
            event.preventDefault();

            const button = form.querySelector('[type="submit"]');
            if (button) button.disabled = true;

            try {
                const email = document.getElementById(emailId)?.value.trim();
                const password = document.getElementById(passwordId)?.value;

                if (!email || !password) {
                    throw new Error('Please enter your email and password.');
                }

                const result = await api('/auth/login', {
                    method: 'POST',
                    body: JSON.stringify({ email, password })
                });

                const token = result?.token;
                if (!token) throw new Error('The login response did not contain a token.');

                const role = getRoleFromToken(token) || result?.role;
                if (!role) {
                    throw new Error('Login succeeded, but the user role could not be read from the token.');
                }

                if (expectedRole && role !== expectedRole) {
                    throw new Error(`This account is ${role}, not ${expectedRole}.`);
                }

                const tokenName = getNameFromToken(token);
                const savedEmail = localStorage.getItem('carsosProfileEmail');
                const savedName = savedEmail === email
                    ? localStorage.getItem('carsosName')
                    : '';

                localStorage.setItem('carsosToken', token);
                localStorage.setItem('carsosRole', role);
                if (tokenName || savedName) {
                    localStorage.setItem('carsosName', tokenName || savedName);
                } else {
                    localStorage.removeItem('carsosName');
                }

                location.href = dashboardForRole(role);
            } catch (error) {
                showMessage(form, error.message || 'Login failed. Please try again.', true);
                if (button) button.disabled = false;
            }
        });
    }

    // Password visibility
    [
        ['password', 'showPassword'],
        ['registerPassword', 'registerShowPassword'],
        ['providerPassword', 'providerShowPassword'],
        ['workerPassword', 'workerShowPassword']
    ].forEach(([inputId, checkboxId]) => {
        const input = document.getElementById(inputId);
        const checkbox = document.getElementById(checkboxId);

        if (input && checkbox) {
            checkbox.addEventListener('change', () => {
                input.type = checkbox.checked ? 'text' : 'password';
            });
        }
    });

    // Auth forms
    const loginForm = document.getElementById('loginForm');
    if (loginForm) handleLogin(loginForm, 'email', 'password');

    const providerForm = document.getElementById('providerLoginForm');
    if (providerForm) {
        handleLogin(providerForm, 'providerEmail', 'providerPassword', 'PROVIDER');
    }

    const workerForm = document.getElementById('workerLoginForm');
    if (workerForm) {
        handleLogin(workerForm, 'workerEmail', 'workerPassword', 'WORKER');
    }
        // Registration
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async event => {
            event.preventDefault();

            const button = registerForm.querySelector('[type="submit"]');
            if (button) button.disabled = true;

            try {
                const payload = {
                    fullName: document.getElementById('fullName')?.value.trim(),
                    phone: document.getElementById('phone')?.value.trim(),
                    email: document.getElementById('registerEmail')?.value.trim(),
                    password: document.getElementById('registerPassword')?.value
                };

                if (!payload.fullName || !payload.phone || !payload.email || !payload.password) {
                    throw new Error('Please complete all registration fields.');
                }

                const result = await api('/auth/register', {
                    method: 'POST',
                    body: JSON.stringify(payload)
                });

                if (result?.token) {
                    const role = getRoleFromToken(result.token) || result.role || 'CUSTOMER';
                    localStorage.setItem('carsosToken', result.token);
                    localStorage.setItem('carsosRole', role);
                    localStorage.setItem('carsosName', payload.fullName);
                    localStorage.setItem('carsosProfileEmail', payload.email);
                    location.href = dashboardForRole(role);
                } else {
                    showMessage(registerForm, 'Account created successfully. Please log in.');
                    setTimeout(() => {
                        location.href = 'index.html';
                    }, 1500);
                }
            } catch (error) {
                showMessage(registerForm, error.message || 'Registration failed. Please try again.', true);
                if (button) button.disabled = false;
            }
        });
    }

    // Customer request form and GPS
    let currentLat = null;
    let currentLng = null;

    const gpsButton = document.getElementById('gpsButton');
    const gpsText = document.getElementById('gpsCoordinates');

    if (gpsButton) {
        gpsButton.addEventListener('click', () => {
            if (!navigator.geolocation) {
                if (gpsText) gpsText.textContent = 'Geolocation is not supported by this browser.';
                return;
            }

            gpsButton.disabled = true;
            gpsButton.textContent = 'Getting location...';

            navigator.geolocation.getCurrentPosition(
                position => {
                    currentLat = position.coords.latitude;
                    currentLng = position.coords.longitude;

                    if (gpsText) {
                        gpsText.textContent =
                            `Lat: ${currentLat.toFixed(5)} · Lng: ${currentLng.toFixed(5)}`;
                    }

                    gpsButton.textContent = '✓ GPS captured';
                    gpsButton.disabled = false;
                },
                () => {
                    if (gpsText) {
                        gpsText.textContent = 'Location permission is required to submit a request.';
                    }
                    gpsButton.textContent = 'Try GPS again';
                    gpsButton.disabled = false;
                },
                { enableHighAccuracy: true, timeout: 15000 }
            );
        });
    }

    const selectedService = document.getElementById('selectedService');
    if (selectedService) {
        const service = params.get('service');
        if (service) selectedService.textContent = serviceLabel(serviceEnum(service));
    }

    const diagnosticSelect = document.getElementById('diagnosticOption');
    if (diagnosticSelect && getToken()) {
        api('/diagnostic-options')
            .then(items => {
                if (!Array.isArray(items)) return;
                diagnosticSelect.innerHTML =
                    '<option value="">None</option>' +
                    items.map(item =>
                        `<option value="${escapeHtml(item.diagnosticOptionId)}">${escapeHtml(item.optionName)}</option>`
                    ).join('');
            })
            .catch(() => {});
    }

    const requestForm = document.getElementById('assistanceForm');
    if (requestForm) {
        requestForm.addEventListener('submit', async event => {
            event.preventDefault();
            if (!requireRole('CUSTOMER')) return;

            if (currentLat === null || currentLng === null) {
                showMessage(requestForm, 'Please click “Get current location” before submitting.', true);
                return;
            }

            const button = requestForm.querySelector('[type="submit"]');
            if (button) button.disabled = true;

            try {
                const result = await api('/requests', {
                    method: 'POST',
                    body: JSON.stringify({
                        carInfo: document.getElementById('carInfo')?.value.trim(),
                        problemDescription: document.getElementById('problemDescription')?.value.trim(),
                        latitude: currentLat,
                        longitude: currentLng,
                        address: document.getElementById('manualAddress')?.value.trim() || null,
                        serviceType: serviceEnum(params.get('service') || selectedService?.textContent),
                        diagnosticOptionId: diagnosticSelect?.value
                            ? Number(diagnosticSelect.value)
                            : null
                    })
                });

                localStorage.setItem('carsosLastRequest', JSON.stringify(result));
                alert(`Request #${result?.requestId ?? ''} submitted successfully!`);
                location.href = 'dashboard.html';
            } catch (error) {
                showMessage(requestForm, error.message || 'Could not submit the request.', true);
                if (button) button.disabled = false;
            }
        });
    }

    // Provider incoming requests
    const providerList = document.querySelector('.incoming-list');
    if (providerList && requireRole('PROVIDER')) {
        api('/provider/requests')
            .then(items => {
                providerList.innerHTML = items.length
                    ? items.map(request => `
                        <article class="incoming-item">
                            <div class="request-icon">🚗</div>
                            <div class="incoming-info">
                                <strong>#${escapeHtml(request.requestId)} - ${escapeHtml(serviceLabel(request.serviceType))}</strong>
                                <small>${escapeHtml(request.address || 'Location available')} · ${escapeHtml(dateText(request.createdAt))}</small>
                            </div>
                            <span class="status ${escapeHtml(statusClass(request.status))}">${escapeHtml(request.status)}</span>
                            <a href="provider-request-details.html?id=${encodeURIComponent(request.requestId)}" class="outline-btn">View Details</a>
                        </article>
                    `).join('')
                    : '<p>No requests found.</p>';
            })
            .catch(error => {
                providerList.textContent = error.message;
            });
    }

    // Provider dashboard summary
    if (document.querySelector('.provider-stats') && requireRole('PROVIDER')) {
        api('/provider/requests')
            .then(items => {
                const counts = { PENDING: 0, ACCEPTED: 0, REJECTED: 0, ASSIGNED: 0 };
                items.forEach(request => {
                    if (request.status in counts) counts[request.status]++;
                });

                document.querySelectorAll('.stat-card').forEach(card => {
                    const key = card.querySelector('span')?.textContent.trim();
                    const value = card.querySelector('strong');
                    if (value && key in counts) value.textContent = counts[key];
                });
            })
            .catch(() => {});
    }

    // Provider request details, accept/reject
    const providerDetails = document.querySelector('.provider-detail-grid');
    const requestId = params.get('id') || localStorage.getItem('carsosSelectedRequestId');

    if (providerDetails && requireRole('PROVIDER')) {
        const main = document.querySelector('.provider-main');

        if (!requestId) {
            showMessage(main, 'Open a request from Incoming Requests first.', true);
        } else {
            api(`/provider/requests/${encodeURIComponent(requestId)}`)
                .then(request => {
                    localStorage.setItem('carsosSelectedRequestId', request.requestId);

                    const cards = providerDetails.querySelectorAll('.details-card');
                    const rows = [
                        [
                            `#${request.requestId}`,
                            serviceLabel(request.serviceType),
                            request.status,
                            dateText(request.createdAt),
                            `${request.customerName || ''} · ${request.customerPhone || ''}`
                        ],
                        [
                            request.carInfo,
                            request.problemDescription,
                            request.diagnosticOptionName || 'None selected'
                        ],
                        [
                            request.address || '—',
                            `${request.latitude ?? '—'}, ${request.longitude ?? '—'}`,
                            'Automatically selected center'
                        ]
                    ];

                    cards.forEach((card, index) => {
                        card.querySelectorAll('.detail-row strong, .detail-row .status')
                            .forEach((element, rowIndex) => {
                                if (rows[index]?.[rowIndex] !== undefined) {
                                    element.textContent = rows[index][rowIndex];
                                    if (element.classList.contains('status')) {
                                        element.className = `status ${statusClass(request.status)}`;
                                    }
                                }
                            });
                    });

                    const heading = main?.querySelector('h2');
                    if (heading) heading.textContent = `Request #${request.requestId}`;

                    const accept = document.getElementById('acceptRequest');
                    const reject = document.getElementById('rejectRequest');

                    if (request.status !== 'PENDING') {
                        if (accept) accept.hidden = true;
                        if (reject) reject.hidden = true;
                    }

                    if (accept) {
                        accept.onclick = async () => {
                            try {
                                await api(`/provider/requests/${request.requestId}/accept`, {
                                    method: 'PATCH'
                                });
                                location.href = `assign-worker.html?id=${encodeURIComponent(request.requestId)}`;
                            } catch (error) {
                                alert(error.message);
                            }
                        };
                    }

                    if (reject) {
                        reject.onclick = async () => {
                            if (!confirm('Are you sure you want to reject this request?')) return;

                            try {
                                await api(`/provider/requests/${request.requestId}/reject`, {
                                    method: 'PATCH'
                                });
                                location.href = 'provider-incoming-requests.html';
                            } catch (error) {
                                alert(error.message);
                            }
                        };
                    }
                })
                .catch(error => showMessage(main, error.message, true));
        }
    }
        // Assign worker
    const assignForm = document.getElementById('assignWorkerForm');
    if (assignForm && requireRole('PROVIDER')) {
        const id = params.get('id') || localStorage.getItem('carsosSelectedRequestId');
        const workerList = assignForm.querySelector('.worker-list');

        if (!id) {
            showMessage(assignForm, 'Request ID is missing. Open the request again.', true);
        } else {
            api('/provider/workers')
                .then(workers => {
                    if (!workerList) return;
                    workerList.innerHTML = workers.length
                        ? workers.map(worker => `
                            <label class="worker-option">
                                <div>
                                    <strong>${escapeHtml(worker.fullName)}</strong>
                                    <small>${escapeHtml(worker.specialization || 'Worker')}</small>
                                </div>
                                <input type="radio" name="worker" value="${escapeHtml(worker.workerId)}">
                            </label>
                        `).join('')
                        : '<p>No workers registered for this center.</p>';
                })
                .catch(error => showMessage(assignForm, error.message, true));
        }

        assignForm.addEventListener('submit', async event => {
            event.preventDefault();

            const selected = assignForm.querySelector('input[name="worker"]:checked');
            if (!selected) {
                showMessage(assignForm, 'Please select a worker.', true);
                return;
            }

            const button = assignForm.querySelector('[type="submit"]');
            if (button) button.disabled = true;

            try {
                await api(`/provider/requests/${encodeURIComponent(id)}/assign`, {
                    method: 'PATCH',
                    body: JSON.stringify({ workerId: Number(selected.value) })
                });
                alert('Worker assigned successfully.');
                location.href = 'provider-incoming-requests.html';
            } catch (error) {
                showMessage(assignForm, error.message, true);
                if (button) button.disabled = false;
            }
        });
    }

    // Worker assigned requests
    const workerList = document.querySelector('.worker-request-list');
    if (workerList && requireRole('WORKER')) {
        api('/worker/requests')
            .then(items => {
                workerList.innerHTML = items.length
                    ? items.map(request => `
                        <article class="worker-request-item">
                            <div class="worker-request-icon">🚗</div>
                            <div class="worker-request-info">
                                <strong>#${escapeHtml(request.requestId)} - ${escapeHtml(serviceLabel(request.serviceType))}</strong>
                                <small>${escapeHtml(request.address || 'Location available')} · ${escapeHtml(dateText(request.createdAt))}</small>
                            </div>
                            <span class="status ${escapeHtml(statusClass(request.status))}">${escapeHtml(request.status)}</span>
                            <a href="worker-request-details.html?id=${encodeURIComponent(request.requestId)}" class="outline-btn">View Details</a>
                        </article>
                    `).join('')
                    : '<p>No assigned requests yet.</p>';
            })
            .catch(error => {
                workerList.textContent = error.message;
            });
    }

    // Worker request details
    const workerDetails = document.querySelector('.worker-detail-grid');
    if (workerDetails && requireRole('WORKER')) {
        const id = params.get('id');

        if (!id) {
            showMessage(document.querySelector('.worker-main'), 'Request ID is missing.', true);
        } else {
            api(`/worker/requests/${encodeURIComponent(id)}`)
                .then(request => {
                    const cards = workerDetails.querySelectorAll('.details-card');
                    const rows = [
                        [
                            `#${request.requestId}`,
                            serviceLabel(request.serviceType),
                            request.status,
                            dateText(request.createdAt),
                            `${request.customerName || ''} · ${request.customerPhone || ''}`
                        ],
                        [
                            request.carInfo,
                            request.problemDescription,
                            request.diagnosticOptionName || 'None selected'
                        ],
                        [
                            request.address || '—',
                            `${request.latitude ?? '—'}, ${request.longitude ?? '—'}`,
                            '—',
                            request.workerName || '—'
                        ]
                    ];

                    cards.forEach((card, index) => {
                        card.querySelectorAll('.detail-row strong, .detail-row .status')
                            .forEach((element, rowIndex) => {
                                if (rows[index]?.[rowIndex] !== undefined) {
                                    element.textContent = rows[index][rowIndex];
                                    if (element.classList.contains('status')) {
                                        element.className = `status ${statusClass(request.status)}`;
                                    }
                                }
                            });
                    });

                    const heading = document.querySelector('.worker-main h2');
                    if (heading) heading.textContent = `Request #${request.requestId}`;
                })
                .catch(error => alert(error.message));
        }
    }

    // Worker dashboard count
    if (document.querySelector('.worker-summary') && requireRole('WORKER')) {
        api('/worker/requests')
            .then(items => {
                const rows = document.querySelectorAll('.worker-summary .detail-row strong');
                if (rows[2]) rows[2].textContent = items.length;
            })
            .catch(() => {});
    }

    // Global logout
    logoutLinks();
})();