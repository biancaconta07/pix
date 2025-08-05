const http = require('http');
const https = require('https');
const fs = require('fs');
const path = require('path');
const url = require('url');

const port = 3000;

const mimeTypes = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.json': 'application/json',
    '.png': 'image/png',
    '.jpg': 'image/jpg',
    '.gif': 'image/gif',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon'
};

// Função para fazer proxy das requisições da API PixUp
function proxyRequest(req, res, targetUrl, method = 'GET', postData = null) {
    const parsedUrl = url.parse(targetUrl);
    
    const options = {
        hostname: parsedUrl.hostname,
        port: parsedUrl.port || 443,
        path: parsedUrl.path,
        method: method,
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'User-Agent': 'PixUp-Proxy/1.0'
        }
    };

    // Adicionar headers de autenticação se necessário
    if (req.headers.authorization) {
        options.headers['Authorization'] = req.headers.authorization;
    }

    const proxyReq = https.request(options, (proxyRes) => {
        let data = '';
        
        proxyRes.on('data', (chunk) => {
            data += chunk;
        });
        
        proxyRes.on('end', () => {
            res.writeHead(proxyRes.statusCode, {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
                'Access-Control-Allow-Headers': 'Content-Type, Authorization'
            });
            res.end(data);
        });
    });

    proxyReq.on('error', (err) => {
        console.error('Erro no proxy:', err);
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: 'Erro interno do servidor' }));
    });

    if (postData) {
        proxyReq.write(postData);
    }
    
    proxyReq.end();
}

const server = http.createServer((req, res) => {
    // Configurar CORS para todas as requisições
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

    // Lidar com requisições OPTIONS (preflight)
    if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
    }

    // Proxy para API PixUp
    if (req.url.startsWith('/api/pixup/')) {
        const apiPath = req.url.replace('/api/pixup', '');
        const targetUrl = `https://api.pixupbr.com/v2${apiPath}`;
        
        let postData = null;
        if (req.method === 'POST') {
            let body = '';
            req.on('data', chunk => {
                body += chunk.toString();
            });
            req.on('end', () => {
                postData = body;
                proxyRequest(req, res, targetUrl, 'POST', postData);
            });
            return;
        } else {
            proxyRequest(req, res, targetUrl, req.method);
            return;
        }
    }

    // Servir arquivos estáticos
    let filePath = '.' + req.url;
    
    if (filePath === './') {
        filePath = './index.html';
    }

    const extname = path.extname(filePath);
    let contentType = mimeTypes[extname] || 'application/octet-stream';

    fs.readFile(filePath, (error, content) => {
        if (error) {
            if (error.code === 'ENOENT') {
                res.writeHead(404);
                res.end('Arquivo não encontrado');
            } else {
                res.writeHead(500);
                res.end('Erro interno do servidor: ' + error.code);
            }
        } else {
            res.writeHead(200, { 'Content-Type': contentType });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(port, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${port}`);
    console.log(`📱 Página de pagamento Pix disponível!`);
    console.log(`🔗 Proxy da API PixUp ativo em /api/pixup/`);
    console.log(`⏹️  Para parar o servidor, pressione Ctrl+C`);
}); 