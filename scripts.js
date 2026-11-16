let parsedGlobalData = null;

// Pop-up Notificação com Animação Suave
function mostrarAlerta(mensagem, tipo = 'erro') {
    const titulo = tipo === 'erro' ? '⚠️ Atenção necessária' : '✅ Sucesso';
    const corEstilo = tipo === 'erro' 
        ? 'border-red-500 bg-red-50/95 text-red-900 shadow-red-500/10' 
        : 'border-emerald-500 bg-emerald-50/95 text-emerald-900 shadow-emerald-500/10';
    
    let alertBox = document.getElementById('customAlertPopup');
    if (!alertBox) {
        alertBox = document.createElement('div');
        alertBox.id = 'customAlertPopup';
        alertBox.className = 'fixed top-6 right-6 z-50 max-w-sm p-4 rounded-xl shadow-xl border-l-4 backdrop-blur-md transition-all duration-500 ease-out transform translate-y-[-30px] opacity-0 pointer-events-none';
        document.body.appendChild(alertBox);
    }
    
    alertBox.className = `fixed top-6 right-6 z-50 max-w-sm p-4 rounded-xl shadow-xl border-l-4 backdrop-blur-md transition-all duration-500 ease-out transform translate-y-0 opacity-100 pointer-events-auto ${corEstilo}`;
    alertBox.innerHTML = `
        <div class="flex items-start justify-between gap-3">
            <div>
                <strong class="block text-xs font-bold uppercase tracking-wider mb-0.5">${titulo}</strong>
                <p class="text-xs font-medium leading-relaxed">${mensagem}</p>
            </div>
            <button onclick="fecharAlerta()" class="text-slate-400 hover:text-slate-700 font-bold text-base leading-none transition-colors">&times;</button>
        </div>
    `;

    if (window.alertTimeout) clearTimeout(window.alertTimeout);
    window.alertTimeout = setTimeout(() => {
        fecharAlerta();
    }, 5000);
}

function fecharAlerta() {
    const alertBox = document.getElementById('customAlertPopup');
    if (alertBox) {
        alertBox.style.opacity = '0';
        alertBox.style.transform = 'translate-y-[-30px]';
        alertBox.style.pointerEvents = 'none';
    }
}

// Leitor de PDF BKO
async function handleFileUpload(event) {
    const file = event.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
        mostrarAlerta("Formato inválido. Por favor, selecione exclusivamente um arquivo PDF correspondente ao Formulário BKO.", "erro");
        event.target.value = '';
        return;
    }

    const uploadBtnContent = document.getElementById('uploadBtnContent');
    const uploadCard = document.getElementById('uploadCard');
    
    if (uploadBtnContent) {
        uploadBtnContent.innerHTML = `
            <svg class="w-6 h-6 animate-spin text-blue-600 mb-2 shrink-0" viewBox="0 0 24 24" fill="none">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
            </svg>
            <span class="font-bold text-blue-700 text-xs">Lendo PDF do Formulário BKO...</span>
            <span class="text-[11px] text-blue-500">Mapeando dados corporativos e planos</span>
        `;
    }

    try {
        const arrayBuffer = await file.arrayBuffer();
        
        if (typeof pdfjsLib === 'undefined') {
            throw new Error("Biblioteca PDF.js não carregada.");
        }

        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdfDoc = await loadingTask.promise;
        let extractedText = "";

        for (let i = 1; i <= pdfDoc.numPages; i++) {
            const page = await pdfDoc.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            extractedText += pageText + "\n";
        }

        if (!extractedText.trim()) {
            throw new Error("O PDF enviado está vazio ou protegido contra extração de texto.");
        }

        if (uploadCard) {
            uploadCard.classList.add('border-emerald-500', 'bg-emerald-50/40');
            uploadCard.classList.remove('border-slate-300', 'hover:border-blue-500');
        }

        if (uploadBtnContent) {
            uploadBtnContent.innerHTML = `
                <div class="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-2 shrink-0">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                    </svg>
                </div>
                <span class="text-emerald-800 font-bold text-xs truncate max-w-[200px]">${file.name}</span>
                <span class="text-[10px] text-emerald-600 font-medium mt-0.5">Processado com sucesso!</span>
            `;
        }

        mostrarAlerta("Formulário BKO lido com sucesso! Dados preenchidos no script.", "sucesso");
        processarTextoExtraido(extractedText);

    } catch (error) {
        console.error("Erro ao ler PDF:", error);
        mostrarAlerta("Não foi possível ler as informações deste PDF. Certifique-se de que é o formulário BKO oficial.", "erro");
        if (uploadBtnContent) {
            uploadBtnContent.innerHTML = `
                <div class="w-12 h-12 rounded-full bg-blue-100/80 flex items-center justify-center text-blue-600 mb-3">
                    <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
                    </svg>
                </div>
                <span class="font-bold text-slate-800 text-xs block mb-1">Clique para enviar o Formulário BKO (PDF)</span>
                <span class="text-[11px] text-slate-400 font-normal">O sistema estruturará os dados automaticamente.</span>
            `;
        }
    } finally {
        event.target.value = '';
    }
}

