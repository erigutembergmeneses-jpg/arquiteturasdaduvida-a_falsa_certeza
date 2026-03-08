// ===== A FALSA CERTEZA - SCRIPT PRINCIPAL =====

document.addEventListener('DOMContentLoaded', function() {
    // ===== MENU MOBILE =====
    const menuToggle = document.getElementById('menuToggle');
    const menuMobile = document.getElementById('menuMobile');
    
    if (menuToggle && menuMobile) {
        menuToggle.addEventListener('click', function() {
            menuMobile.classList.toggle('active');
            const icon = menuToggle.querySelector('i');
            if (icon.classList.contains('fa-bars')) {
                icon.classList.remove('fa-bars');
                icon.classList.add('fa-times');
            } else {
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            }
        });
        
        // Fechar menu ao clicar em link
        const mobileLinks = document.querySelectorAll('.menu-mobile-link');
        mobileLinks.forEach(link => {
            link.addEventListener('click', function() {
                menuMobile.classList.remove('active');
                const icon = menuToggle.querySelector('i');
                icon.classList.remove('fa-times');
                icon.classList.add('fa-bars');
            });
        });
    }
    
    // ===== QUIZ INTERATIVO =====
    const startQuizBtn = document.getElementById('startQuizBtn');
    const quizContainer = document.getElementById('quizContainer');
    const quizResult = document.getElementById('quizResult');
    const steps = document.querySelectorAll('.quiz-step');
    const nextButtons = document.querySelectorAll('.next-step');
    const prevButtons = document.querySelectorAll('.prev-step');
    const finishQuizBtn = document.getElementById('finishQuiz');
    const refazerQuizBtn = document.getElementById('refazerQuiz');
    const progressFill = document.getElementById('progressFill');
    const currentStepSpan = document.getElementById('currentStep');
    const totalSteps = document.getElementById('totalSteps')?.textContent || '3';
    
    // Armazenar respostas do usuário
    let userAnswers = {
        step1: null,
        step2: null,
        step3: null
    };
    
    // Mapeamento de vieses
    const biasMap = {
        '1a': 'confirmation',
        '1b': 'confirmation',
        '1c': 'neutral',
        '2a': 'interpretation',
        '2b': 'neutral',
        '2c': 'confirmation',
        '3a': 'prosecutor',
        '3b': 'neutral'
    };
    
    // Iniciar quiz (rolar suavemente)
    if (startQuizBtn) {
        startQuizBtn.addEventListener('click', function(e) {
            e.preventDefault();
            quizContainer.style.display = 'block';
            quizContainer.scrollIntoView({ behavior: 'smooth' });
            
            // Esconder o botão começar
            document.querySelector('.hero-cta').style.display = 'none';
        });
    }
    
    // Selecionar opção
    document.querySelectorAll('.option-card').forEach(card => {
        card.addEventListener('click', function() {
            const step = this.closest('.quiz-step');
            const stepId = step.id;
            const stepNumber = stepId.replace('step', '');
            const option = this.dataset.option;
            
            // Remover seleção anterior
            step.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
            
            // Adicionar seleção
            this.classList.add('selected');
            
            // Armazenar resposta
            userAnswers[`step${stepNumber}`] = option;
            
            // Habilitar botão próximo/finalizar
            const nextBtn = step.querySelector('.next-step');
            const finishBtn = step.querySelector('#finishQuiz');
            
            if (nextBtn) {
                nextBtn.disabled = false;
            }
            if (finishBtn) {
                finishBtn.disabled = false;
            }
        });
    });
    
    // Próximo passo
    if (nextButtons.length) {
        nextButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const currentStep = this.closest('.quiz-step');
                const nextStepId = this.dataset.next;
                const nextStep = document.getElementById(`step${nextStepId}`);
                
                // Esconder atual
                currentStep.classList.remove('active');
                
                // Mostrar próximo
                nextStep.classList.add('active');
                
                // Atualizar progresso
                const currentStepNum = parseInt(nextStepId) - 1;
                const progressPercent = (currentStepNum / 3) * 100;
                progressFill.style.width = `${progressPercent}%`;
                currentStepSpan.textContent = nextStepId;
            });
        });
    }
    
    // Passo anterior
    if (prevButtons.length) {
        prevButtons.forEach(btn => {
            btn.addEventListener('click', function() {
                const currentStep = this.closest('.quiz-step');
                const prevStepId = this.dataset.prev;
                const prevStep = document.getElementById(`step${prevStepId}`);
                
                // Esconder atual
                currentStep.classList.remove('active');
                
                // Mostrar anterior
                prevStep.classList.add('active');
                
                // Atualizar progresso
                const currentStepNum = parseInt(prevStepId);
                const progressPercent = ((currentStepNum - 1) / 3) * 100;
                progressFill.style.width = `${progressPercent}%`;
                currentStepSpan.textContent = prevStepId;
            });
        });
    }
    
    // Finalizar quiz e mostrar resultado
    if (finishQuizBtn) {
        finishQuizBtn.addEventListener('click', function() {
            // Esconder steps
            document.querySelectorAll('.quiz-step').forEach(step => {
                step.classList.remove('active');
            });
            
            // Esconder container do quiz
            quizContainer.style.display = 'none';
            
            // Mostrar resultado
            quizResult.style.display = 'block';
            
            // Calcular pontuação
            generateQuizResults();
            
            // Rolar até o resultado
            quizResult.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Refazer quiz
    if (refazerQuizBtn) {
        refazerQuizBtn.addEventListener('click', function() {
            // Resetar respostas
            userAnswers = {
                step1: null,
                step2: null,
                step3: null
            };
            
            // Remover seleções
            document.querySelectorAll('.option-card').forEach(card => {
                card.classList.remove('selected');
            });
            
            // Resetar botões
            document.querySelectorAll('.next-step, #finishQuiz').forEach(btn => {
                btn.disabled = true;
            });
            
            // Voltar para step 1
            document.querySelectorAll('.quiz-step').forEach(step => {
                step.classList.remove('active');
            });
            document.getElementById('step1').classList.add('active');
            
            // Resetar progresso
            progressFill.style.width = '33.33%';
            currentStepSpan.textContent = '1';
            
            // Esconder resultado, mostrar quiz
            quizResult.style.display = 'none';
            quizContainer.style.display = 'block';
            
            // Rolar até o quiz
            quizContainer.scrollIntoView({ behavior: 'smooth' });
        });
    }
    
    // Gerar resultados do quiz
    function generateQuizResults() {
        const analysisDiv = document.getElementById('resultAnalysis');
        const scoreCircle = document.getElementById('scoreCircle');
        const scoreText = document.getElementById('scoreText');
        
        // Contar respostas neutras (corretas do ponto de vista crítico)
        let correctCount = 0;
        let analysisHTML = '';
        
        // Análise pergunta 1
        const answer1 = userAnswers.step1;
        const bias1 = biasMap[answer1];
        let question1Text = '';
        
        if (answer1 === '1a') question1Text = 'Interrogar a família';
        else if (answer1 === '1b') question1Text = 'Interrogar Carlos';
        else if (answer1 === '1c') question1Text = 'Esperar mais 24h';
        
        let bias1Name = '';
        let bias1Desc = '';
        
        if (bias1 === 'confirmation') {
            bias1Name = 'VIÉS DE CONFIRMAÇÃO';
            bias1Desc = 'Você focou em Carlos por um antecedente fraco e ignorou outras possibilidades. O viés de confirmação nos faz buscar provas para o que já acreditamos.';
        } else if (bias1 === 'neutral') {
            bias1Name = 'ANÁLISE NEUTRA';
            bias1Desc = 'Você considerou múltiplas possibilidades, evitando fixar-se prematuramente em um suspeito. Esta é uma abordagem mais equilibrada.';
            if (answer1 === '1c') correctCount++;
        }
        
        analysisHTML += `
            <div class="analysis-item ${bias1 === 'confirmation' ? 'confirmation' : 'neutral'}">
                <div class="analysis-question">Pergunta 1: ${question1Text}</div>
                <div class="analysis-bias bias-${bias1}">${bias1Name}</div>
                <div class="analysis-desc">${bias1Desc}</div>
            </div>
        `;
        
        // Análise pergunta 2
        const answer2 = userAnswers.step2;
        const bias2 = biasMap[answer2];
        let question2Text = '';
        
        if (answer2 === '2a') question2Text = 'Sinais de culpa';
        else if (answer2 === '2b') question2Text = 'Aprofundar investigação';
        else if (answer2 === '2c') question2Text = 'Manter suspeita';
        
        let bias2Name = '';
        let bias2Desc = '';
        
        if (bias2 === 'interpretation') {
            bias2Name = 'VIÉS DE INTERPRETAÇÃO';
            bias2Desc = 'Você interpretou evidências ambíguas (nervosismo, canivete) como prova de culpa para confirmar sua suspeita inicial.';
        } else if (bias2 === 'confirmation') {
            bias2Name = 'VIÉS DE CONFIRMAÇÃO';
            bias2Desc = 'Manter a suspeita sem novas evidências concretas é uma forma de viés de confirmação.';
        } else if (bias2 === 'neutral') {
            bias2Name = 'ANÁLISE NEUTRA';
            bias2Desc = 'Você reconheceu que nervosismo não é prova de culpa e que é necessário investigar mais.';
            if (answer2 === '2b') correctCount++;
        }
        
        analysisHTML += `
            <div class="analysis-item ${bias2 === 'interpretation' ? 'interpretation' : (bias2 === 'confirmation' ? 'confirmation' : 'neutral')}">
                <div class="analysis-question">Pergunta 2: ${question2Text}</div>
                <div class="analysis-bias bias-${bias2}">${bias2Name}</div>
                <div class="analysis-desc">${bias2Desc}</div>
            </div>
        `;
        
        // Análise pergunta 3
        const answer3 = userAnswers.step3;
        const bias3 = biasMap[answer3];
        let question3Text = answer3 === '3a' ? 'Sim' : 'Não';
        
        let bias3Name = '';
        let bias3Desc = '';
        
        if (bias3 === 'prosecutor') {
            bias3Name = 'FALÁCIA DO PROMOTOR';
            bias3Desc = 'Você confundiu uma frase de cansaço com uma confissão e usou uma estatística geral de forma errada para julgar um caso específico.';
        } else if (bias3 === 'neutral') {
            bias3Name = 'ANÁLISE CRÍTICA';
            bias3Desc = 'Você identificou que a frase pode ser um falso interrogatório e que a estatística não se aplica sem outras evidências.';
            if (answer3 === '3b') correctCount++;
        }
        
        analysisHTML += `
            <div class="analysis-item ${bias3 === 'prosecutor' ? 'prosecutor' : 'neutral'}">
                <div class="analysis-question">Pergunta 3: ${question3Text}</div>
                <div class="analysis-bias bias-${bias3}">${bias3Name}</div>
                <div class="analysis-desc">${bias3Desc}</div>
            </div>
        `;
        
        // Atualizar DOM
        analysisDiv.innerHTML = analysisHTML;
        
        // Atualizar círculo de pontuação
        const scorePercent = (correctCount / 3) * 100;
        scoreCircle.setAttribute('stroke-dasharray', `${scorePercent}, 100`);
        scoreText.textContent = `${correctCount}/3`;
    }
    
    // ===== EXPANDIR CARDS DE VIESES =====
    document.querySelectorAll('.bias-expand-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const bias = this.dataset.bias;
            const expandDiv = document.getElementById(`expand-${bias}`);
            const isHidden = expandDiv.style.display === 'none' || !expandDiv.style.display;
            
            // Esconder todos os outros
            document.querySelectorAll('.bias-expanded').forEach(el => {
                el.style.display = 'none';
            });
            
            // Mostrar/esconder o atual
            expandDiv.style.display = isHidden ? 'block' : 'none';
            
            // Mudar texto do botão
            this.innerHTML = isHidden ? 'VER MENOS <i class="fas fa-chevron-up"></i>' : 'VER MAIS <i class="fas fa-chevron-down"></i>';
        });
    });
    
    document.querySelectorAll('.bias-collapse-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const expandDiv = this.closest('.bias-expanded');
            expandDiv.style.display = 'none';
            
            // Voltar botão principal para "VER MAIS"
            const biasCard = expandDiv.closest('.bias-card');
            const expandBtn = biasCard.querySelector('.bias-expand-btn');
            expandBtn.innerHTML = 'VER MAIS <i class="fas fa-chevron-down"></i>';
        });
    });
    
    // ===== CALCULADORA =====
    const raritySlider = document.getElementById('raritySlider');
    const rarityValue = document.getElementById('rarityValue');
    const peopleCount = document.getElementById('peopleCount');
    const calcButton = document.getElementById('calcButton');
    const calcResult = document.getElementById('calcResult');
    const resultRarity = document.getElementById('resultRarity');
    const resultPeople = document.getElementById('resultPeople');
    const resultOdds = document.getElementById('resultOdds');
    const resultPercent = document.getElementById('resultPercent');
    
    const POPULATION = 1000000;
    
    if (raritySlider) {
        raritySlider.addEventListener('input', function() {
            const rarity = parseFloat(this.value);
            rarityValue.textContent = rarity + '%';
            
            const people = Math.round(POPULATION * rarity / 100);
            peopleCount.textContent = people.toLocaleString('pt-BR');
        });
    }
    
    if (calcButton) {
        calcButton.addEventListener('click', function() {
            const rarity = parseFloat(raritySlider.value);
            const people = Math.round(POPULATION * rarity / 100);
            const percent = (1 / people * 100).toFixed(4);
            
            resultRarity.textContent = rarity + '%';
            resultPeople.textContent = people.toLocaleString('pt-BR');
            resultOdds.textContent = `1 em ${people.toLocaleString('pt-BR')}`;
            resultPercent.textContent = `(${percent}%)`;
            
            calcResult.style.display = 'block';
            
            // Rolar até o resultado
            calcResult.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
    
    // ===== MODAL DE DOCUMENTOS =====
    const modal = document.getElementById('documentModal');
    const modalBody = document.getElementById('modalBody');
    const modalClose = document.querySelector('.modal-close');
    const modalOverlay = document.querySelector('.modal-overlay');
    
    // Documentos simulados
    const documents = {
        doc1: {
            title: 'Registro de Ocorrência',
            date: '12 de março de 1978',
            author: 'Delegacia de Polícia - Condado de Onondaga',
            content: `
                <p>Às 22h30, a Sra. Margaret Nealon compareceu a esta delegacia para relatar o desaparecimento de sua filha, Helen Nealon, 24 anos.</p>
                <p>A Sra. Nealon informa que Helen saiu por volta das 19h para encontrar amigos em um bar local e não retornou. Tentativas de contato telefônico não obtiveram resposta.</p>
                <p>Helen é descrita como branca, 1,65m, cabelos castanhos, olhos verdes. Vestia jaqueta jeans e calça escura quando foi vista pela última vez.</p>
                <p>Testemunhas relataram ter visto Helen na companhia de um homem não identificado próximo ao lago. As buscas iniciais não localizaram a vítima.</p>
            `,
            signature: 'Det. Robert Miller'
        },
        doc2: {
            title: 'Relatório de Investigação',
            date: '18 de março de 1978',
            author: 'Detetive Robert Miller',
            content: `
                <p>O suspeito, John Gregory, ex-namorado da vítima, foi localizado e interrogado informalmente. Gregory demonstrou nervosismo incomum durante a conversa.</p>
                <p>Segundo vizinhos, o casal tinha discussões frequentes e teria terminado o relacionamento há cerca de dois meses em termos não amigáveis.</p>
                <p>Gregory não apresentou álibi sólido para a noite do desaparecimento, afirmando estar em casa sozinho. Variações em seu relato sobre atividades do dia seguinte levantam suspeitas.</p>
                <p>Recomendo mantê-lo como principal suspeito e aprofundar as investigações sobre seu possível envolvimento.</p>
            `,
            signature: 'Det. Robert Miller'
        },
        doc3: {
            title: 'Transcrição de Interrogatório (trecho)',
            date: '22 de março de 1978',
            author: 'Departamento de Polícia',
            content: `
                <p><strong>Detetive:</strong> John, sabemos que você estava com Helen naquela noite. Por que não conta a verdade?</p>
                <p><strong>Gregory:</strong> Eu não estava com ela! Já disse, fiquei em casa.</p>
                <p><strong>Detetive:</strong> Então por que seus vizinhos dizem que seu carro não estava na garagem?</p>
                <p><strong>Gregory:</strong> Eu... eu posso ter saído para comprar cigarro, não lembro.</p>
                <p><strong>Detetive:</strong> Você está mudando sua história. Isso é o que culpados fazem.</p>
                <p><strong>Gregory:</strong> (pausa longa) Tudo bem, talvez eu tenha brigado com ela, mas não a matei! Só briguei, foi só uma discussão.</p>
                <p><strong>Detetive:</strong> Uma discussão? E o que aconteceu depois?</p>
                <p><strong>Gregory:</strong> Não sei! Ela foi embora, só isso. Não a matei!</p>
                <p><em>Nota: O suspeito estava em interrogatório há mais de 8 horas, sem alimentação adequada.</em></p>
            `,
            signature: 'Transcrição por Sgt. James Wilson'
        },
        doc4: {
            title: 'Alegações Finais - Promotoria',
            date: '15 de maio de 1979',
            author: 'Promotor Charles Anderson',
            content: `
                <p>Meretíssimo, senhores jurados.</p>
                <p>O réu, John Gregory, ex-namorado da vítima, confessou durante interrogatório. Sua versão mudou múltiplas vezes. Ele é a última pessoa conhecida a ter visto Helen Nealon com vida.</p>
                <p>As estatísticas são claras: em mais de 80% dos casos de homicídio de mulheres, o autor é o parceiro ou ex-parceiro. A probabilidade de John Gregory ser inocente é ínfima.</p>
                <p>As evidências circunstanciais, o comportamento nervoso, as contradições, tudo aponta para a culpa. Peço a condenação pelo assassinato em primeiro grau.</p>
            `,
            signature: 'Charles Anderson, Promotor de Justiça'
        },
        doc5: {
            title: 'Laudo de Exame de DNA',
            date: '3 de junho de 2000',
            author: 'Instituto de Criminalística',
            content: `
                <p>Foram analisadas amostras biológicas preservadas do caso Nealon (1978-1234), incluindo material coletado da cena do crime e da vítima.</p>
                <p>Comparação com o perfil genético de John Gregory: <strong>NÃO HÁ CORRESPONDÊNCIA</strong>. O réu condenado não é a fonte do material biológico deixado no local.</p>
                <p>A amostra foi comparada com o banco de dados e identificou correspondência com perfil de <strong>Richard Powell</strong>, já falecido, com histórico de crimes sexuais em outro estado.</p>
                <p>Conclusão: O material genético encontrado na vítima pertence a Richard Powell, eximindo John Gregory de qualquer envolvimento.</p>
            `,
            signature: 'Dra. Sarah Chen, Perita Criminal'
        }
    };
    
    function openDocument(docId) {
        const doc = documents[docId];
        if (!doc) return;
        
        modalBody.innerHTML = `
            <div class="document-paper">
                <div class="document-header">
                    <div class="document-date">${doc.date}</div>
                    <div class="document-title">${doc.title}</div>
                    <div class="document-author">${doc.author}</div>
                </div>
                <div class="document-content">
                    ${doc.content}
                </div>
                <div class="document-signature">
                    ${doc.signature}
                </div>
                <div class="document-note">
                    Documento histórico simulado baseado em casos reais similares.
                </div>
            </div>
        `;
        
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }
    
    // Adicionar eventos aos botões de documento
    document.querySelectorAll('.timeline-doc-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const docId = this.dataset.doc;
            openDocument(docId);
        });
    });
    
    // Fechar modal
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }
    
    if (modalClose) {
        modalClose.addEventListener('click', closeModal);
    }
    
    if (modalOverlay) {
        modalOverlay.addEventListener('click', closeModal);
    }
    
    // Fechar com ESC
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
    
    // ===== SIMULADOR BRASIL =====
    const viewOriginalCase = document.getElementById('viewOriginalCase');
    const viewPhotoArray = document.getElementById('viewPhotoArray');
    const photoArray = document.getElementById('photoArray');
    const decisionYes = document.getElementById('decisionYes');
    const decisionNo = document.getElementById('decisionNo');
    const feedbackYes = document.getElementById('feedbackYes');
    const feedbackNo = document.getElementById('feedbackNo');
    
    if (viewOriginalCase) {
        viewOriginalCase.addEventListener('click', function() {
            openDocument('doc2'); // Reutiliza documento existente
        });
    }
    
    if (viewPhotoArray) {
        viewPhotoArray.addEventListener('click', function() {
            if (photoArray.style.display === 'none' || !photoArray.style.display) {
                photoArray.style.display = 'block';
                this.innerHTML = '<i class="fas fa-images"></i> Esconder álbum';
            } else {
                photoArray.style.display = 'none';
                this.innerHTML = '<i class="fas fa-images"></i> Ver álbum simulado';
            }
        });
    }
    
    if (decisionYes) {
        decisionYes.addEventListener('click', function() {
            feedbackYes.style.display = 'block';
            feedbackNo.style.display = 'none';
            
            // Rolar até o feedback
            feedbackYes.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
    
    if (decisionNo) {
        decisionNo.addEventListener('click', function() {
            feedbackNo.style.display = 'block';
            feedbackYes.style.display = 'none';
            
            // Rolar até o feedback
            feedbackNo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
    
    // ===== SCROLL SUAVE PARA LINKS DO MENU =====
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth'
                });
            }
        });
    });
    
    // ===== INICIALIZAÇÃO =====
    console.log('A Falsa Certeza - Site carregado com sucesso!');
});
