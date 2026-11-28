// ==========================================
// 1. GERENCIAMENTO DE INTERFACE E NAVEGAÇÃO
// ==========================================

function alternarAba(event, idAba) {
    const conteudos = document.querySelectorAll('.tab-content');
    conteudos.forEach(conteudo => conteudo.classList.remove('active'));

    const botoes = document.querySelectorAll('.tab-btn');
    botoes.forEach(botao => botao.classList.remove('active'));

    document.getElementById('resultBox').style.display = 'none';
    document.getElementById('loader').style.display = 'none';
    
    document.getElementById('urlInput').value = '';
    document.getElementById('fileInput').value = '';

    document.getElementById(idAba).classList.add('active');
    event.currentTarget.classList.add('active');
}

export function exibirResultado(texto, classe) {
    const resultBox = document.getElementById('resultBox');
    resultBox.innerHTML = texto;
    resultBox.className = 'result'; 
    resultBox.classList.add(classe);
    resultBox.style.display = 'block';
}

const { exibirResultado } = require("./script");

// ==========================================
// 2. MOTOR DE ANÁLISE DE SEGURANÇA (PRODUÇÃO)
// ==========================================
// Core de validação de URL isolado (facilita testes e produção)
function analisarEstruturaURL(urlString) {
    let motivosSuspeitos = [];

    if (!urlString) return { valido: false, motivos: ['URL Vazia.'] };

    try {
        const url = new URL(urlString);
        const hostname = url.hostname.toLowerCase();
        const protocol = url.protocol;

        // 1. Verificação de Protocolo Seguro
        if (protocol !== 'https:') {
            motivosSuspeitos.push('Não utiliza conexão criptografada segura (HTTPS).');
        }

        // 2. Verificação de subdomínios excessivos
        const partesDoDominio = hostname.split('.');
        if (partesDoDominio.length > 4) {
            motivosSuspeitos.push('O link possui subdomínios excessivos ou falsificados.');
        }

        // 3. Verificação de caracteres camuflados (ataque homógrafo)
        if (hostname.includes('xn--')) {
            motivosSuspeitos.push('Identificada codificação IDN (pode ocultar letras falsas que imitam o alfabeto real).');
        }

        // 4. Verificação de traços excessivos
        const hifens = (hostname.match(/-/g) || []).length;
        if (hifens > 2) {
            motivosSuspeitos.push('O nome do endereço possui excesso de hífens para confundir o usuário.');
        }

        // 5. Palavras-chave ligadas a termos comuns de phishing
        const termosSuspeitos = ['l0gin', 'g00gle', 'netfl1x', 'suporte-', 'atualizar', 'seguranca', 'verificar-dados', 'banco'];
        termosSuspeitos.forEach(termo => {
            if (hostname.includes(termo)) {
                motivosSuspeitos.push(`Contém termos fraudulentos ou parecidos com marcas conhecidas ("${termo}").`);
            }
        });

        // 6. NOVO: Proteção contra encurtadores de links genéricos suspeitos
        const encurtadoresSuspeitos = ['bit.ly', 'cutt.ly', 'tinyurl.com'];

        encurtadoresSuspeitos.forEach(enc => {
            if (hostname === enc) {
                motivosSuspeitos.push('Utiliza encurtadores de links públicos comumente usados para mascarar destinos maliciosos.');
            }
        });

        return {
            valido: true,
            suspeito: motivosSuspeitos.length > 0,
            motivos: motivosSuspeitos,
            hostname
        };

        // Core de validação de arquivos isolado
        function analisarFormatoArquivo(nomeArquivo) {
            let motivosSuspeitos = [];
            const nomeLimpo = nomeArquivo.toLowerCase();
            const partes = nomeLimpo.split('.');
            const extensao = partes.pop();

            // 1. NOVO: Proteção contra Ataque de Dupla Extensão (Ex: boleto.pdf.exe)
            if (partes.length > 1) {
                const extensaoFalsa = partes[partes.length - 1];
                const extensoesEnganosas = ['pdf', 'doc', 'docx', 'png', 'jpg', 'zip'];
                if (extensoesEnganosas.includes(extensaoFalsa)) {
                    motivosSuspeitos.push(`Possível ataque de dupla extensão detectado (<strong>.${extensaoFalsa}.${extensao}</strong>) tentando enganar o usuário.`);
                }
            }

            const extensoesPerigosas = ['exe', 'bat', 'cmd', 'sh', 'vbs', 'scr', 'js', 'jar', 'msi'];
            const extensoesSuspeitas = ['zip', 'rar', '7z', 'iso', 'docm', 'xlsm'];

            if (extensoesPerigosas.includes(extensao)) {
                motivosSuspeitos.push(`O arquivo possui formato executável ou script (<strong>.${extensao}</strong>). Pode rodar códigos invisíveis.`);
            } else if (extensoesSuspeitas.includes(extensao)) {
                motivosSuspeitos.push(`O arquivo está sob formato compactado ou armazena macros automatizadas (<strong>.${extensao}</strong>).`);
            }

            return { suspeito: motivosSuspeitos.length > 0, motivos: motivosSuspeitos, extensao };
        }

        // Funções de gatilho da Interface com simulação de Loader de 2s
        function verificarLink() {
            const urlString = document.getElementById('urlInput').value.trim();
            const resultBox = document.getElementById('resultBox');
            const loader = document.getElementById('loader');

            resultBox.style.display = 'none';
            if (!urlString) return exibirResultado('Por favor, digite uma URL válida.', 'danger');

            loader.style.display = 'flex';

            setTimeout(() => {
                loader.style.display = 'none';
                const analise = analisarEstruturaURL(urlString);

                if (!analise.valido) {
                    exibirResultado(`❌ <strong>Erro:</strong> ${analise.motivos[0]}`, 'danger');
                } else if (analise.suspeito) {
                    let msg = '⚠️ <strong>Link Suspeito Detectado!</strong> Riscos encontrados:<br>';
                    analise.motivos.forEach(m => msg += `• ${m}<br>`);
                    exibirResultado(msg, 'danger');
                } else {
                    exibirResultado(`✅ <strong>Estrutura segura.</strong><br>Domínio Principal: <strong>${analise.hostname}</strong>`, 'safe');
                }
            }, 2000);
        }

        function verificarArquivo() {
            const fileInput = document.getElementById('fileInput');
            const resultBox = document.getElementById('resultBox');
            const loader = document.getElementById('loader');

            resultBox.style.display = 'none';
            if (!fileInput.files || fileInput.files.length === 0) return;

            const arquivo = fileInput.files[0];
            loader.style.display = 'flex';

            setTimeout(() => {
                loader.style.display = 'none';
                const analise = analisarFormatoArquivo(arquivo.name);

                if (analise.suspeito) {
                    let msg = `⚠️ <strong>Alerta de Risco para Arquivo!</strong><br>Nome: <em>${arquivo.name}</em><br><br>`;
                    analise.motivos.forEach(m => msg += `• ${m}<br>`);
                    exibirResultado(msg, 'danger');
                } else {
                    exibirResultado(`✅ <strong>Formato padrão identificado (.${analise.extensao}).</strong> Seguros se de fontes confiáveis.`, 'safe');
                }
            }, 2000);
        }


        // ==========================================
        // 3. AMBIENTE DE TESTE E MEDIÇÃO DE QUALIDADE
        // ==========================================
        /**
         * Roda uma bateria de testes pré-programados para avaliar a acurácia do sistema heurístico.
         * Chame `executarBateriaTestes()` no console do navegador para ver o relatório.
         */
        function executarBateriaTestes() {
            console.log("🧪 Iniciando Testes de Validação do Sistema...");

            // Dataset de Teste: URLs (Esperado: true para suspeito/perigo, false para limpo)
            const testesURL = [
                { entrada: 'https://google.com', esperadoSuspeito: false },
                { entrada: 'http://banco-atualizar-seguranca.com', esperadoSuspeito: true },
                { entrada: 'https://l0gin-netfl1x.com.br', esperadoSuspeito: true },
                { entrada: 'https://dominio-longo.com', esperadoSuspeito: true },
                { entrada: 'https://bit.ly', esperadoSuspeito: true },
                { entrada: 'https://site-normal-com-hifens.com', esperadoSuspeito: false }
            ];

            // Dataset de Teste: Arquivos (Esperado: true para suspeito, false para seguro)
            const testesArquivos = [
                { entrada: 'foto_viagem.png', esperadoSuspeito: false },
                { entrada: 'atualizacao_sistema.exe', esperadoSuspeito: true },
                { entrada: 'fatura_paga.pdf.bat', esperadoSuspeito: true },
                { entrada: 'planilha_financeira.xlsx', esperadoSuspeito: false },
                { entrada: 'documento_com_macros.docm', esperadoSuspeito: true }
            ];

            let vp = 0, vn = 0, fp = 0, fn = 0; // Contadores de Matriz de Confusão


            // Validando URLs
            testesURL.forEach(teste => {
                const resultado = analisarEstruturaURL(teste.entrada);
                if (resultado.valido) {
                    if (resultado.suspeito === true && teste.esperadoSuspeito === true) vp++; // Verdadeiro Positivo
                    if (resultado.suspeito === false && teste.esperadoSuspeito === false) vn++; // Verdadeiro Negativo
                    if (resultado.suspeito === true && teste.esperadoSuspeito === false) fp++; // Falso Positivo
                    if (resultado.suspeito === false && teste.esperadoSuspeito === true) fn++; // Falso Negativo
                }
            });

            // Validando Arquivos
            testesArquivos.forEach(teste => {
                const resultado = analisarFormatoArquivo(teste.entrada);
                if (resultado.suspeito === true && teste.esperadoSuspeito === true) vp++;
                if (resultado.suspeito === false && teste.esperadoSuspeito === false) vn++;
                if (resultado.suspeito === true && teste.esperadoSuspeito === false) fp++;
                if (resultado.suspeito === false && teste.esperadoSuspeito === true) fn++;
            });

            // ==========================================
            // METRICAS ESTATÍSTICAS DE QUALIDADE
            // ==========================================
            const total = vp + vn + fp + fn;
            const acuracia = (vp + vn) / total;
            const precisao = vp / (vp + fp) || 0;
            const revocacao = vp / (vp + fn) || 0; // Recall
            const f1Score = 2 * ((precisao * revocacao) / (precisao + revocacao)) || 0;

            // Output formatado no console para auditoria
            console.log("\n📊 --- RELATÓRIO DE QUALIDADE DAS CLASSIFICAÇÕES ---");

            // Formatação em Matriz de Confusão real para o console.table
            console.table({
                "É Ameaça (Real)": { "Classificou como Ameaça": vp, "Classificou como Seguro": fn },
                "É Seguro (Real)": { "Classificou como Ameaça": fp, "Classificou como Seguro": vn }
            });

            console.log(`🎯 Acurácia Geral: ${(acuracia * 100).toFixed(2)}%`);
            console.log(`🔍 Precisão (Capacidade de não dar alarme falso): ${(precisao * 100).toFixed(2)}%`);
            console.log(`🧲 Revocação/Recall (Capacidade de capturar ameaças): ${(revocacao * 100).toFixed(2)}%`);
            console.log(`📈 F1-Score (Equilíbrio Geral do Sistema): ${f1Score.toFixed(2)}`);
            console.log("--------------------------------------------------\n");
        }
    } finally { }
}