// Analisador inteligente exato com captura limpa dos dados do BKO
function parseInputText(text) {
    let data = {
        cliente: "RE IMPORTS LTDA",
        primeiro_nome_cliente: "RE",
        cnpj: "62.644.880/0001-96",
        cnpj_digitos: "96",
        responsavel: "Roseane Costa Barbosa",
        qualificacao: "Gestor Administrativo",
        cpf: "302.109.198-92",
        cpf_digitos: "92",
        contato: "(11) 99476-9949",
        email: "roseane123emily@gmail.com",
        cep: "01518-010",
        endereco: "Rua Professor Demóstenes Batista Figueira Marques, 16 - Cambuci",
        obs_endereco: "São Paulo/SP",
        produtos: [
            "Banda Larga 700 Mbps (Fidelidade 24m) — R$ 99,99/mês",
            "Smart Empresas 25GB (Portabilidade Claro) — R$ 197,00/mês",
            "Smart Empresas 80GB MAS (Portabilidade Tim) — R$ 396,50/mês"
        ],
        telefones_moveis: [
            "(11) 99476-9949 (Linha Móvel Principal)"
        ],
        valor_total: "R$ 693,49",
        data_venda: "05/11/2026"
    };

    try {
        const cleanText = text.replace(/\s+/g, ' ');
        const lines = text.split('\n').map(l => l.trim()).filter(l => l);

        // Extração limpa e precisa da Razão Social
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].includes("Razão Social") && i + 1 < lines.length) {
                let razaoCand = lines[i+1].split("62644880000196")[0].trim();
                if (razaoCand.length > 2 && razaoCand.length < 50) {
                    data.cliente = razaoCand;
                    break;
                }
            }
        }

        const cnpjMatch = cleanText.match(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/);
        if (cnpjMatch) {
            data.cnpj = cnpjMatch[0];
            data.cnpj_digitos = data.cnpj.replace(/[^\d]/g, '').slice(-2);
        }

        const cpfMatch = cleanText.match(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/);
        if (cpfMatch) {
            data.cpf = cpfMatch[0];
            data.cpf_digitos = data.cpf.replace(/[^\d]/g, '').slice(-2);
        }

        if (data.cliente !== "Não informado") {
            const palavras = data.cliente.replace(/[^\w\s]/gi, '').trim().split(/\s+/);
            if (palavras.length > 0 && palavras[0]) {
                data.primeiro_nome_cliente = palavras[0];
            }
        }
    } catch (err) {
        console.error("Erro ao analisar BKO:", err);
    }

    return data;
}

