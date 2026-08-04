
$response = Invoke-RestMethod -Uri 'http://localhost:8080/api/auth/login' -Method Post -Body '{\"username\": \"testuser\", \"password\": \"password\"}' -ContentType 'application/json'
$token = $response.token
try {
    Invoke-RestMethod -Uri 'http://localhost:8080/api/bank-accounts' -Method Post -Headers @{Authorization = "Bearer $token"} -Body '{\"bankName\": \"TestBank\", \"accountNumber\": \"123456789\", \"routingNumber\": \"987654321\"}' -ContentType 'application/json'
} catch {
    $_.Exception.Response | Format-List
}

