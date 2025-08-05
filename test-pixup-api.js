const https = require('https');

// Credenciais da API PixUp
const clientId = 'gomes333_8207733899755724';
const clientSecret = 'adeecd3e59bff6559cbfdf473c1993fad1f7b46d640314505e0bd402981ee701';

// Função para codificar em Base64
function btoa(str) {
    return Buffer.from(str).toString('base64');
}

// Gerar token de acesso
async function getAccessToken() {
    return new Promise((resolve, reject) => {
        const credentials = `${clientId}:${clientSecret}`;
        const base64Credentials = btoa(credentials);
        
        const options = {
            hostname: 'api.pixupbr.com',
            port: 443,
            path: '/v2/oauth/token',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Basic ${base64Credentials}`,
                'Accept': 'application/json'
            }
        };

        const req = https.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                if (res.statusCode === 200) {
                    const response = JSON.parse(data);
                    resolve(response.access_token);
                } else {
                    reject(new Error(`Token error: ${res.statusCode} - ${data}`));
                }
            });
        });

        req.on('error', (err) => {
            reject(err);
        });

        req.end();
    });
}

// Testar diferentes payloads
async function testPayload(payload, description) {
    return new Promise(async (resolve, reject) => {
        try {
            const token = await getAccessToken();
            
            const options = {
                hostname: 'api.pixupbr.com',
                port: 443,
                path: '/v2/pix/qrcode',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Accept': 'application/json'
                }
            };

            console.log(`\n🔍 Testando: ${description}`);
            console.log('📤 Payload:', JSON.stringify(payload, null, 2));

            const req = https.request(options, (res) => {
                let data = '';
                
                res.on('data', (chunk) => {
                    data += chunk;
                });
                
                res.on('end', () => {
                    console.log(`📥 Status: ${res.statusCode}`);
                    console.log(`📥 Resposta: ${data}`);
                    
                    if (res.statusCode === 200) {
                        console.log('✅ SUCESSO!');
                        resolve({ success: true, data: JSON.parse(data) });
                    } else {
                        console.log('❌ FALHOU!');
                        resolve({ success: false, status: res.statusCode, data: data });
                    }
                });
            });

            req.on('error', (err) => {
                console.log(`❌ Erro de conexão: ${err.message}`);
                resolve({ success: false, error: err.message });
            });

            req.write(JSON.stringify(payload));
            req.end();
            
        } catch (error) {
            console.log(`❌ Erro: ${error.message}`);
            resolve({ success: false, error: error.message });
        }
    });
}

// Executar testes
async function runTests() {
    console.log('🚀 Iniciando testes da API PixUp...\n');
    
    const testPayloads = [
        {
            payload: {
                amount: 3.00,
                description: "Pagamento para Amanda Santos - R$ 3.00",
                expiration: 900,
                payer: {
                    name: "João Silva Santos",
                    document: "12345678901",
                    email: "cliente@exemplo.com"
                }
            },
            description: "Payload completo com amount, expiration e payer completo"
        },
        {
            payload: {
                amount: 3.00,
                description: "Pagamento para Amanda Santos - R$ 3.00",
                payer: {
                    name: "Maria Oliveira Costa",
                    document: "98765432100",
                    email: "maria@exemplo.com"
                }
            },
            description: "Payload com amount e payer completo (sem expiration)"
        }
    ];

    const results = [];
    
    for (const test of testPayloads) {
        const result = await testPayload(test.payload, test.description);
        results.push({ ...test, result });
        
        // Pausa entre testes
        await new Promise(resolve => setTimeout(resolve, 2000));
    }
    
    console.log('\n📊 RESUMO DOS TESTES:');
    console.log('=====================');
    
    const successful = results.filter(r => r.result.success);
    const failed = results.filter(r => !r.result.success);
    
    console.log(`✅ Sucessos: ${successful.length}`);
    successful.forEach(s => console.log(`   - ${s.description}`));
    
    console.log(`❌ Falhas: ${failed.length}`);
    failed.forEach(f => console.log(`   - ${f.description} (${f.result.status || f.result.error})`));
    
    if (successful.length > 0) {
        console.log('\n🎉 ENCONTRAMOS UM PAYLOAD FUNCIONAL!');
        console.log('Use o payload que funcionou no seu projeto.');
    } else {
        console.log('\n😞 Nenhum payload funcionou.');
        console.log('💡 Possíveis soluções:');
        console.log('   1. Verificar se a conta tem permissão para gerar QR Codes');
        console.log('   2. Verificar se a conta está ativada');
        console.log('   3. Entrar em contato com o suporte da PixUp');
    }
}

runTests(); 