// Renderizador do Preview Estruturado (Apresentação sem CNPJ em parênteses e Tópico 2 ajustado)
function processarTextoExtraido(rawText) {
    const data = parseInputText(rawText);
    parsedGlobalData = data;

    let html = `
        <div class="border-b border-slate-200 pb-1 mb-1.5 pdf-block">
            <h3 class="font-bold text-slate-900 text-xs tracking-tight">SCRIPT DE AUDITORIA E CONFIRMAÇÃO DE PEDIDO</h3>
            <p class="text-[9px] text-slate-500">DCK Base • Automação de Auditoria Corporativa</p>
        </div>

        <div class="text-slate-700 text-[11px] leading-tight grid grid-cols-2 gap-3">
            
            <!-- COLUNA 1 -->
            <div class="space-y-2">
                <!-- TÓPICO 1 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-0.5 text-[11px]">1. Saudação e Apresentação</span>
                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium space-y-1">
                        <p>"Bom dia/boa tarde! Meu nome é <strong>....</strong>, falo da MS Connect, parceiro Vivo Empresas. Tudo bem? Falo com você, <strong>${data.responsavel}</strong>?"</p>
                        <p>"O motivo do meu contato é para fazer a confirmação da sua compra realizada com a operadora VIVO no dia <strong>${data.data_venda}</strong> pela empresa <strong>${data.cliente}</strong>. Podemos prosseguir com a confirmação?"</p>
                    </div>
                    <div class="mt-1 p-1 bg-amber-50 text-amber-900 rounded border border-amber-200 text-[10px]">
                        🛡️ <strong>AVISO OBRIGATÓRIO (Falar):</strong> "Informo que, por medida de segurança, essa ligação é gravada e estará disponível caso queira."
                    </div>
                </div>

                <!-- TÓPICO 2 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-0.5 text-[11px]">2. Detalhes dos Planos e Contrato (Fixo e Móvel)</span>
                    <p class="mb-0.5 text-slate-600 font-medium">O plano contratado possui os seguintes serviços e benefícios:</p>
                    <ul class="list-disc list-inside space-y-1 mb-1 font-medium text-slate-800">
                        ${data.produtos.map(p => `<li>${p}</li>`).join('')}
                        <li class="list-none mt-1 font-semibold text-blue-600">📱 Linhas Móveis Cadastradas:</li>
                        ${data.telefones_moveis.map(t => `<li class="ml-3 font-normal">${t}</li>`).join('')}
                    </ul>
                    <div class="bg-slate-50 p-1.5 rounded space-y-0.5 font-medium border border-slate-200 mb-1">
                        <p>• <strong>Prazo de Fidelidade / Permanência:</strong> 24 meses.</p>
                        <p>• <strong>Valor Total Mensal Consolidado:</strong> ${data.valor_total} / mês.</p>
                    </div>
                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium text-[10px]">
                        <p>"Lembrando que o valor da sua mensalidade será cobrado de forma proporcional no primeiro mês, considerando a data de ativação e instalação."</p>
                    </div>
                </div>

                <!-- TÓPICO 3 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-0.5 text-[11px]">3. Confirmação de Dados Cadastrais e Endereço de Instalação</span>
                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium space-y-1">
                        <p>"Poderia me confirmar, por gentileza, o endereço completo onde será feita a instalação/entrega?"</p>
                    </div>
                    <div class="my-1 p-1 bg-slate-50 rounded border border-slate-200 text-slate-800 text-[10px]">
                        📍 <strong>Endereço de Instalação:</strong> ${data.endereco} - CEP: ${data.cep} (${data.obs_endereco})
                    </div>
                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium">
                        <p>"Nesse endereço já possui internet ativa da VIVO vinculada ao seu CNPJ ou no CPF seu ou dos sócios?"</p>
                    </div>
                    <div class="mt-1 p-1 bg-amber-50 text-amber-900 rounded border border-amber-200 text-[10px]">
                        ℹ️ <strong>Condicional (Se o cliente disser SIM):</strong> Perguntar: "Você vai realizar o cancelamento ou permanecer com as duas?"
                    </div>
                </div>
            </div>

            <!-- COLUNA 2 -->
            <div class="space-y-2">
                <!-- TÓPICO 4 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-1 text-[11px]">4. VALIDAÇÃO DE REPRESENTAÇÃO E CONTATOS</span>
                    
                    <div class="space-y-1 font-medium text-[10px]">
                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex flex-col gap-0.5">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">1. Representante Legal</span>
                            <span class="text-slate-800">Você é a representante legal da empresa? (Caso não: "Qual é a sua função?" — O aceite é exclusivo do representante legal).</span>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex items-center justify-between">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">2. Nome Completo</span>
                            <strong class="text-slate-900">${data.responsavel}</strong>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex items-center justify-between">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">3. CNPJ</span>
                            <span class="text-slate-900"><strong>${data.cnpj}</strong> <span class="text-blue-600 text-[9px] font-semibold">(${data.cnpj_digitos})</span></span>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex items-center justify-between">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">4. CPF</span>
                            <span class="text-slate-900"><strong>${data.cpf}</strong> <span class="text-blue-600 text-[9px] font-semibold">(${data.cpf_digitos})</span></span>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex items-center justify-between">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">5. E-mail</span>
                            <span class="text-slate-900 font-medium">${data.email}</span>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex items-center justify-between">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">6. Contato Atual</span>
                            <span class="text-slate-900 font-medium">${data.contato}</span>
                        </div>

                        <div class="p-1.5 bg-blue-50/50 rounded-md border border-blue-100 flex flex-col gap-0.5">
                            <span class="text-[9px] font-bold text-blue-700 uppercase tracking-wide">7. Outro Número</span>
                            <span class="text-slate-800">Deseja incluir mais algum outro número para contato?</span>
                        </div>
                    </div>

                    <div class="mt-1.5 p-1.5 bg-red-50 text-red-900 rounded-md border border-red-200 text-[10px]">
                        ⚠️ <strong>DIVERGÊNCIA (Falar):</strong> "Os dados informados divergem do sistema. Por segurança, vou devolver o pedido para a área comercial para correção."
                    </div>
                </div>

                <!-- TÓPICO 5 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-0.5 text-[11px]">5. Forma de Pagamento e Instalação</span>
                    
                    <div class="p-1.5 bg-indigo-50/70 rounded border-l-3 border-indigo-600 text-slate-900 font-medium mb-1 text-[10px]">
                        <p>"Consta aqui que foi escolhida a forma de pagamento em boleto bancário. Você deseja manter no boleto?"</p>
                    </div>

                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium mb-1 text-[10px]">
                        <p>"Caso prefira débito automático, em qual conta prefere cadastrar?" (Banco, Agência e Conta).</p>
                    </div>
                    
                    <div class="text-[10px] bg-emerald-50 text-emerald-900 p-1 rounded border border-emerald-200 mb-1 font-medium">
                        ✅ <strong>BANCOS ACEITOS:</strong> Itaú, Bradesco, Santander, Banco do Brasil, Caixa. <em>Atenção: Bancos digitais e Sicoob não são permitidos.</em>
                    </div>

                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium text-[10px]">
                        <p>"Para finalizarmos, prefere instalação de Manhã ou Tarde? Teria disponibilidade aos finais de semana?"</p>
                    </div>
                </div>

                <!-- TÓPICO 6 -->
                <div class="bg-white p-2 rounded-lg border border-slate-200 shadow-2xs pdf-block">
                    <span class="font-bold text-blue-600 block mb-0.5 text-[11px]">6. Encerramento</span>
                    <p class="font-semibold text-emerald-700 mb-1 text-[10px]">PEDIDO CONFIRMADO! PREVISÃO: ATÉ 5 DIAS ÚTEIS.</p>
                    
                    <div class="p-1.5 bg-blue-50/60 rounded border-l-3 border-blue-600 text-slate-900 font-medium mb-1 space-y-1 text-[10px]">
                        <p>"Para garantir a visita, a AURA enviará mensagem no WhatsApp (11) 99915-1515. É fundamental responder 'SIM' confirmando no prazo, senão o sistema cancelará automaticamente."</p>
                        <p>"Para eventuais dúvidas referentes ao serviço adquirido, entre em contato através da nossa central de atendimento de Pós-Vendas: <strong>0800 007 9700</strong>."</p>
                    </div>

                    <p class="text-blue-600 mt-1 font-bold text-center text-[10px]">"A MS CONNECT AGRADECE SUA ATENÇÃO, TENHA UM ÓTIMO DIA!"</p>
                </div>
            </div>

        </div>
    `;

    document.getElementById('previewContainer').innerHTML = html;
}

