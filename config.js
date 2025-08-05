// Configurações da API PixUp
const PixUpConfig = {
    // Credenciais da API PixUp
    clientId: 'gomes333_8207733899755724',
    clientSecret: 'adeecd3e59bff6559cbfdf473c1993fad1f7b46d640314505e0bd402981ee701',
    
    // URL da API PixUp (via proxy local)
    apiUrl: 'http://localhost:3000/api/pixup',
    
    // Token de acesso (será gerado automaticamente)
    accessToken: null,
    tokenExpiry: null,
    
    // Configurações padrão do pagamento
    defaultAmount: 19.90,
    defaultExpiryMinutes: 15,
    
    // Configurações do merchant
    merchantName: 'Amanda Santos',
    merchantCity: 'Brasil',
    
    // Headers padrão para requisições
    getHeaders() {
        return {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${this.accessToken}`,
            'Accept': 'application/json'
        };
    },
    
    // Headers para autenticação
    getAuthHeaders() {
        const credentials = `${this.clientId}:${this.clientSecret}`;
        const base64Credentials = btoa(credentials);
        
        return {
            'Content-Type': 'application/json',
            'Authorization': `Basic ${base64Credentials}`,
            'Accept': 'application/json'
        };
    },
    
    // Função para gerar payload do pagamento
    generatePaymentPayload(amount, description = null) {
        return {
            amount: amount,
            description: description || `Pagamento para ${this.merchantName} - R$ ${amount.toFixed(2)}`,
            expires_in: this.defaultExpiryMinutes * 60, // em segundos
            merchant_name: this.merchantName,
            merchant_city: this.merchantCity
        };
    },
    
    // Função para gerar token de acesso
    async generateAccessToken() {
        try {
            const response = await fetch(`${this.apiUrl}/oauth/token`, {
                method: 'POST',
                headers: this.getAuthHeaders()
            });

            if (!response.ok) {
                throw new Error(`Erro na autenticação: ${response.status}`);
            }

            const data = await response.json();
            
            this.accessToken = data.access_token;
            this.tokenExpiry = new Date().getTime() + (data.expires_in * 1000);
            
            console.log('Token de acesso gerado com sucesso');
            return data.access_token;
            
        } catch (error) {
            console.error('Erro ao gerar token de acesso:', error);
            console.log('⚠️  Usando modo de teste com códigos Pix simulados');
            
            // Modo de teste - simular token válido
            this.accessToken = 'test_token_12345';
            this.tokenExpiry = new Date().getTime() + (1800 * 1000); // 30 minutos
            
            return this.accessToken;
        }
    },
    
    // Função para verificar se o token é válido
    isTokenValid() {
        return this.accessToken && this.tokenExpiry && new Date().getTime() < this.tokenExpiry;
    }
};

// Exportar para uso global
window.PixUpConfig = PixUpConfig; 