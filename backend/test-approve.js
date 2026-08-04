const http = require('http');

function makeRequest(path, data, token = null, method = 'POST') {
    return new Promise((resolve, reject) => {
        const payload = data ? JSON.stringify(data) : '';
        const options = {
            hostname: 'localhost',
            port: 8080,
            path: path,
            method: method,
            headers: {}
        };
        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.headers['Content-Length'] = Buffer.byteLength(payload);
        }
        if (token) {
            options.headers['Authorization'] = `Bearer ${token}`;
        }
        
        const req = http.request(options, (res) => {
            let responseData = '';
            res.on('data', (chunk) => {
                responseData += chunk;
            });
            res.on('end', () => {
                resolve({ status: res.statusCode, data: responseData });
            });
        });
        
        req.on('error', (e) => reject(e));
        if (data) req.write(payload);
        req.end();
    });
}

async function run() {
    try {
        const adminLoginRes = await makeRequest('/api/auth/login', {
            username: 'admin',
            password: 'admin'
        });
        const adminToken = JSON.parse(adminLoginRes.data).token;
        console.log('Admin Token:', adminToken);

        const username = 'testuser_' + Date.now();
        console.log('Registering user:', username);
        const regRes = await makeRequest('/api/auth/register', {
            username: username,
            password: 'password',
            firstName: 'Test',
            lastName: 'User',
            email: username + '@example.com',
            phone: '1234567890'
        });
        
        const loginRes = await makeRequest('/api/auth/login', {
            username: username,
            password: 'password'
        });
        const token = JSON.parse(loginRes.data).token;
        
        console.log('Applying for loan...');
        const loanRes = await makeRequest('/api/loans', {
            productId: 1, 
            amount: 50000,
            termMonths: 12,
            purpose: 'Test purpose',
            monthlyIncome: 6000,
            employmentStatus: 'Employed',
            identityNumber: 'ID-123456'
        }, token);
        console.log('Apply Loan Response:', loanRes.status, loanRes.data);
        const loanId = JSON.parse(loanRes.data).id;

        console.log('Approving loan...', loanId);
        const approveRes = await makeRequest(`/api/loans/${loanId}/approve`, null, adminToken, 'PUT');
        console.log('Approve Response:', approveRes.status, approveRes.data);
        
    } catch (e) {
        console.error(e);
    }
}

run();
