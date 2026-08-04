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
        const username = 'testuser_' + Date.now();
        console.log('Registering user:', username);
        await makeRequest('/api/auth/register', {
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
        
        console.log('Adding bank account...');
        const bankRes = await makeRequest('/api/bank-accounts', {
            bankName: 'Test Bank',
            accountNumber: '1234567890',
            routingNumber: '098765432'
        }, token);
        console.log('Bank Res:', bankRes.status);
        
        console.log('Applying for loan...');
        const loanRes = await makeRequest('/api/loans', {
            productId: 3, 
            amount: 50000,
            termMonths: 12,
            purpose: 'Test purpose',
            monthlyIncome: 6000,
            employmentStatus: 'Employed',
            identityNumber: 'ID-123456'
        }, token);
        console.log('Apply Loan Response:', loanRes.status);
    } catch (e) {
        console.error(e);
    }
}

run();
