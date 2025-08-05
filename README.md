# Página de Pagamento Pix com API PixUp

Uma página moderna e responsiva para pagamentos via Pix, integrada com a API da PixUp para gerar códigos Pix reais.

## 🚀 Características

- 🎨 Design moderno e limpo
- 📱 Totalmente responsivo
- ⏰ Timer de expiração automático
- 📋 Funcionalidade de copiar e colar
- 🔄 QR Code gerado dinamicamente
- 🎯 Interface intuitiva
- 🔗 **Integração com API PixUp**
- 💳 **Códigos Pix reais**
- 🔍 **Verificação de status de pagamento**

## 📁 Arquivos

- `index.html` - Estrutura HTML da página
- `styles.css` - Estilos CSS responsivos
- `script.js` - Funcionalidades JavaScript
- `config.js` - Configurações da API PixUp
- `server.js` - Servidor local
- `package.json` - Configurações do projeto
- `README.md` - Este arquivo

## ⚙️ Configuração da API PixUp

### 1. Obter API Key

1. Acesse [PixUp](https://pixup.com.br)
2. Crie uma conta ou faça login
3. Vá para a seção "API" ou "Desenvolvedores"
4. Gere sua API Key

### 2. Configurar API Key

Edite o arquivo `config.js`:

```javascript
const PixUpConfig = {
    // Substitua pela sua chave da API PixUp
    apiKey: 'SUA_API_KEY_AQUI',
    
    // URL da API PixUp
    apiUrl: 'https://api.pixup.com.br/v1',
    
    // Configurações padrão do pagamento
    defaultAmount: 3.00,
    defaultExpiryMinutes: 15,
    
    // Configurações do merchant
    merchantName: 'Amanda Santos',
    merchantCity: 'Brasil',
    // ... resto das configurações
};
```

### 3. Personalizar Configurações

#### Alterar valor do pagamento
```javascript
defaultAmount: 3.00, // Altere este valor
```

#### Alterar tempo de expiração
```javascript
defaultExpiryMinutes: 15, // Altere este valor (em minutos)
```

#### Alterar nome do merchant
```javascript
merchantName: 'Amanda Santos', // Altere este valor
```

## 🚀 Como usar

### Opção 1: Servidor Local (Recomendado)
```bash
# Instalar dependências (se necessário)
npm install

# Iniciar servidor
npm start

# Acessar no navegador
http://localhost:3000
```

### Opção 2: Abrir diretamente
1. Configure a API Key no `config.js`
2. Abra o arquivo `index.html` em um navegador web
3. A página carregará automaticamente com:
   - QR Code gerado pela API PixUp
   - Timer de 15 minutos
   - Botão para copiar código Pix

## 🔧 Funcionalidades da API

### Gerar Código Pix
```javascript
// Gerar novo código Pix
await PixPayment.generatePixUpCode();
```

### Verificar Status do Pagamento
```javascript
// Verificar status
const status = await PixPayment.checkPaymentStatus();
```

### Atualizar Valor
```javascript
// Atualizar valor do pagamento
PixPayment.updatePaymentAmount(5.00);
```

## 🛠️ Desenvolvimento

### Estrutura da API PixUp

A integração inclui:

1. **Geração de QR Code**: Códigos Pix reais via API
2. **Verificação de Status**: Monitoramento de pagamentos
3. **Configuração Flexível**: Fácil personalização
4. **Fallback**: Código de teste se API falhar

### Endpoints Utilizados

- `POST /pix/generate` - Gerar código Pix
- `GET /pix/status` - Verificar status do pagamento

## 🔒 Segurança

- API Key armazenada no frontend (para desenvolvimento)
- Para produção, considere usar um backend para proteger a API Key
- CORS configurado para permitir requisições da API PixUp

## 📱 Responsividade

A página é totalmente responsiva e funciona em:
- 📱 Smartphones
- 📱 Tablets
- 💻 Desktops
- 🖥️ Monitores grandes

## 🎨 Personalização

### Cores e Estilos
Edite o arquivo `styles.css` para personalizar:
- Cores do tema
- Tipografia
- Animações
- Layout responsivo

### Funcionalidades
Edite o arquivo `script.js` para adicionar:
- Novas funcionalidades
- Integrações adicionais
- Comportamentos customizados

## 🔧 Funcionalidades JavaScript

A página expõe algumas funções úteis através do objeto `window.PixPayment`:

- `updatePaymentAmount(amount)` - Atualiza o valor do pagamento
- `updatePixCode(code)` - Atualiza o código Pix e regenera o QR Code
- `resetTimer()` - Reinicia o timer de expiração
- `showQRCard()` - Mostra o card do QR Code
- `hideQRCard()` - Esconde o card do QR Code
- `generatePixUpCode()` - Gera novo código Pix via API
- `checkPaymentStatus()` - Verifica status do pagamento

## Exemplo de uso dinâmico

```javascript
// Atualizar valor para R$ 25,00
PixPayment.updatePaymentAmount(25.00);

// Gerar novo código Pix
await PixPayment.generatePixUpCode();

// Verificar status do pagamento
const status = await PixPayment.checkPaymentStatus();

// Reiniciar timer
PixPayment.resetTimer();
```

## Compatibilidade

- ✅ Chrome/Chromium
- ✅ Firefox
- ✅ Safari
- ✅ Edge
- ✅ Navegadores móveis

## Dependências

- [QRCode.js](https://github.com/davidshimjs/qrcodejs) - Para geração de QR Codes
- [Google Fonts - Inter](https://fonts.google.com/specimen/Inter) - Fonte principal
- [Font Awesome](https://fontawesome.com/) - Ícones

## Estrutura do Projeto

```
pix/
├── index.html      # Página principal
├── styles.css      # Estilos CSS
├── script.js       # Funcionalidades JavaScript
├── config.js       # Configurações da API PixUp
├── server.js       # Servidor local
├── package.json    # Configurações do projeto
└── README.md       # Documentação
```

## Licença

Este projeto é de código aberto e pode ser usado livremente para fins comerciais e não comerciais. 