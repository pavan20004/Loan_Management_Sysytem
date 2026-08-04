const http = require('http');

const loginData = JSON.stringify({
    username: 'admin',
    password: 'admin'
});

const options = {
    hostname: 'localhost',
    port: 8080,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': loginData.length
    }
};

const req = http.request(options, (res) => {
    let data = '';
    res.on('data', (chunk) => {
        data += chunk;
    });
    res.on('end', () => {
        console.log('Login Response:', data);
        const token = JSON.parse(data).token;
        
        // Try creating a loan product
        const productData = JSON.stringify({
            categoryId: 1,
            description: "Test product",
            loanAmount: 50000,
            baseInterestRate: 12.0,
            termMonths: 12,
            name: "Test Loan",
            active: true
        });
        
        const prodReqOptions = {
            hostname: 'localhost',
            port: 8080,
            path: '/api/loan-products',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(productData)
            }
        };
        
        const prodReq = http.request(prodReqOptions, (prodRes) => {
            let prodData = '';
            prodRes.on('data', (chunk) => {
                prodData += chunk;
            });
            prodRes.on('end', () => {
                console.log('Create Product Response Code:', prodRes.statusCode);
                console.log('Create Product Response:', prodData);
            });
        });
        
        prodReq.write(productData);
        prodReq.end();
    });
});

req.on('error', (error) => {
    console.error(error);
});

req.write(loginData);
req.end();
