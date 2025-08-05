const https = require('https');

// Credenciais da API PixUp
const clientId = 'gomes333_8207733899755724';
const clientSecret = 'adeecd3e59bff6559cbfdf473c1993fad1f7b46d640314505e0bd402981ee701';

// Função para codificar em Base64
function btoa(str) {
    return Buffer.from(str).toString('base64');
}

// Gerar header de autenticação
const credentials = `${clientId}:${clientSecret}`;
const base64Credentials = btoa(credentials);
const authorizationHeader = `Basic ${base64Credentials}`;

console.log('🔍 Testando credenciais da API PixUp...');
console.log('📋 Client ID:', clientId);
console.log('🔑 Client Secret:', clientSecret);
console.log('🔐 Authorization Header:', authorizationHeader);
console.log('');

// Testar conexão com a API
function testApiConnection() {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'api.pixupbr.com',
            port: 443,
            path: '/v2/oauth/token',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authorizationHeader,
                'Accept': 'application/json',
                'User-Agent': 'PixUp-Test/1.0'
            }
        };

        console.log('🌐 Fazendo requisição para:', `https://${options.hostname}${options.path}`);
        console.log('📤 Headers:', JSON.stringify(options.headers, null, 2));
        console.log('');

        const req = https.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                console.log('📥 Status Code:', res.statusCode);
                console.log('📥 Headers de Resposta:', JSON.stringify(res.headers, null, 2));
                console.log('📥 Resposta:', data);
                console.log('');
                
                if (res.statusCode === 200) {
                    console.log('✅ SUCESSO! Credenciais válidas!');
                    try {
                        const response = JSON.parse(data);
                        console.log('🎫 Access Token:', response.access_token ? 'Gerado com sucesso' : 'Não encontrado');
                        console.log('⏰ Expires In:', response.expires_in ? `${response.expires_in} segundos` : 'Não informado');
                    } catch (e) {
                        console.log('⚠️  Resposta não é JSON válido');
                    }
                } else {
                    console.log('❌ ERRO! Status:', res.statusCode);
                    console.log('💡 Possíveis causas:');
                    console.log('   - Credenciais inválidas');
                    console.log('   - Conta não ativada');
                    console.log('   - Limite de requisições excedido');
                    console.log('   - API em manutenção');
                }
                
                resolve({ statusCode: res.statusCode, data: data });
            });
        });

        req.on('error', (err) => {
            console.log('❌ ERRO DE CONEXÃO:', err.message);
            console.log('💡 Possíveis causas:');
            console.log('   - Problema de rede');
            console.log('   - API indisponível');
            console.log('   - Firewall bloqueando');
            reject(err);
        });

        // Enviar requisição vazia (sem body)
        req.end();
    });
}

// Executar teste
async function runTest() {
    try {
        await testApiConnection();
    } catch (error) {
        console.log('❌ Teste falhou:', error.message);
    }
    
    console.log('');
    console.log('🏁 Teste concluído!');
}

runTest(); 