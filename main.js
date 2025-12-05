let startTime = null;
        let timerInterval = null;
        let inputValue = '';
        let correctOrder = [];
        let currentStep = 0;
        let lastCharTime = 0;
        let charTimeout = null;
        let isMoving = false;
        let moveInterval = null;
        
        const chars = 'abcdefghijklmnopqrstuvwxyz0123456789@._-';
        const requiredChars = new Set('abcdefghijklmnopqrstuvwxyz0123456789@._-'.split(''));
        
        function closeWarning() {
            document.getElementById('warningOverlay').classList.add('hidden');
            startTimer();
            initializeField();
        }
        
        function startTimer() {
            startTime = Date.now();
            timerInterval = setInterval(() => {
                const elapsed = Math.floor((Date.now() - startTime) / 1000);
                const minutes = Math.floor(elapsed / 60).toString().padStart(2, '0');
                const seconds = (elapsed % 60).toString().padStart(2, '0');
                document.getElementById('timer').textContent = `${minutes}:${seconds}`;
            }, 1000);
        }
        
        function initializeField() {
            createButtonGrid();
            setupInputHandlers();
            startFieldMovement();
            startCharacterRotation();
        }
        
        function createButtonGrid() {
            const grid = document.getElementById('buttonGrid');
            grid.innerHTML = '';
            
            // Créer des boutons pour les caractères nécessaires
            const buttonChars = 'abcdefghijklmnopqrstuvwxyz0123456789@._-'.split('');
            buttonChars.forEach((char, index) => {
                const button = document.createElement('button');
                button.className = 'char-button';
                button.textContent = char;
                button.dataset.char = char;
                button.onclick = () => handleButtonClick(char, button);
                
                // Désactiver aléatoirement certains boutons
                if (Math.random() < 0.3) {
                    button.classList.add('disabled');
                }
                
                grid.appendChild(button);
            });
        }
        
        function setupInputHandlers() {
            const input = document.getElementById('frustratingInput');
            
            // Empêcher la saisie directe normale
            input.addEventListener('keydown', (e) => {
                // Permettre seulement certaines touches
                if (e.key === 'Backspace' || e.key === 'Delete') {
                    e.preventDefault();
                    if (inputValue.length > 0) {
                        inputValue = inputValue.slice(0, -1);
                        updateInput();
                    }
                    return;
                }
                
                // Inverser l'ordre des caractères tapés
                if (e.key.length === 1 && requiredChars.has(e.key.toLowerCase())) {
                    e.preventDefault();
                    // Ajouter le caractère mais l'inverser avec le précédent
                    if (inputValue.length > 0 && Math.random() < 0.4) {
                        const lastChar = inputValue[inputValue.length - 1];
                        inputValue = inputValue.slice(0, -1) + e.key.toLowerCase() + lastChar;
                    } else {
                        inputValue += e.key.toLowerCase();
                    }
                    updateInput();
                    scrambleInput();
                }
            });
            
            // Empêcher le copier-coller
            input.addEventListener('paste', (e) => {
                e.preventDefault();
                showStatus('Le copier-coller est désactivé !', 'error');
            });
            
            input.addEventListener('copy', (e) => {
                e.preventDefault();
            });
        }
        
        function handleButtonClick(char, button) {
            if (button.classList.contains('disabled')) {
                showStatus('Ce bouton est désactivé !', 'error');
                return;
            }
            
            // Vérifier l'ordre spécifique requis
            if (correctOrder.length === 0 || correctOrder[currentStep] !== char) {
                // Réinitialiser si mauvais ordre
                if (correctOrder.length > 0) {
                    showStatus('Mauvais ordre ! Recommencez.', 'error');
                    currentStep = 0;
                    inputValue = '';
                    updateInput();
                    generateNewOrder();
                    return;
                }
            }
            
            // Ajouter le caractère
            inputValue += char;
            currentStep++;
            updateInput();
            
            // Désactiver le bouton temporairement
            button.classList.add('disabled');
            setTimeout(() => {
                button.classList.remove('disabled');
            }, 2000);
            
            // Générer un nouvel ordre si nécessaire
            if (currentStep >= correctOrder.length) {
                generateNewOrder();
                currentStep = 0;
            }
            
            updateProgress();
            checkCompletion();
        }
        
        function generateNewOrder() {
            // Générer un ordre aléatoire pour les prochains 3-5 caractères
            const length = Math.floor(Math.random() * 3) + 3;
            correctOrder = [];
            const availableChars = Array.from(requiredChars);
            for (let i = 0; i < length; i++) {
                correctOrder.push(availableChars[Math.floor(Math.random() * availableChars.length)]);
            }
            showStatus(`Ordre requis: ${correctOrder.join(' → ')}`, 'info');
        }
        
        function updateInput() {
            const input = document.getElementById('frustratingInput');
            // Afficher la valeur mais avec des caractères mélangés visuellement
            let displayValue = inputValue;
            if (Math.random() < 0.3) {
                // Parfois inverser l'affichage
                displayValue = inputValue.split('').reverse().join('');
            }
            input.value = displayValue;
        }
        
        function scrambleInput() {
            // Mélanger les caractères de temps en temps
            setTimeout(() => {
                if (Math.random() < 0.2 && inputValue.length > 1) {
                    const chars = inputValue.split('');
                    const i = Math.floor(Math.random() * (chars.length - 1));
                    [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
                    inputValue = chars.join('');
                    updateInput();
                    showStatus('Les caractères ont été mélangés !', 'error');
                }
            }, 500);
        }
        
        function startFieldMovement() {
            moveInterval = setInterval(() => {
                if (isMoving) return;
                
                const wrapper = document.getElementById('inputWrapper');
                const input = document.getElementById('frustratingInput');
                
                if (Math.random() < 0.3) {
                    isMoving = true;
                    wrapper.classList.add('moving');
                    
                    // Déplacer le champ
                    const maxX = window.innerWidth - wrapper.offsetWidth;
                    const maxY = window.innerHeight - wrapper.offsetHeight;
                    const newX = Math.random() * maxX;
                    const newY = Math.random() * maxY;
                    
                    wrapper.style.position = 'fixed';
                    wrapper.style.left = newX + 'px';
                    wrapper.style.top = newY + 'px';
                    wrapper.style.zIndex = '1000';
                    
                    setTimeout(() => {
                        wrapper.classList.remove('moving');
                        wrapper.style.position = 'relative';
                        wrapper.style.left = 'auto';
                        wrapper.style.top = 'auto';
                        wrapper.style.zIndex = 'auto';
                        isMoving = false;
                    }, 2000);
                }
            }, 3000);
        }
        
        function startCharacterRotation() {
            setInterval(() => {
                const display = document.getElementById('charDisplay');
                const randomChar = chars[Math.floor(Math.random() * chars.length)];
                display.textContent = randomChar;
            }, 500);
        }
        
        function updateProgress() {
            // Simuler une progression (pas vraiment basée sur la validité)
            const progress = Math.min((inputValue.length / 30) * 100, 100);
            document.getElementById('progressFill').style.width = progress + '%';
        }
        
        function checkCompletion() {
            // Validation basique d'email
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (emailRegex.test(inputValue)) {
                clearInterval(timerInterval);
                clearInterval(moveInterval);
                showStatus('✅ Email valide saisi avec succès !', 'success');
                setTimeout(() => {
                    alert(`Félicitations ! Vous avez réussi à saisir : ${inputValue}\nTemps écoulé : ${document.getElementById('timer').textContent}`);
                }, 500);
            }
        }
        
        function showStatus(message, type) {
            const status = document.getElementById('status');
            status.textContent = message;
            status.style.color = type === 'error' ? '#ff0000' : type === 'success' ? '#00ff00' : '#00ff00';
            
            setTimeout(() => {
                status.textContent = '';
            }, 3000);
        }
        
        // Générer le premier ordre au chargement
        setTimeout(() => {
            if (!document.getElementById('warningOverlay').classList.contains('hidden')) {
                return;
            }
            generateNewOrder();
        }, 1000);