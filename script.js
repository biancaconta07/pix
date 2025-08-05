// Configurações do pagamento
const paymentConfig = {
    amount: PixUpConfig.defaultAmount,
    expiryMinutes: PixUpConfig.defaultExpiryMinutes,
    pixCode: null, // Será gerado pela API da PixUp
    pixKey: null,  // Será gerado pela API da PixUp
    pixUpApiUrl: PixUpConfig.apiUrl
};

// Elementos do DOM
const mainCard = document.getElementById('mainCard');
const qrCard = document.getElementById('qrCard');
const payPixBtn = document.getElementById('payPixBtn');
const backBtn = document.getElementById('backBtn');
const qrCodeElement = document.getElementById('qrCode');
const qrOverlay = document.getElementById('qrOverlay');
const timerElement = document.getElementById('timer');
const expiryTimeElement = document.getElementById('expiryTime');
const copyKeyBtn = document.getElementById('copyKeyBtn');
const pixKeyValue = document.getElementById('pixKeyValue');
const amountDisplay = document.getElementById('amountDisplay');
const toast = document.getElementById('toast');
const toastMessage = document.getElementById('toastMessage');

// Variáveis para o timer
let expiryTime;
let timerInterval;
let qrGenerated = false;

// Variáveis para o contador de vagas
let vacanciesCount = 47;
let vacanciesInterval;
let nextDecreaseTime = 3000; // 3 segundos inicial

// Função para carregar o progresso salvo
function loadVacanciesProgress() {
    const savedCount = localStorage.getItem('vacanciesCount');
    const savedTime = localStorage.getItem('vacanciesLastUpdate');
    
    if (savedCount && savedTime) {
        const lastUpdate = new Date(parseInt(savedTime));
        const now = new Date();
        const timeDiff = now - lastUpdate;
        
        // Calcular quantas diminuições deveriam ter acontecido
        let expectedDecreases = 0;
        let tempCount = 47;
        let tempTime = 3000;
        
        while (tempCount > 3 && expectedDecreases * tempTime < timeDiff) {
            expectedDecreases++;
            tempCount--;
            
            if (tempCount <= 40) {
                tempTime = 10000;
            } else {
                tempTime = tempTime === 3000 ? 4000 : 3000;
            }
        }
        
        // Aplicar as diminuições calculadas
        vacanciesCount = Math.max(3, 47 - expectedDecreases);
        updateVacanciesDisplay();
        
        console.log(`Progresso carregado: ${vacanciesCount} vagas restantes`);
    }
}

// Função para salvar o progresso
function saveVacanciesProgress() {
    localStorage.setItem('vacanciesCount', vacanciesCount);
    localStorage.setItem('vacanciesLastUpdate', new Date().getTime());
}

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    initializePayment();
    setupEventListeners();
    updateAmountDisplay();
    loadVacanciesProgress(); // Carregar progresso salvo
    startVacanciesCounter();
});

async function initializePayment() {
    try {
        // Apenas gerar token de acesso na inicialização
        await PixUpConfig.generateAccessToken();
        console.log('Token de acesso gerado com sucesso');
    } catch (error) {
        console.error('Erro ao inicializar pagamento:', error);
        showToast('Erro ao conectar com a API PixUp');
    }
}

function setupEventListeners() {
    // Botão Pagar Pix
    payPixBtn.addEventListener('click', function() {
        showQRCard();
    });
    
    // Botão Voltar
    backBtn.addEventListener('click', function() {
        hideQRCard();
    });
    
    // QR Code Overlay (apenas para mostrar loading)
    // O QR Code agora é gerado automaticamente quando mostra o card
    
    // Botão copiar chave Pix
    copyKeyBtn.addEventListener('click', function() {
        copyPixKey();
    });
    
    // Fechar com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && qrCard.style.display === 'block') {
            hideQRCard();
        }
    });
    
    // Salvar progresso quando o usuário sair da página
    window.addEventListener('beforeunload', function() {
        saveVacanciesProgress();
    });
    
    // Salvar progresso quando a página perder foco
    window.addEventListener('blur', function() {
        saveVacanciesProgress();
    });
}

async function showQRCard() {
    mainCard.style.display = 'none';
    qrCard.style.display = 'block';
    
    // Iniciar timer quando mostrar o QR
    startExpiryTimer();
    
    // Adicionar animação
    qrCard.classList.add('slide-up');
    
    // Gerar QR Code automaticamente
    await generateQRCode();
}

function hideQRCard() {
    qrCard.style.display = 'none';
    mainCard.style.display = 'block';
    
    // Parar timer
    clearInterval(timerInterval);
    
    // Resetar QR Code para próxima vez
    qrGenerated = false;
    qrCodeElement.innerHTML = '';
    qrOverlay.style.display = 'flex';
    qrOverlay.innerHTML = '<div class="loading"></div><p>Gerando QR Code...</p>';
}