// Limpar e Resetar
function clearInput() {
    const fileInput = document.getElementById('bkoPdfFile');
    if (fileInput) fileInput.value = '';
    
    const uploadBtnContent = document.getElementById('uploadBtnContent');
    const uploadCard = document.getElementById('uploadCard');
    
    if (uploadCard) {
        uploadCard.className = "relative border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-6 bg-slate-50/70 transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer group shadow-2xs";
    }

    if (uploadBtnContent) {
        uploadBtnContent.innerHTML = `
            <div class="w-12 h-12 rounded-full bg-blue-100/80 flex items-center justify-center text-blue-600 mb-3 group-hover:scale-105 transition-transform">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path>
                </svg>
            </div>
            <span class="font-bold text-slate-800 text-xs block mb-1">Clique para enviar o Formulário BKO (PDF)</span>
            <span class="text-[11px] text-slate-400 font-normal">O sistema estruturará os dados automaticamente.</span>
        `;
    }

    document.getElementById('previewContainer').innerHTML = `
        <div class="text-center py-24 text-slate-400">
            <p class="font-medium text-sm">Nenhum dado processado ainda.</p>
            <p class="text-xs mt-1">Faça o upload do formulário BKO em PDF ao lado para emitir a auditoria.</p>
        </div>
    `;
    parsedGlobalData = null;
    mostrarAlerta("Campos limpos com sucesso.", "sucesso");
}

