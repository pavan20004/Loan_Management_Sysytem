const http = require('http');

function makeRequest(path, data, token = null) {
    return new Promise((resolve, reject) => {
        const payload = JSON.stringify(data);
        const options = {
            hostname: 'localhost',
            port: 8080,
            path: path,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(payload)
            }
        };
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
        req.write(payload);
        req.end();
    });
}

async function run() {
    try {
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
        console.log('Register Response:', regRes.status, regRes.data);
        
        const loginRes = await makeRequest('/api/auth/login', {
            username: username,
            password: 'password'
        });
        console.log('Login Response:', loginRes.status, loginRes.data);
        
        const token = JSON.parse(loginRes.data).token;
        
        console.log('Applying for loan...');
        const loanRes = await makeRequest('/api/loans', {
            productId: 1, // Using the pre-seeded personal loan product id 1
            amount: 5000,
            termMonths: 12,
            purpose: 'Test purpose',
            monthlyIncome: 6000,
            employmentStatus: 'Employed',
            identityNumber: 'ID-123456'
        }, token);
        console.log('Apply Loan Response:', loanRes.status, loanRes.data);
        
    } catch (e) {
        console.error(e);
    }
}

run();