async function generateQRCode() {
    // Mostrar loading
    qrOverlay.innerHTML = '<div class="loading"></div><p>Gerando QR Code...</p>';
    
    try {
        // Sempre gerar um novo código Pix
        await generatePixUpCode();
        
        // Atualizar a chave Pix na interface
        if (paymentConfig.pixKey) {
            pixKeyValue.textContent = paymentConfig.pixKey;
        }
        
        // Verificar se a biblioteca QRCode está disponível
        if (typeof QRCode === 'undefined') {
            console.error('Biblioteca QRCode não está carregada');
            qrOverlay.innerHTML = '<i class="fas fa-exclamation-triangle"></i><p>Erro: Biblioteca QRCode não carregada</p>';
            return;
        }
        
        // Limpar o elemento QR Code
        qrCodeElement.innerHTML = '';
        
        // Criar QR Code com o código Pix
        new QRCode(qrCodeElement, {
            text: paymentConfig.pixCode,
            width: 200,
            height: 200,
            colorDark: '#000000',
            colorLight: '#FFFFFF',
            correctLevel: QRCode.CorrectLevel.H
        });
        
        // Esconder overlay
        qrOverlay.style.display = 'none';
        qrGenerated = true;
        
        // Mostrar toast de sucesso
        showToast('QR Code gerado com sucesso!');
    } catch (error) {
        console.error('Erro ao gerar QR Code:', error);
        qrOverlay.innerHTML = '<i class="fas fa-exclamation-triangle"></i><p>Erro ao gerar QR Code</p>';
        showToast('Erro ao gerar QR Code');
    }
}

function startExpiryTimer() {
    // Definir tempo de expiração
    expiryTime = new Date();
    expiryTime.setMinutes(expiryTime.getMinutes() + paymentConfig.expiryMinutes);
    
    // Atualizar timer a cada segundo
    timerInterval = setInterval(updateTimer, 1000);
    updateTimer();
}

function updateTimer() {
    const now = new Date();
    const timeLeft = expiryTime - now;
    
    if (timeLeft <= 0) {
        // QR Code expirou
        clearInterval(timerInterval);
        timerElement.textContent = 'Expirado';
        timerElement.style.background = '#6B7280';
        expiryTimeElement.textContent = 'Expirado';
        expiryTimeElement.style.color = '#EF4444';
        
        // Mostrar mensagem de expiração
        if (qrOverlay.style.display !== 'none') {
            qrOverlay.innerHTML = '<i class="fas fa-clock"></i><p>QR Code Expirado</p>';
        }
        return;
    }
    
    // Calcular minutos e segundos restantes
    const minutes = Math.floor(timeLeft / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);
    
    // Atualizar displays
    timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    expiryTimeElement.textContent = `${minutes} min`;
    
    // Mudar cor quando estiver próximo de expirar
    if (minutes < 2) {
        timerElement.style.background = '#F59E0B';
        expiryTimeElement.style.color = '#F59E0B';
    }
}

async function copyPixKey() {
    try {
        await navigator.clipboard.writeText(paymentConfig.pixKey);
        showToast('Chave Pix copiada!');
        
        // Feedback visual no botão
        const originalText = copyKeyBtn.innerHTML;
        copyKeyBtn.innerHTML = '<i class="fas fa-check"></i>Copiado!';
        copyKeyBtn.style.background = '#10B981';
        
        setTimeout(() => {
            copyKeyBtn.innerHTML = originalText;
            copyKeyBtn.style.background = '#10B981';
        }, 2000);
        
    } catch (err) {
        console.error('Erro ao copiar chave:', err);
        
        // Fallback para navegadores mais antigos
        const textArea = document.createElement('textarea');
        textArea.value = paymentConfig.pixKey;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
        
        showToast('Chave Pix copiada!');
    }
}

function showToast(message) {
    toastMessage.textContent = message;
    toast.classList.add('show');
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}