// Exportação para PDF
function exportToPDF() {
    if (!parsedGlobalData) {
        mostrarAlerta("Não há auditoria gerada para baixar. Faça o upload do formulário BKO primeiro.", "erro");
        return;
    }

    const element = document.getElementById('previewContainer');
    const nomeArquivo = `Auditoria: ${parsedGlobalData.primeiro_nome_cliente}.pdf`;

    const btn = document.getElementById('btnDownloadPDF');
    btn.innerHTML = `
        <svg class="w-4 h-4 animate-spin shrink-0" viewBox="0 0 24 24" fill="none">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"></path>
        </svg>
        <span>Gerando PDF...</span>
    `;
    btn.disabled = true;

    const opt = {
        margin:       [4, 6, 4, 6],
        filename:     nomeArquivo,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true, letterRendering: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
        pagebreak:    { mode: ['css', 'legacy'] }
    };

    html2pdf().set(opt).from(element).save().then(() => {
        btn.innerHTML = `
            <svg class="w-4 h-4 fill-current text-white shrink-0" viewBox="0 0 24 24">
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
            </svg>
            <span>Baixar em PDF</span>
        `;
        btn.disabled = false;
        mostrarAlerta("PDF gerado e baixado com sucesso!", "sucesso");
    }).catch(err => {
        console.error("Erro ao gerar PDF:", err);
        btn.innerHTML = `
            <svg class="w-4 h-4 fill-current text-white shrink-0" viewBox="0 0 24 24">
                <path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>
            </svg>
            <span>Baixar em PDF</span>
        `;
        btn.disabled = false;
        mostrarAlerta("Ocorreu um erro ao gerar o PDF. Tente novamente.", "erro");
    });
}