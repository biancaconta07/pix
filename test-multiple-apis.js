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

console.log('🔍 Testando múltiplas configurações da API PixUp...');
console.log('📋 Client ID:', clientId);
console.log('🔑 Client Secret:', clientSecret);
console.log('🔐 Authorization Header:', authorizationHeader);
console.log('');

// Testar diferentes endpoints e configurações
const testConfigs = [
    {
        name: 'API v2 - OAuth Token',
        hostname: 'api.pixupbr.com',
        path: '/v2/oauth/token',
        method: 'POST'
    },
    {
        name: 'API v1 - OAuth Token',
        hostname: 'api.pixupbr.com',
        path: '/v1/oauth/token',
        method: 'POST'
    },
    {
        name: 'API v2 - Sem path',
        hostname: 'api.pixupbr.com',
        path: '/oauth/token',
        method: 'POST'
    },
    {
        name: 'API Sandbox - v2',
        hostname: 'sandbox.api.pixupbr.com',
        path: '/v2/oauth/token',
        method: 'POST'
    },
    {
        name: 'API Sandbox - v1',
        hostname: 'sandbox.api.pixupbr.com',
        path: '/v1/oauth/token',
        method: 'POST'
    },
    {
        name: 'API Principal - v2',
        hostname: 'pixup.com.br',
        path: '/api/v2/oauth/token',
        method: 'POST'
    },
    {
        name: 'API Principal - v1',
        hostname: 'pixup.com.br',
        path: '/api/v1/oauth/token',
        method: 'POST'
    }
];

// Função para testar uma configuração
function testConfig(config) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: config.hostname,
            port: 443,
            path: config.path,
            method: config.method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': authorizationHeader,
                'Accept': 'application/json',
                'User-Agent': 'PixUp-Test/1.0'
            }
        };

        console.log(`🌐 Testando: ${config.name}`);
        console.log(`   URL: https://${options.hostname}${options.path}`);
        
        const req = https.request(options, (res) => {
            let data = '';
            
            res.on('data', (chunk) => {
                data += chunk;
            });
            
            res.on('end', () => {
                console.log(`   📥 Status: ${res.statusCode}`);
                
                if (res.statusCode === 200) {
                    console.log(`   ✅ SUCESSO! ${config.name} funcionou!`);
                    try {
                        const response = JSON.parse(data);
                        console.log(`   🎫 Token: ${response.access_token ? 'OK' : 'N/A'}`);
                        console.log(`   ⏰ Expira: ${response.expires_in ? response.expires_in + 's' : 'N/A'}`);
                    } catch (e) {
                        console.log(`   ⚠️  Resposta não é JSON válido`);
                    }
                } else {
                    console.log(`   ❌ Falhou: ${res.statusCode}`);
                    try {
                        const error = JSON.parse(data);
                        console.log(`   💬 Erro: ${error.message || 'Desconhecido'}`);
                    } catch (e) {
                        console.log(`   💬 Erro: ${data.substring(0, 100)}...`);
                    }
                }
                console.log('');
                
                resolve({ config: config.name, statusCode: res.statusCode, data: data });
            });
        });

        req.on('error', (err) => {
            console.log(`   ❌ Erro de conexão: ${err.message}`);
            console.log('');
            resolve({ config: config.name, error: err.message });
        });

        req.setTimeout(10000, () => {
            console.log(`   ⏰ Timeout: ${config.name}`);
            console.log('');
            req.destroy();
            resolve({ config: config.name, error: 'Timeout' });
        });

        req.end();
    });
}

// Executar todos os testes
async function runAllTests() {
    console.log('🚀 Iniciando testes...\n');
    
    const results = [];
    
    for (const config of testConfigs) {
        const result = await testConfig(config);
        results.push(result);
        
        // Pequena pausa entre testes
        await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    console.log('📊 RESUMO DOS TESTES:');
    console.log('=====================');
    
    const successful = results.filter(r => r.statusCode === 200);
    const failed = results.filter(r => r.statusCode !== 200 && !r.error);
    const errors = results.filter(r => r.error);
    
    console.log(`✅ Sucessos: ${successful.length}`);
    successful.forEach(s => console.log(`   - ${s.config}`));
    
    console.log(`❌ Falhas: ${failed.length}`);
    failed.forEach(f => console.log(`   - ${f.config} (${f.statusCode})`));
    
    console.log(`💥 Erros de conexão: ${errors.length}`);
    errors.forEach(e => console.log(`   - ${e.config} (${e.error})`));
    
    if (successful.length > 0) {
        console.log('\n🎉 ENCONTRAMOS UMA CONFIGURAÇÃO FUNCIONAL!');
        console.log('Use a configuração que funcionou no seu projeto.');
    } else {
        console.log('\n😞 Nenhuma configuração funcionou.');
        console.log('💡 Possíveis soluções:');
        console.log('   1. Verificar se as credenciais estão corretas');
        console.log('   2. Verificar se a conta está ativada');
        console.log('   3. Entrar em contato com o suporte da PixUp');
        console.log('   4. Usar credenciais de sandbox diferentes');
    }
}

runAllTests(); 