// Funções para integração com API PixUp
async function generatePixUpCode() {
    try {
        // Verificar se o token é válido
        if (!PixUpConfig.isTokenValid()) {
            await PixUpConfig.generateAccessToken();
        }
        
        const response = await fetch(`${paymentConfig.pixUpApiUrl}/pix/qrcode`, {
            method: 'POST',
            headers: PixUpConfig.getHeaders(),
            body: JSON.stringify({
                amount: Number(paymentConfig.amount),
                description: `Pagamento para ${PixUpConfig.merchantName} - R$ ${paymentConfig.amount.toFixed(2)}`,
                expiration: paymentConfig.expiryMinutes * 60, // em segundos
                payer: {
                    name: "João Silva Santos",
                    document: "12345678901",
                    email: "cliente@exemplo.com"
                }
            })
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        const data = await response.json();
        
        // Atualizar configurações com dados da API
        paymentConfig.pixCode = data.qrcode;
        paymentConfig.pixKey = data.qrcode; // Usar o código QR como chave Pix
        
        console.log('Payload enviado:', {
            amount: Number(paymentConfig.amount),
            description: `Pagamento para ${PixUpConfig.merchantName} - R$ ${paymentConfig.amount.toFixed(2)}`,
            expiration: paymentConfig.expiryMinutes * 60,
            payer: {
                name: "João Silva Santos",
                document: "12345678901",
                email: "cliente@exemplo.com"
            }
        });
        
        console.log('Código Pix gerado com sucesso:', data);
        return data;
        
    } catch (error) {
        console.error('Erro ao gerar código Pix:', error);
        console.error('Detalhes do erro:', error.message);
        
        // Re-lançar o erro para que seja tratado adequadamente
        throw error;
    }
}

// Função para verificar status do pagamento
async function checkPaymentStatus() {
    try {
        // Verificar se o token é válido
        if (!PixUpConfig.isTokenValid()) {
            await PixUpConfig.generateAccessToken();
        }
        
        const response = await fetch(`${paymentConfig.pixUpApiUrl}/pix/status`, {
            method: 'GET',
            headers: PixUpConfig.getHeaders()
        });

        if (!response.ok) {
            throw new Error(`Erro na API: ${response.status}`);
        }

        const data = await response.json();
        return data;
        
    } catch (error) {
        console.error('Erro ao verificar status do pagamento:', error);
        return null;
    }
}

function updateAmountDisplay() {
    amountDisplay.textContent = paymentConfig.amount.toFixed(2).replace('.', ',');
}

// Funções para o contador de vagas
function startVacanciesCounter() {
    // Iniciar com 3 segundos
    scheduleNextDecrease();
}

function scheduleNextDecrease() {
    if (vacanciesCount > 3) { // Só agendar se ainda não chegou em 3
        vacanciesInterval = setTimeout(() => {
            decreaseVacancies();
        }, nextDecreaseTime);
    }
}

function decreaseVacancies() {
    if (vacanciesCount > 3) { // Parar em 3 vagas
        vacanciesCount--;
        updateVacanciesDisplay();
        saveVacanciesProgress(); // Salvar progresso
        
        // Verificar se chegou em 40 vagas
        if (vacanciesCount <= 40) {
            // A partir de 40 vagas, usar 10 segundos
            nextDecreaseTime = 10000;
        } else {
            // Antes de 40 vagas, alternar entre 3 e 4 segundos
            nextDecreaseTime = nextDecreaseTime === 3000 ? 4000 : 3000;
        }
        
        // Parar quando chegar a 3 vagas
        if (vacanciesCount <= 3) {
            clearTimeout(vacanciesInterval);
            console.log('Contador parou em 3 vagas restantes');
        } else {
            // Agendar próxima diminuição
            scheduleNextDecrease();
        }
    }
}

function updateVacanciesDisplay() {
    const mainVacancies = document.getElementById('vacanciesCount');
    const qrVacancies = document.getElementById('qrVacanciesCount');
    
    if (mainVacancies) {
        mainVacancies.textContent = vacanciesCount;
    }
    
    if (qrVacancies) {
        qrVacancies.textContent = vacanciesCount;
    }
}

// Funções para uso externo
function updatePaymentAmount(newAmount) {
    paymentConfig.amount = newAmount;
    updateAmountDisplay();
}

function updatePixCode(newCode) {
    paymentConfig.pixCode = newCode;
    if (qrGenerated) {
        generateQRCode();
    }
}

function updatePixKey(newKey) {
    paymentConfig.pixKey = newKey;
    pixKeyValue.textContent = newKey;
}

function resetTimer() {
    clearInterval(timerInterval);
    startExpiryTimer();
    timerElement.style.background = '#EF4444';
    expiryTimeElement.style.color = '#111827';
}

// Expor funções para uso externo
window.PixPayment = {
    updatePaymentAmount,
    updatePixCode,
    updatePixKey,
    resetTimer,
    showQRCard,
    hideQRCard,
    generatePixUpCode,
    checkPaymentStatus,
    paymentConfig
};

// Adicionar estilos para loading
const style = document.createElement('style');
style.textContent = `
    .loading {
        display: inline-block;
        width: 32px;
        height: 32px;
        border: 3px solid #f3f3f3;
        border-top: 3px solid #00D4AA;
        border-radius: 50%;
        animation: spin 1s linear infinite;
        margin-bottom: 16px;
    }
    
    @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style); 